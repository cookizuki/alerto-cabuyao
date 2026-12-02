import { Phone } from "lucide-react";
import type { Hotline } from "@/lib/types";
import { buttonClass } from "@/components/ui/Button";

export function HotlineCard({ hotline }: { hotline: Hotline }) {
  const tel = hotline.number ? `tel:${hotline.number.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-crimson">{hotline.unit}</p>
        <p
          className={
            hotline.number
              ? "text-2xl font-extrabold text-ink"
              : "text-base font-bold text-muted"
          }
        >
          {hotline.number ?? hotline.fallback}
        </p>
        <p className="text-xs text-muted">{hotline.note}</p>
      </div>
      {tel && (
        <a href={tel} className={buttonClass("soft", "w-full")}>
          <Phone aria-hidden className="size-4" />
          Call {hotline.number}
        </a>
      )}
    </div>
  );
}
