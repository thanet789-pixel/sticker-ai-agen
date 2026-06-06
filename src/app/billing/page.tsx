import { Suspense } from 'react';
import BillingClient from './billing-client';

export const revalidate = 0; // Disable static path rendering cache for pricing/billing

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500"></div>
          <span className="ml-3 text-sm text-neutral-400">Loading Billing Workspace...</span>
        </div>
      }
    >
      <BillingClient />
    </Suspense>
  );
}
