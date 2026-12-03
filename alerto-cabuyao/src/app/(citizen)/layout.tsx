import { requireRole } from '@/lib/auth/require-role';

// The page chrome (emergency banner and navbar) comes from the root layout.
// This layout only guards the section.
export default async function CitizenLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['citizen', 'responder', 'admin']);
  return <>{children}</>;
}
