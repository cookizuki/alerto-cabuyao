'use client';

import { useMemo, useState } from 'react';
import { FilterBar } from '@/components/dispatch/FilterBar';
import { useRealtimeReports } from '@/hooks/useRealtimeReports';
import {
  DEFAULT_FILTERS,
  applyFilters,
  type MapReport,
  type ReportFilters,
} from '@/lib/domain/report-types';
import { HazardMapClient } from './HazardMapClient';
import { MapLegend } from './MapLegend';

type Props = {
  initial: MapReport[];
  barangays: { id: number; name: string }[];
};

export function HazardMapView({ initial, barangays }: Props) {
  const { reports, live } = useRealtimeReports(initial);
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_FILTERS);
  const visible = useMemo(() => applyFilters(reports, filters), [reports, filters]);

  return (
    <div className="space-y-4">
      <FilterBar value={filters} onChange={setFilters} barangays={barangays} />

      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-zinc-500">
        <span>
          {visible.length} of {reports.length} reports
        </span>
        <span className="flex items-center gap-2">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-400' : 'bg-zinc-600'}`}
            aria-hidden
          />
          {live ? 'Live' : 'Connecting'}
        </span>
      </div>

      <HazardMapClient reports={visible} />
      <MapLegend />
    </div>
  );
}
