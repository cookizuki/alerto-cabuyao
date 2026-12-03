import { requireRole } from '@/lib/auth/require-role';

export default async function ResponderLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['responder', 'admin']);
  return <>{children}</>;
}
