'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';
import { CATEGORY_VALUES } from '@/lib/domain/categories';
import { URGENCY_VALUES } from '@/lib/domain/urgency';
import { friendlyError } from '@/lib/utils/errors';

export type ActionResult = { ok: true } | { ok: false; error: string };

const idSchema = z.string().uuid();
const STALE = 'This ticket was changed by someone else, or you are not allowed to change it. Refresh to see the latest status.';


const verifySchema = z.object({
  urgency: z.enum(URGENCY_VALUES),
  category: z.enum(CATEGORY_VALUES),
});

// Reported -> Verified. Responders (their barangay) and admins. The responder may
// correct urgency and category after seeing the hazard.
export async function verifyReport(id: string, input: unknown): Promise<ActionResult> {
  await requireRole(['responder', 'admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Choose a hazard type and urgency.' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .update({ status: 'Verified', urgency: parsed.data.urgency, category: parsed.data.category })
    .eq('id', id)
    .eq('status', 'Reported')
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };
  return { ok: true };
}

const crewSchema = z
  .string()
  .trim()
  .min(2, 'Enter the crew name.')
  .max(80, 'Crew name is too long.');

// Verified -> Crew Dispatched. Admin only.
export async function dispatchCrew(id: string, crew: string): Promise<ActionResult> {
  await requireRole(['admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };
  const parsed = crewSchema.safeParse(crew);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .update({ status: 'Crew Dispatched', assigned_crew: parsed.data })
    .eq('id', id)
    .eq('status', 'Verified')
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };
  return { ok: true };
}

const notesSchema = z.string().trim().max(500, 'Keep the notes under 500 characters.');

// Crew Dispatched -> Resolved. Admin only, and only with an after-repair photo.
// The database refuses the change without one, this check just gives a clear message first.
export async function resolveReport(
  id: string,
  afterPhotoPath: string,
  notes: string
): Promise<ActionResult> {
  await requireRole(['admin']);
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Invalid ticket.' };
  if (typeof afterPhotoPath !== 'string' || !afterPhotoPath.startsWith(`${id}/`)) {
    return { ok: false, error: 'An after-repair photo is required to resolve a ticket.' };
  }
  const parsedNotes = notesSchema.safeParse(notes ?? '');
  if (!parsedNotes.success) return { ok: false, error: parsedNotes.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('hazard_reports')
    .update({
      status: 'Resolved',
      after_photo_url: afterPhotoPath,
      resolution_notes: parsedNotes.data || null,
    })
    .eq('id', id)
    .eq('status', 'Crew Dispatched')
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: STALE };
  return { ok: true };
}
