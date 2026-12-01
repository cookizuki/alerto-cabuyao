import type { HazardCategory } from '@/lib/domain/categories';
import type { UrgencyLevel } from '@/lib/domain/urgency';
import type { ReportStatus } from '@/lib/domain/status';

// Columns of the dispatch_queue view (open tickets only, with duplicate counts).
export const QUEUE_COLUMNS =
  'id, ticket_code, category, urgency, status, barangay_id, barangay_name, title, assigned_crew, created_at, duplicate_count, age_hours';

export type QueueRow = {
  id: string;
  ticket_code: string;
  category: HazardCategory;
  urgency: UrgencyLevel;
  status: ReportStatus;
  barangay_id: number;
  barangay_name: string;
  title: string;
  assigned_crew: string | null;
  created_at: string;
  duplicate_count: number;
  age_hours: number;
};
