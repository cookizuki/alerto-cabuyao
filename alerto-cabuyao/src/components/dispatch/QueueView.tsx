'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import { FilterBar } from '@/components/dispatch/FilterBar';
import { StatusBadge } from '@/components/tickets/StatusBadge';
import { UrgencyBadge } from '@/components/tickets/UrgencyBadge';
import { DEFAULT_FILTERS, applyFilters, type ReportFilters } from '@/lib/domain/report-types';
import type { QueueRow } from '@/lib/domain/queue-types';
import { URGENCY_VALUES } from '@/lib/domain/urgency';
import { formatAge } from '@/lib/utils/format';

const RANK = Object.fromEntries(URGENCY_VALUES.map((u, i) => [u, i])) as Record<string, number>;

type Props = {
  rows: QueueRow[];
  barangays: { id: number; name: string }[];
  basePath: string;
  initialBarangay?: string;
};

export function QueueView({ rows, barangays, basePath, initialBarangay }: Props) {
  const [filters, setFilters] = useState<ReportFilters>({
    ...DEFAULT_FILTERS,
    barangay: initialBarangay ?? 'all',
  });

  // Most urgent first, then oldest first within the same urgency.
  const visible = useMemo(
    () =>
      applyFilters(rows, filters).sort(
        (a, b) => RANK[b.urgency] - RANK[a.urgency] || a.created_at.localeCompare(b.created_at)
      ),
    [rows, filters]
  );

  return (
    <div className="space-y-4">
      <FilterBar value={filters} onChange={setFilters} barangays={barangays} openOnly />

      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        {visible.length} of {rows.length} open tickets
      </p>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
          No open tickets match these filters.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => (
            <li key={r.id}>
              <Link
                href={`${basePath}/${r.id}`}
                className="block space-y-2 rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-crimson-border"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-muted">{r.ticket_code}</span>
                  <span className="text-xs text-muted">{formatAge(Number(r.age_hours))}</span>
                </div>
                <p className="text-base font-semibold text-ink">{r.title}</p>
                <p className="text-sm text-muted">
                  {r.category} / {r.barangay_name}
                  {r.assigned_crew ? ` / ${r.assigned_crew}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={r.status} />
                  <UrgencyBadge urgency={r.urgency} />
                  {Number(r.duplicate_count) > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-2.5 py-1 text-xs text-ink">
                      <Copy className="h-3 w-3" aria-hidden />
                      {Number(r.duplicate_count)} merged
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
