import { redirect } from 'next/navigation';
import { getSessionProfile } from '@/lib/auth/session';
import type { Role } from '@/lib/auth/route-access';

// Call at the top of every protected layout and server action.
// proxy.ts is a convenience redirect. This is the check that counts.
export async function requireRole(allowed: Role[]) {
  const session = await getSessionProfile();
  if (!session) redirect('/login');
  if (!allowed.includes(session.profile.role)) redirect('/unauthorized');
  return session;
}
