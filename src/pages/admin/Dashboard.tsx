import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users, GraduationCap, CreditCard, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useQuery } from '@tanstack/react-query';
import { statsService } from '@/services';

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: () => statsService.get(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>
        <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
      </div>
    );
  }

  const recentPayments: any[] = stats?.recent_payments || [];
  const todayGroups: any[] = stats?.today_groups || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('dashboard.totalStudents')} value={stats?.total_students ?? 0} icon={<Users className="h-5 w-5 text-primary" />} variant="gradient" />
        <StatCard title={t('dashboard.totalTeachers')} value={stats?.total_teachers ?? 0} icon={<GraduationCap className="h-5 w-5 text-primary" />} />
        <StatCard
          title={t('dashboard.monthlyPayments')}
          value={new Intl.NumberFormat('uz-UZ').format(stats?.monthly_payments || 0)}
          icon={<CreditCard className="h-5 w-5 text-success" />}
          variant="primary"
        />
        <StatCard title={t('dashboard.debtors')} value={stats?.debtors ?? 0} icon={<AlertTriangle className="h-5 w-5 text-warning" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> Oxirgi to'lovlar
          </h3>
          <div className="space-y-3">
            {recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('common.noData')}</p>
            ) : recentPayments.map((p: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm text-foreground">{p.student_name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{new Intl.NumberFormat('uz-UZ').format(p.amount)} so'm</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success">to'langan</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" /> Bugungi darslar
          </h3>
          <div className="space-y-3">
            {todayGroups.length === 0 ? (
              <p className="text-sm text-muted-foreground">Bugun dars yo'q</p>
            ) : todayGroups.map((g: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-foreground">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{g.teacher_name}</p>
                </div>
                {g.start_time && (
                  <span className="text-xs bg-muted px-2.5 py-1 rounded-lg text-muted-foreground">
                    {g.start_time.slice(0, 5)} - {g.end_time?.slice(0, 5)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
