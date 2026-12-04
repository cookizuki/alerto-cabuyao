import type { Metadata } from "next";
import { QueueLiveRefresh } from "@/components/dispatch/QueueLiveRefresh";
import { TrackerBoard } from "@/components/tracker/TrackerBoard";
import { getSessionProfile } from "@/lib/auth/session";
import { fetchFeed } from "@/lib/reports/feed";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tracker" };

export default async function TrackerPage() {
  const session = await getSessionProfile();
  const supabase = await createClient();
  const feed = await fetchFeed(supabase, session?.user.id ?? null, 200);
  const reports = feed
    .filter((r) => r.status !== "duplicate_closed")
    .sort((a, b) => a.minutesAgo - b.minutesAgo);

  return (
    <div className="space-y-6">
      <QueueLiveRefresh />
      <div>
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">Community status tracker</h1>
        <p className="mt-1 text-sm text-muted">
          Where each report stands in the repair process. Tap a stage to filter the list.
        </p>
      </div>
      <TrackerBoard reports={reports} />
    </div>
  );
}
