import { getSessionProfile } from '@/lib/auth/session';

export default async function NewReportPage() {
  const session = await getSessionProfile();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold text-zinc-50">New report</h1>
      <p className="text-sm text-zinc-400">
        Signed in as {session?.profile.full_name} ({session?.profile.role}). The reporting form
        is built in Sprint 2.
      </p>
    </section>
  );
}
