import { AppHeader } from '@/components/layout/AppHeader';
import { requireRole } from '@/lib/auth/require-role';

export default async function ResponderLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole(['responder', 'admin']);
  return (
    <>
      <AppHeader fullName={profile.full_name} role={profile.role} />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
