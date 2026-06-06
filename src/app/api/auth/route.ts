import { clearSession, setMockSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, password, name } = body;

    if (action === 'logout') {
      await clearSession();
      return NextResponse.json({ success: true, message: 'Logged out successfully' });
    }

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    if (action === 'login') {
      // Find user in Prisma database or create if new
      let user: any = await db.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Create user with 10 free credits
        user = await db.user.create({
          data: {
            email,
            name: name || email.split('@')[0],
            role: email.includes('admin') ? 'ADMIN' : 'USER',
            credits: 2, // ให้เครดิตทดลองใช้งานฟรี 2 เครดิต
          },
        });
      }

      await setMockSession(email, user?.name || undefined);
      return NextResponse.json({ success: true, user });
    }

    if (action === 'register') {
      // Create a user in Prisma DB
      const existingUser: any = await db.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json({ success: false, error: 'Email already registered' }, { status: 400 });
      }

      const user: any = await db.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          role: email.includes('admin') ? 'ADMIN' : 'USER',
          credits: 2, // ให้เครดิตทดลองใช้งานฟรี 2 เครดิต
        },
      });

      await setMockSession(email, user?.name || undefined);
      return NextResponse.json({ success: true, user });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Auth API route error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
