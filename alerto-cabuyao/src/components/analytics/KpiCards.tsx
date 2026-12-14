import type { Kpis } from '@/lib/analytics/types';
import { formatDuration } from '@/lib/utils/format';

export function KpiCards({ kpis }: { kpis: Kpis }) {
  const cards: { label: string; value: string | number; note?: string }[] = [
    { label: 'Total reports', value: kpis.total_reports, note: `${kpis.duplicate_reports} duplicates merged` },
    { label: 'Open', value: kpis.open_reports, note: `${kpis.critical_open} critical` },
    { label: 'Resolved', value: kpis.resolved_reports },
    { label: 'Mean time to resolution', value: formatDuration(kpis.mttr_hours), note: 'Reported to Resolved' },
    { label: 'Median resolution', value: formatDuration(kpis.median_hours) },
    {
      label: 'Resolution rate',
      value: kpis.total_reports ? `${Math.round((kpis.resolved_reports / kpis.total_reports) * 100)}%` : 'No data yet',
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {cards.map((c) => (
        <li key={c.label} className="space-y-1 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <p className="text-xs text-muted">{c.label}</p>
          <p className="font-mono text-2xl font-bold text-ink">{c.value}</p>
          {c.note && <p className="text-xs text-muted">{c.note}</p>}
        </li>
      ))}
    </ul>
  );
}
