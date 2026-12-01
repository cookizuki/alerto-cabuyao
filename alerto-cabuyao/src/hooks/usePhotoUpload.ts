'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { createClient } from '@/lib/supabase/client';

const MAX_ATTEMPTS = 3;

export type UploadPhase = 'idle' | 'compressing' | 'uploading' | 'done';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const MAX_UPLOAD_ATTEMPTS = MAX_ATTEMPTS;

// bucket: 'hazard-before-photos' for citizens (folder = user id),
//         'hazard-after-photos' for admins (folder = report id).
export function usePhotoUpload(bucket: string = 'hazard-before-photos') {
  const supabase = useMemo(() => createClient(), []);
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [attempt, setAttempt] = useState(0);
  const uploaded = useRef<{ file: File; path: string } | null>(null);

  // Returns the storage path. If this exact file was already uploaded
  // (for example the database update failed afterwards), it is not uploaded twice.
  const upload = useCallback(
    async (file: File, folder: string): Promise<string> => {
      if (uploaded.current?.file === file) return uploaded.current.path;

      if (uploaded.current) {
        const old = uploaded.current.path;
        uploaded.current = null;
        void supabase.storage.from(bucket).remove([old]);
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

      const path = `${folder}/${crypto.randomUUID()}.jpg`;
      setPhase('uploading');

      for (let i = 0; i < MAX_ATTEMPTS; i++) {
        setAttempt(i + 1);
        const { error } = await supabase.storage
          .from(bucket)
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
        'The photo did not upload. Check the signal, then try again. Your answers are kept.'
      );
    },
    [supabase, bucket]
  );

  const reset = useCallback(() => {
    uploaded.current = null;
    setPhase('idle');
    setAttempt(0);
  }, []);

  return { phase, attempt, upload, reset };
}
