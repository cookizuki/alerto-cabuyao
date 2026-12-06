import { BeforeAfterPhotos } from '@/components/tickets/BeforeAfterPhotos';
import { LiveRefresh } from '@/components/tickets/LiveRefresh';
import { StatusPipeline } from '@/components/tickets/StatusPipeline';
import { StatusTimeline } from '@/components/tickets/StatusTimeline';
import { UrgencyBadge } from '@/components/tickets/UrgencyBadge';
import type { TicketData } from '@/lib/queries/ticket';
import { formatDateTime } from '@/lib/utils/format';

// Work view of one ticket. `children` holds the action panels for the signed-in role.
export function TicketDetail({ data, children }: { data: TicketData; children?: React.ReactNode }) {
  const { report, barangayName, logs, beforeUrl, afterUrl } = data;
  const hasPoint = report.latitude != null && report.longitude != null;

  return (
    <article className="space-y-8">
      <LiveRefresh reportId={report.id} />

      <header className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">{report.ticket_code}</p>
        <h1 className="text-2xl font-semibold leading-tight text-zinc-50">{report.title}</h1>
        <p className="text-sm text-zinc-400">
          {report.category} / {barangayName}
          {report.landmark ? ` / ${report.landmark}` : ''}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <UrgencyBadge urgency={report.urgency} />
          <span className="font-mono text-xs text-zinc-600">Reported {formatDateTime(report.created_at)}</span>
          {hasPoint && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=19/${report.latitude}/${report.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-zinc-300 underline underline-offset-4"
            >
              Open location on a map
            </a>
          )}
        </div>
      </header>

      {report.is_hidden && (
        <p className="rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-200">
          Hidden from the public{report.hidden_reason ? `: ${report.hidden_reason}` : '.'}
        </p>
      )}
      {report.status === 'Rejected' && report.rejection_reason && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
          Closed as not a valid hazard: {report.rejection_reason}
        </p>
      )}

      <section aria-label="Status" className="space-y-3">
        <StatusPipeline status={report.status} />
        {report.assigned_crew && (
          <p className="text-sm text-zinc-400">Assigned crew: {report.assigned_crew}</p>
        )}
      </section>

      {children}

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
        <p className="whitespace-pre-line text-base leading-relaxed text-zinc-300">{report.description}</p>
      </section>

      <section aria-label="History" className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-zinc-500">History</h2>
        <StatusTimeline entries={logs} />
      </section>
    </article>
  );
}
