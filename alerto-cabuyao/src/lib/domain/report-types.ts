import type { Database } from '@/types/database.types';
import { OPEN_STATUSES } from '@/lib/domain/status';

type Row = Database['public']['Tables']['hazard_reports']['Row'];

export const MAP_COLUMNS =
  'id, ticket_code, category, urgency, status, title, latitude, longitude, barangay_id, created_at, updated_at';

export type MapReport = Pick<
  Row,
  | 'id'
  | 'ticket_code'
  | 'category'
  | 'urgency'
  | 'status'
  | 'title'
  | 'latitude'
  | 'longitude'
  | 'barangay_id'
  | 'created_at'
  | 'updated_at'
>;

export type ReportFilters = {
  barangay: string;
  category: string;
  urgency: string;
  status: string;
};

export const DEFAULT_FILTERS: ReportFilters = {
  barangay: 'all',
  category: 'all',
  urgency: 'all',
  status: 'open',
};

type Filterable = Pick<MapReport, 'status' | 'barangay_id' | 'category' | 'urgency'>;

export function applyFilters<T extends Filterable>(reports: T[], f: ReportFilters): T[] {
  return reports.filter((r) => {
    // Rejected tickets never show on public maps or lists, even to staff.
    if (r.status === 'Rejected') return false;
    if (r.status === 'Duplicate / Closed' && f.status !== 'Duplicate / Closed') return false;
    if (f.barangay !== 'all' && String(r.barangay_id) !== f.barangay) return false;
    if (f.category !== 'all' && r.category !== f.category) return false;
    if (f.urgency !== 'all' && r.urgency !== f.urgency) return false;
    if (f.status === 'open') return OPEN_STATUSES.includes(r.status);
    if (f.status !== 'all' && r.status !== f.status) return false;
    return true;
  });
}
