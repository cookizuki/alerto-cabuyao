import { URGENCY_LEVELS } from '@/lib/domain/urgency';
import { PIPELINE, STATUS_COLOR } from '@/lib/domain/status';

export function MapLegend() {
  return (
    <div className="grid gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400 sm:grid-cols-2">
      <div className="space-y-2">
        <p className="font-mono uppercase tracking-widest text-zinc-500">Pin fill is urgency</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {URGENCY_LEVELS.map((u) => (
            <li key={u.value} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: u.color }} aria-hidden />
              {u.value}
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2">
        <p className="font-mono uppercase tracking-widest text-zinc-500">Pin outline is status</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {PIPELINE.map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border-2 bg-zinc-950"
                style={{ borderColor: STATUS_COLOR[s] }}
                aria-hidden
              />
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
