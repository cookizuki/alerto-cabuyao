import { LoginForm } from '@/components/auth/LoginForm';
import { safeNextPath } from '@/lib/auth/route-access';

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
    <div className="mx-auto max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Sign in</h1>
        <p className="text-sm text-zinc-500">Use the account you registered with.</p>
      </div>
      <LoginForm next={safeNextPath(next) ?? undefined} notice={notice} />
    </div>
  );
}
