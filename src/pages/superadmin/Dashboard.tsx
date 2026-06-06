import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Users, GraduationCap, Layers, CreditCard, AlertTriangle } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useQuery } from '@tanstack/react-query';
import { statsService } from '@/services';

const SuperadminDashboard: React.FC = () => {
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

  const branchStats: any[] = stats?.branch_stats || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('dashboard.totalBranches')} value={stats?.total_branches ?? 0} icon={<Building2 className="h-5 w-5 text-primary" />} variant="gradient" />
        <StatCard title={t('dashboard.totalGroups')} value={stats?.total_groups ?? 0} icon={<Layers className="h-5 w-5 text-primary" />} />
        <StatCard title={t('dashboard.totalStudents')} value={stats?.total_students ?? 0} icon={<Users className="h-5 w-5 text-primary" />} variant="primary" />
        <StatCard title={t('dashboard.totalTeachers')} value={stats?.total_teachers ?? 0} icon={<GraduationCap className="h-5 w-5 text-primary" />} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl border border-border p-5 shadow-card flex flex-col items-center justify-center">
          <CreditCard className="h-6 w-6 text-success mb-2" />
          <span className="text-2xl font-bold text-success">{new Intl.NumberFormat('uz-UZ').format(stats?.total_paid || 0)} so'm</span>
          <span className="text-sm text-muted-foreground mt-1">Jami to'langan (barcha vaqt)</span>
        </div>
        <div className="bg-card rounded-2xl border border-destructive/30 p-5 shadow-card flex flex-col items-center justify-center">
          <AlertTriangle className="h-6 w-6 text-warning mb-2" />
          <span className="text-2xl font-bold text-warning">{stats?.debtors ?? 0} ta</span>
          <span className="text-sm text-muted-foreground mt-1">Qarzdor o'quvchilar</span>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" /> {t('dashboard.branchOverview')}
        </h3>
        {branchStats.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('common.noData')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {branchStats.map((b: any) => (
              <div key={b.id} className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-foreground">{b.name}</h4>
                  <span className="text-xs text-muted-foreground">{b.staff_count} xodim</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{b.address}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg bg-card p-2">
                    <p className="text-xs text-muted-foreground">{t('sidebar.groups')}</p>
                    <p className="font-bold text-foreground">{b.group_count}</p>
                  </div>
                  <div className="rounded-lg bg-card p-2">
                    <p className="text-xs text-muted-foreground">{t('sidebar.students')}</p>
                    <p className="font-bold text-foreground">{b.student_count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperadminDashboard;
