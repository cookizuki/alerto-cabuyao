import { ReportForm } from '@/components/report-form/ReportForm';
import { requireRole } from '@/lib/auth/require-role';
import { createClient } from '@/lib/supabase/server';

export default async function NewReportPage() {
  const { user } = await requireRole(['citizen', 'responder', 'admin']);
  const supabase = await createClient();
  const { data: barangays } = await supabase
    .from('barangays')
    .select('id, name')
    .order('name');

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Report a hazard</h1>
        <p className="text-sm text-zinc-400">
          Broken streetlights, open drainage, potholes, fallen wires, blocked sidewalks, and
          damaged public property in Cabuyao.
        </p>
      </div>
      <ReportForm userId={user.id} barangays={barangays ?? []} />
    </div>
  );
}
