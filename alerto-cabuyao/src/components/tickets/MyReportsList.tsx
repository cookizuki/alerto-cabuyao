'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useRealtimeReports } from '@/hooks/useRealtimeReports';
import type { MapReport } from '@/lib/domain/report-types';
import { TicketCard } from './TicketCard';

type Props = {
  initial: MapReport[];
  userId: string;
  barangays: { id: number; name: string }[];
};

export function MyReportsList({ initial, userId, barangays }: Props) {
  const { reports, live } = useRealtimeReports(initial, { reporterId: userId });
  const names = useMemo(() => new Map(barangays.map((b) => [b.id, b.name])), [barangays]);
  const sorted = useMemo(
    () => [...reports].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [reports]
  );

  if (sorted.length === 0) {
    return (
      <div className="space-y-4 rounded-lg border border-dashed border-zinc-800 p-6 text-center">
        <p className="text-sm text-zinc-400">You haven't filed a report yet.</p>
        <Link
          href="/report/new"
          className="inline-flex h-12 items-center rounded-lg bg-zinc-100 px-6 text-base font-medium text-zinc-950 transition hover:bg-white"
        >
          Report a hazard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
        <span
          className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-400' : 'bg-zinc-600'}`}
          aria-hidden
        />
        {live ? 'Live' : 'Connecting'}
      </p>
      {sorted.map((r) => (
        <TicketCard key={r.id} report={r} barangayName={names.get(r.barangay_id)} />
      ))}
    </div>
  );
}
