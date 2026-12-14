import Link from 'next/link';
import { requireRole } from '@/lib/auth/require-role';
import { PIPELINE, STATUS_COLOR } from '@/lib/domain/status';
import { createClient } from '@/lib/supabase/server';

export default async function AdminOverviewPage() {
  await requireRole(['admin']);
  const supabase = await createClient();

  const counts = await Promise.all(
    PIPELINE.map(async (status) => {
      const { count } = await supabase
        .from('hazard_reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', status);
      return { status, count: count ?? 0 };
    })
  );

  const links = [
    { href: '/admin/dispatch', title: 'Dispatch queue', note: 'Assign crews and close out repairs.' },
    { href: '/admin/analytics', title: 'Analytics and exports', note: 'Response times, hotspots, CSV and PDF.' },
    { href: '/admin/users', title: 'Users', note: 'Promote responders and assign their barangay.' },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-ink">Overview</h1>
        <p className="text-sm text-muted">Tickets by stage right now.</p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {counts.map(({ status, count }) => (
          <li key={status} className="space-y-1 rounded-2xl border border-line bg-surface p-4 shadow-card">
            <p className="flex items-center gap-2 text-xs text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[status] }} aria-hidden />
              {status}
            </p>
            <p className="font-mono text-3xl font-bold text-ink">{count}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 sm:grid-cols-3">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-crimson-border"
          >
            <p className="text-base font-bold text-ink">{l.title}</p>
            <p className="text-sm text-muted">{l.note}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
