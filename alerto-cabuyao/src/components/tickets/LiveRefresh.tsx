'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';

// Re-renders the ticket page when its row or its status log changes.
export function LiveRefresh({ reportId }: { reportId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 300);
    };

    const channel = supabase
      .channel(`ticket-${reportId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hazard_reports', filter: `id=eq.${reportId}` },
        refresh
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'report_status_logs',
          filter: `report_id=eq.${reportId}`,
        },
        refresh
      )
      .subscribe();

    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [supabase, router, reportId]);

  return null;
}
