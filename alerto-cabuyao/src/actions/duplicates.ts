'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';
import { friendlyError } from '@/lib/utils/errors';
import type { ActionResult } from '@/actions/transitions';

const idSchema = z.string().uuid();

// Closes `duplicateId` as a duplicate of `primaryId` through the link_duplicate RPC.
export async function mergeDuplicate(
  primaryId: string,
  duplicateId: string,
  note?: string
): Promise<ActionResult> {
  await requireRole(['responder', 'admin']);
  if (!idSchema.safeParse(primaryId).success || !idSchema.safeParse(duplicateId).success) {
    return { ok: false, error: 'Invalid ticket.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('link_duplicate', {
    primary_id: primaryId,
    duplicate_id: duplicateId,
    note: note?.trim() ? note.trim().slice(0, 300) : undefined,
  });

  if (error) return { ok: false, error: friendlyError(error) };
  return { ok: true };
}
