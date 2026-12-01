import { getSessionProfile } from '@/lib/auth/session';

export default async function ResponderHomePage() {
  const session = await getSessionProfile();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold text-zinc-50">Field queue</h1>
      <p className="text-sm text-zinc-400">
        Signed in as {session?.profile.full_name} ({session?.profile.role}). The verification
        queue is built in Sprint 3.
      </p>
    </section>
  );
}
