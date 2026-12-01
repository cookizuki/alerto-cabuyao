'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { resolveReport } from '@/actions/transitions';
import { CameraCapture } from '@/components/report-form/CameraCapture';
import { MAX_UPLOAD_ATTEMPTS, usePhotoUpload } from '@/hooks/usePhotoUpload';
import { PanelShell } from './PanelShell';

export function ResolvePanel({ reportId }: { reportId: string }) {
  const router = useRouter();
  const photoUpload = usePhotoUpload('hazard-after-photos');
  const [photo, setPhoto] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = sending || photoUpload.phase === 'compressing' || photoUpload.phase === 'uploading';
  const label =
    photoUpload.phase === 'compressing'
      ? 'Preparing photo'
      : photoUpload.phase === 'uploading'
        ? `Uploading photo (try ${photoUpload.attempt} of ${MAX_UPLOAD_ATTEMPTS})`
        : sending
          ? 'Resolving ticket'
          : 'Mark as resolved';

  async function submit() {
    if (!photo) return;
    setError(null);
    try {
      const path = await photoUpload.upload(photo, reportId);
      setSending(true);
      const result = await resolveReport(reportId, path, notes);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <PanelShell
      title="Resolve with after-repair photo"
      description="A photo of the finished repair is required. It is shown next to the original photo on the public ticket."
    >
      <CameraCapture file={photo} onChange={setPhoto} disabled={busy} />

      <label className="block space-y-1.5">
        <span className="text-sm text-zinc-400">Repair notes (optional)</span>
        <textarea
          rows={3}
          value={notes}
          maxLength={500}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Replaced the manhole cover and resurfaced the edge."
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-zinc-100">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={busy || !photo}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 text-base font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {label}
      </button>
      {!photo && <p className="text-xs text-zinc-500">Add the after-repair photo to enable this button.</p>}
    </PanelShell>
  );
}
