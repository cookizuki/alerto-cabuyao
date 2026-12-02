export type Kpis = {
  total_reports: number;
  open_reports: number;
  resolved_reports: number;
  duplicate_reports: number;
  mttr_hours: number | null;
  median_hours: number | null;
  critical_open: number;
};

export type HotspotRow = {
  barangay_id: number;
  barangay_name: string;
  total_reports: number;
  open_reports: number;
  resolved_reports: number;
  critical_reports: number;
  mttr_hours: number | null;
};

export type BreakdownRow = { kind: 'category' | 'urgency'; label: string; total: number };

export type RangeKey = 'all' | '7d' | '30d' | '90d';

export type Range = { key: RangeKey; label: string; from: string | null };
