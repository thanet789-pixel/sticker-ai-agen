import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2025-01-27' as any,
});

function isStripeConfigured() {
  return process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('mock');
}

export interface CheckoutParams {
  userId: string;
  userEmail: string;
  priceId: string;
  planType: 'PRO' | 'STUDIO' | 'CREDIT_50' | 'CREDIT_100';
}

/**
 * Creates a Stripe Checkout session or returns a local mock checkout redirect URL
 */
export async function createStripeCheckoutSession({
  userId,
  userEmail,
  priceId,
  planType,
}: CheckoutParams): Promise<string> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (!isStripeConfigured()) {
    // Development Mock Checkout Redirect URL
    // Automatically forwards to a mock handler on the frontend that triggers local credit additions
    return `${appUrl}/billing?mock_success=true&plan=${planType}&userId=${userId}`;
  }

  const isSubscription = planType === 'PRO' || planType === 'STUDIO';

  const session = await stripe.checkout.sessions.create({
    customer_email: userEmail,
    client_reference_id: userId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: isSubscription ? 'subscription' : 'payment',
    success_url: `${appUrl}/billing?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/billing?canceled=true`,
    metadata: {
      userId,
      planType,
    },
  });

  return session.url || `${appUrl}/billing`;
}
