import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ModalForm } from '@/components/shared/ModalForm';
import { UniversalInput } from '@/components/ui/UniversalInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { z } from 'zod';
import { ChevronLeft, ChevronRight, CreditCard, Banknote, FileSpreadsheet, Calendar, DollarSign, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBranches, useGroups, useStudents, useCourses, useMakePayment } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import { exportToExcel } from '@/lib/excel';
import { studentService } from '@/services';

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

const paySchema = z.object({
  amount: z.coerce.number().min(1),
});

const AdminPayments: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  
  const isSuperadmin = user?.role === 'superadmin';
  const canSeeBranches = user?.role === 'superadmin' || user?.role === 'admin';

  const { data: branches = [], isLoading: isBranchesLoading } = useBranches(canSeeBranches);
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: students = [], isLoading: isStudentsLoading } = useStudents();
  const { data: courses = [], isLoading: isCoursesLoading } = useCourses();
  const makePayment = useMakePayment();

  const [selectedGroup, setSelectedGroup] = useState<any | null>(null);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<any | null>(null);
  const [detailTarget, setDetailTarget] = useState<any | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');

  // Month-by-month state
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const [studentPaymentsMap, setStudentPaymentsMap] = useState<Record<string, any[]>>({});
  const [loadingPayments, setLoadingPayments] = useState(false);

  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);
  const courseMap = useMemo(() => Object.fromEntries(courses.map(c => [c.id, c])), [courses]);

  const studentsByGroup = useMemo(() => {
    const map: Record<string, any[]> = {};
    groups.forEach(g => {
      map[g.id] = students.filter(s => s.groupId === g.id);
    });
    return map;
  }, [groups, students]);

  // Fetch real payment data for all students
  useEffect(() => {
    if (students.length === 0) return;
    setLoadingPayments(true);
    const apiMonth = month + 1; // JS months are 0-indexed, API expects 1-indexed
    Promise.all(
      students.map(s =>
        studentService.getPayments(Number(s.id), apiMonth, year)
          .then(payments => ({ studentId: s.id, payments }))
          .catch(() => ({ studentId: s.id, payments: [] }))
      )
    ).then(results => {
      const map: Record<string, any[]> = {};
      results.forEach(r => { map[r.studentId] = r.payments; });
      setStudentPaymentsMap(map);
      setLoadingPayments(false);
    });
  }, [students, month, year]);

  // Get course price for a group
  const getCoursePrice = (group: any): number => {
    const course = courseMap[group.courseId];
    return course ? Number(course.price) : 0;
  };

  const visibleGroups = useMemo(() => {
    let list = isSuperadmin || user?.role === 'admin' || !user?.branchId
      ? groups
      : groups.filter(g => g.branchId === user.branchId);
    if (canSeeBranches && branchFilter) list = list.filter(g => g.branchId === branchFilter);
    return list.map(g => {
      const gs = studentsByGroup[g.id] || [];
      const coursePrice = getCoursePrice(g);
      
      let totalPaid = 0;
      let totalDebt = 0;
      let paidCount = 0;

      gs.forEach(s => {
        const studentPayments = studentPaymentsMap[s.id] || [];
        const paid = studentPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        const debt = Math.max(0, coursePrice - paid);

        totalPaid += paid;
        totalDebt += debt;
        if (debt <= 0) paidCount++;
      });

      return {
        ...g,
        coursePrice,
        totalPaid,
        totalDebt,
        studentCount: gs.length,
        paidCount,
      };
    });
  }, [groups, user, isSuperadmin, canSeeBranches, branchFilter, studentsByGroup, courseMap, studentPaymentsMap, year, month]);

  const statusOptions = [
    { value: '', label: t('common.all') },
    { value: 'paid', label: t('student.paid') },
    { value: 'unpaid', label: t('student.unpaid') },
  ];

  const handlePay = async (formData: { amount: number }) => {
    if (!selectedGroup || !payTarget) return;
    try {
      const apiMonth = month + 1;
      await makePayment.mutateAsync({
        studentId: payTarget.studentId,
        payload: {
          amount: formData.amount,
          status: 'paid',
          month: apiMonth,
          year: year
        }
      });
      // Update local state with new payment
      const updatedPayments = await studentService.getPayments(Number(payTarget.studentId), apiMonth, year);
      setStudentPaymentsMap(prev => ({ ...prev, [payTarget.studentId]: updatedPayments }));
      setPayModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  const payments = useMemo(() => {
    if (!selectedGroup) return [];
    const gs = studentsByGroup[selectedGroup.id] || [];
    const coursePrice = getCoursePrice(selectedGroup);
    return gs
      .map(s => {
        const monthlyPayments = studentPaymentsMap[s.id] || [];
        const totalPaid = monthlyPayments.reduce((sum, p) => sum + Number(p.amount), 0);
        const debt = Math.max(0, coursePrice - totalPaid);
        return {
          id: s.id,
          studentId: s.id,
          studentName: `${s.firstName} ${s.lastName}`,
          coursePrice,
          totalPaid,
          debt,
          status: debt <= 0 ? 'paid' : 'unpaid',
          monthlyPayments,
        };
      })
      .filter(p => {
        const matchStatus = !statusFilter || p.status === statusFilter;
        const matchSearch = !search || p.studentName.toLowerCase().includes(search.toLowerCase());
        return matchStatus && matchSearch;
      });
  }, [selectedGroup, studentsByGroup, statusFilter, search, studentPaymentsMap, courseMap, year, month]);

  const exportPayments = () => {
    if (!selectedGroup) return;
    exportToExcel(`payments_${selectedGroup.name}_${MONTHS[month]}_${year}`, payments, [
      { key: 'studentName', label: 'Talaba' },
      { key: 'coursePrice', label: 'Kurs narxi' },
      { key: 'totalPaid', label: "To'langan" },
      { key: 'debt', label: 'Qarzdorlik' },
      { key: 'status', label: 'Holat' },
    ]);
  };

  const isLoading = isBranchesLoading || isGroupsLoading || isStudentsLoading || isCoursesLoading || loadingPayments;

  if (!selectedGroup) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="text-xl font-bold text-foreground">{t('sidebar.payments')}</h1>
        <p className="text-sm text-muted-foreground">{t('common.selectGroup')}</p>

        {/* Month Selector */}
        <div className="flex items-center justify-between bg-card border border-border rounded-2xl p-4 max-w-md">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl h-10 w-10 bg-primary/10 text-primary hover:bg-primary/20">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="font-semibold text-foreground text-sm uppercase tracking-wider">{MONTHS[month]} {year}</span>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl h-10 w-10 bg-primary/10 text-primary hover:bg-primary/20">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {canSeeBranches && branches.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setBranchFilter('')} className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${!branchFilter ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              {t('branch.all')}
            </button>
            {branches.map(b => (
              <button key={b.id} onClick={() => setBranchFilter(b.id)} className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${branchFilter === b.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                {b.name}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">{t('common.loading')}...</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleGroups.map(g => (
              <button key={g.id} onClick={() => setSelectedGroup(g)} className="bg-card border border-border rounded-2xl p-5 text-left hover:border-primary/50 hover:shadow-md transition-all animate-fade-in">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{g.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{g.courseName}</p>
                  </div>
                </div>
                {canSeeBranches && <p className="text-xs text-muted-foreground mb-1">🏢 {branchMap[g.branchId] || '-'}</p>}
                <p className="text-xs text-muted-foreground mb-2">💰 Kurs narxi: {g.coursePrice.toLocaleString()} so'm</p>
                <div className="text-xs space-y-1">
                  <p className="text-success">✅ To'langan: {g.totalPaid.toLocaleString()} so'm ({g.paidCount}/{g.studentCount})</p>
                  <p className="text-destructive">❌ Qarzdorlik: {g.totalDebt.toLocaleString()} so'm</p>
                </div>
              </button>
            ))}
            {visibleGroups.length === 0 && (
              <p className="col-span-full text-center text-sm text-muted-foreground py-8">{t('common.noData')}</p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <Button variant="ghost" size="sm" onClick={() => { setSelectedGroup(null); setStatusFilter(''); setSearch(''); }} className="gap-1 text-muted-foreground">
          <ChevronLeft className="h-4 w-4" /> {t('common.back')}
        </Button>

        {/* Month Selector inside selected group */}
        <div className="flex items-center gap-4 bg-card border border-border rounded-2xl px-3 py-1.5 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-lg h-8 w-8 hover:bg-muted">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-semibold text-foreground text-xs uppercase tracking-wider">{MONTHS[month]} {year}</span>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-lg h-8 w-8 hover:bg-muted">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
        <h1 className="text-xl font-bold text-foreground">{selectedGroup.name} — {t('sidebar.payments')}</h1>
        <Button variant="outline" size="sm" onClick={exportPayments} className="gap-2 rounded-xl">
          <FileSpreadsheet className="h-4 w-4" /> {t('common.export')}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        Kurs narxi: <span className="font-semibold text-foreground">{getCoursePrice(selectedGroup).toLocaleString()} so'm</span>
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 max-w-sm">
          <UniversalInput type="search" name="search" placeholder={t('common.search')} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="w-40">
          <UniversalInput type="select" name="status" options={statusOptions} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} />
        </div>
      </div>

      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Talaba</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Kurs narxi</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">To'langan</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Qarzdorlik</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Holat</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(row => (
              <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">
                  <button onClick={() => setDetailTarget(row)} className="text-left font-semibold text-primary hover:text-primary/80 hover:underline transition-colors">
                    {row.studentName}
                  </button>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{row.coursePrice.toLocaleString()} so'm</td>
                <td className="px-4 py-3 text-success">{row.totalPaid.toLocaleString()} so'm</td>
                <td className="px-4 py-3 text-destructive">{row.debt.toLocaleString()} so'm</td>
                <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                <td className="px-4 py-3 text-right">
                  {row.debt > 0 && (
                    <Button size="sm" variant="outline" className="gap-1 rounded-lg h-8 text-xs" onClick={() => { setPayTarget(row); setPayModalOpen(true); }}>
                      <Banknote className="h-3.5 w-3.5" /> {t('payment.pay')}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <EmptyState title={t('common.noData')} />}
      </div>

      <div className="md:hidden space-y-3">
        {payments.length === 0 && <EmptyState title={t('common.noData')} />}
        {payments.map(row => (
          <div key={row.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
            <div className="flex justify-between py-1">
              <span className="text-xs text-muted-foreground">Talaba</span>
              <button onClick={() => setDetailTarget(row)} className="text-sm font-semibold text-primary hover:underline">
                {row.studentName}
              </button>
            </div>
            <div className="flex justify-between py-1"><span className="text-xs text-muted-foreground">Kurs narxi</span><span className="text-sm">{row.coursePrice.toLocaleString()} so'm</span></div>
            <div className="flex justify-between py-1"><span className="text-xs text-muted-foreground">To'langan</span><span className="text-sm text-success">{row.totalPaid.toLocaleString()} so'm</span></div>
            <div className="flex justify-between py-1"><span className="text-xs text-muted-foreground">Qarzdorlik</span><span className="text-sm text-destructive">{row.debt.toLocaleString()} so'm</span></div>
            <div className="flex justify-between py-1"><span className="text-xs text-muted-foreground">Holat</span><StatusBadge status={row.status} /></div>
            {row.debt > 0 && (
              <div className="mt-3 pt-3 border-t border-border">
                <Button size="sm" className="w-full gap-1 rounded-xl text-xs" onClick={() => { setPayTarget(row); setPayModalOpen(true); }}>
                  <Banknote className="h-3.5 w-3.5" /> {t('payment.pay')}
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pay Modal Form */}
      <ModalForm
        isOpen={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title={`${t('payment.pay')} — ${payTarget?.studentName || ''}`}
        schema={paySchema}
        fields={[{ type: 'number' as const, name: 'amount', label: `To'lov miqdori (Qarzdorlik: ${payTarget?.debt?.toLocaleString() || 0} so'm)`, required: true }]}
        defaultValues={{ amount: payTarget?.debt || 0 }}
        onSubmit={handlePay}
        submitLabel={t('payment.pay')}
        size="sm"
      />

      {/* Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={() => setDetailTarget(null)}>
          <div className="bg-card border border-border rounded-2xl shadow-elevated max-w-lg w-full mx-4 overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/35">
              <div>
                <h3 className="font-bold text-foreground text-base">{detailTarget.studentName}</h3>
                <p className="text-xs text-muted-foreground">{MONTHS[month]} {year} — To'lovlar tarixi</p>
              </div>
              <button onClick={() => setDetailTarget(null)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-muted/30 border border-border p-3 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Kurs narxi</span>
                  <p className="font-semibold text-sm text-foreground mt-1">{detailTarget.coursePrice.toLocaleString()} so'm</p>
                </div>
                <div className="bg-success/5 border border-success/15 p-3 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-success/75 tracking-wider">To'langan</span>
                  <p className="font-semibold text-sm text-success mt-1">{detailTarget.totalPaid.toLocaleString()} so'm</p>
                </div>
                <div className="bg-destructive/5 border border-destructive/15 p-3 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-destructive/75 tracking-wider">Qarzdorlik</span>
                  <p className="font-semibold text-sm text-destructive mt-1">{detailTarget.debt.toLocaleString()} so'm</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Amalga oshirilgan to'lovlar listi</h4>
                <div className="border border-border rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="px-4 py-2.5 font-medium text-muted-foreground">Sana</th>
                        <th className="px-4 py-2.5 font-medium text-muted-foreground text-right">To'langan summa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailTarget.monthlyPayments.length > 0 ? (
                        detailTarget.monthlyPayments.map((p: any) => (
                          <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                            <td className="px-4 py-2.5 text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              {new Date(p.paid_at).toLocaleString('uz-UZ', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-success text-right">
                              +{Number(p.amount).toLocaleString()} so'm
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={2} className="text-center py-6 text-muted-foreground text-xs">
                            Ushbu oyda hech qanday to'lov amalga oshirilmagan
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex justify-end px-6 py-4 border-t border-border bg-muted/10">
              <Button onClick={() => setDetailTarget(null)} className="rounded-xl px-4 py-2 text-xs">
                Yopish
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    paid: 'bg-success/10 text-success',
    unpaid: 'bg-destructive/10 text-destructive',
  };
  const labels: Record<string, string> = {
    paid: "To'langan",
    unpaid: "Qarzdor",
  };
  return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-muted text-muted-foreground'}`}>{labels[status] || status}</span>;
}

export default AdminPayments;
