'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { fetchFeed } from '@/lib/reports/feed';
import type { HazardReport } from '@/lib/types';

// Keeps the home feed live. Any change to hazard_reports triggers one debounced
// re-read of the feed, so new reports and status changes show up without a reload.
export function useRealtimeFeed(initial: readonly HazardReport[], userId: string | null) {
  const supabase = useMemo(() => createClient(), []);
  const [reports, setReports] = useState<readonly HazardReport[]>(initial);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const reload = async () => {
      try {
        setReports(await fetchFeed(supabase, userId));
      } catch {
        // Keep showing the current list if the refresh fails.
      }
    };

    const channel = supabase
      .channel('feed-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hazard_reports' }, () => {
        clearTimeout(timer);
        timer = setTimeout(reload, 500);
      })
      .subscribe();

    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [supabase, userId]);

  return { reports, setReports };
}
