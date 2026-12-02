import type { ReportStatus } from "@/lib/types";
import { PIPELINE, STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function PipelineSteps({ status }: { status: ReportStatus }) {
  if (status === "duplicate_closed") {
    return <p className="text-xs text-muted">Merged into an earlier report.</p>;
  }

  const current = PIPELINE.indexOf(status);
  const fill = status === "resolved" ? "bg-emerald-500" : "bg-crimson";

  return (
    <ol
      className="grid grid-cols-4 gap-1.5"
      aria-label={`Stage ${current + 1} of ${PIPELINE.length}: ${STATUS_LABEL[status]}`}
    >
      {PIPELINE.map((stage, index) => (
        <li key={stage} className="space-y-1.5">
          <span className={cn("block h-1.5 rounded-full", index <= current ? fill : "bg-line")} />
          <span
            className={cn(
              "block text-[10px] font-semibold leading-tight",
              index <= current ? "text-ink" : "text-muted",
            )}
          >
            {STATUS_LABEL[stage]}
          </span>
        </li>
      ))}
    </ol>
  );
}
