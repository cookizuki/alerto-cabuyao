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

      <div className="flex items-center justify-between text-xs font-medium text-muted">
        <span aria-live="polite">
          Showing {visible.length} of {reports.length} reports
        </span>
        <span className="flex items-center gap-2">
          <span
            className={`size-2 rounded-full ${live ? 'bg-emerald-500' : 'bg-muted/40'}`}
            aria-hidden
          />
          {live ? 'Live' : 'Connecting'}
        </span>
      </div>

      <div className="map-wrapper overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <HazardMapClient reports={visible} />
        <MapLegend />
      </div>
    </div>
  );
}
