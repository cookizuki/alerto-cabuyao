'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';
import { friendlyError } from '@/lib/utils/errors';
import type { ActionResult } from '@/actions/transitions';

const updateSchema = z.object({
  role: z.enum(['citizen', 'responder', 'admin']),
  barangayId: z.number().int().min(1).max(18).nullable(),
  isActive: z.boolean(),
});

export async function updateUser(userId: string, input: unknown): Promise<ActionResult> {
  const { user } = await requireRole(['admin']);
  if (!z.string().uuid().safeParse(userId).success) return { ok: false, error: 'Invalid user.' };
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Check the role, barangay, and status.' };
  const v = parsed.data;

  if (userId === user.id && (v.role !== 'admin' || !v.isActive)) {
    return { ok: false, error: 'You cannot remove your own admin access or deactivate yourself.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('profiles')
    .update({
      role: v.role,
      // Only responders carry a barangay. Null on a responder means all barangays.
      barangay_id: v.role === 'responder' ? v.barangayId : null,
      is_active: v.isActive,
    })
    .eq('id', userId)
    .select('id');

  if (error) return { ok: false, error: friendlyError(error) };
  if (!data || data.length === 0) return { ok: false, error: 'User not found.' };
  return { ok: true };
}
