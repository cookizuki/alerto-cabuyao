export type Role = 'citizen' | 'responder' | 'admin';

const ALL_ROLES: Role[] = ['citizen', 'responder', 'admin'];

type AccessRule = { prefix: string; roles: Role[] };

// Route groups like (citizen) are not part of the URL, so rules match on URL prefixes.
// Anything not listed here is public.
export const PROTECTED_RULES: AccessRule[] = [
  { prefix: '/admin', roles: ['admin'] },
  { prefix: '/responder', roles: ['responder', 'admin'] },
  { prefix: '/report', roles: ALL_ROLES },
  { prefix: '/my-reports', roles: ALL_ROLES },
  { prefix: '/profile', roles: ALL_ROLES },
];

export const AUTH_PAGES = ['/login', '/register'];

export function matchRule(pathname: string): AccessRule | null {
  return (
    PROTECTED_RULES.find(
      (rule) => pathname === rule.prefix || pathname.startsWith(rule.prefix + '/')
    ) ?? null
  );
}

export function homeForRole(role: Role): string {
  if (role === 'admin') return '/admin';
  if (role === 'responder') return '/responder';
  return '/report/new';
}

// Only allow same-site relative paths after login.
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  return value;
}
