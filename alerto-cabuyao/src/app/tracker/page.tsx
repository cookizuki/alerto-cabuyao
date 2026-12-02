import type { Metadata } from "next";
import Image from "next/image";
import { MOCK_REPORTS } from "@/lib/mock-data";
import { PIPELINE, STATUS_LABEL, barangayLabel, formatMinutesAgo, getCategory } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/Badges";
import { PipelineSteps } from "@/components/ui/PipelineSteps";

export const metadata: Metadata = { title: "Tracker" };

export default function TrackerPage() {
  const reports = [...MOCK_REPORTS]
    .filter((r) => r.status !== "duplicate_closed")
    .sort((a, b) => a.minutesAgo - b.minutesAgo);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">Community status tracker</h1>
        <p className="mt-1 text-sm text-muted">Where each report stands in the repair process.</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PIPELINE.map((stage) => (
          <div key={stage} className="rounded-xl border border-line bg-surface p-3 text-center">
            <dd className="text-2xl font-extrabold text-crimson">
              {reports.filter((r) => r.status === stage).length}
            </dd>
            <dt className="text-xs font-semibold text-muted">{STATUS_LABEL[stage]}</dt>
          </div>
        ))}
      </dl>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {reports.map((report) => {
          const category = getCategory(report.category);
          return (
            <li key={report.id} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <Image
                    src={category.icon}
                    alt=""
                    width={80}
                    height={80}
                    className="size-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-snug text-ink">{report.title}</p>
                    <p className="text-xs text-muted">
                      {barangayLabel(report.barangay)}, {formatMinutesAgo(report.minutesAgo)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={report.status} />
              </div>
              <PipelineSteps status={report.status} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
