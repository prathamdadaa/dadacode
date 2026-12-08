import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Pages that require a logged-in user.
const PROTECTED_PREFIXES = ['/dashboard'];
// Pages a logged-in user has no reason to see.
const AUTH_PAGES = ['/login'];

function matches(pathname, prefixes) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function redirectTo(request, sessionResponse, pathname, search = '') {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = search;
  const redirect = NextResponse.redirect(url);
  // Keep any refreshed auth cookies on the redirect response.
  sessionResponse.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export async function middleware(request) {
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Misconfigured env: fail closed for protected pages, let public pages render.
  if (!url || !anonKey) {
    if (matches(pathname, PROTECTED_PREFIXES)) {
      return redirectTo(request, response, '/login', `?next=${encodeURIComponent(pathname)}`);
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser() validates the token with Supabase Auth (unlike getSession(), which trusts the cookie)
  // and refreshes it when needed.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && matches(pathname, PROTECTED_PREFIXES)) {
    return redirectTo(request, response, '/login', `?next=${encodeURIComponent(pathname)}`);
  }

  if (user && matches(pathname, AUTH_PAGES)) {
    return redirectTo(request, response, '/dashboard');
  }

  return response;
}

export const config = {
  matcher: [
    // Skip Next internals and static assets.
    '/((?!_next/static|_next/image|favicon.ico|logo.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)',
  ],
};
