import { STATUS_COLOR, type ReportStatus } from '@/lib/domain/status';
import { formatDateTime } from '@/lib/utils/format';

export type TimelineEntry = {
  id: number;
  to_status: ReportStatus;
  note: string | null;
  created_at: string;
};

export function StatusTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <ol className="space-y-4 border-l border-zinc-800 pl-5">
      {entries.map((e) => (
        <li key={e.id} className="relative">
          <span
            className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: STATUS_COLOR[e.to_status] }}
            aria-hidden
          />
          <p className="text-sm font-medium text-zinc-100">{e.to_status}</p>
          {e.note && <p className="text-sm text-zinc-400">{e.note}</p>}
          <p className="font-mono text-xs text-zinc-600">{formatDateTime(e.created_at)}</p>
        </li>
      ))}
    </ol>
  );
}
