import { Phone } from "lucide-react";
import type { Hotline } from "@/lib/types";

function toTelHref(value: string) {
  return `tel:${value.replace(/[^\d+]/g, "")}`;
}

export function HotlineCard({ hotline }: { hotline: Hotline }) {
  const primaryDial = hotline.dialNumber ?? hotline.number;
  const tel = primaryDial ? toTelHref(primaryDial) : null;
  const secondaryTel = hotline.secondaryNumber ? toTelHref(hotline.secondaryNumber) : null;
  const isPrimary = hotline.id === "national-911";
  const isEmergencyService = hotline.group === "emergency" && !isPrimary;
  const callButtonClass = isPrimary
    ? "border border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700"
    : isEmergencyService
      ? "border border-red-200 bg-red-50 text-red-700 hover:border-red-600 hover:bg-red-600 hover:text-white"
      : "border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200 hover:text-slate-900";

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-crimson">{hotline.unit}</p>
        <p
          className={
            hotline.number
              ? "text-xl font-extrabold tracking-tight text-ink"
              : "text-base font-bold text-muted"
          }
        >
          {hotline.number ?? hotline.fallback}
        </p>
        {hotline.secondaryNumber && (
          <p className="text-sm font-bold text-ink">{hotline.secondaryNumber}</p>
        )}
        <p className="text-xs text-muted">{hotline.note}</p>
      </div>

      {tel && (
        <div className={secondaryTel ? "flex gap-2" : ""}>
          <a href={tel} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 ${secondaryTel ? "min-w-0 flex-1 px-2" : "w-full"} ${callButtonClass}`}>
            <Phone aria-hidden className="size-4 shrink-0" />
            <span className="truncate">Call {hotline.dialNumber ?? hotline.number}</span>
          </a>
          {secondaryTel && hotline.secondaryNumber && (
              <a href={secondaryTel} className={`inline-flex min-h-11 min-w-0 w-full flex-1 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 ${callButtonClass}`}>
              <Phone aria-hidden className="size-4 shrink-0" />
              <span className="truncate">Call {hotline.secondaryNumber}</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
