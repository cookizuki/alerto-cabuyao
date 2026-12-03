import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/AuthCard';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { authButtonClass } from '@/components/auth/styles';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Choose a new password' };

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AuthCard
        title="This link has expired"
        subtitle="Reset links work once and expire after a short time."
      >
        <Link href="/forgot-password" className={authButtonClass}>
          Request a new link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" subtitle="You will be signed in once it is saved.">
      <ResetPasswordForm />
    </AuthCard>
  );
}
