import { PIPELINE, STATUS_COLOR, type ReportStatus } from '@/lib/domain/status';

export function StatusPipeline({ status }: { status: ReportStatus }) {
  if (status === 'Duplicate / Closed') {
    return (
      <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
        This ticket was merged into another report of the same hazard.
      </p>
    );
  }

  if (status === 'Rejected') {
    return (
      <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
        This report was closed because it is not a valid hazard report.
      </p>
    );
  }

  const current = PIPELINE.indexOf(status);

  return (
    <ol className="grid grid-cols-4 gap-1" aria-label="Repair progress">
      {PIPELINE.map((step, i) => {
        const reached = i <= current;
        const color = reached ? STATUS_COLOR[step] : undefined;
        return (
          <li key={step} className="space-y-2" aria-current={i === current ? 'step' : undefined}>
            <div className="flex items-center">
              <span
                className={`h-3 w-3 shrink-0 rounded-full border ${
                  reached ? 'border-transparent' : 'border-zinc-700 bg-zinc-950'
                }`}
                style={color ? { backgroundColor: color } : undefined}
                aria-hidden
              />
              <span
                className={`ml-1 h-px flex-1 ${i === PIPELINE.length - 1 ? 'opacity-0' : ''} ${
                  i < current ? '' : 'bg-zinc-800'
                }`}
                style={i < current ? { backgroundColor: STATUS_COLOR[PIPELINE[i + 1]] } : undefined}
                aria-hidden
              />
            </div>
            <p className={`text-xs leading-tight ${reached ? 'text-zinc-100' : 'text-zinc-600'}`}>
              {step}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
