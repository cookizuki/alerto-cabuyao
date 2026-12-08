"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

/**
 * Shows "Cabuyao City Live" only while the browser is online AND the realtime
 * connection to the database is up. Otherwise it says why it is not live.
 */
export function LiveIndicator({ className }: { status?: "live" | "offline"; className?: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [online, setOnline] = useState(true);
  const [connected, setConnected] = useState(false);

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

  useEffect(() => {
    const channel = supabase
      .channel("live-pill")
      .subscribe((state) => setConnected(state === "SUBSCRIBED"));
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const isLive = online && connected;
  const label = !online ? "You are offline" : connected ? "Cabuyao City Live" : "Connecting";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        isLive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-2 rounded-full", isLive ? "animate-pulse bg-emerald-500" : "bg-amber-500")}
      />
      {label}
    </span>
  );
}
