import Link from 'next/link';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { createClient } from '@/lib/supabase/server';

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold text-zinc-50">This link has expired</h1>
        <p className="text-sm text-zinc-400">Reset links work once and expire after a short time.</p>
        <Link
          href="/forgot-password"
          className="flex h-12 items-center justify-center rounded-lg border border-zinc-700 text-base text-zinc-100 transition hover:border-zinc-500"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Choose a new password</h1>
        <p className="text-sm text-zinc-500">You will be signed in once it is saved.</p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}
