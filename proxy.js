import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

// Only the trip-owner surface (/trips/*, /profile) requires a session —
// participant links (/t/[tripId]/[token]) are the entire auth mechanism for
// guests and must stay public, per the design.
export async function proxy(req) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith('/trips') && !pathname.startsWith('/profile')) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (token) return NextResponse.next();

  return NextResponse.redirect(new URL('/login', req.url));
}

export const config = {
  matcher: ['/trips/:path*', '/profile/:path*'],
};
