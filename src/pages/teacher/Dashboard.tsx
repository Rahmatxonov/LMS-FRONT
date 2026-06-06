import React from 'react';
import { useTranslation } from 'react-i18next';
import { Layers, ClipboardList, FileText, Clock, Users } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useQuery } from '@tanstack/react-query';
import { statsService } from '@/services';

const TeacherDashboard: React.FC = () => {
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

  const todayGroups: any[] = stats?.today_groups || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('sidebar.myGroups')} value={stats?.total_groups ?? 0} icon={<Layers className="h-5 w-5 text-primary" />} variant="gradient" />
        <StatCard title="Jami o'quvchilar" value={stats?.total_students ?? 0} icon={<Users className="h-5 w-5 text-info" />} />
        <StatCard title="Tekshirilmagan uy ishlari" value={stats?.pending_submissions ?? 0} icon={<FileText className="h-5 w-5 text-warning" />} />
        <StatCard title={t('sidebar.attendance')} value={`${stats?.attendance_percentage ?? 0}%`} icon={<ClipboardList className="h-5 w-5 text-success" />} />
      </div>

      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" /> {t('dashboard.todayLessons')}
        </h3>
        <div className="space-y-3">
          {todayGroups.length === 0 ? (
            <p className="text-sm text-muted-foreground">Bugun dars yo'q</p>
          ) : (
            todayGroups.map((g: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm font-medium text-foreground">{g.name}</span>
                {g.start_time && (
                  <span className="text-xs bg-muted px-2.5 py-1 rounded-lg text-muted-foreground">
                    {g.start_time.slice(0, 5)} - {g.end_time?.slice(0, 5)}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
