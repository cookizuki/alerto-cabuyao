import Link from 'next/link';
import { RANGES } from '@/lib/analytics/queries';
import type { RangeKey } from '@/lib/analytics/types';

export function RangeTabs({ active }: { active: RangeKey }) {
  return (
    <nav aria-label="Date range" className="flex gap-1 overflow-x-auto">
      {RANGES.map((r) => (
        <Link
          key={r.key}
          href={r.key === 'all' ? '/admin/analytics' : `/admin/analytics?range=${r.key}`}
          aria-current={r.key === active ? 'page' : undefined}
          className={`flex h-11 shrink-0 items-center rounded-lg border px-4 text-sm transition ${
            r.key === active
              ? 'border-zinc-100 bg-zinc-900 text-zinc-50'
              : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100'
          }`}
        >
          {r.label}
        </Link>
      ))}
    </nav>
  );
}
