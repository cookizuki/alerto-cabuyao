import { createClient } from '@/lib/supabase/server';
import type { NearbyDuplicate } from '@/components/report-form/DuplicateWarning';
import type { TimelineEntry } from '@/components/tickets/StatusTimeline';

export async function loadTicket(id: string) {
  const supabase = await createClient();

  const { data: report } = await supabase
    .from('hazard_reports')
    .select(
      'id, ticket_code, category, urgency, status, title, description, landmark, barangay_id, latitude, longitude, before_photo_url, after_photo_url, assigned_crew, resolution_notes, duplicate_of, rejection_reason, is_hidden, hidden_reason, photos_removed, created_at, resolved_at'
    )
    .eq('id', id)
    .maybeSingle();

  if (!report) return null;

  const canMerge = report.status === 'Reported' || report.status === 'Verified';

  const [{ data: barangay }, { data: logs }, nearbyResult] = await Promise.all([
    supabase.from('barangays').select('name').eq('id', report.barangay_id).single(),
    supabase
      .from('report_status_logs')
      .select('id, to_status, note, created_at')
      .eq('report_id', report.id)
      .order('created_at', { ascending: true }),
    canMerge && report.latitude != null && report.longitude != null
      ? supabase.rpc('check_nearby_duplicates', {
          lat: report.latitude,
          lng: report.longitude,
          category_input: report.category,
          radius_meters: 50,
        })
      : Promise.resolve({ data: [] as NearbyDuplicate[] }),
  ]);

  const nearby = ((nearbyResult.data ?? []) as NearbyDuplicate[]).filter((n) => n.id !== report.id);

  const beforeUrl = supabase.storage
    .from('hazard-before-photos')
    .getPublicUrl(report.before_photo_url).data.publicUrl;
  const afterUrl = report.after_photo_url
    ? supabase.storage.from('hazard-after-photos').getPublicUrl(report.after_photo_url).data.publicUrl
    : null;

  return {
    report,
    barangayName: barangay?.name ?? 'Cabuyao',
    logs: (logs ?? []) as TimelineEntry[],
    nearby,
    beforeUrl,
    afterUrl,
  };
}

export type TicketData = NonNullable<Awaited<ReturnType<typeof loadTicket>>>;
