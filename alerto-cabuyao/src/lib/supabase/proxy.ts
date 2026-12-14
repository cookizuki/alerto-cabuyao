import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database.types';
import { AUTH_PAGES, homeForRole, matchRule } from '@/lib/auth/route-access';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Redirects must carry the refreshed session cookies.
  const redirectTo = (path: string, search?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = '';
    if (search) Object.entries(search).forEach(([k, v]) => url.searchParams.set(k, v));
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // getClaims() verifies the JWT locally instead of making a remote Auth API
  // round-trip on every navigation. Protected layouts still verify via requireRole().
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;

  const { pathname } = request.nextUrl;
  const rule = matchRule(pathname);
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!rule && !isAuthPage) return response;

  if (!userId) {
    if (rule) return redirectTo('/login', { next: pathname });
    return response;
  }

  // Only auth pages (/login, /register) need a profile lookup here to redirect
  // already-signed-in users; protected routes verify role & status in requireRole().
  if (isAuthPage) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', userId)
      .single();

    if (!profile || !profile.is_active) return response;
    return redirectTo(homeForRole(profile.role));
  }

  return response;
}
