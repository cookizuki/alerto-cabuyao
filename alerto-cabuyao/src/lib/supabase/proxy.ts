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

  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  const rule = matchRule(pathname);
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!rule && !isAuthPage) return response;

  if (!user) {
    if (rule) return redirectTo('/login', { next: pathname });
    return response;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active) {
    if (isAuthPage) return response;
    return redirectTo('/login', { error: 'inactive' });
  }

  if (isAuthPage) return redirectTo(homeForRole(profile.role));
  if (rule && !rule.roles.includes(profile.role)) return redirectTo('/unauthorized');

  return response;
}
