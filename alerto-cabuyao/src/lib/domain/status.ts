import type { Database } from '@/types/database.types';

export type ReportStatus = Database['public']['Enums']['report_status'];

export const PIPELINE: ReportStatus[] = ['Reported', 'Verified', 'Crew Dispatched', 'Resolved'];

export const OPEN_STATUSES: ReportStatus[] = ['Reported', 'Verified', 'Crew Dispatched'];

// Reported stays neutral until a responder confirms the hazard.
export const STATUS_COLOR: Record<ReportStatus, string> = {
  Reported: '#a1a1aa',
  Verified: '#60a5fa',
  'Crew Dispatched': '#c084fc',
  Resolved: '#34d399',
  'Duplicate / Closed': '#71717a',
};
