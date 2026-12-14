"use client";

import { ThumbsUp } from "lucide-react";
import { cn } from "@/lib/cn";

export function ConfirmButton({
  count,
  confirmed,
  onToggle,
}: {
  count: number;
  confirmed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={confirmed}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-[color,background-color,border-color,transform] active:scale-[0.96] md:min-h-9",
        confirmed
          ? "border-crimson-border bg-crimson-soft text-crimson"
          : "border-line bg-subtle text-muted hover:border-crimson-border hover:text-crimson",
      )}
    >
      <ThumbsUp aria-hidden className="size-3.5" fill={confirmed ? "currentColor" : "none"} />
      {confirmed ? "Confirmed" : "Confirm"} ({count})
    </button>
  );
}
