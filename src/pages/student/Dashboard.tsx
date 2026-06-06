import React from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Star, CreditCard, FileText, TrendingUp, Activity } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useQuery } from '@tanstack/react-query';
import { statsService, newsService } from '@/services';

const StudentDashboard: React.FC = () => {
  const { t } = useTranslation();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: () => statsService.get(),
  });

  const { data: news = [] } = useQuery({
    queryKey: ['news'],
    queryFn: () => newsService.list(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>
        <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('sidebar.myCourses')} value={stats?.group_name || '—'} icon={<BookOpen className="h-5 w-5 text-primary" />} variant="gradient" />
        <StatCard title="O'rtacha ball" value={`${stats?.average_score ?? 0} ball`} icon={<Star className="h-5 w-5 text-warning" />} />
        <StatCard title="Davomat" value={`${stats?.attendance_percentage ?? 0}%`} icon={<Activity className="h-5 w-5 text-success" />} />
        <StatCard title={t('dashboard.pendingHomework')} value={stats?.pending_homeworks ?? 0} icon={<FileText className="h-5 w-5 text-info" />} />
      </div>

      {/* Payment info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl border border-border p-5 shadow-card flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-success">{new Intl.NumberFormat('uz-UZ').format(stats?.total_paid || 0)} so'm</span>
          <span className="text-sm text-muted-foreground mt-1">Jami to'langan</span>
        </div>
        <div className="bg-card rounded-2xl border border-destructive/30 p-5 shadow-card flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-destructive">{new Intl.NumberFormat('uz-UZ').format(Math.max(0, stats?.debt || 0))} so'm</span>
          <span className="text-sm text-muted-foreground mt-1">Qarzdorlik</span>
        </div>
      </div>

      {/* News */}
      <div className="bg-card rounded-2xl border border-border p-5 shadow-card">
        <h3 className="font-semibold text-foreground mb-4">{t('dashboard.recentNews')}</h3>
        <div className="space-y-3">
          {news.slice(0, 4).map((n: any, i: number) => (
            <div key={i} className="py-2 border-b border-border last:border-0">
              <p className="text-sm font-medium text-foreground">{n.title}</p>
              <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleDateString()}</p>
            </div>
          ))}
          {news.length === 0 && <div className="text-sm text-muted-foreground">{t('common.noData')}</div>}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
