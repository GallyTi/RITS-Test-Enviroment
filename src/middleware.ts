// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  // Obnovíme session, ak je to potrebné
  await supabase.auth.getSession();
  
  const { data: { session } } = await supabase.auth.getSession();

  // Zoznam verejne prístupných stránok
  const publicPaths = ['/login', '/signup', '/forgot-password', '/reset-password'];

  // Ak používateľ NIE JE prihlásený a snaží sa dostať na chránenú stránku
  if (!session && !publicPaths.includes(req.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Ak používateľ JE prihlásený a snaží sa dostať na verejnú stránku
  if (session && publicPaths.includes(req.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  
  return res;
}

// Konfigurácia ostáva rovnaká
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|screenshots).*)',
  ],
};