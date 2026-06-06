import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protect dashboard and api routes that are not public
  const isProtectedPath =
    path.startsWith('/dashboard') ||
    path.startsWith('/generate') ||
    path.startsWith('/projects') ||
    path.startsWith('/billing') ||
    path.startsWith('/admin') ||
    (path.startsWith('/api/') && !path.startsWith('/api/auth') && !path.startsWith('/api/webhooks'));

  // Check if session cookie exists
  const hasMockSession = request.cookies.has('sticker_ai_session');
  // Check if supabase auth cookie exists (standard names: sb-*-auth-token or supabase-auth-token)
  const hasSupabaseSession = request.cookies.getAll().some(c => c.name.startsWith('sb-'));

  const isAuth = hasMockSession || hasSupabaseSession;

  if (isProtectedPath && !isAuth) {
    // Redirect to login page
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', path);
    return NextResponse.redirect(loginUrl);
  }

  // Prevent logged-in users from seeing login/register pages
  const isAuthPath = path === '/login' || path === '/register';
  if (isAuthPath && isAuth) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/generate/:path*',
    '/projects/:path*',
    '/billing/:path*',
    '/admin/:path*',
    '/login',
    '/register',
    '/api/:path*',
  ],
};
