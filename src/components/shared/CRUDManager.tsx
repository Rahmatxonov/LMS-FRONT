import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { UniversalInput } from '@/components/ui/UniversalInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/button';
import { exportToExcel, type ExportColumn } from '@/lib/excel';
import type { Column, FilterConfig } from '@/types';

interface CRUDManagerProps<T extends { id: string }> {
  title: string;
  data: T[];
  columns: Column<T>[];
  isLoading?: boolean;
  onCreate?: () => void;
  onEdit?: (row: T) => void;
  onDelete?: (id: string) => void;
  onView?: (row: T) => void;
  onRowClick?: (row: T) => void;
  searchable?: boolean;
  searchKeys?: (keyof T)[];
  filters?: FilterConfig[];
  permissions?: { create?: boolean; edit?: boolean; delete?: boolean };
  pageSize?: number;
  exportable?: boolean;
  exportFilename?: string;
  extraActions?: React.ReactNode;
}

export function CRUDManager<T extends { id: string }>({
  title, data, columns, isLoading, onCreate, onEdit, onDelete, onView, onRowClick,
  searchable = true, searchKeys, filters, permissions = { create: true, edit: true, delete: true },
  pageSize = 10, exportable = true, exportFilename, extraActions,
}: CRUDManagerProps<T>) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...data];
    if (search && searchKeys) {
      const q = search.toLowerCase();
      result = result.filter(row => searchKeys.some(k => String(row[k]).toLowerCase().includes(q)));
    }
    Object.entries(activeFilters).forEach(([key, val]) => {
      if (val) result = result.filter(row => String((row as any)[key]) === val);
    });
    return result;
  }, [data, search, searchKeys, activeFilters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleDelete = (id: string) => {
    onDelete?.(id);
    setDeleteId(null);
  };

  const handleExport = () => {
    const exportCols: ExportColumn<T>[] = columns.map(c => ({
      key: String(c.key),
      label: c.label,
    }));
    exportToExcel(exportFilename || title.replace(/\s+/g, '_'), filtered, exportCols, title.slice(0, 30));
    toast.success(t('toast.exported'));
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {extraActions}
          {exportable && filtered.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleExport} className="gap-2 rounded-xl">
              <FileSpreadsheet className="h-4 w-4" /> {t('common.export')}
            </Button>
          )}
          {permissions.create && onCreate && (
            <Button onClick={onCreate} className="gap-2 rounded-xl">
              <Plus className="h-4 w-4" /> {t('common.add')}
            </Button>
          )}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        {searchable && (
          <div className="flex-1 max-w-sm">
            <UniversalInput type="search" name="search" placeholder={t('common.search')} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
        )}
        {filters?.map(f => (
          <div key={f.key} className="w-44">
            <UniversalInput type="select" name={f.key} options={f.options} placeholder={f.label} value={activeFilters[f.key] || ''} onChange={e => { setActiveFilters(p => ({ ...p, [f.key]: e.target.value })); setPage(1); }} />
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {columns.map(col => (
                <th key={String(col.key)} className="text-left px-4 py-3 font-medium text-muted-foreground">{col.label}</th>
              ))}
              {(onView || onEdit || onDelete) && <th className="px-4 py-3 text-right font-medium text-muted-foreground">{t('common.actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {paged.map(row => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map(col => (
                  <td key={String(col.key)} className="px-4 py-3">
                    {col.render ? col.render((row as any)[col.key], row) : renderCell((row as any)[col.key], col.type, t)}
                  </td>
                ))}
                {(onView || onEdit || onDelete) && (
                  <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      {onView && <button onClick={() => onView(row)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Eye className="h-4 w-4" /></button>}
                      {permissions.edit && onEdit && <button onClick={() => onEdit(row)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>}
                      {permissions.delete && onDelete && <button onClick={() => setDeleteId(row.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {paged.length === 0 && <EmptyState title={t('common.noData')} />}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {paged.length === 0 && <EmptyState title={t('common.noData')} />}
        {paged.map(row => (
          <div
            key={row.id}
            onClick={() => onRowClick?.(row)}
            className={`rounded-2xl border border-border bg-card p-4 shadow-card ${onRowClick ? 'cursor-pointer' : ''}`}
          >
            {columns.map(col => (
              <div key={String(col.key)} className="flex justify-between py-1.5">
                <span className="text-xs text-muted-foreground">{col.label}</span>
                <span className="text-sm font-medium">{col.render ? col.render((row as any)[col.key], row) : renderCell((row as any)[col.key], col.type, t)}</span>
              </div>
            ))}
            {(onView || onEdit || onDelete) && (
              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-border" onClick={e => e.stopPropagation()}>
                {onView && <button onClick={() => onView(row)} className="p-2 rounded-xl bg-muted text-foreground"><Eye className="h-4 w-4" /></button>}
                {permissions.edit && onEdit && <button onClick={() => onEdit(row)} className="p-2 rounded-xl bg-muted text-foreground"><Pencil className="h-4 w-4" /></button>}
                {permissions.delete && onDelete && <button onClick={() => setDeleteId(row.id)} className="p-2 rounded-xl bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <span>{t('common.total')}: {filtered.length}</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-xl hover:bg-muted disabled:opacity-30 transition-colors"><ChevronLeft className="h-4 w-4" /></button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-xl hover:bg-muted disabled:opacity-30 transition-colors"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={() => setDeleteId(null)}>
          <div className="bg-card rounded-2xl p-6 shadow-elevated max-w-sm w-full mx-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-foreground mb-2">{t('common.confirm')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('common.delete')}?</p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setDeleteId(null)} className="rounded-xl">{t('common.cancel')}</Button>
              <Button variant="destructive" onClick={() => handleDelete(deleteId)} className="rounded-xl">{t('common.delete')}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function renderCell(value: any, type?: string, t?: any) {
  if (value == null) return '-';
  switch (type) {
    case 'badge':
      const badgeColors: Record<string, string> = {
        paid: 'bg-success/10 text-success', active: 'bg-success/10 text-success', present: 'bg-success/10 text-success',
        pending: 'bg-warning/10 text-warning', partial: 'bg-warning/10 text-warning', late: 'bg-warning/10 text-warning',
        overdue: 'bg-destructive/10 text-destructive', unpaid: 'bg-destructive/10 text-destructive', absent: 'bg-destructive/10 text-destructive',
      };
      let label = value;
      if (t) {
        if (value === 'paid') label = t('student.paid');
        else if (value === 'unpaid') label = t('student.unpaid');
        else if (value === 'partial') label = t('student.partial');
        else if (value === 'active') label = t('exams.active');
        else if (value === 'overdue') label = t('exams.expired');
        else if (value === 'present') label = t('attendance.present');
        else if (value === 'absent') label = t('attendance.absent');
        else if (value === 'late') label = t('attendance.late');
      }
      return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeColors[value] || 'bg-muted text-muted-foreground'}`}>{label}</span>;
    case 'currency':
      return new Intl.NumberFormat('uz-UZ').format(value) + ' so\'m';
    case 'date':
      return value;
    case 'boolean':
      return value ? '✓' : '✗';
    default:
      return String(value);
  }
}
