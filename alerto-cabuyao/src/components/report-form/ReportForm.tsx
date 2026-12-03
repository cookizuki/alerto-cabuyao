'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Crosshair, Loader2, WifiOff } from 'lucide-react';
import { createReport } from '@/actions/reports';
import { createClient } from '@/lib/supabase/client';
import { CATEGORIES } from '@/lib/domain/categories';
import { URGENCY_LEVELS } from '@/lib/domain/urgency';
import { reportSchema, type ReportInput } from '@/lib/validation/report.schema';
import { isInsideCabuyao } from '@/lib/utils/geo';
import { cn } from '@/lib/cn';
import { useGeolocation } from '@/hooks/useGeolocation';
import { MAX_UPLOAD_ATTEMPTS, usePhotoUpload } from '@/hooks/usePhotoUpload';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { LocationPickerClient } from '@/components/map/LocationPickerClient';
import { CameraCapture } from './CameraCapture';
import { DuplicateWarning, type NearbyDuplicate } from './DuplicateWarning';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-crimson focus:outline-none focus:ring-2 focus:ring-crimson/20';

const labelClass = 'text-sm font-semibold text-slate-700';
const errorClass = 'text-sm font-medium text-crimson-dark';

function StepCard({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="flex items-center gap-3 text-base font-bold text-slate-900">
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-crimson text-xs font-bold text-white"
        >
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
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
  const title = watch('title');
  const description = watch('description');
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

  // What is still missing before the submit button turns on.
  const missing: string[] = [];
  if (!photo) missing.push('a photo');
  if (!position || outside) missing.push('a pin inside Cabuyao');
  if (!barangayId) missing.push('a barangay');
  if (!category) missing.push('a hazard type');
  if ((title ?? '').trim().length < 5) missing.push('a title');
  if ((description ?? '').trim().length < 10) missing.push('a few details');
  if (duplicates.length > 0 && !dupAck) missing.push('your answer on the nearby report');
  const ready = missing.length === 0;

  const busy = sending || photoUpload.phase === 'compressing' || photoUpload.phase === 'uploading';
  const blocked = !ready || !online;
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
      <div className="space-y-5 rounded-3xl border border-line bg-surface p-6 text-center shadow-card sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 className="size-8 text-emerald-600" aria-hidden />
        </span>
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900">Report received</h2>
          <p className="text-sm text-slate-600">
            Your ticket number is <span className="font-mono font-bold text-slate-900">{ticketCode}</span>.
            A responder will verify it on site, then the city engineering office schedules a crew.
          </p>
        </div>
        <div className="space-y-3">
          <Link
            href={`/reports/${ticketCode}`}
            className="flex min-h-12 w-full items-center justify-center rounded-xl border border-crimson-border bg-crimson-soft text-base font-semibold text-crimson transition-colors hover:bg-crimson-border/50"
          >
            View this ticket
          </Link>
          <button
            type="button"
            onClick={startAnother}
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-crimson text-base font-bold text-white shadow-sm transition-colors hover:bg-crimson-dark"
          >
            Report another hazard
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full space-y-5" noValidate>
      {!online && (
        <p className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          <WifiOff className="size-4 shrink-0" aria-hidden />
          You are offline. Your answers stay on this screen until the connection is back.
        </p>
      )}

      <StepCard n="1" title="Photo">
        <CameraCapture file={photo} onChange={setPhoto} disabled={busy} />
      </StepCard>

      <StepCard n="2" title="Location">
        <div className="map-wrapper overflow-hidden rounded-2xl border border-line">
          <LocationPickerClient position={position} accuracy={accuracy ?? null} onChange={handlePinChange} />
        </div>

        <button
          type="button"
          onClick={locate}
          disabled={geo.status === 'locating'}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-crimson-border bg-crimson-soft text-sm font-semibold text-crimson transition-colors hover:bg-crimson-border/50 disabled:opacity-60"
        >
          {geo.status === 'locating' ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Crosshair className="size-4" aria-hidden />
          )}
          {geo.status === 'locating' ? 'Finding your location' : 'Use my current location'}
        </button>

        <p className="text-sm text-slate-600" aria-live="polite">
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
          <p role="alert" className={errorClass}>
            {outside ? 'That pin is outside Cabuyao City.' : 'Place the pin on the map.'}
          </p>
        )}

        <div className="space-y-1.5">
          <label htmlFor="barangay" className={labelClass}>
            Barangay
          </label>
          <select
            id="barangay"
            value={barangayId ?? ''}
            onChange={(e) => {
              barangayTouched.current = true;
              setValue('barangayId', Number(e.target.value), { shouldValidate: true });
            }}
            className={`${inputClass} min-h-12`}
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
          {detected && <p className="text-xs text-slate-600">Nearest to the pin: {detected}</p>}
          {errors.barangayId && <p role="alert" className={errorClass}>Choose a barangay.</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="landmark" className={labelClass}>
            Nearby landmark (optional)
          </label>
          <input
            id="landmark"
            {...register('landmark')}
            placeholder="In front of the barangay hall"
            className={`${inputClass} min-h-12`}
          />
          {errors.landmark && <p role="alert" className={errorClass}>{errors.landmark.message}</p>}
        </div>
      </StepCard>

      <StepCard n="3" title="Hazard type">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Hazard type">
          {CATEGORIES.map(({ value, hint, image }) => {
            const selected = category === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setValue('category', value, { shouldValidate: true })}
                className={cn(
                  'flex min-h-28 flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-colors',
                  selected
                    ? 'border-crimson bg-crimson-soft ring-2 ring-crimson/15'
                    : 'border-line bg-surface hover:border-crimson-border hover:bg-crimson-soft/40'
                )}
              >
                <Image src={image} alt="" width={96} height={96} className="size-10 object-contain" />
                <span className="text-sm font-bold text-slate-900">{value}</span>
                <span className="text-xs text-slate-600">{hint}</span>
              </button>
            );
          })}
        </div>
        {errors.category && <p role="alert" className={errorClass}>Pick a hazard type.</p>}
      </StepCard>

      <StepCard n="4" title="Urgency">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Urgency">
          {URGENCY_LEVELS.map(({ value, hint, dot, edge, tint }) => {
            const selected = urgency === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setValue('urgency', value, { shouldValidate: true })}
                className={cn(
                  'flex min-h-20 flex-col items-start gap-1 rounded-2xl border border-l-4 p-3 text-left transition-colors',
                  edge,
                  selected ? tint : 'border-line bg-surface hover:bg-subtle'
                )}
              >
                <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className={cn('size-2.5 rounded-full', dot)} aria-hidden />
                  {value}
                </span>
                <span className="text-xs text-slate-600">{hint}</span>
              </button>
            );
          })}
        </div>
      </StepCard>

      <StepCard n="5" title="Details">
        <div className="space-y-1.5">
          <label htmlFor="title" className={labelClass}>
            Short title
          </label>
          <input
            id="title"
            {...register('title')}
            placeholder="Open manhole beside the highway"
            className={`${inputClass} min-h-12`}
          />
          {errors.title && <p role="alert" className={errorClass}>{errors.title.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="description" className={labelClass}>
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
            <p role="alert" className={errorClass}>{errors.description.message}</p>
          )}
        </div>
      </StepCard>

      <DuplicateWarning duplicates={duplicates} acknowledged={dupAck} onAcknowledge={setDupAck} />

      {submitError && (
        <p
          role="alert"
          className="rounded-2xl border border-crimson-border bg-crimson-soft px-4 py-3 text-sm font-medium text-crimson-dark"
        >
          {submitError}
        </p>
      )}

      <div className="space-y-2">
        <button
          type="submit"
          disabled={busy || blocked}
          className={cn(
            'flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold transition-colors',
            blocked && !busy
              ? 'cursor-not-allowed bg-slate-200 text-slate-500'
              : 'bg-crimson text-white shadow-sm hover:bg-crimson-dark',
            busy && 'opacity-80'
          )}
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {buttonLabel}
        </button>
        {!ready && !busy && (
          <p className="text-center text-sm text-slate-600">Still needed: {missing.join(', ')}.</p>
        )}
      </div>
    </form>
  );
}
