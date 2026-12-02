import { BreakdownBars } from '@/components/analytics/BreakdownBars';
import { ExportMenu } from '@/components/analytics/ExportMenu';
import { HotspotRanking } from '@/components/analytics/HotspotRanking';
import { KpiCards } from '@/components/analytics/KpiCards';
import { RangeTabs } from '@/components/analytics/RangeTabs';
import { loadAnalytics, resolveRange } from '@/lib/analytics/queries';
import { requireRole } from '@/lib/auth/require-role';
import { CATEGORIES } from '@/lib/domain/categories';
import { URGENCY_COLOR, URGENCY_VALUES } from '@/lib/domain/urgency';

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  await requireRole(['admin']);
  const { range: rangeParam } = await searchParams;
  const range = resolveRange(rangeParam);
  const data = await loadAnalytics(range.from);

  if (data.error) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-zinc-50">Analytics</h1>
        <p className="text-sm text-zinc-400">
          The analytics queries are not available. Run{' '}
          <span className="font-mono text-zinc-200">004_analytics.sql</span> in the Supabase SQL
          Editor, then reload.
        </p>
      </div>
    );
  }

  const { kpis, hotspots, breakdown } = data;

  // Show every category and urgency, with zeros where nothing was reported.
  const categories = CATEGORIES.map((c) => ({
    kind: 'category' as const,
    label: c.value,
    total: breakdown.find((b) => b.kind === 'category' && b.label === c.value)?.total ?? 0,
  }));
  const urgencies = URGENCY_VALUES.map((u) => ({
    kind: 'urgency' as const,
    label: u,
    total: breakdown.find((b) => b.kind === 'urgency' && b.label === u)?.total ?? 0,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Analytics</h1>
        <p className="text-sm text-zinc-400">
          Merged duplicates count once. Resolution time runs from report to Resolved.
        </p>
      </div>

      <RangeTabs active={range.key} />
      <KpiCards kpis={kpis} />

      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">Barangay hotspots</h2>
        <HotspotRanking rows={hotspots} />
      </section>

      <div className="grid gap-8 sm:grid-cols-2">
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">By hazard type</h2>
          <BreakdownBars rows={categories} />
        </section>
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">By urgency</h2>
          <BreakdownBars
            rows={urgencies.map((u) => ({
              label: u.label,
              total: u.total,
              color: URGENCY_COLOR[u.label],
            }))}
          />
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">Export</h2>
        <ExportMenu
          range={range}
          kpis={kpis}
          hotspots={hotspots}
          categories={categories}
          urgencies={urgencies}
        />
      </section>
    </div>
  );
}
