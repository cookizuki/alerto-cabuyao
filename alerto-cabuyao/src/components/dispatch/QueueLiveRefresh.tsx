'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';

// Re-reads the queue whenever any report changes.
export function QueueLiveRefresh() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const channel = supabase
      .channel('queue-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hazard_reports' }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => router.refresh(), 400);
      })
      .subscribe();

    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [supabase, router]);

  return null;
}
