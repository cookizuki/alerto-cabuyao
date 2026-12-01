import { STATUS_COLOR, type ReportStatus } from '@/lib/domain/status';

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 px-2.5 py-1 text-xs text-zinc-200">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: STATUS_COLOR[status] }}
        aria-hidden
      />
      {status}
    </span>
  );
}
