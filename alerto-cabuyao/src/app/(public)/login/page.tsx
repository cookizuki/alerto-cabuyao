import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoginForm } from '@/components/auth/LoginForm';
import { safeNextPath } from '@/lib/auth/route-access';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  const notice =
    error === 'inactive'
      ? 'This account is not active.'
      : error === 'link'
        ? 'That email link is invalid or has expired. Sign in, or request a new link.'
        : undefined;

  return (
    <AuthCard title="Sign in" subtitle="Use the account you registered with.">
      <LoginForm next={safeNextPath(next) ?? undefined} notice={notice} />
    </AuthCard>
  );
}
