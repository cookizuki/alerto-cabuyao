import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { signOut } from '@/actions/auth';
import type { Role } from '@/lib/auth/route-access';

const ROLE_LABEL: Record<Role, string> = {
  citizen: 'Citizen',
  responder: 'Responder',
  admin: 'Admin',
};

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
    </header>
  );
}
