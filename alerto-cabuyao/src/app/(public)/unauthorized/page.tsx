import Link from 'next/link';
import { getSessionProfile } from '@/lib/auth/session';
import { homeForRole } from '@/lib/auth/route-access';

export default async function UnauthorizedPage() {
  const session = await getSessionProfile();
  const home = session ? homeForRole(session.profile.role) : '/login';

  return (
    <div className="mx-auto max-w-sm space-y-4 py-10">
      <h1 className="text-2xl font-extrabold text-ink">You can&apos;t open that page</h1>
      <p className="text-sm leading-relaxed text-muted">
        Your account role doesn&apos;t have access to this section.
      </p>
      <Link
        href={home}
        className="flex h-12 items-center justify-center rounded-xl border border-line bg-surface text-base font-semibold text-ink transition hover:border-crimson-border"
      >
        {session ? 'Go to my home page' : 'Sign in'}
      </Link>
    </div>
  );
}
