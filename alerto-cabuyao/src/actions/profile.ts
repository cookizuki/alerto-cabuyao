'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/require-role';

export type ProfileState = { error?: string; message?: string } | undefined;

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+63|0)9[0-9]{9}$/, 'Use a PH mobile number like 09171234567.')
    .or(z.literal('')),
});

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const { user } = await requireRole(['citizen', 'responder', 'admin']);

  const parsed = profileSchema.safeParse({
    fullName: formData.get('fullName'),
    phone: formData.get('phone') ?? '',
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ full_name: parsed.data.fullName, phone: parsed.data.phone || null })
    .eq('id', user.id);

  if (error) return { error: 'Could not save your changes. Try again.' };

  revalidatePath('/', 'layout');
  return { message: 'Saved.' };
}
