import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';
import type { HazardReport } from '@/lib/types';
import { toFeedReport } from './adapter';

export const FEED_COLUMNS =
  'id, ticket_code, category, urgency, status, title, description, barangay_id, created_at';

// Works with both the server client and the browser client.
// Newest first, merged duplicates and rejected tickets left out, with confirmation
// totals and the signed-in user's own confirmations.
export async function fetchFeed(
  supabase: SupabaseClient<Database>,
  userId: string | null,
  limit = 100
): Promise<HazardReport[]> {
  const [{ data: rows }, { data: barangays }] = await Promise.all([
    supabase
      .from('hazard_reports')
      .select(FEED_COLUMNS)
      .neq('status', 'Duplicate / Closed')
      .neq('status', 'Rejected')
      .order('created_at', { ascending: false })
      .limit(limit),
    supabase.from('barangays').select('id, name'),
  ]);

  const list = rows ?? [];
  if (list.length === 0) return [];

  const ids = list.map((r) => r.id);
  const names = new Map((barangays ?? []).map((b) => [b.id, b.name]));

  const countsRes = await supabase
    .from('report_confirm_counts')
    .select('report_id, confirm_count')
    .in('report_id', ids);
  const counts = new Map(
    (countsRes.data ?? []).map((c) => [c.report_id as string, Number(c.confirm_count ?? 0)])
  );

  let mine = new Set<string>();
  if (userId) {
    const mineRes = await supabase
      .from('report_confirmations')
      .select('report_id')
      .eq('user_id', userId)
      .in('report_id', ids);
    mine = new Set((mineRes.data ?? []).map((m) => m.report_id));
  }

  return list.map((r) =>
    toFeedReport(r, names.get(r.barangay_id) ?? 'Cabuyao', counts.get(r.id) ?? 0, mine.has(r.id))
  );
}
