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
    <div className="mx-auto w-full max-w-[720px] space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-extrabold text-slate-900 md:text-2xl">Report a hazard</h1>
        <p className="text-sm text-slate-600">
          Broken streetlights, open drainage, potholes, fallen wires, blocked sidewalks, and
          damaged public property in Cabuyao.
        </p>
      </div>
      <ReportForm userId={user.id} barangays={barangays ?? []} />
    </div>
  );
}
