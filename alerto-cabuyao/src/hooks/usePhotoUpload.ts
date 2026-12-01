'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { createClient } from '@/lib/supabase/client';

const BUCKET = 'hazard-before-photos';
const MAX_ATTEMPTS = 3;

export type UploadPhase = 'idle' | 'compressing' | 'uploading' | 'done';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const MAX_UPLOAD_ATTEMPTS = MAX_ATTEMPTS;

export function usePhotoUpload() {
  const supabase = useMemo(() => createClient(), []);
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [attempt, setAttempt] = useState(0);
  const uploaded = useRef<{ file: File; path: string } | null>(null);

  // Returns the storage path. If this exact file was already uploaded
  // (for example the report insert failed afterwards), it is not uploaded twice.
  const upload = useCallback(
    async (file: File, userId: string): Promise<string> => {
      if (uploaded.current?.file === file) return uploaded.current.path;

      if (uploaded.current) {
        // The user retook the photo. Remove the earlier unused upload, best effort.
        const old = uploaded.current.path;
        uploaded.current = null;
        void supabase.storage.from(BUCKET).remove([old]);
      }

      let compressed: File;
      try {
        setPhase('compressing');
        compressed = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
          fileType: 'image/jpeg',
          initialQuality: 0.8,
        });
      } catch {
        setPhase('idle');
        throw new Error('Could not process that photo. Retake it and try again.');
      }

      const path = `${userId}/${crypto.randomUUID()}.jpg`;
      setPhase('uploading');

      for (let i = 0; i < MAX_ATTEMPTS; i++) {
        setAttempt(i + 1);
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(path, compressed, { contentType: 'image/jpeg', upsert: false });

        // "already exists" means an earlier attempt landed even though the response was lost.
        if (!error || /already exists/i.test(error.message)) {
          uploaded.current = { file, path };
          setPhase('done');
          return path;
        }
        if (i < MAX_ATTEMPTS - 1) await sleep(1000 * 2 ** i);
      }

      setPhase('idle');
      throw new Error(
        'The photo did not upload. Check your signal, then tap Submit to try again. Your answers are kept.'
      );
    },
    [supabase]
  );

  const reset = useCallback(() => {
    uploaded.current = null;
    setPhase('idle');
    setAttempt(0);
  }, []);

  return { phase, attempt, upload, reset };
}
