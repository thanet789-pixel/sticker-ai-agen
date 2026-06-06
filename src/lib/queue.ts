import { generateStickerImage } from '@/services/ai';
import { removeWhiteBackground } from '@/services/image';
import { generateStickerZip } from '@/services/line';
import fs from 'fs';
import path from 'path';
import { db } from './db';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads', 'stickers');

// Ensure upload directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface GenerationJob {
  projectId: string;
  model: 'dalle' | 'flux' | 'sdxl';
}

// Simple in-memory queue storage
const activeJobs = new Map<string, string>(); // projectId -> status

/**
 * Pushes a sticker generation job into the queue
 */
export async function enqueueStickerGeneration(projectId: string, model: 'dalle' | 'flux' | 'sdxl' = 'dalle') {
  // Check if a job is already running for this project
  if (activeJobs.has(projectId)) {
    console.log(`Job already running for project ${projectId}`);
    return;
  }

  // Update project status to PROCESSING
  await db.project.update({
    where: { id: projectId },
    data: { status: 'PROCESSING' },
  });

  // Start processing asynchronously in the background
  activeJobs.set(projectId, 'PROCESSING');
  processStickersJob({ projectId, model })
    .catch((err) => {
      console.error(`Fatal queue error for project ${projectId}:`, err);
    })
    .finally(() => {
      activeJobs.delete(projectId);
    });
}

/**
 * Asynchronously generates and processes stickers for a project
 */
async function processStickersJob(job: GenerationJob) {
  const { projectId, model } = job;
  console.log(`Starting background sticker generation for project ${projectId}...`);

  try {
    const project: any = await db.project.findUnique({
      where: { id: projectId },
      include: { stickers: true },
    });

    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    const characterSeed = project.characterSeed;

    // Loop through each sticker and process it
    for (const sticker of project.stickers) {
      if (sticker.status === 'GENERATED') continue;

      try {
        // Update sticker status to PROCESSING
        await db.sticker.update({
          where: { id: sticker.id },
          data: { status: 'PROCESSING' },
        });

        // 1. Generate Image from AI model
        const rawImageUrl = await generateStickerImage(sticker.prompt, characterSeed, model);

        // 2. Fetch the generated image buffer
        const response = await fetch(rawImageUrl);
        if (!response.ok) {
          throw new Error(`Failed to download raw image: ${response.statusText}`);
        }
        const rawArrayBuffer = await response.arrayBuffer();
        const rawBuffer = Buffer.from(rawArrayBuffer);

        // 3. Remove Background locally (make white background transparent)
        const transparentBuffer = await removeWhiteBackground(rawBuffer);

        // 4. Save transparent image locally in the public folder
        const fileName = `${sticker.id}.png`;
        const filePath = path.join(UPLOADS_DIR, fileName);
        fs.writeFileSync(filePath, transparentBuffer);

        const relativeUrl = `/uploads/stickers/${fileName}`;

        // 5. Update sticker database status to GENERATED
        await db.sticker.update({
          where: { id: sticker.id },
          data: {
            status: 'GENERATED',
            imageUrl: relativeUrl,
            originalImageUrl: rawImageUrl,
          },
        });

        console.log(`Successfully generated sticker ${sticker.id} for project ${projectId}`);
      } catch (err: any) {
        console.error(`Failed to generate sticker ${sticker.id}:`, err);
        await db.sticker.update({
          where: { id: sticker.id },
          data: {
            status: 'FAILED',
            errorMessage: err.message || 'Generation failed',
          },
        });
      }
    }

    // Refresh project details to include newly generated sticker urls
    const refreshedProject: any = await db.project.findUnique({
      where: { id: projectId },
      include: { stickers: { where: { status: 'GENERATED' } } },
    });

    if (refreshedProject && refreshedProject.stickers.length > 0) {
      // 6. Generate LINE ZIP package
      console.log(`Generating ZIP package for project ${projectId}...`);
      const zipBuffer = await generateStickerZip(
        refreshedProject.stickers.map((s: any) => ({ imageUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${s.imageUrl}` }))
      );

      // Save ZIP file locally
      const zipFileName = `${projectId}.zip`;
      const zipFilePath = path.join(UPLOADS_DIR, zipFileName);
      fs.writeFileSync(zipFilePath, zipBuffer);

      const zipUrl = `/uploads/stickers/${zipFileName}`;

      // Save ZIP export entry
      await db.export.create({
        data: {
          projectId,
          zipUrl,
          status: 'ready',
        },
      });

      // Update project status to COMPLETED
      await db.project.update({
        where: { id: projectId },
        data: { status: 'COMPLETED' },
      });
      console.log(`Project ${projectId} completed successfully!`);
    } else {
      throw new Error('No stickers were successfully generated');
    }
  } catch (error: any) {
    console.error(`Sticker project ${projectId} failed processing:`, error);
    await db.project.update({
      where: { id: projectId },
      data: { status: 'FAILED' },
    });
  }
}
