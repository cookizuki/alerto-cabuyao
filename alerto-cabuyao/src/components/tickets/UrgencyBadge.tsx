import { URGENCY_COLOR, type UrgencyLevel } from '@/lib/domain/urgency';

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 px-2.5 py-1 text-xs text-zinc-200">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: URGENCY_COLOR[urgency] }}
        aria-hidden
      />
      {urgency}
    </span>
  );
}
