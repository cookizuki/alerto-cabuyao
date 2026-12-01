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

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Overview</h1>
        <p className="text-sm text-zinc-400">Tickets by stage. Response-time analytics come in Sprint 4.</p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {counts.map(({ status, count }) => (
          <li key={status} className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
            <p className="flex items-center gap-2 text-xs text-zinc-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: STATUS_COLOR[status] }}
                aria-hidden
              />
              {status}
            </p>
            <p className="font-mono text-3xl text-zinc-50">{count}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/admin/dispatch"
          className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-600"
        >
          <p className="text-base text-zinc-100">Dispatch queue</p>
          <p className="text-sm text-zinc-500">Assign crews and close out repairs.</p>
        </Link>
        <Link
          href="/admin/users"
          className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-600"
        >
          <p className="text-base text-zinc-100">Users</p>
          <p className="text-sm text-zinc-500">Promote responders and assign their barangay.</p>
        </Link>
      </div>
    </div>
  );
}
