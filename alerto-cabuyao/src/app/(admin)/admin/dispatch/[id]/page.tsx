import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { DispatchPanel } from '@/components/dispatch/DispatchPanel';
import { MergePanel } from '@/components/dispatch/MergePanel';
import { PanelNotice } from '@/components/dispatch/PanelShell';
import { ResolvePanel } from '@/components/dispatch/ResolvePanel';
import { VerifyPanel } from '@/components/dispatch/VerifyPanel';
import { TicketDetail } from '@/components/tickets/TicketDetail';
import { requireRole } from '@/lib/auth/require-role';
import { loadTicket } from '@/lib/queries/ticket';

export default async function DispatchTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole(['admin']);
  const data = await loadTicket(id);
  if (!data) notFound();

  const { report, nearby } = data;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/admin/dispatch"
        className="inline-flex h-11 items-center gap-1 text-sm text-zinc-400 transition hover:text-zinc-100"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        Dispatch queue
      </Link>

      <TicketDetail data={data}>
        <div className="space-y-4">
          {report.status === 'Reported' && (
            <>
              <PanelNotice>
                This ticket has not been verified on site yet. You can verify it yourself or wait
                for the responder.
              </PanelNotice>
              <VerifyPanel reportId={report.id} category={report.category} urgency={report.urgency} />
              <MergePanel reportId={report.id} nearby={nearby} />
            </>
          )}
          {report.status === 'Verified' && (
            <>
              <DispatchPanel reportId={report.id} />
              <MergePanel reportId={report.id} nearby={nearby} />
            </>
          )}
          {report.status === 'Crew Dispatched' && <ResolvePanel reportId={report.id} />}
          {(report.status === 'Resolved' || report.status === 'Duplicate / Closed') && (
            <PanelNotice>This ticket is closed.</PanelNotice>
          )}
        </div>
      </TicketDetail>
    </div>
  );
}
