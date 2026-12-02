import type { ReportStatus, Urgency } from "@/lib/types";
import { STATUS_LABEL, URGENCY_LABEL } from "@/lib/constants";
import { cn } from "@/lib/cn";

const STATUS_STYLE: Record<ReportStatus, string> = {
  reported: "border-crimson-border bg-crimson-soft text-crimson",
  verified: "border-indigo-200 bg-indigo-50 text-indigo-700",
  crew_dispatched: "border-sky-200 bg-sky-50 text-sky-700",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  duplicate_closed: "border-line bg-subtle text-muted",
};

const URGENCY_STYLE: Record<Urgency, string> = {
  low: "border-line bg-subtle text-muted",
  moderate: "border-amber-200 bg-amber-50 text-amber-700",
  high: "border-orange-200 bg-orange-50 text-orange-700",
  critical: "border-crimson bg-crimson text-white",
};

const URGENCY_DOT: Record<Urgency, string> = {
  low: "bg-slate-400",
  moderate: "bg-amber-500",
  high: "bg-orange-500",
  critical: "bg-white",
};

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none",
        STATUS_STYLE[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function UrgencyBadge({ urgency, className }: { urgency: Urgency; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
        URGENCY_STYLE[urgency],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", URGENCY_DOT[urgency])} />
      {URGENCY_LABEL[urgency]} urgency
    </span>
  );
}
