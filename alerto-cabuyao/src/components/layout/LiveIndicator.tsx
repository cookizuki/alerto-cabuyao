"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Reflects the browser's connection state. Once Supabase Realtime is wired in,
 * pass its channel status through the `status` prop to override this.
 */
export function LiveIndicator({
  status,
  className,
}: {
  status?: "live" | "offline";
  className?: string;
}) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const isLive = status ? status === "live" : online;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        isLive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-2 rounded-full", isLive ? "animate-pulse bg-emerald-500" : "bg-amber-500")}
      />
      {isLive ? "Cabuyao City Live" : "You are offline"}
    </span>
  );
}
