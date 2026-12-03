'use client';

import { useState } from 'react';
import { Layers, X } from 'lucide-react';
import { URGENCY_LEVELS } from '@/lib/domain/urgency';
import { PIPELINE, STATUS_COLOR } from '@/lib/domain/status';

// Floating card inside the bottom-left corner of the map. Render it as a child of
// a `.map-wrapper` so it sits above the Leaflet panes without escaping the map.
export function MapLegend() {
  const [open, setOpen] = useState(true);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="absolute bottom-4 left-3 z-[1000] flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white/95 px-3 text-xs font-semibold text-ink shadow-card backdrop-blur-sm hover:border-crimson-border"
      >
        <Layers aria-hidden className="size-4 text-crimson" />
        Legend
      </button>
    );
  }

  return (
    <div className="absolute bottom-4 left-3 z-[1000] w-[13.5rem] rounded-2xl border border-line bg-white/95 p-3 text-xs text-slate-600 shadow-card backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-bold text-ink">Legend</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Hide legend"
          className="flex size-7 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      </div>

      <p className="mb-1 font-semibold text-slate-500">Pin fill is urgency</p>
      <ul className="mb-3 grid grid-cols-2 gap-x-2 gap-y-1">
        {URGENCY_LEVELS.map((u) => (
          <li key={u.value} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: u.color }} aria-hidden />
            {u.value}
          </li>
        ))}
      </ul>

      <p className="mb-1 font-semibold text-slate-500">Pin outline is status</p>
      <ul className="grid grid-cols-1 gap-y-1">
        {PIPELINE.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full border-2 bg-white"
              style={{ borderColor: STATUS_COLOR[s] }}
              aria-hidden
            />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
