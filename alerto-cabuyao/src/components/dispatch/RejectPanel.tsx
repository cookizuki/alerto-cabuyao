'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { rejectReport } from '@/actions/moderation';
import { PanelShell } from './PanelShell';

export function RejectPanel({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setPending(true);
    setError(null);
    const result = await rejectReport(reportId, reason);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      setConfirming(false);
      return;
    }
    router.refresh();
  }

  return (
    <PanelShell
      title="Not a valid hazard?"
      description="Close this ticket if it is a prank, a duplicate of nothing, or not a public property problem. The person who filed it can see your reason. It stops showing on the public map and feed."
    >
      <label className="block space-y-1.5">
        <span className="text-sm text-zinc-400">Reason</span>
        <textarea
          rows={3}
          value={reason}
          maxLength={300}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Checked on site. The road is intact and there is no damage."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-zinc-100">
          {error}
        </p>
      )}

      {confirming ? (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="h-12 rounded-lg border border-zinc-700 text-sm text-zinc-100 transition hover:border-zinc-500 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-zinc-100 text-sm font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Confirm and close
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={reason.trim().length < 5}
          className="h-12 w-full rounded-lg border border-zinc-700 text-sm text-zinc-100 transition hover:border-zinc-500 disabled:opacity-60"
        >
          Close as not a valid hazard
        </button>
      )}
    </PanelShell>
  );
}
