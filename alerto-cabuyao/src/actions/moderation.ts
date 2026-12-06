'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';
import { friendlyError } from '@/lib/utils/errors';
import type { ActionResult } from '@/actions/transitions';

const idSchema = z.string().uuid();
const reasonSchema = z
  .string()
  .trim()
  .min(5, 'Give a reason of at least 5 characters.')
  .max(300, 'Keep the reason under 300 characters.');

const STALE =
  'This ticket was changed by someone else, or you are not allowed to change it. Refresh to see the latest status.';

// Reported or Verified -> Rejected. Responders (their barangay) and admins.
// For prank reports and reports that are not a public property hazard.
export async function rejectReport(id: string, reason: string): Promise<ActionResult> {
  await requireRole(['responder', 'admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };
  const parsed = reasonSchema.safeParse(reason);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .update({ status: 'Rejected', rejection_reason: parsed.data })
    .eq('id', id)
    .in('status', ['Reported', 'Verified'])
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };
  return { ok: true };
}

// Hides a report from everyone except staff and the person who filed it.
// With removePhotos, the photo files are also deleted from storage. That cannot be undone.
export async function hideReport(
  id: string,
  reason: string,
  removePhotos: boolean
): Promise<ActionResult> {
  await requireRole(['admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };
  const parsed = reasonSchema.safeParse(reason);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();

  const { data: row } = await supabase
    .from('hazard_reports')
    .select('before_photo_url, after_photo_url')
    .eq('id', id)
    .maybeSingle();
  if (!row) return { ok: false, error: 'Ticket not found.' };

  const { data, error } = await supabase
    .from('hazard_reports')
    .update({ is_hidden: true, hidden_reason: parsed.data })
    .eq('id', id)
    .select('id');
  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };

  if (removePhotos) {
    const removals = await Promise.all([
      supabase.storage.from('hazard-before-photos').remove([row.before_photo_url]),
      row.after_photo_url
        ? supabase.storage.from('hazard-after-photos').remove([row.after_photo_url])
        : Promise.resolve({ error: null }),
    ]);
    if (removals.some((r) => r.error)) {
      return {
        ok: false,
        error: 'The report is hidden, but the photos could not be deleted. Try again from the report page.',
      };
    }
    const { error: flagError } = await supabase
      .from('hazard_reports')
      .update({ photos_removed: true })
      .eq('id', id);
    if (flagError) return { ok: false, error: friendlyError(flagError) };
  }

  return { ok: true };
}

// Makes a hidden report visible again. Deleted photos are not restored.
export async function unhideReport(id: string): Promise<ActionResult> {
  await requireRole(['admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .update({ is_hidden: false })
    .eq('id', id)
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };
  return { ok: true };
}
