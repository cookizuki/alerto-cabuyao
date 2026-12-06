'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { homeForRole, safeNextPath } from '@/lib/auth/route-access';
import {
  forgotSchema,
  resetSchema,
  signInSchema,
  signUpSchema,
} from '@/lib/validation/auth.schema';

export type AuthState = { error?: string; message?: string } | undefined;

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get('origin');
  if (origin) return origin;
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'https';
  return host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL ?? '');
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: 'Incorrect email or password.' };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Could not start your session. Try again.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    return { error: 'This account is not active. Contact your barangay or city admin.' };
  }

  redirect(safeNextPath(formData.get('next')) ?? homeForRole(profile.role));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone') ?? '',
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (formData.get('privacy') !== 'on') {
    return { error: 'Please accept the Privacy Notice to create an account.' };
  }

  const { fullName, email, phone, password } = parsed.data;
  const supabase = await createClient();
  const token = formData.get('cf-turnstile-response');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone, privacy_accepted_at: new Date().toISOString() },
      emailRedirectTo: `${await siteOrigin()}/auth/callback`,
      captchaToken: typeof token === 'string' && token ? token : undefined,
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('captcha')) {
      return { error: 'Please complete the security check and try again.' };
    }
    return { error: error.message };
  }

  // With email confirmation turned on, there is no session yet.
  if (!data.session) {
    return { message: 'Account created. Check your email to confirm it, then sign in.' };
  }
  redirect('/report/new');
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

// Same reply whether or not the email has an account, so nobody can probe for accounts.
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = forgotSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/reset-password`,
  });

  return { message: 'If that email has an account, a reset link is on its way. Check your inbox.' };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = resetSchema.safeParse({
    password: formData.get('password'),
    confirm: formData.get('confirm'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'This reset link has expired. Request a new one.' };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: 'Could not update the password. Request a new reset link.' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  redirect(profile ? homeForRole(profile.role) : '/');
}
