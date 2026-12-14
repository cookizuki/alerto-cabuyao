import Link from 'next/link';
import type { MapReport } from '@/lib/domain/report-types';
import { formatDateTime } from '@/lib/utils/format';
import { StatusBadge } from './StatusBadge';
import { UrgencyBadge } from './UrgencyBadge';

export function TicketCard({ report, barangayName }: { report: MapReport; barangayName?: string }) {
  return (
    <Link
      href={`/reports/${report.ticket_code}`}
      className="block space-y-2 rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-crimson-border"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted">{report.ticket_code}</span>
        <span className="text-xs text-muted">{formatDateTime(report.created_at)}</span>
      </div>
      <p className="text-base font-semibold text-ink">{report.title}</p>
      <p className="text-sm text-muted">
        {report.category}
        {barangayName ? ` / ${barangayName}` : ''}
      </p>
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={report.status} />
        <UrgencyBadge urgency={report.urgency} />
      </div>
    </Link>
  );
}
