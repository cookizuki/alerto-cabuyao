import { UserRow } from '@/components/dispatch/UserRow';
import { requireRole } from '@/lib/auth/require-role';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export default async function UsersPage() {
  const { user } = await requireRole(['admin']);
  const supabase = await createClient();

  const [{ data: profiles }, { data: barangays }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, role, barangay_id, is_active, created_at')
      .order('created_at', { ascending: false })
      .limit(200),
    supabase.from('barangays').select('id, name').order('name'),
  ]);

  // Emails live in auth.users, which only the secret key can read.
  const emails = new Map<string, string>();
  try {
    const { data } = await createAdminClient().auth.admin.listUsers({ page: 1, perPage: 200 });
    data?.users.forEach((u) => {
      if (u.email) emails.set(u.id, u.email);
    });
  } catch {
    // Names are enough to manage roles if the lookup fails.
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Users</h1>
        <p className="text-sm text-zinc-400">
          New accounts start as citizens. Promote a tanod or public safety responder here and
          assign their barangay. A responder with no barangay can act on all of them.
        </p>
      </div>

      <ul className="space-y-3">
        {(profiles ?? []).map((p) => (
          <UserRow
            key={p.id}
            userId={p.id}
            fullName={p.full_name}
            email={emails.get(p.id) ?? null}
            initialRole={p.role}
            initialBarangayId={p.barangay_id}
            initialActive={p.is_active}
            isSelf={p.id === user.id}
            barangays={barangays ?? []}
          />
        ))}
      </ul>
    </div>
  );
}
