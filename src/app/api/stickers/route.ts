import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { generateStickerImage } from '@/services/ai';
import { removeWhiteBackground } from '@/services/image';
import { generateStickerZip } from '@/services/line';
import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads', 'stickers');

/**
 * POST - Regenerates a single sticker
 */
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { stickerId, prompt: customPrompt, model = 'dalle' } = body;

    if (!stickerId) {
      return NextResponse.json({ success: false, error: 'Sticker ID is required' }, { status: 400 });
    }

    const sticker: any = await db.sticker.findUnique({
      where: { id: stickerId },
      include: {
        project: {
          include: { user: true },
        },
      },
    });

    if (!sticker || sticker.project.userId !== user.id) {
      return NextResponse.json({ success: false, error: 'Sticker not found or access denied' }, { status: 404 });
    }

    // Set sticker to PROCESSING
    await db.sticker.update({
      where: { id: stickerId },
      data: { status: 'PROCESSING', prompt: customPrompt || sticker.prompt },
    });

    // Run generation in background so the API returns instantly
    regenerateStickerInBackground(stickerId, customPrompt || sticker.prompt, model, sticker.project)
      .catch((err) => console.error(`Error regenerating sticker ${stickerId}:`, err));

    return NextResponse.json({
      success: true,
      message: 'Sticker regeneration started in the background.',
    });
  } catch (error: any) {
    console.error('Stickers API error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * Background regeneration worker
 */
async function regenerateStickerInBackground(
  stickerId: string,
  prompt: string,
  model: 'dalle' | 'flux' | 'sdxl',
  project: any
) {
  try {
    // 1. Generate Image from AI
    const rawImageUrl = await generateStickerImage(prompt, project.characterSeed, model);

    // 2. Fetch the image
    const response = await fetch(rawImageUrl);
    if (!response.ok) {
      throw new Error(`Failed to download raw image: ${response.statusText}`);
    }
    const rawBuffer = Buffer.from(await response.arrayBuffer());

    // 3. Remove Background
    const transparentBuffer = await removeWhiteBackground(rawBuffer);

    // 4. Save file
    const fileName = `${stickerId}.png`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    fs.writeFileSync(filePath, transparentBuffer);

    const relativeUrl = `/uploads/stickers/${fileName}`;

    // 5. Update sticker
    await db.sticker.update({
      where: { id: stickerId },
      data: {
        status: 'GENERATED',
        imageUrl: relativeUrl,
        originalImageUrl: rawImageUrl,
        errorMessage: null,
      },
    });

    // 6. Rebuild ZIP export for this project
    const refreshedProject: any = await db.project.findUnique({
      where: { id: project.id },
      include: { stickers: { where: { status: 'GENERATED' } } },
    });

    if (refreshedProject && refreshedProject.stickers.length > 0) {
      console.log(`Rebuilding ZIP package for project ${project.id}...`);
      const zipBuffer = await generateStickerZip(
        refreshedProject.stickers.map((s: any) => ({ imageUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${s.imageUrl}` }))
      );

      const zipFileName = `${project.id}.zip`;
      const zipFilePath = path.join(UPLOADS_DIR, zipFileName);
      fs.writeFileSync(zipFilePath, zipBuffer);

      // Update or create export entry
      const existingExport: any = await db.export.findFirst({
        where: { projectId: project.id },
      });

      const zipUrl = `/uploads/stickers/${zipFileName}`;
      if (existingExport) {
        await db.export.update({
          where: { id: existingExport.id },
          data: { zipUrl, createdAt: new Date() },
        });
      } else {
        await db.export.create({
          data: { projectId: project.id, zipUrl, status: 'ready' },
        });
      }
    }
    console.log(`Regeneration completed successfully for sticker ${stickerId}`);
  } catch (error: any) {
    console.error(`Error processing background sticker regeneration for ${stickerId}:`, error);
    await db.sticker.update({
      where: { id: stickerId },
      data: {
        status: 'FAILED',
        errorMessage: error.message || 'Regeneration failed',
      },
    });
  }
}
