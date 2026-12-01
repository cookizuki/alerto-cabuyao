import Link from 'next/link';
import type { MapReport } from '@/lib/domain/report-types';
import { formatDateTime } from '@/lib/utils/format';
import { StatusBadge } from './StatusBadge';
import { UrgencyBadge } from './UrgencyBadge';

export function TicketCard({ report, barangayName }: { report: MapReport; barangayName?: string }) {
  return (
    <Link
      href={`/reports/${report.ticket_code}`}
      className="block space-y-2 rounded-lg border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-600"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-zinc-500">{report.ticket_code}</span>
        <span className="text-xs text-zinc-600">{formatDateTime(report.created_at)}</span>
      </div>
      <p className="text-base text-zinc-100">{report.title}</p>
      <p className="text-sm text-zinc-500">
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
