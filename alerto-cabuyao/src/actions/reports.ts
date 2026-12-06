'use server';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';
import { reportSchema } from '@/lib/validation/report.schema';
import { isInsideCabuyao } from '@/lib/utils/geo';

export type CreateReportResult =
  | { ok: true; ticketCode: string }
  | { ok: false; error: string };

export async function createReport(input: unknown, photoPath: string): Promise<CreateReportResult> {
  const { user } = await requireRole(['citizen', 'responder', 'admin']);

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;

  if (!isInsideCabuyao(v.latitude, v.longitude)) {
    return { ok: false, error: 'That pin is outside Cabuyao City.' };
  }
  if (typeof photoPath !== 'string' || !photoPath.startsWith(`${user.id}/`)) {
    return { ok: false, error: 'The photo is missing or invalid. Retake it and try again.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .insert({
      reporter_id: user.id,
      barangay_id: v.barangayId,
      category: v.category,
      urgency: v.urgency,
      title: v.title,
      description: v.description,
      landmark: v.landmark ? v.landmark : null,
      location: `SRID=4326;POINT(${v.longitude} ${v.latitude})`,
      gps_accuracy_m: v.gpsAccuracy,
      before_photo_url: photoPath,
    })
    .select('ticket_code')
    .single();
  
  if (error?.message.startsWith('Report limit reached')) {
    return { ok: false, error: error.message };
  }
  
  if (error || !data) {
    return {
      ok: false,
      error: 'Could not submit the report. Your answers are kept, so tap Submit to try again.',
    };
  }
  return { ok: true, ticketCode: data.ticket_code };
}
