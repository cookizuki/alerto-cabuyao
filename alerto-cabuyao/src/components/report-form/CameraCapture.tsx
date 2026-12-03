'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw } from 'lucide-react';

const MAX_RAW_BYTES = 20 * 1024 * 1024;

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
};

export function CameraCapture({ file, onChange, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (!picked.type.startsWith('image/')) {
      setError('That file is not an image.');
      return;
    }
    if (picked.size > MAX_RAW_BYTES) {
      setError('That photo is too large. Take a new one.');
      return;
    }
    setError(null);
    onChange(picked);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleSelect}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />

      {previewUrl ? (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Photo of the hazard you will submit"
            className="max-h-72 w-full rounded-2xl border border-line object-cover"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft text-sm font-semibold text-crimson transition-colors hover:bg-crimson-border/50 disabled:opacity-60"
          >
            <RefreshCw className="size-4" aria-hidden />
            Retake photo
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 text-center transition-colors hover:border-crimson hover:bg-crimson-soft/40 disabled:opacity-60"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-crimson-soft text-crimson">
            <Camera className="size-6" aria-hidden />
          </span>
          <span className="text-base font-semibold text-slate-800">Take a photo of the hazard</span>
          <span className="text-sm text-slate-600">Opens your camera on a phone</span>
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-crimson-dark">
          {error}
        </p>
      )}
    </div>
  );
}
