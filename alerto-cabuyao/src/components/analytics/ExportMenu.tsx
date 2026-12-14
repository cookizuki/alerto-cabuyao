'use client';

import { useState } from 'react';
import { FileDown, FileText, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { buildReportsCsv, type ReportCsvRow } from '@/lib/export/csv';
import { buildSummaryPdf } from '@/lib/export/pdf';
import { downloadFile, todayStamp } from '@/lib/export/download';
import { formatDateTime } from '@/lib/utils/format';
import type { BreakdownRow, HotspotRow, Kpis, Range } from '@/lib/analytics/types';

const COLUMNS =
  'ticket_code, category, urgency, status, barangay_id, title, landmark, latitude, longitude, assigned_crew, resolution_notes, created_at, verified_at, dispatched_at, resolved_at';
const PAGE = 1000;
const MAX_PAGES = 10;

type Props = {
  range: Range;
  kpis: Kpis;
  hotspots: HotspotRow[];
  categories: BreakdownRow[];
  urgencies: BreakdownRow[];
};

export function ExportMenu({ range, kpis, hotspots, categories, urgencies }: Props) {
  const [busy, setBusy] = useState<'csv' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function exportCsv() {
    setBusy('csv');
    setError(null);
    try {
      const supabase = createClient();
      const names = new Map(hotspots.map((h) => [h.barangay_id, h.barangay_name]));
      const out: ReportCsvRow[] = [];

      for (let page = 0; page < MAX_PAGES; page++) {
        let q = supabase.from('hazard_reports').select(COLUMNS);
        if (range.from) q = q.gte('created_at', range.from);
        const { data, error: err } = await q
          .order('created_at', { ascending: false })
          .range(page * PAGE, page * PAGE + PAGE - 1);
        if (err) throw err;
        for (const r of data ?? []) {
          const hours =
            r.resolved_at != null
              ? Math.round(((new Date(r.resolved_at).getTime() - new Date(r.created_at).getTime()) / 3_600_000) * 10) / 10
              : '';
          out.push({
            Ticket: r.ticket_code,
            Barangay: names.get(r.barangay_id) ?? '',
            'Hazard type': r.category,
            Urgency: r.urgency,
            Status: r.status,
            Title: r.title,
            Landmark: r.landmark ?? '',
            Latitude: r.latitude ?? '',
            Longitude: r.longitude ?? '',
            'Assigned crew': r.assigned_crew ?? '',
            'Reported at': formatDateTime(r.created_at),
            'Verified at': r.verified_at ? formatDateTime(r.verified_at) : '',
            'Crew dispatched at': r.dispatched_at ? formatDateTime(r.dispatched_at) : '',
            'Resolved at': r.resolved_at ? formatDateTime(r.resolved_at) : '',
            'Hours to resolve': hours,
            'Repair notes': r.resolution_notes ?? '',
          });
        }
        if (!data || data.length < PAGE) break;
      }

      downloadFile(`alerto-cabuyao-reports-${todayStamp()}.csv`, buildReportsCsv(out), 'text/csv;charset=utf-8');
    } catch {
      setError('The CSV export failed. Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  }

  async function exportPdf() {
    setBusy('pdf');
    setError(null);
    try {
      const doc = await buildSummaryPdf({
        rangeLabel: range.label,
        kpis,
        hotspots,
        categories,
        urgencies,
      });
      doc.save(`alerto-cabuyao-summary-${todayStamp()}.pdf`);
    } catch {
      setError('The PDF export failed. Try again.');
    } finally {
      setBusy(null);
    }
  }

  const buttonClass =
    'flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-medium text-ink transition hover:border-crimson-border disabled:opacity-60';

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={exportPdf} disabled={busy !== null} className={buttonClass}>
          {busy === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileText className="h-4 w-4" aria-hidden />}
          Download PDF summary
        </button>
        <button type="button" onClick={exportCsv} disabled={busy !== null} className={buttonClass}>
          {busy === 'csv' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileDown className="h-4 w-4" aria-hidden />}
          Download all reports (CSV)
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {error}
        </p>
      )}
    </div>
  );
}
