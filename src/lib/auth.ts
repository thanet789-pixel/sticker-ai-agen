import { cookies } from 'next/headers';
import { db } from './db';
import { supabase } from './supabase';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  credits: number;
}

const COOKIE_NAME = 'sticker_ai_session';

// Helper to check if Supabase is properly configured
function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && !url.includes('mock-supabase');
}

/**
 * Gets the current authenticated user (supports Supabase and local mock session fallback)
 */
export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    if (isSupabaseConfigured()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.email) {
        // Fetch or create user in Prisma DB
        let dbUser: any = await db.user.findUnique({
          where: { email: user.email },
          include: { subscription: true },
        });

        if (!dbUser) {
          dbUser = await db.user.create({
            data: {
              id: user.id,
              email: user.email,
              name: user.user_metadata?.full_name || user.email.split('@')[0],
              credits: 20, // Starting credits
            },
            include: { subscription: true },
          });
        }
        
        return {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name || 'User',
          role: dbUser.role,
          credits: dbUser.credits,
        };
      }
    }
  } catch (error) {
    console.error('Supabase Auth error, falling back to mock auth:', error);
  }

  // Mock Session Fallback (Cookie based)
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);

    if (sessionCookie?.value) {
      const sessionData = JSON.parse(sessionCookie.value);
      
      // Look up user in local Prisma db or create if missing
      let dbUser: any = await db.user.findUnique({
        where: { email: sessionData.email },
      });

      if (!dbUser) {
        dbUser = await db.user.create({
          data: {
            email: sessionData.email,
            name: sessionData.name || sessionData.email.split('@')[0],
            role: sessionData.email.includes('admin') ? 'ADMIN' : 'USER',
            credits: 20,
          },
        });
      }

      return {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name || 'User',
        role: dbUser.role,
        credits: dbUser.credits,
      };
    }
  } catch (e) {
    console.error('Mock session lookup error:', e);
  }

  return null;
}

/**
 * Sets mock session cookies (for mock login helper)
 */
export async function setMockSession(email: string, name?: string) {
  const role = email.includes('admin') ? 'ADMIN' : 'USER';
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, JSON.stringify({ email, name, role }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

/**
 * Clears the session cookies
 */
export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  
  if (isSupabaseConfigured()) {
    await supabase.auth.signOut();
  }
}
