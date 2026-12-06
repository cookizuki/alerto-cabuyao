"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HazardReport, ReportStatus } from "@/lib/types";
import { PIPELINE, STATUS_LABEL, barangayLabel, formatMinutesAgo, getCategory } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/Badges";
import { PipelineSteps } from "@/components/ui/PipelineSteps";
import { cn } from "@/lib/cn";

export function TrackerBoard({ reports }: { reports: readonly HazardReport[] }) {
  const [filter, setFilter] = useState<ReportStatus | "all">("all");

  const visible = filter === "all" ? reports : reports.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filter reports by stage"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {PIPELINE.map((stage) => {
          const active = filter === stage;
          const count = reports.filter((r) => r.status === stage).length;
          return (
            <button
              key={stage}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(active ? "all" : stage)}
              className={cn(
                "min-h-11 rounded-xl border p-3 text-center transition-colors",
                active
                  ? "border-crimson bg-crimson-soft ring-2 ring-crimson/15"
                  : "border-line bg-surface hover:border-crimson-border",
              )}
            >
              <span className="block text-2xl font-extrabold text-crimson">{count}</span>
              <span className="block text-xs font-semibold text-muted">{STATUS_LABEL[stage]}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-muted">
          Showing {visible.length} of {reports.length} reports
          {filter !== "all" && ` at ${STATUS_LABEL[filter]}`}
        </p>
        {filter !== "all" && (
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="min-h-11 text-xs font-semibold text-crimson hover:underline"
          >
            Show all
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-subtle px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink">No reports at this stage yet.</p>
          <p className="mt-1 text-sm text-muted">Pick another stage or show everything.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map((report) => {
            const category = getCategory(report.category);
            return (
              <li key={report.id} className="relative space-y-3 rounded-2xl border border-line bg-surface p-4">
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
                      <p className="text-sm font-bold leading-snug text-ink">
                        {report.ticketCode ? (
                          <Link
                            href={`/reports/${report.ticketCode}`}
                            className="after:absolute after:inset-0 hover:underline focus-visible:underline"
                          >
                            {report.title}
                          </Link>
                        ) : (
                          report.title
                        )}
                      </p>
                      <p className="text-xs text-muted">
                        {barangayLabel(report.barangay)}, {formatMinutesAgo(report.minutesAgo)}
                        {report.ticketCode ? ` / ${report.ticketCode}` : ""}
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
      )}
    </div>
  );
}
