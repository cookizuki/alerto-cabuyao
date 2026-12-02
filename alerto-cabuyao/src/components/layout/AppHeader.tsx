import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { signOut } from '@/actions/auth';
import type { Role } from '@/lib/auth/route-access';

const ROLE_LABEL: Record<Role, string> = {
  citizen: 'Citizen',
  responder: 'Responder',
  admin: 'Admin',
};

function navFor(role: Role): { href: string; label: string }[] {
  const links = [
    { href: '/report/new', label: 'Report' },
    { href: '/my-reports', label: 'My reports' },
    { href: '/map', label: 'Live map' },
  ];
  if (role === 'responder' || role === 'admin') links.push({ href: '/responder', label: 'Field queue' });
  if (role === 'admin') {
    links.push({ href: '/admin', label: 'Overview' });
    links.push({ href: '/admin/dispatch', label: 'Dispatch' });
    links.push({ href: '/admin/analytics', label: 'Analytics' });
    links.push({ href: '/admin/users', label: 'Users' });
  }
  return links;
}

export function AppHeader({ fullName, role }: { fullName: string; role: Role }) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-mono text-sm tracking-widest text-zinc-100">
          ALERTO-CABUYAO
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <p className="max-w-[10rem] truncate text-sm text-zinc-100">{fullName}</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              {ROLE_LABEL[role]}
            </p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Sign out"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
      <nav aria-label="Main" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
        {navFor(role).map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex h-10 shrink-0 items-center rounded-lg px-3 text-sm text-zinc-400 transition hover:text-zinc-100"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
