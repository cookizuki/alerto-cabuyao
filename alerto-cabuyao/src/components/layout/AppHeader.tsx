import type { Role } from '@/lib/auth/route-access';
import { RoleTabs } from './RoleTabs';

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

/**
 * Account sub-bar shown under the main white navbar on signed-in pages.
 * Sign out lives in the main navbar, so this only holds the role links
 * and who is signed in.
 */
export function AppHeader({ fullName, role }: { fullName: string; role: Role }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-line bg-surface p-2 shadow-card">
      <div className="min-w-0 flex-1">
        <RoleTabs links={navFor(role)} />
      </div>
      <div className="flex items-center gap-2 px-2">
        <span className="max-w-[10rem] truncate text-sm font-semibold text-ink">{fullName}</span>
        <span className="rounded-full bg-crimson-soft px-2.5 py-1 text-[11px] font-bold text-crimson">
          {ROLE_LABEL[role]}
        </span>
      </div>
    </div>
  );
}
