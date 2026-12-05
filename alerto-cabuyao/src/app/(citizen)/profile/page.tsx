import Link from 'next/link';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { requireRole } from '@/lib/auth/require-role';
import { createClient } from '@/lib/supabase/server';

const ROLE_LABEL = { citizen: 'Citizen', responder: 'Responder', admin: 'Admin' } as const;

export default async function ProfilePage() {
  const { user, profile } = await requireRole(['citizen', 'responder', 'admin']);
  const supabase = await createClient();

  const [{ data: row }, barangay] = await Promise.all([
    supabase.from('profiles').select('phone').eq('id', user.id).single(),
    profile.barangay_id
      ? supabase.from('barangays').select('name').eq('id', profile.barangay_id).single()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">Your profile</h1>
        <p className="text-sm text-muted">Update how your name appears to staff and your contact number.</p>
      </div>

      <div className="space-y-5 rounded-3xl border border-line bg-surface p-6 shadow-card">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs font-semibold text-muted">Email</dt>
            <dd className="text-ink">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted">Role</dt>
            <dd className="text-ink">
              {ROLE_LABEL[profile.role]}
              {profile.role === 'responder' && (
                <span className="text-muted"> / {barangay.data?.name ?? 'All barangays'}</span>
              )}
            </dd>
          </div>
        </dl>

        <ProfileForm fullName={profile.full_name} phone={row?.phone ?? null} />
      </div>

      <p className="text-sm text-muted">
        To change your password, use{' '}
        <Link href="/forgot-password" className="font-semibold text-crimson hover:underline">
          Forgot your password
        </Link>
        . We will email you a link. Read the{' '}
        <Link href="/privacy" className="font-semibold text-crimson hover:underline">
          Privacy Notice
        </Link>
        .
      </p>
    </div>
  );
}
