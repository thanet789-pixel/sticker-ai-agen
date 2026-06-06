import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { createStripeCheckoutSession } from '@/services/stripe';
import { NextResponse } from 'next/server';

// Mock Stripe price IDs
const PRICE_IDS = {
  PRO: 'price_pro_sub_id',
  STUDIO: 'price_studio_sub_id',
  CREDIT_50: 'price_credit_50_id',
  CREDIT_100: 'price_credit_100_id',
};

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { planType, mockSuccess } = body;

    if (!planType || !['PRO', 'STUDIO', 'CREDIT_50', 'CREDIT_100'].includes(planType)) {
      return NextResponse.json({ success: false, error: 'Invalid plan type' }, { status: 400 });
    }

    // Local Development Credit Top-Up simulation
    if (mockSuccess) {
      let creditsToAdd = 0;
      let stripePlan = 'FREE';

      if (planType === 'PRO') {
        creditsToAdd = 100;
        stripePlan = 'PRO';
      } else if (planType === 'STUDIO') {
        creditsToAdd = 500;
        stripePlan = 'STUDIO';
      } else if (planType === 'CREDIT_50') {
        creditsToAdd = 50;
      } else if (planType === 'CREDIT_100') {
        creditsToAdd = 100;
      }

      await db.$transaction(async (tx) => {
        // Update user credits
        await tx.user.update({
          where: { id: user.id },
          data: { credits: { increment: creditsToAdd } },
        });

        // If subscription plan, update subscription table
        if (stripePlan !== 'FREE') {
          await tx.subscription.upsert({
            where: { userId: user.id },
            update: {
              plan: stripePlan as any,
              status: 'active',
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            },
            create: {
              userId: user.id,
              plan: stripePlan as any,
              status: 'active',
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }

        // Add transaction entry
        await tx.transaction.create({
          data: {
            userId: user.id,
            amount: planType === 'PRO' ? 299 : planType === 'STUDIO' ? 899 : planType === 'CREDIT_50' ? 99 : 189,
            status: 'succeeded',
            provider: 'stripe_mock',
          },
        });

        // Add log entry
        await tx.log.create({
          data: {
            userId: user.id,
            level: 'INFO',
            message: `การจำลองการเติมเงินเสร็จสมบูรณ์ เพิ่ม ${creditsToAdd} เครดิตสำหรับแพ็กเกจ: ${planType}`,
          },
        });
      });

      return NextResponse.json({ success: true, message: `Successfully simulated transaction! Added ${creditsToAdd} credits.` });
    }

    // Standard Stripe Checkout Session creation
    const priceId = PRICE_IDS[planType as keyof typeof PRICE_IDS];
    const checkoutUrl = await createStripeCheckoutSession({
      userId: user.id,
      userEmail: user.email,
      priceId,
      planType: planType as any,
    });

    return NextResponse.json({ success: true, url: checkoutUrl });
  } catch (error: any) {
    console.error('Billing API error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
