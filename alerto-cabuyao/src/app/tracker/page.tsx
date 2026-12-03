import type { Metadata } from "next";
import { MOCK_REPORTS } from "@/lib/mock-data";
import { TrackerBoard } from "@/components/tracker/TrackerBoard";

export const metadata: Metadata = { title: "Tracker" };

export default function TrackerPage() {
  const reports = [...MOCK_REPORTS]
    .filter((r) => r.status !== "duplicate_closed")
    .sort((a, b) => a.minutesAgo - b.minutesAgo);

  return (
    <div className="space-y-6">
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
