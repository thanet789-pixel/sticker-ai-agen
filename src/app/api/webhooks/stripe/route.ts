import { db } from '@/lib/db';
import { stripe } from '@/services/stripe';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature') || '';

  let event: Stripe.Event;

  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  // Handle checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const userId = session.metadata?.userId || session.client_reference_id;
    const planType = session.metadata?.planType;

    if (!userId || !planType) {
      console.error('Missing userId or planType in session metadata');
      return NextResponse.json({ received: true });
    }

    let creditsToAdd = 0;
    let dbPlan = 'FREE';

    switch (planType) {
      case 'PRO':
        creditsToAdd = 100;
        dbPlan = 'PRO';
        break;
      case 'STUDIO':
        creditsToAdd = 500;
        dbPlan = 'STUDIO';
        break;
      case 'CREDIT_50':
        creditsToAdd = 50;
        break;
      case 'CREDIT_100':
        creditsToAdd = 100;
        break;
    }

    try {
      await db.$transaction(async (tx) => {
        // Update user's credits
        await tx.user.update({
          where: { id: userId },
          data: { credits: { increment: creditsToAdd } },
        });

        // Set or update subscription if it is a subscription plan
        if (dbPlan !== 'FREE') {
          const subscriptionId = session.subscription as string;
          await tx.subscription.upsert({
            where: { userId },
            update: {
              plan: dbPlan as any,
              stripeSubscriptionId: subscriptionId,
              stripeCustomerId: session.customer as string,
              status: 'active',
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
            },
            create: {
              userId,
              plan: dbPlan as any,
              stripeSubscriptionId: subscriptionId,
              stripeCustomerId: session.customer as string,
              status: 'active',
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
          });
        }

        // Create transaction history
        await tx.transaction.create({
          data: {
            userId,
            amount: session.amount_total ? session.amount_total / 100 : 0,
            currency: session.currency || 'USD',
            status: 'succeeded',
            provider: 'stripe',
            referenceId: session.id,
          },
        });

        // Create audit log
        await tx.log.create({
          data: {
            userId,
            level: 'INFO',
            message: `Stripe webhook received. Added ${creditsToAdd} credits for plan: ${planType}.`,
            metadata: { stripeEvent: event.type },
          },
        });
      });
      console.log(`Successfully processed webhook credit allocation for user ${userId}`);
    } catch (dbError) {
      console.error('Failed database updates on webhook checkout.session.completed:', dbError);
      return NextResponse.json({ error: 'Database transaction failed' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
