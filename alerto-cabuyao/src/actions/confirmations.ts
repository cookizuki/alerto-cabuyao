'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';

export type ConfirmResult =
  | { ok: true; confirmed: boolean; count: number }
  | { ok: false; error: string };

const idSchema = z.string().uuid();

// Adds or removes the signed-in user's confirmation on a report.
// A confirmation is a community signal only. It never changes status or urgency.
export async function toggleConfirmation(reportId: string): Promise<ConfirmResult> {
  const { user } = await requireRole(['citizen', 'responder', 'admin']);
  if (!idSchema.safeParse(reportId).success) return { ok: false, error: 'Invalid report.' };

  const supabase = await createClient();

  const { data: existing, error: lookupError } = await supabase
    .from('report_confirmations')
    .select('report_id')
    .eq('report_id', reportId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (lookupError) return { ok: false, error: 'Could not save your confirmation. Try again.' };

  if (existing) {
    const { error } = await supabase
      .from('report_confirmations')
      .delete()
      .eq('report_id', reportId)
      .eq('user_id', user.id);
    if (error) return { ok: false, error: 'Could not remove your confirmation. Try again.' };
  } else {
    const { error } = await supabase
      .from('report_confirmations')
      .insert({ report_id: reportId, user_id: user.id });
    if (error) {
      return {
        ok: false,
        error:
          error.code === '42501'
            ? "You can't confirm this report. It may be your own, or it is already closed."
            : 'Could not save your confirmation. Try again.',
      };
    }
  }

  const { data: total } = await supabase
    .from('report_confirm_counts')
    .select('confirm_count')
    .eq('report_id', reportId)
    .maybeSingle();

  return { ok: true, confirmed: !existing, count: Number(total?.confirm_count ?? 0) };
}
