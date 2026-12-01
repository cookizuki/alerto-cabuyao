import Link from 'next/link';
import { getSessionProfile } from '@/lib/auth/session';
import { homeForRole } from '@/lib/auth/route-access';

export default async function UnauthorizedPage() {
  const session = await getSessionProfile();
  const home = session ? homeForRole(session.profile.role) : '/login';

  return (
    <div className="mx-auto max-w-sm space-y-4 py-10">
      <h1 className="text-2xl font-semibold text-zinc-50">You can't open that page</h1>
      <p className="text-sm leading-relaxed text-zinc-400">
        Your account role doesn't have access to this section.
      </p>
      <Link
        href={home}
        className="flex h-12 items-center justify-center rounded-lg border border-zinc-700 text-base text-zinc-100 transition hover:border-zinc-500"
      >
        {session ? 'Go to my home page' : 'Sign in'}
      </Link>
    </div>
  );
}
