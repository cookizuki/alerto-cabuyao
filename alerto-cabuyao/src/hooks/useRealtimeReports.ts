'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { MAP_COLUMNS, type MapReport } from '@/lib/domain/report-types';

// Keeps a list of reports live. The change payload only tells us which row changed.
// We then re-read that row, because generated columns (latitude, longitude) are not
// guaranteed to be present in realtime payloads.
export function useRealtimeReports(initial: MapReport[], options?: { reporterId?: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [reports, setReports] = useState<MapReport[]>(initial);
  const [live, setLive] = useState(false);
  const reporterId = options?.reporterId;

  useEffect(() => {
    async function refreshRow(id: string) {
      const { data } = await supabase
        .from('hazard_reports')
        .select(MAP_COLUMNS)
        .eq('id', id)
        .single();
      if (!data) return;
      const row = data as unknown as MapReport;
      setReports((prev) => [row, ...prev.filter((r) => r.id !== row.id)]);
    }

    const channel = supabase
      .channel(reporterId ? `reports-${reporterId}` : 'reports-public')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'hazard_reports',
          ...(reporterId ? { filter: `reporter_id=eq.${reporterId}` } : {}),
        },
        (payload) => {
          const id = (payload.new as { id?: string }).id;
          if (id) void refreshRow(id);
        }
      )
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, reporterId]);

  return { reports, live };
}
