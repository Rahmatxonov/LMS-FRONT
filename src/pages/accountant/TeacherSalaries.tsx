import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Wallet, CheckCircle2, Play } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { exportToExcel } from '@/lib/excel';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useSalaries, useSaveSalaryReport, usePaySalary } from '@/hooks/useApi';

const TeacherSalaries: React.FC = () => {
  const { t } = useTranslation();
  
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const MONTHS = [
    t('months.jan', 'Yanvar'), t('months.feb', 'Fevral'), t('months.mar', 'Mart'),
    t('months.apr', 'Aprel'), t('months.may', 'May'), t('months.jun', 'Iyun'),
    t('months.jul', 'Iyul'), t('months.aug', 'Avgust'), t('months.sep', 'Sentabr'),
    t('months.oct', 'Oktabr'), t('months.nov', 'Noyabr'), t('months.dec', 'Dekabr'),
  ];

  const { data: salaries = [], isLoading, refetch } = useSalaries({ year, month });
  const saveSalaryReport = useSaveSalaryReport();
  const paySalary = usePaySalary();

  const monthKey = `${year}-${String(month).padStart(2, '0')}`;

  const rows = useMemo(() => {
    return salaries.map((sal: any) => ({
      id: sal.id || sal.staff_id,
      teacherName: sal.staff_name || sal.staff_member_name || `Xodim #${sal.staff_member || sal.staff_id}`,
      role: sal.staff_role || 4,
      salaryType: sal.salary_type || 'percent',
      salaryPercentage: sal.salary_percentage || 0,
      fixedSalary: sal.fixed_salary || 0,
      totalStudents: sal.total_students || 0,
      totalPayments: Number(sal.total_payments || 0),
      payableAmount: Number(sal.calculated_salary || 0),
      status: sal.status || 'pending',
    }));
  }, [salaries]);

  const totals = useMemo(() => ({
    payable: rows.reduce((s, r) => s + r.payableAmount, 0),
    paidCount: rows.filter(r => r.status === 'paid').length,
  }), [rows]);

  const handleSaveReport = async () => {
    try {
      await saveSalaryReport.mutateAsync({ year, month });
      refetch();
    } catch (e) {}
  };

  React.useEffect(() => {
    if (!isLoading && salaries.length === 0 && !saveSalaryReport.isPending) {
      handleSaveReport();
    }
  }, [year, month, isLoading, salaries.length]);

  const handlePay = async (id: string) => {
    try {
      await paySalary.mutateAsync(id);
      refetch();
    } catch (e) {}
  };

  const handleExport = () => {
    exportToExcel(
      `teacher_salaries_${monthKey}`,
      rows,
      [
        { key: 'teacherName', label: t('salary.staffColumn') },
        { key: 'totalStudents', label: t('salary.studentsColumn') },
        { key: 'totalPayments', label: t('salary.paymentsColumn') },
        { key: 'payableAmount', label: t('salary.calculatedColumn') },
        { key: 'status', label: t('salary.statusColumn') },
      ],
      'Salaries'
    );
  };

  const getRoleLabel = (role: number) => {
    if (role === 2) return t('salary.roleAdmin');
    if (role === 3) return t('salary.roleAccountant');
    if (role === 4) return t('salary.roleTeacher');
    return t('salary.roleOther');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('sidebar.salaries')}</h1>
          <div className="flex items-center gap-2 mt-2">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="bg-card border border-border rounded-lg px-2 py-1 text-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-card border border-border rounded-lg px-2 py-1 text-sm"
            >
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} className="rounded-xl">
            <Download className="h-4 w-4 mr-1.5" /> Excel
          </Button>
          <Button onClick={handleSaveReport} disabled={saveSalaryReport.isPending} className="rounded-xl gap-1 bg-primary hover:bg-primary/90">
            <Play className="h-4 w-4" /> {t('salary.refresh')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          title={`${t('salary.totalPayable')} (${MONTHS[month - 1]})`}
          value={totals.payable.toLocaleString() + ' so\'m'}
          icon={<Wallet className="h-5 w-5 text-success" />}
          variant="primary"
        />
        <StatCard
          title={t('salary.paidStaff')}
          value={`${totals.paidCount} / ${rows.length}`}
          icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title={t('salary.totalStaff')}
          value={rows.length}
          icon={<CheckCircle2 className="h-5 w-5 text-primary" />}
        />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="text-center py-12 text-sm text-muted-foreground">{t('common.loading')}</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-3 font-semibold">{t('salary.staffColumn')}</th>
                  <th className="text-center px-3 py-3 font-semibold">{t('salary.roleColumn')}</th>
                  <th className="text-center px-3 py-3 font-semibold">{t('salary.salaryTypeColumn')}</th>
                  <th className="text-center px-3 py-3 font-semibold">{t('salary.studentsColumn')}</th>
                  <th className="text-right px-3 py-3 font-semibold">{t('salary.paymentsColumn')}</th>
                  <th className="text-right px-3 py-3 font-semibold text-success">{t('salary.calculatedColumn')}</th>
                  <th className="text-center px-3 py-3 font-semibold">{t('salary.statusColumn')}</th>
                  <th className="text-right px-4 py-3 font-semibold">{t('salary.actionsColumn')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">{r.teacherName}</td>
                    <td className="px-3 py-3 text-center text-muted-foreground">{getRoleLabel(r.role)}</td>
                    <td className="px-3 py-3 text-center text-muted-foreground font-medium">
                      {r.salaryType === 'fixed' ? t('salary.fixed') : `${r.salaryPercentage}%`}
                    </td>
                    <td className="px-3 py-3 text-center text-muted-foreground">{r.totalStudents}</td>
                    <td className="px-3 py-3 text-right font-medium text-muted-foreground">{r.totalPayments.toLocaleString()} so'm</td>
                    <td className="px-3 py-3 text-right font-bold text-success">{r.payableAmount.toLocaleString()} so'm</td>
                    <td className="px-3 py-3 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        r.status === 'paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                      }`}>
                        {r.status === 'paid' ? t('salary.paid') : t('salary.pending')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status === 'pending' && (
                        <Button size="sm" onClick={() => handlePay(r.id)} disabled={paySalary.isPending} className="rounded-xl h-8 text-xs bg-primary">
                          {t('salary.confirmPay')}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-muted-foreground">
                      {t('salary.emptyMessage')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        <div className="px-4 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground space-y-1">
          <p><strong>{t('salary.paymentsColumn')}:</strong> {t('salary.notePayments')}</p>
          <p><strong>{t('salary.calculatedColumn')}:</strong> {t('salary.noteCalculated')}</p>
        </div>
      </div>
    </div>
  );
};

export default TeacherSalaries;
