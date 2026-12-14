import type { HotspotRow } from '@/lib/analytics/types';
import { formatDuration } from '@/lib/utils/format';

export function HotspotRanking({ rows }: { rows: HotspotRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.total_reports));

  return (
    <ol className="space-y-2">
      {rows.map((r, i) => (
        <li key={r.barangay_id} className="space-y-2 rounded-2xl border border-line bg-surface p-3 shadow-card">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium text-ink">
              <span className="mr-2 font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
              {r.barangay_name}
            </p>
            <p className="font-mono text-sm font-semibold text-ink">{r.total_reports}</p>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-subtle"
            role="img"
            aria-label={`${r.total_reports} reports`}
          >
            <div
              className="h-full rounded-full bg-crimson"
              style={{ width: `${(r.total_reports / max) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted">
            {r.open_reports} open / {r.resolved_reports} resolved / {r.critical_reports} critical /
            mean resolution {formatDuration(r.mttr_hours)}
          </p>
        </li>
      ))}
    </ol>
  );
}
