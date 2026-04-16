import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login, api routes, and public assets
  if (
    pathname === '/login' ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/public') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // For protected routes, let the client-side auth handle it
  // This middleware just ensures the request goes through
  if (pathname.startsWith('/admin') || pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  // Root path - let client-side auth decide where to redirect
  if (pathname === '/') {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
