import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { HazardReport } from "@/lib/types";
import { barangayLabel, formatMinutesAgo, getCategory } from "@/lib/constants";
import { StatusBadge, UrgencyBadge } from "@/components/ui/Badges";
import { ConfirmButton } from "./ConfirmButton";

export function ReportCard({
  report,
  onToggleConfirm,
}: {
  report: HazardReport;
  onToggleConfirm: (id: string) => void;
}) {
  const category = getCategory(report.category);

  return (
    <article className="relative flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson-border hover:shadow-md">
      <div className="flex items-start gap-3">
        <Image
          src={category.icon}
          alt=""
          width={80}
          height={80}
          className="mt-0.5 size-10 shrink-0 object-contain"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <p className="flex flex-wrap items-center gap-x-2 text-xs">
              <span className="font-bold text-crimson">{barangayLabel(report.barangay)}</span>
              <span className="flex items-center gap-1 text-muted">
                <Clock aria-hidden className="size-3" />
                {formatMinutesAgo(report.minutesAgo)}
              </span>
            </p>
            <StatusBadge status={report.status} />
          </div>
          <h3 className="mt-1 text-sm font-bold leading-snug text-ink">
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
          </h3>
          {report.ticketCode && (
            <p className="mt-0.5 font-mono text-[11px] text-muted">{report.ticketCode}</p>
          )}
          <p className="mt-1 text-xs leading-relaxed text-muted">{report.description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted">{category.name}</span>
          <UrgencyBadge urgency={report.urgency} />
        </div>
        <div className="relative z-10">
          <ConfirmButton
            count={report.confirmCount}
            confirmed={report.confirmedByMe}
            onToggle={() => onToggleConfirm(report.id)}
          />
        </div>
      </div>
    </article>
  );
}
