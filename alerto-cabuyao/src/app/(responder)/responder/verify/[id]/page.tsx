import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { MergePanel } from '@/components/dispatch/MergePanel';
import { PanelNotice } from '@/components/dispatch/PanelShell';
import { RejectPanel } from '@/components/dispatch/RejectPanel';
import { VerifyPanel } from '@/components/dispatch/VerifyPanel';
import { TicketDetail } from '@/components/tickets/TicketDetail';
import { requireRole } from '@/lib/auth/require-role';
import { loadTicket } from '@/lib/queries/ticket';

export default async function VerifyTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireRole(['responder', 'admin']);
  const data = await loadTicket(id);
  if (!data) notFound();

  const { report, nearby } = data;
  const outsideScope =
    profile.role === 'responder' &&
    profile.barangay_id !== null &&
    profile.barangay_id !== report.barangay_id;
  const canAct = !outsideScope && (report.status === 'Reported' || report.status === 'Verified');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/responder"
        className="inline-flex h-11 items-center gap-1 text-sm text-zinc-400 transition hover:text-zinc-100"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        Field queue
      </Link>

      <TicketDetail data={data}>
        <div className="space-y-4">
          {outsideScope && (
            <PanelNotice>
              This ticket is outside your assigned barangay. You can read it, but only the
              responder for that barangay can change it.
            </PanelNotice>
          )}
          {!outsideScope && report.status === 'Reported' && (
            <VerifyPanel reportId={report.id} category={report.category} urgency={report.urgency} />
          )}
          {canAct && <MergePanel reportId={report.id} nearby={nearby} />}
          {canAct && <RejectPanel reportId={report.id} />}
          {report.status === 'Verified' && !outsideScope && (
            <PanelNotice>Verified. City Engineering assigns the crew next.</PanelNotice>
          )}
          {report.status === 'Crew Dispatched' && (
            <PanelNotice>A crew is on this ticket. No action needed from the field queue.</PanelNotice>
          )}
          {(report.status === 'Resolved' ||
            report.status === 'Duplicate / Closed' ||
            report.status === 'Rejected') && <PanelNotice>This ticket is closed.</PanelNotice>}
        </div>
      </TicketDetail>
    </div>
  );
}
