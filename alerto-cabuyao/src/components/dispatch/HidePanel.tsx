'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { hideReport, unhideReport } from '@/actions/moderation';
import { PanelNotice, PanelShell } from './PanelShell';

type Props = {
  reportId: string;
  isHidden: boolean;
  hiddenReason: string | null;
  photosRemoved: boolean;
};

export function HidePanel({ reportId, isHidden, hiddenReason, photosRemoved }: Props) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [removePhotos, setRemovePhotos] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function hide() {
    setPending(true);
    setError(null);
    const result = await hideReport(reportId, reason, removePhotos);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      setConfirming(false);
      router.refresh();
      return;
    }
    router.refresh();
  }

  async function restore() {
    setPending(true);
    setError(null);
    const result = await unhideReport(reportId);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  if (isHidden) {
    return (
      <PanelShell
        title="Hidden from the public"
        description="Only staff and the person who filed this report can see it."
      >
        {hiddenReason && <PanelNotice>Reason: {hiddenReason}</PanelNotice>}
        {photosRemoved && <PanelNotice>The photos were deleted and cannot be restored.</PanelNotice>}
        {error && (
          <p role="alert" className="text-sm text-zinc-100">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={restore}
          disabled={pending}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 text-sm text-zinc-100 transition hover:border-zinc-500 disabled:opacity-60"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Make visible again
        </button>
      </PanelShell>
    );
  }

  return (
    <PanelShell
      title="Hide this report"
      description="Use this when a photo or description shows a face, a plate number, a phone number, or abusive text. The report disappears from the public map, feed, and ticket page."
    >
      <label className="block space-y-1.5">
        <span className="text-sm text-zinc-400">Reason</span>
        <textarea
          rows={2}
          value={reason}
          maxLength={300}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Photo shows a vehicle plate number."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
        />
      </label>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          checked={removePhotos}
          onChange={(e) => setRemovePhotos(e.target.checked)}
          className="mt-0.5 h-5 w-5 accent-zinc-100"
        />
        <span>Also delete the photo files permanently. This cannot be undone.</span>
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
            onClick={hide}
            disabled={pending}
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-zinc-100 text-sm font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Confirm hide
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={reason.trim().length < 5}
          className="h-12 w-full rounded-lg border border-zinc-700 text-sm text-zinc-100 transition hover:border-zinc-500 disabled:opacity-60"
        >
          Hide from the public
        </button>
      )}
    </PanelShell>
  );
}
