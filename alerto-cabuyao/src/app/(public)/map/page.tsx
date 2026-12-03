import { HazardMapView } from '@/components/map/HazardMapView';
import { MAP_COLUMNS, type MapReport } from '@/lib/domain/report-types';
import { createClient } from '@/lib/supabase/server';

export default async function PublicMapPage() {
  const supabase = await createClient();

  const [{ data: reports }, { data: barangays }] = await Promise.all([
    supabase
      .from('hazard_reports')
      .select(MAP_COLUMNS)
      .neq('status', 'Duplicate / Closed')
      .order('created_at', { ascending: false })
      .limit(1000),
    supabase.from('barangays').select('id, name').order('name'),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-extrabold text-slate-900 md:text-2xl">Live hazard map</h1>
        <p className="text-sm text-slate-600">
          Every report filed in Cabuyao, updated as the city verifies and repairs them.
        </p>
      </div>
      <HazardMapView
        initial={(reports ?? []) as unknown as MapReport[]}
        barangays={barangays ?? []}
      />
    </div>
  );
}
