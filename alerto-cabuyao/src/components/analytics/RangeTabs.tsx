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
          className={`flex h-11 shrink-0 items-center rounded-xl border px-4 text-sm font-medium transition ${
            r.key === active
              ? 'border-crimson bg-crimson text-white'
              : 'border-line bg-surface text-muted hover:border-crimson-border hover:text-ink'
          }`}
        >
          {r.label}
        </Link>
      ))}
    </nav>
  );
}
