import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for public routes
  if (pathname.startsWith('/auth/')) {
    return NextResponse.next();
  }

  // Redirect to login if trying to access protected routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/projects') || pathname.startsWith('/analytics')) {
    // In a real app, you would check the session cookie here
    // For now, we'll let the client-side auth handle it
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|public|favicon).*)'],
};
