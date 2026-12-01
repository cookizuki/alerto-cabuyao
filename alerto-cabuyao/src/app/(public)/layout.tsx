import Link from 'next/link';
import { getSessionProfile } from '@/lib/auth/session';
import { homeForRole } from '@/lib/auth/route-access';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionProfile();

  return (
    <>
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="font-mono text-sm tracking-widest text-zinc-100">
            ALERTO-CABUYAO
          </Link>
          <nav className="flex items-center gap-1">
            <Link
              href="/map"
              className="flex h-11 items-center rounded-lg px-3 text-sm text-zinc-300 transition hover:text-zinc-100"
            >
              Live map
            </Link>
            {session ? (
              <Link
                href={homeForRole(session.profile.role)}
                className="flex h-11 items-center rounded-lg border border-zinc-700 px-4 text-sm text-zinc-100 transition hover:border-zinc-500"
              >
                Open app
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex h-11 items-center rounded-lg px-3 text-sm text-zinc-300 transition hover:text-zinc-100"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="flex h-11 items-center rounded-lg border border-zinc-700 px-4 text-sm text-zinc-100 transition hover:border-zinc-500"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-10">{children}</main>
    </>
  );
}
