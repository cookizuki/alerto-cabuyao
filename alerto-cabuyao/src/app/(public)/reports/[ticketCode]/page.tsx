import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BeforeAfterPhotos } from '@/components/tickets/BeforeAfterPhotos';
import { LiveRefresh } from '@/components/tickets/LiveRefresh';
import { StatusPipeline } from '@/components/tickets/StatusPipeline';
import { StatusTimeline, type TimelineEntry } from '@/components/tickets/StatusTimeline';
import { UrgencyBadge } from '@/components/tickets/UrgencyBadge';
import { createClient } from '@/lib/supabase/server';
import { formatDateTime } from '@/lib/utils/format';

export default async function TicketPage({
  params,
}: {
  params: Promise<{ ticketCode: string }>;
}) {
  const { ticketCode } = await params;
  const supabase = await createClient();

  // Hidden and rejected tickets only come back for the person who filed them and for staff.
  const { data: report } = await supabase
    .from('hazard_reports')
    .select(
      'id, ticket_code, category, urgency, status, title, description, landmark, barangay_id, before_photo_url, after_photo_url, assigned_crew, resolution_notes, duplicate_of, rejection_reason, is_hidden, hidden_reason, photos_removed, created_at, resolved_at'
    )
    .eq('ticket_code', ticketCode.toUpperCase())
    .maybeSingle();

  if (!report) notFound();

  const [{ data: barangay }, { data: logs }, primary] = await Promise.all([
    supabase.from('barangays').select('name').eq('id', report.barangay_id).single(),
    supabase
      .from('report_status_logs')
      .select('id, to_status, note, created_at')
      .eq('report_id', report.id)
      .order('created_at', { ascending: true }),
    report.duplicate_of
      ? supabase.from('hazard_reports').select('ticket_code').eq('id', report.duplicate_of).single()
      : Promise.resolve({ data: null }),
  ]);

  const beforeUrl = supabase.storage
    .from('hazard-before-photos')
    .getPublicUrl(report.before_photo_url).data.publicUrl;
  const afterUrl = report.after_photo_url
    ? supabase.storage.from('hazard-after-photos').getPublicUrl(report.after_photo_url).data.publicUrl
    : null;

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <LiveRefresh reportId={report.id} />

      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          {report.ticket_code}
        </p>
        <h1 className="text-2xl font-semibold leading-tight text-zinc-50">{report.title}</h1>
        <p className="text-sm text-zinc-400">
          {report.category} / {barangay?.name ?? 'Cabuyao'}
          {report.landmark ? ` / ${report.landmark}` : ''}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <UrgencyBadge urgency={report.urgency} />
          <span className="font-mono text-xs text-zinc-600">
            Reported {formatDateTime(report.created_at)}
          </span>
        </div>
      </header>

      {report.is_hidden && (
        <p className="rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-200">
          This report is hidden from the public by an administrator
          {report.hidden_reason ? `: ${report.hidden_reason}` : '.'}
        </p>
      )}
      {report.status === 'Rejected' && report.rejection_reason && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
          Closed as not a valid hazard: {report.rejection_reason}
        </p>
      )}

      <section aria-label="Status" className="space-y-3">
        <StatusPipeline status={report.status} />
        {report.status === 'Crew Dispatched' && report.assigned_crew && (
          <p className="text-sm text-zinc-400">Assigned crew: {report.assigned_crew}</p>
        )}
        {report.status === 'Duplicate / Closed' && primary.data && (
          <p className="text-sm text-zinc-400">
            Follow the repair on{' '}
            <Link
              href={`/reports/${primary.data.ticket_code}`}
              className="text-zinc-100 underline underline-offset-4"
            >
              {primary.data.ticket_code}
            </Link>
            .
          </p>
        )}
      </section>

      <section aria-label="Photos" className="space-y-3">
        {report.photos_removed ? (
          <p className="rounded-lg border border-dashed border-zinc-800 px-3 py-6 text-center text-sm text-zinc-500">
            The photos for this report were deleted by an administrator.
          </p>
        ) : (
          <BeforeAfterPhotos beforeUrl={beforeUrl} afterUrl={afterUrl} />
        )}
        {report.resolution_notes && (
          <p className="text-sm text-zinc-400">Repair notes: {report.resolution_notes}</p>
        )}
      </section>

      <section aria-label="Details" className="space-y-2">
        <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">Details</h2>
        <p className="whitespace-pre-line text-base leading-relaxed text-zinc-300">
          {report.description}
        </p>
      </section>

      <section aria-label="History" className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">History</h2>
        <StatusTimeline entries={(logs ?? []) as TimelineEntry[]} />
      </section>
    </article>
  );
}
