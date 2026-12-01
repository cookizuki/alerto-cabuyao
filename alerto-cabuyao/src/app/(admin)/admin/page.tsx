import { getSessionProfile } from '@/lib/auth/session';

export default async function AdminHomePage() {
  const session = await getSessionProfile();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold text-zinc-50">Dispatch and analytics</h1>
      <p className="text-sm text-zinc-400">
        Signed in as {session?.profile.full_name} ({session?.profile.role}). The dispatch queue
        and analytics are built in Sprints 3 and 4.
      </p>
    </section>
  );
}
