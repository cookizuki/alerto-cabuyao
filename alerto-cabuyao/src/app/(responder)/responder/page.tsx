import { QueueLiveRefresh } from '@/components/dispatch/QueueLiveRefresh';
import { QueueView } from '@/components/dispatch/QueueView';
import { requireRole } from '@/lib/auth/require-role';
import { QUEUE_COLUMNS, type QueueRow } from '@/lib/domain/queue-types';
import { createClient } from '@/lib/supabase/server';

export default async function ResponderQueuePage() {
  const { profile } = await requireRole(['responder', 'admin']);
  const supabase = await createClient();

  const [{ data: rows }, { data: barangays }] = await Promise.all([
    supabase.from('dispatch_queue').select(QUEUE_COLUMNS).limit(500),
    supabase.from('barangays').select('id, name').order('name'),
  ]);

  return (
    <div className="space-y-6">
      <QueueLiveRefresh />
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-50">Field queue</h1>
        <p className="text-sm text-zinc-400">
          Open tickets, most urgent first. Open one to verify the hazard on site or merge a duplicate.
        </p>
      </div>
      <QueueView
        rows={(rows ?? []) as unknown as QueueRow[]}
        barangays={barangays ?? []}
        basePath="/responder/verify"
        initialBarangay={profile.barangay_id ? String(profile.barangay_id) : undefined}
      />
    </div>
  );
}
