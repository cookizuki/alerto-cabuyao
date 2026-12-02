import type { BreakdownRow, HotspotRow, Kpis } from '@/lib/analytics/types';
import { formatDuration } from '@/lib/utils/format';

type Input = {
  rangeLabel: string;
  kpis: Kpis;
  hotspots: HotspotRow[];
  categories: BreakdownRow[];
  urgencies: BreakdownRow[];
};

export async function buildSummaryPdf({ rangeLabel, kpis, hotspots, categories, urgencies }: Input) {
  // Loaded on demand so the PDF libraries do not weigh down every page.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const generated = new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  }).format(new Date());

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text('ALERTO-CABUYAO', margin, 42);

  doc.setFontSize(20);
  doc.setTextColor(24, 24, 27);
  doc.text('Hazard Report Summary', margin, 68);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(82, 82, 91);
  doc.text('City of Cabuyao, Laguna / I.H.E.L.P. Protection Pillar', margin, 86);
  doc.text(`Period: ${rangeLabel}`, margin, 101);
  doc.text(`Generated: ${generated}`, margin, 116);

  let y = 142;

  const section = (title: string) => {
    if (y > pageHeight - 140) {
      doc.addPage();
      y = 50;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(24, 24, 27);
    doc.text(title, margin, y);
    y += 8;
  };

  const table = (head: string[], body: (string | number)[][]) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body,
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 5, textColor: [24, 24, 27], lineColor: [212, 212, 216], lineWidth: 0.5 },
      headStyles: { fillColor: [24, 24, 27], textColor: [250, 250, 250], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [244, 244, 245] },
    });
    const last = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    y = (last?.finalY ?? y) + 24;
  };

  section('Key figures');
  table(['Measure', 'Value'], [
    ['Total reports (merged duplicates excluded)', kpis.total_reports],
    ['Open reports', kpis.open_reports],
    ['Resolved reports', kpis.resolved_reports],
    ['Critical reports still open', kpis.critical_open],
    ['Mean time to resolution', formatDuration(kpis.mttr_hours)],
    ['Median time to resolution', formatDuration(kpis.median_hours)],
    ['Duplicate reports merged', kpis.duplicate_reports],
  ]);

  section('Barangay hotspot ranking');
  table(
    ['Rank', 'Barangay', 'Total', 'Open', 'Resolved', 'Critical', 'Mean resolution'],
    hotspots.map((h, i) => [
      i + 1,
      h.barangay_name,
      h.total_reports,
      h.open_reports,
      h.resolved_reports,
      h.critical_reports,
      formatDuration(h.mttr_hours),
    ])
  );

  section('Reports by hazard type');
  table(['Hazard type', 'Reports'], categories.map((c) => [c.label, c.total]));

  section('Reports by urgency');
  table(['Urgency', 'Reports'], urgencies.map((u) => [u.label, u.total]));

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(113, 113, 122);
    doc.text('Prepared from ALERTO-CABUYAO. Hazard reports only, not for emergency dispatch.', margin, pageHeight - 24);
    doc.text(`Page ${i} of ${pages}`, pageWidth - margin, pageHeight - 24, { align: 'right' });
  }

  return doc;
}
