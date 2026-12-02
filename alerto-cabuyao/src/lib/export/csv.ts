import Papa from 'papaparse';

export type ReportCsvRow = Record<string, string | number>;

// escapeFormulae stops spreadsheet apps from running text that starts with = + - or @.
// The BOM makes Excel read Filipino names and accents correctly.
export function buildReportsCsv(rows: ReportCsvRow[]): string {
  return '\ufeff' + Papa.unparse(rows, { escapeFormulae: true });
}
