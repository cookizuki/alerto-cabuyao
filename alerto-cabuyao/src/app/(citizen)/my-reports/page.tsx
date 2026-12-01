import { MyReportsList } from '@/components/tickets/MyReportsList';
import { requireRole } from '@/lib/auth/require-role';
import { MAP_COLUMNS, type MapReport } from '@/lib/domain/report-types';
import { createClient } from '@/lib/supabase/server';

export default async function MyReportsPage() {
  const { user } = await requireRole(['citizen', 'responder', 'admin']);
  const supabase = await createClient();

  const [{ data: reports }, { data: barangays }] = await Promise.all([
    supabase
      .from('hazard_reports')
      .select(MAP_COLUMNS)
      .eq('reporter_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('barangays').select('id, name').order('name'),
  ]);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">My reports</h1>
        <p className="text-sm text-zinc-400">
          Tickets you filed. Status changes show up here as soon as a responder or the city
          updates them.
        </p>
      </div>
      <MyReportsList
        initial={(reports ?? []) as unknown as MapReport[]}
        userId={user.id}
        barangays={barangays ?? []}
      />
    </div>
  );
}
