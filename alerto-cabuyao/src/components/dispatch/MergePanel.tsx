'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { mergeDuplicate } from '@/actions/duplicates';
import type { NearbyDuplicate } from '@/components/report-form/DuplicateWarning';
import { PanelNotice, PanelShell } from './PanelShell';

export function MergePanel({ reportId, nearby }: { reportId: string; nearby: NearbyDuplicate[] }) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function merge(primaryId: string) {
    setPendingId(primaryId);
    setError(null);
    const result = await mergeDuplicate(primaryId, reportId);
    setPendingId(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <PanelShell
      title="Same hazard reported twice?"
      description="Open reports of the same type within 50 m. Merging closes this ticket and points it at the one you pick."
    >
      {nearby.length === 0 ? (
        <PanelNotice>No other open reports of this type within 50 m.</PanelNotice>
      ) : (
        <ul className="space-y-2">
          {nearby.map((n) => (
            <li key={n.id} className="space-y-2 rounded-xl border border-line bg-subtle p-3">
              <p className="font-mono text-xs text-muted">{n.ticket_code}</p>
              <p className="text-sm font-medium text-ink">{n.title}</p>
              <p className="text-xs text-muted">
                {Math.round(n.distance_m)} m away / {n.status} / {n.urgency} urgency
              </p>
              {confirmId === n.id ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmId(null)}
                    disabled={pendingId !== null}
                    className="h-12 rounded-xl border border-line bg-surface text-sm font-medium text-ink transition hover:border-crimson-border disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => merge(n.id)}
                    disabled={pendingId !== null}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-crimson text-sm font-bold text-white transition hover:bg-crimson-dark disabled:opacity-60"
                  >
                    {pendingId === n.id && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Confirm merge
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmId(n.id)}
                  className="h-12 w-full rounded-xl border border-line bg-surface text-sm font-medium text-ink transition hover:border-crimson-border"
                >
                  This ticket is a duplicate of {n.ticket_code}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {error}
        </p>
      )}
    </PanelShell>
  );
}
