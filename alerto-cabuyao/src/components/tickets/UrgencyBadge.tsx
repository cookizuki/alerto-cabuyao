import { URGENCY_LEVELS, type UrgencyLevel } from '@/lib/domain/urgency';

const STYLE: Record<UrgencyLevel, string> = {
  Low: 'border-green-200 bg-green-50 text-green-700',
  Moderate: 'border-amber-200 bg-amber-50 text-amber-700',
  High: 'border-orange-200 bg-orange-50 text-orange-700',
  Critical: 'border-red-600 bg-red-600 text-white',
};

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  const dot = urgency === 'Critical' ? 'bg-white' : URGENCY_LEVELS.find((u) => u.value === urgency)?.dot;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${STYLE[urgency]}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      {urgency} urgency
    </span>
  );
}
