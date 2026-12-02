type Row = { label: string; total: number; color?: string };

export function BreakdownBars({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.total));

  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-zinc-200">{r.label}</span>
            <span className="font-mono text-zinc-50">{r.total}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-900" aria-hidden>
            <div
              className="h-full rounded-full bg-zinc-200"
              style={{ width: `${(r.total / max) * 100}%`, backgroundColor: r.color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
