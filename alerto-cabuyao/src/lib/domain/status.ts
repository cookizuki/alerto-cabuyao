import type { Database } from '@/types/database.types';

export type ReportStatus = Database['public']['Enums']['report_status'];

export const PIPELINE: ReportStatus[] = ['Reported', 'Verified', 'Crew Dispatched', 'Resolved'];

export const OPEN_STATUSES: ReportStatus[] = ['Reported', 'Verified', 'Crew Dispatched'];

// Pin outlines, timeline dots and pipeline steps. Chosen to stay readable on a light map.
export const STATUS_COLOR: Record<ReportStatus, string> = {
  Reported: '#d31135',
  Verified: '#4f46e5',
  'Crew Dispatched': '#0284c7',
  Resolved: '#059669',
  'Duplicate / Closed': '#64748b',
};
