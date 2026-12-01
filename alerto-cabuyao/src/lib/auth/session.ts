import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

// One lookup per request, shared by layouts and pages.
export const getSessionProfile = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, barangay_id, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active) return null;
  return { user, profile };
});
