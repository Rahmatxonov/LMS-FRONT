import React, { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
  Activity, Search, Filter, RefreshCw, ChevronLeft, ChevronRight,
  Shield, UserCog, BookOpen, CreditCard, ClipboardList, Wallet,
  Trash2, Edit, Plus, LogIn, MoreHorizontal, Calendar, User,
} from 'lucide-react';

interface LogEntry {
  id: number;
  user: number | null;
  user_full_name: string;
  user_role: number | null;
  role_display: string;
  action: string;
  action_display: string;
  model_name: string;
  object_id: number | null;
  description: string;
  timestamp: string;
}

interface LogsResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: LogEntry[];
}

const ROLE_OPTIONS = [
  { value: '', label: 'Barcha rollar' },
  { value: '1', label: 'Superadmin' },
  { value: '2', label: 'Admin' },
  { value: '3', label: 'Buxgalter' },
  { value: '4', label: "O'qituvchi" },
];

const ACTION_OPTIONS = [
  { value: '', label: 'Barcha harakatlar' },
  { value: 'create', label: 'Yaratdi' },
  { value: 'update', label: "O'zgartirdi" },
  { value: 'delete', label: "O'chirdi" },
  { value: 'payment', label: "To'lov" },
  { value: 'attendance', label: 'Davomat' },
  { value: 'salary', label: 'Maosh' },
  { value: 'other', label: 'Boshqa' },
];

const ACTION_CONFIG: Record<string, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
  create:     { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: <Plus className="w-3 h-3" /> },
  update:     { bg: 'bg-blue-500/15',    text: 'text-blue-400',    border: 'border-blue-500/30',    icon: <Edit className="w-3 h-3" /> },
  delete:     { bg: 'bg-red-500/15',     text: 'text-red-400',     border: 'border-red-500/30',     icon: <Trash2 className="w-3 h-3" /> },
  payment:    { bg: 'bg-violet-500/15',  text: 'text-violet-400',  border: 'border-violet-500/30',  icon: <CreditCard className="w-3 h-3" /> },
  attendance: { bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/30',   icon: <ClipboardList className="w-3 h-3" /> },
  salary:     { bg: 'bg-teal-500/15',    text: 'text-teal-400',    border: 'border-teal-500/30',    icon: <Wallet className="w-3 h-3" /> },
  login:      { bg: 'bg-sky-500/15',     text: 'text-sky-400',     border: 'border-sky-500/30',     icon: <LogIn className="w-3 h-3" /> },
  other:      { bg: 'bg-slate-500/15',   text: 'text-slate-400',   border: 'border-slate-500/30',   icon: <MoreHorizontal className="w-3 h-3" /> },
};

const ROLE_CONFIG: Record<number, { color: string; icon: React.ReactNode }> = {
  1: { color: 'text-purple-400', icon: <Shield className="w-3.5 h-3.5" /> },
  2: { color: 'text-blue-400',   icon: <UserCog className="w-3.5 h-3.5" /> },
  3: { color: 'text-teal-400',   icon: <Wallet className="w-3.5 h-3.5" /> },
  4: { color: 'text-amber-400',  icon: <BookOpen className="w-3.5 h-3.5" /> },
};

function formatTimestamp(ts: string) {
  const d = new Date(ts);
  return {
    date: d.toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

async function fetchLogs(params: Record<string, string>): Promise<LogsResponse> {
  const query = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v)));
  const { data } = await api.get<LogsResponse>(`/core/activity-logs/?${query}`);
  return data;
}

const ActivityLogs: React.FC = () => {
  const [filters, setFilters] = useState({
    role: '',
    name: '',
    date_from: '',
    date_to: '',
    action: '',
    page: '1',
  });
  const [draftName, setDraftName] = useState('');

  const { data, isLoading, isError, refetch, isFetching } = useQuery<LogsResponse>({
    queryKey: ['activity-logs', filters],
    queryFn: () => fetchLogs(filters),
    staleTime: 30_000,
  });

  const applyFilter = useCallback((key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: '1' }));
  }, []);

  const handleSearch = () => applyFilter('name', draftName);
  const clearFilters = () => {
    setFilters({ role: '', name: '', date_from: '', date_to: '', action: '', page: '1' });
    setDraftName('');
  };

  const logs = data?.results ?? [];
  const total = data?.count ?? 0;
  const totalPages = data?.total_pages ?? 1;
  const currentPage = Number(filters.page);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
            <Activity className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Faoliyat Jurnali</h1>
            <p className="text-sm text-muted-foreground">
              Barcha xodimlar harakatlari tarixi
              {total > 0 && <span className="ml-2 text-violet-400 font-medium">({total} ta yozuv)</span>}
            </p>
          </div>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 transition-colors text-sm font-medium disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          Yangilash
        </button>
      </div>

      {/* Filter Panel */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
          <Filter className="w-4 h-4" /> Filtrlar
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {/* Name search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="log-search-name"
              type="text"
              placeholder="Ism bo'yicha..."
              value={draftName}
              onChange={e => setDraftName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>

          {/* Role */}
          <select
            id="log-filter-role"
            value={filters.role}
            onChange={e => applyFilter('role', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          >
            {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          {/* Action */}
          <select
            id="log-filter-action"
            value={filters.action}
            onChange={e => applyFilter('action', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          >
            {ACTION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          {/* Date from */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="log-date-from"
              type="date"
              value={filters.date_from}
              onChange={e => applyFilter('date_from', e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>

          {/* Date to */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="log-date-to"
              type="date"
              value={filters.date_to}
              onChange={e => applyFilter('date_to', e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            id="log-apply-search"
            onClick={handleSearch}
            className="px-4 py-2 rounded-xl bg-violet-500 text-white hover:bg-violet-600 transition-colors text-sm font-medium"
          >
            Qidirish
          </button>
          <button
            id="log-clear-filters"
            onClick={clearFilters}
            className="px-4 py-2 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 transition-colors text-sm"
          >
            Tozalash
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-muted-foreground">Yuklanmoqda...</span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <Activity className="w-10 h-10 text-red-400" />
            <p className="text-sm text-red-400">Loglarni yuklashda xatolik yuz berdi</p>
            <button onClick={() => refetch()} className="text-xs text-violet-400 underline">Qayta urinish</button>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2">
            <Activity className="w-10 h-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">Hech qanday log topilmadi</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">Vaqt</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Xodim</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Rol</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Harakat</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tavsif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {logs.map((log, idx) => {
                  const cfg = ACTION_CONFIG[log.action] ?? ACTION_CONFIG.other;
                  const roleCfg = ROLE_CONFIG[log.user_role ?? 0];
                  const { date, time } = formatTimestamp(log.timestamp);
                  return (
                    <tr
                      key={log.id}
                      className={`hover:bg-muted/20 transition-colors ${idx % 2 === 0 ? '' : 'bg-muted/5'}`}
                    >
                      {/* Vaqt */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono text-xs text-foreground">{time}</div>
                        <div className="text-[11px] text-muted-foreground">{date}</div>
                      </td>

                      {/* Xodim */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(log.user_full_name?.[0] ?? '?').toUpperCase()}
                          </div>
                          <span className="font-medium text-foreground text-sm">{log.user_full_name || '—'}</span>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1.5 ${roleCfg?.color ?? 'text-muted-foreground'}`}>
                          {roleCfg?.icon ?? <User className="w-3.5 h-3.5" />}
                          <span className="text-xs font-medium">{log.role_display}</span>
                        </div>
                      </td>

                      {/* Harakat */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                          {cfg.icon}
                          {log.action_display}
                        </span>
                      </td>

                      {/* Tavsif */}
                      <td className="px-4 py-3 text-sm text-foreground/80 max-w-sm">
                        {log.description}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {((currentPage - 1) * (data?.page_size ?? 50) + 1)}–{Math.min(currentPage * (data?.page_size ?? 50), total)} / {total}
          </span>
          <div className="flex items-center gap-2">
            <button
              id="log-prev-page"
              disabled={currentPage <= 1}
              onClick={() => setFilters(prev => ({ ...prev, page: String(currentPage - 1) }))}
              className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-foreground px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              id="log-next-page"
              disabled={currentPage >= totalPages}
              onClick={() => setFilters(prev => ({ ...prev, page: String(currentPage + 1) }))}
              className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
