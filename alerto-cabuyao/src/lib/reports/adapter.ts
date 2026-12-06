import type { CategoryId, HazardReport, ReportStatus, Urgency } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import type { Database } from '@/types/database.types';

type Row = Pick<
  Database['public']['Tables']['hazard_reports']['Row'],
  'id' | 'ticket_code' | 'category' | 'urgency' | 'status' | 'title' | 'description' | 'barangay_id' | 'created_at'
>;

// Rejected tickets are never loaded into the feed. The mapping only exists so the
// table covers every status in the database.
const STATUS_ID: Record<Database['public']['Enums']['report_status'], ReportStatus> = {
  Reported: 'reported',
  Verified: 'verified',
  'Crew Dispatched': 'crew_dispatched',
  Resolved: 'resolved',
  'Duplicate / Closed': 'duplicate_closed',
  Rejected: 'duplicate_closed',
};

function categoryId(value: string): CategoryId {
  return (CATEGORIES.find((c) => c.name === value)?.id ?? 'public_property') as CategoryId;
}

// Turns a database row into the shape the feed and tracker components already use.
export function toFeedReport(
  row: Row,
  barangayName: string,
  confirmCount: number,
  confirmedByMe: boolean
): HazardReport {
  const minutesAgo = Math.max(0, Math.floor((Date.now() - new Date(row.created_at).getTime()) / 60000));
  return {
    id: row.id,
    ticketCode: row.ticket_code,
    category: categoryId(row.category),
    barangay: barangayName,
    title: row.title,
    description: row.description,
    status: STATUS_ID[row.status],
    urgency: row.urgency.toLowerCase() as Urgency,
    minutesAgo,
    confirmCount,
    confirmedByMe,
  };
}
