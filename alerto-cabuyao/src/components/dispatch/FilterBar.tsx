'use client';

import { CATEGORIES } from '@/lib/domain/categories';
import { URGENCY_LEVELS } from '@/lib/domain/urgency';
import { PIPELINE } from '@/lib/domain/status';
import type { ReportFilters } from '@/lib/domain/report-types';

const selectClass =
  'min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20';

const labelClass = 'text-xs font-semibold text-slate-600';

type Props = {
  value: ReportFilters;
  onChange: (next: ReportFilters) => void;
  barangays: { id: number; name: string }[];
  // Queues only hold open tickets, so hide the Resolved choices there.
  openOnly?: boolean;
};

export function FilterBar({ value, onChange, barangays, openOnly = false }: Props) {
  const set = (key: keyof ReportFilters) => (e: React.ChangeEvent<HTMLSelectElement>) =>
    onChange({ ...value, [key]: e.target.value });

  const statuses = openOnly ? PIPELINE.filter((s) => s !== 'Resolved') : PIPELINE;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <label className="space-y-1">
        <span className={labelClass}>Barangay</span>
        <select value={value.barangay} onChange={set('barangay')} className={selectClass}>
          <option value="all">All barangays</option>
          {barangays.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        <span className={labelClass}>Hazard type</span>
        <select value={value.category} onChange={set('category')} className={selectClass}>
          <option value="all">All types</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.value}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        <span className={labelClass}>Urgency</span>
        <select value={value.urgency} onChange={set('urgency')} className={selectClass}>
          <option value="all">All levels</option>
          {URGENCY_LEVELS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.value}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        <span className={labelClass}>Status</span>
        <select value={value.status} onChange={set('status')} className={selectClass}>
          <option value="open">All open</option>
          {!openOnly && <option value="all">Open and resolved</option>}
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
