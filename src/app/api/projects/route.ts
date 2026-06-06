import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { enqueueStickerGeneration } from '@/lib/queue';
import { generateProjectBreakdown } from '@/services/ai';
import { NextResponse } from 'next/server';

const COST_PER_GENERATION = 1; // 1 credit per sticker pack generation

/**
 * GET - Lists all projects for the logged-in user or fetches a specific one
 */
export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('id');

    if (projectId) {
      const project: any = await db.project.findUnique({
        where: { id: projectId },
        include: {
          stickers: {
            orderBy: { createdAt: 'asc' },
          },
          exports: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!project || project.userId !== user.id) {
        return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, project });
    }

    // List all projects for user
    const projects = await db.project.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        stickers: {
          select: { id: true, status: true },
        },
      },
    });

    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    console.error('Projects GET API error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * POST - Creates a new project, runs AI prompt breakdown, deducts credit, and triggers queue
 */
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, concept, style, mood, language = 'th', count = 40, model = 'dalle' } = body;

    if (!name || !concept || !style || !mood) {
      return NextResponse.json({ success: false, error: 'Missing required parameters' }, { status: 400 });
    }

    // Validate credits
    const dbUser: any = await db.user.findUnique({ where: { id: user.id } });
    if (!dbUser || dbUser.credits < COST_PER_GENERATION) {
      return NextResponse.json({ success: false, error: 'เครดิตของคุณไม่เพียงพอ กรุณาซื้อเครดิตเพิ่มเติม' }, { status: 403 });
    }

    // Check subscription status to enforce free trial limit (5 stickers maximum)
    const subscription: any = await db.subscription.findUnique({
      where: { userId: user.id },
    });
    const hasActiveSubscription = subscription && subscription.status === 'active';

    // If user has no active subscription, force count to 5 stickers for trial testing
    const finalCount = hasActiveSubscription ? count : 5;

    // 1. Perform OpenAI expansion breakdown
    console.log(`Running AI prompt breakdown for concept: "${concept}"...`);
    const breakdown = await generateProjectBreakdown(concept, style, mood, language, finalCount);

    // 2. Create project, deduct credit, and write sticker records in database transaction
    const result = await db.$transaction(async (tx) => {
      // Deduct credit
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { credits: { decrement: COST_PER_GENERATION } },
      });

      // Create project
      const project = await tx.project.create({
        data: {
          name,
          concept,
          style,
          mood,
          language,
          stickersCount: finalCount,
          characterSeed: breakdown.characterSeed as any,
          userId: user.id,
          status: 'PROCESSING',
        },
      });

      // Create stickers structure
      const stickersData = breakdown.stickers.map((s) => ({
        projectId: project.id,
        caption: s.caption,
        emotion: s.emotion,
        pose: s.pose,
        prompt: s.prompt,
        status: 'PENDING' as const,
      }));

      await tx.sticker.createMany({
        data: stickersData,
      });

      // Add log
      await tx.log.create({
        data: {
          userId: user.id,
          level: 'INFO',
          message: `สร้างโปรเจกต์ชุดสติกเกอร์: ${name} (จำนวน ${finalCount} ลาย) เรียบร้อยแล้ว หัก ${COST_PER_GENERATION} เครดิต`,
        },
      });

      return { project, creditsLeft: updatedUser.credits };
    });

    // 3. Trigger queue processor asynchronously
    console.log(`Queueing sticker generation for project ID: ${result.project.id}`);
    enqueueStickerGeneration(result.project.id, model);

    return NextResponse.json({
      success: true,
      projectId: result.project.id,
      creditsLeft: result.creditsLeft,
      message: 'Project created and processing started in the background.',
    });
  } catch (error: any) {
    console.error('Projects POST API error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
