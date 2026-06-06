import { Suspense } from 'react';
import LoginClient from './login-client';

export const revalidate = 0; // Disable static path rendering cache for auth page

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500"></div>
          <span className="ml-3 text-sm text-neutral-400">กำลังโหลดหน้าเข้าสู่ระบบ...</span>
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
