import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key-change-it-in-prod';
const key = new TextEncoder().encode(SECRET_KEY);

export async function middleware(req: NextRequest) {
  const session = req.cookies.get('session')?.value;
  const { pathname } = req.nextUrl;

  const publicRoutes = ['/login', '/signup', '/forgot-password', '/reset-password'];
  const isPublic = publicRoutes.some(route => pathname.startsWith(route));

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (session) {
    try {
        await jwtVerify(session, key);
        if (isPublic) {
             return NextResponse.redirect(new URL('/', req.url));
        }
    } catch (e) {
        // Invalid session
        const res = NextResponse.redirect(new URL('/login', req.url));
        res.cookies.delete('session');
        return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
