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
      <div className="space-y-4 rounded-2xl border border-dashed border-line bg-surface p-6 text-center">
        <p className="text-sm text-muted">You haven&apos;t filed a report yet.</p>
        <Link
          href="/report/new"
          className="inline-flex h-12 items-center rounded-xl bg-crimson px-6 text-base font-bold text-white transition hover:bg-crimson-dark"
        >
          Report a hazard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
        <span
          className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-500' : 'bg-muted/50'}`}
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
