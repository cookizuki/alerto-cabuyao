import { Phone } from "lucide-react";
import type { Hotline } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";

function toTelHref(value: string) {
  return `tel:${value.replace(/[^\d+]/g, "")}`;
}

export function HotlineCard({ hotline }: { hotline: Hotline }) {
  const primaryDial = hotline.dialNumber ?? hotline.number;
  const tel = primaryDial ? toTelHref(primaryDial) : null;
  const secondaryTel = hotline.secondaryNumber ? toTelHref(hotline.secondaryNumber) : null;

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
        <div className={secondaryTel ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : ""}>
          <a href={tel} className={buttonClass("soft", "w-full")}>
            <Phone aria-hidden className="size-4 shrink-0" />
            <span className="truncate">Call {hotline.dialNumber ?? hotline.number}</span>
          </a>
          {secondaryTel && hotline.secondaryNumber && (
            <a href={secondaryTel} className={buttonClass("soft", "w-full")}>
              <Phone aria-hidden className="size-4 shrink-0" />
              <span className="truncate">Call {hotline.secondaryNumber}</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
