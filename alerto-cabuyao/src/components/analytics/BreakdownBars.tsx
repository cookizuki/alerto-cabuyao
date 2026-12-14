type Row = { label: string; total: number; color?: string };

export function BreakdownBars({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.total));

  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink">{r.label}</span>
            <span className="font-mono font-semibold text-ink">{r.total}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle" aria-hidden>
            <div
              className="h-full rounded-full bg-crimson"
              style={{ width: `${(r.total / max) * 100}%`, backgroundColor: r.color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
