import type { ReportStatus } from '@/lib/domain/status';

const STYLE: Record<ReportStatus, string> = {
  Reported: 'border-crimson-border bg-crimson-soft text-crimson',
  Verified: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'Crew Dispatched': 'border-sky-200 bg-sky-50 text-sky-700',
  Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Duplicate / Closed': 'border-line bg-subtle text-muted',
  Rejected: 'border-line bg-subtle text-muted',
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none ${STYLE[status]}`}
    >
      {status}
    </span>
  );
}
