import { createClient } from '@/lib/supabase/server';
import type { BreakdownRow, HotspotRow, Kpis, Range, RangeKey } from '@/lib/analytics/types';

export const RANGES: { key: RangeKey; label: string; days: number | null }[] = [
  { key: 'all', label: 'All time', days: null },
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 90 days', days: 90 },
];

export function resolveRange(param?: string): Range {
  const found = RANGES.find((r) => r.key === param) ?? RANGES[0];
  const from = found.days ? new Date(Date.now() - found.days * 86_400_000).toISOString() : null;
  return { key: found.key, label: found.label, from };
}

const n = (v: unknown) => Number(v ?? 0);
const nn = (v: unknown) => (v == null ? null : Number(v));

export async function loadAnalytics(from: string | null) {
  const supabase = await createClient();
  const args = from ? { p_from: from } : {};

  const [kpiRes, hotspotRes, breakdownRes] = await Promise.all([
    supabase.rpc('analytics_kpis', args),
    supabase.rpc('analytics_barangay_hotspots', args),
    supabase.rpc('analytics_breakdown', args),
  ]);

  if (kpiRes.error || hotspotRes.error || breakdownRes.error) {
    return { error: true as const };
  }

  const k = (kpiRes.data as unknown as Record<string, unknown>[])[0] ?? {};
  const kpis: Kpis = {
    total_reports: n(k.total_reports),
    open_reports: n(k.open_reports),
    resolved_reports: n(k.resolved_reports),
    duplicate_reports: n(k.duplicate_reports),
    mttr_hours: nn(k.mttr_hours),
    median_hours: nn(k.median_hours),
    critical_open: n(k.critical_open),
  };

  const hotspots: HotspotRow[] = (hotspotRes.data as unknown as Record<string, unknown>[]).map((h) => ({
    barangay_id: n(h.barangay_id),
    barangay_name: String(h.barangay_name),
    total_reports: n(h.total_reports),
    open_reports: n(h.open_reports),
    resolved_reports: n(h.resolved_reports),
    critical_reports: n(h.critical_reports),
    mttr_hours: nn(h.mttr_hours),
  }));

  const breakdown: BreakdownRow[] = (breakdownRes.data as unknown as Record<string, unknown>[]).map((b) => ({
    kind: b.kind as BreakdownRow['kind'],
    label: String(b.label),
    total: n(b.total),
  }));

  return { error: false as const, kpis, hotspots, breakdown };
}
