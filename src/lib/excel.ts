import * as XLSX from 'xlsx';

export interface ExportColumn<T = any> {
  key: string;
  label: string;
  format?: (value: any, row: T) => string | number;
}

/**
 * Export array of objects to .xlsx with localized headers.
 */
export function exportToExcel<T extends Record<string, any>>(
  filename: string,
  rows: T[],
  columns: ExportColumn<T>[],
  sheetName: string = 'Sheet1'
) {
  const data = rows.map(row => {
    const out: Record<string, any> = {};
    columns.forEach(col => {
      const raw = row[col.key];
      out[col.label] = col.format ? col.format(raw, row) : raw ?? '';
    });
    return out;
  });

  const ws = XLSX.utils.json_to_sheet(data, {
    header: columns.map(c => c.label),
  });

  // Auto-size columns
  const colWidths = columns.map(col => {
    const headerLen = col.label.length;
    const maxValLen = Math.max(
      headerLen,
      ...data.map(d => String(d[col.label] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxValLen + 2, 10), 40) };
  });
  (ws as any)['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${filename}_${stamp}.xlsx`);
}
