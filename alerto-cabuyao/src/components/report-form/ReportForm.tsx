'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Crosshair, Loader2, WifiOff } from 'lucide-react';
import { createReport } from '@/actions/reports';
import { createClient } from '@/lib/supabase/client';
import { CATEGORIES } from '@/lib/domain/categories';
import { URGENCY_LEVELS } from '@/lib/domain/urgency';
import { reportSchema, type ReportInput } from '@/lib/validation/report.schema';
import { isInsideCabuyao } from '@/lib/utils/geo';
import { useGeolocation } from '@/hooks/useGeolocation';
import { MAX_UPLOAD_ATTEMPTS, usePhotoUpload } from '@/hooks/usePhotoUpload';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { LocationPickerClient } from '@/components/map/LocationPickerClient';
import { CameraCapture } from './CameraCapture';
import { DuplicateWarning, type NearbyDuplicate } from './DuplicateWarning';
import Link from 'next/link';

const inputClass =
  'w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none';

function SectionLabel({ n, title }: { n: string; title: string }) {
  return (
    <h2 className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
      <span>{n}</span>
      <span className="h-px w-4 bg-zinc-800" aria-hidden />
      <span>{title}</span>
    </h2>
  );
}

type Props = {
  userId: string;
  barangays: { id: number; name: string }[];
};

export function ReportForm({ userId, barangays }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const online = useOnlineStatus();
  const { geo, locate } = useGeolocation();
  const photoUpload = usePhotoUpload();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReportInput>({
    resolver: zodResolver(reportSchema),
    defaultValues: { urgency: 'Moderate', title: '', description: '', landmark: '', gpsAccuracy: null },
  });

  const category = watch('category');
  const urgency = watch('urgency');
  const lat = watch('latitude');
  const lng = watch('longitude');
  const accuracy = watch('gpsAccuracy');
  const barangayId = watch('barangayId');
  const position = lat != null && lng != null ? { lat, lng } : null;
  const outside = position != null && !isInsideCabuyao(position.lat, position.lng);

  const [photo, setPhoto] = useState<File | null>(null);
  const [detected, setDetected] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<NearbyDuplicate[]>([]);
  const [dupAck, setDupAck] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const barangayTouched = useRef(false);

  // Ask for the device location once when the form opens.
  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (geo.status === 'ready' && geo.lat != null && geo.lng != null && (geo.accuracy ?? 0) <= 1000) {
      barangayTouched.current = false;
      setValue('latitude', geo.lat, { shouldValidate: true });
      setValue('longitude', geo.lng, { shouldValidate: true });
      setValue('gpsAccuracy', geo.accuracy, { shouldValidate: true });
    }
  }, [geo, setValue]);

  const handlePinChange = useCallback(
    (newLat: number, newLng: number) => {
      barangayTouched.current = false;
      setValue('latitude', newLat, { shouldValidate: true });
      setValue('longitude', newLng, { shouldValidate: true });
      setValue('gpsAccuracy', null, { shouldValidate: true });
    },
    [setValue]
  );

  // Barangay auto-detection from the pin.
  useEffect(() => {
    if (lat == null || lng == null || !isInsideCabuyao(lat, lng)) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { data } = await supabase.rpc('detect_barangay', { lat, lng });
      const row = data?.[0];
      if (cancelled || !row) return;
      setDetected(row.barangay_name);
      if (!barangayTouched.current) {
        setValue('barangayId', row.barangay_id, { shouldValidate: true });
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lat, lng, supabase, setValue]);

  // Duplicate check: open tickets of the same category within 25 m.
  useEffect(() => {
    if (lat == null || lng == null || !category || !isInsideCabuyao(lat, lng)) {
      setDuplicates([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { data, error } = await supabase.rpc('check_nearby_duplicates', {
        lat,
        lng,
        category_input: category,
        radius_meters: 25,
      });
      if (cancelled) return;
      setDupAck(false);
      setDuplicates(error ? [] : (data ?? []));
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lat, lng, category, supabase]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    if (!photo) {
      setSubmitError('Take a photo of the hazard first.');
      return;
    }
    if (duplicates.length > 0 && !dupAck) {
      setSubmitError('Confirm that this is a different hazard from the nearby reports.');
      return;
    }
    try {
      const path = await photoUpload.upload(photo, userId);
      setSending(true);
      const result = await createReport(values, path);
      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }
      setTicketCode(result.ticketCode);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setSending(false);
    }
  });

  function startAnother() {
    reset();
    setPhoto(null);
    setDuplicates([]);
    setDupAck(false);
    setDetected(null);
    setSubmitError(null);
    setTicketCode(null);
    barangayTouched.current = false;
    photoUpload.reset();
    locate();
  }

  const busy = sending || photoUpload.phase === 'compressing' || photoUpload.phase === 'uploading';
  const buttonLabel =
    photoUpload.phase === 'compressing'
      ? 'Preparing photo'
      : photoUpload.phase === 'uploading'
        ? `Uploading photo (try ${photoUpload.attempt} of ${MAX_UPLOAD_ATTEMPTS})`
        : sending
          ? 'Sending report'
          : 'Submit report';

  if (ticketCode) {
    return (
      <div className="space-y-5 rounded-lg border border-zinc-800 bg-zinc-950 p-5">
        <CheckCircle2 className="h-8 w-8 text-zinc-100" aria-hidden />
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-zinc-50">Report received</h2>
          <p className="text-sm text-zinc-400">
            Your ticket number is{' '}
            <span className="font-mono text-zinc-100">{ticketCode}</span>. A responder will
            verify it on site, then the city engineering office schedules a crew.
          </p>
        </div>
        <Link
          href={`/reports/${ticketCode}`}
          className="flex h-12 w-full items-center justify-center rounded-lg border border-zinc-700 text-base text-zinc-100 transition hover:border-zinc-500"
        >
          View this ticket
        </Link>
        <button
          type="button"
          onClick={startAnother}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-zinc-100 text-base font-medium text-zinc-950 transition hover:bg-white"
        >
          Report another hazard
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      {!online && (
        <p className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
          You are offline. Your answers stay on this screen until the connection is back.
        </p>
      )}

      <section className="space-y-3">
        <SectionLabel n="01" title="Photo" />
        <CameraCapture file={photo} onChange={setPhoto} disabled={busy} />
      </section>

      <section className="space-y-3">
        <SectionLabel n="02" title="Location" />
        <LocationPickerClient position={position} accuracy={accuracy ?? null} onChange={handlePinChange} />

        <button
          type="button"
          onClick={locate}
          disabled={geo.status === 'locating'}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 text-sm text-zinc-100 transition hover:border-zinc-500 disabled:opacity-60"
        >
          {geo.status === 'locating' ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Crosshair className="h-4 w-4" aria-hidden />
          )}
          {geo.status === 'locating' ? 'Finding your location' : 'Use my current location'}
        </button>

        <p className="text-sm text-zinc-400" aria-live="polite">
          {geo.status === 'denied' &&
            'Location permission is off. Tap the map to place the pin instead.'}
          {geo.status === 'unavailable' &&
            'Your device could not get a location. Tap the map to place the pin.'}
          {geo.status === 'timeout' &&
            'Getting a location took too long. Try again, or tap the map to place the pin.'}
          {geo.status === 'idle' && 'Tap the map to place the pin.'}
          {geo.status === 'ready' && (geo.accuracy ?? 0) > 1000 &&
            'Your device only gave a rough location. Tap the map to place the pin.'}
          {accuracy != null && accuracy <= 50 && `GPS accurate to about ${accuracy} m. Drag the pin if it is off.`}
          {accuracy != null && accuracy > 50 &&
            `GPS is only accurate to about ${accuracy} m here. Drag the pin onto the exact spot.`}
          {accuracy == null && position && geo.status !== 'locating' && 'Pin placed by hand. Drag it to adjust.'}
        </p>
        {(errors.latitude || errors.longitude || outside) && (
          <p role="alert" className="text-sm text-zinc-100">
            {outside ? 'That pin is outside Cabuyao City.' : 'Place the pin on the map.'}
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="barangay" className="text-sm text-zinc-400">
            Barangay
          </label>
          <select
            id="barangay"
            value={barangayId ?? ''}
            onChange={(e) => {
              barangayTouched.current = true;
              setValue('barangayId', Number(e.target.value), { shouldValidate: true });
            }}
            className={`${inputClass} h-12`}
          >
            <option value="" disabled>
              Choose a barangay
            </option>
            {barangays.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          {detected && <p className="text-xs text-zinc-500">Nearest to the pin: {detected}</p>}
          {errors.barangayId && <p role="alert" className="text-sm text-zinc-100">Choose a barangay.</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="landmark" className="text-sm text-zinc-400">
            Nearby landmark (optional)
          </label>
          <input
            id="landmark"
            {...register('landmark')}
            placeholder="In front of the barangay hall"
            className={`${inputClass} h-12`}
          />
          {errors.landmark && <p role="alert" className="text-sm text-zinc-100">{errors.landmark.message}</p>}
        </div>
      </section>

      <section className="space-y-3">
        <SectionLabel n="03" title="Hazard type" />
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Hazard type">
          {CATEGORIES.map(({ value, hint, icon: Icon }) => {
            const selected = category === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setValue('category', value, { shouldValidate: true })}
                className={`flex min-h-24 flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition ${
                  selected
                    ? 'border-zinc-100 bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
                }`}
              >
                <Icon className="h-5 w-5 text-zinc-100" aria-hidden />
                <span className="text-sm font-medium text-zinc-100">{value}</span>
                <span className="text-xs text-zinc-500">{hint}</span>
              </button>
            );
          })}
        </div>
        {errors.category && <p role="alert" className="text-sm text-zinc-100">Pick a hazard type.</p>}
      </section>

      <section className="space-y-3">
        <SectionLabel n="04" title="Urgency" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Urgency">
          {URGENCY_LEVELS.map(({ value, hint, dot }) => {
            const selected = urgency === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setValue('urgency', value, { shouldValidate: true })}
                className={`flex min-h-16 flex-col items-start gap-1 rounded-lg border p-3 text-left transition ${
                  selected
                    ? 'border-zinc-100 bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                  <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden />
                  {value}
                </span>
                <span className="text-xs text-zinc-500">{hint}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <SectionLabel n="05" title="Details" />
        <div className="space-y-1.5">
          <label htmlFor="title" className="text-sm text-zinc-400">
            Short title
          </label>
          <input
            id="title"
            {...register('title')}
            placeholder="Open manhole beside the highway"
            className={`${inputClass} h-12`}
          />
          {errors.title && <p role="alert" className="text-sm text-zinc-100">{errors.title.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="description" className="text-sm text-zinc-400">
            What did you see?
          </label>
          <textarea
            id="description"
            rows={4}
            {...register('description')}
            placeholder="Describe the damage and who it could hurt. Do not include names or phone numbers."
            className={`${inputClass} py-3`}
          />
          {errors.description && (
            <p role="alert" className="text-sm text-zinc-100">{errors.description.message}</p>
          )}
        </div>
      </section>

      <DuplicateWarning duplicates={duplicates} acknowledged={dupAck} onAcknowledge={setDupAck} />

      {submitError && (
        <p role="alert" className="rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-100">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !online}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 text-base font-medium text-zinc-950 transition hover:bg-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {buttonLabel}
      </button>
    </form>
  );
}
