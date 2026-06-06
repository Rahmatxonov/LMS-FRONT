import React from 'react';
import { useTranslation } from 'react-i18next';
import { CreditCard, Wallet, AlertTriangle, TrendingDown } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useQuery } from '@tanstack/react-query';
import { statsService } from '@/services';

const AccountantDashboard: React.FC = () => {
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

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.dashboard')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.monthlyPayments')}
          value={new Intl.NumberFormat('uz-UZ').format(stats?.monthly_payments || 0)}
          icon={<CreditCard className="h-5 w-5 text-success" />}
          variant="primary"
        />
        <StatCard
          title={t('dashboard.monthlySalary')}
          value={new Intl.NumberFormat('uz-UZ').format(stats?.monthly_salary || 0)}
          icon={<Wallet className="h-5 w-5 text-info" />}
        />
        <StatCard title={t('dashboard.debtors')} value={stats?.debtors ?? 0} icon={<AlertTriangle className="h-5 w-5 text-warning" />} />
        <StatCard
          title={t('dashboard.totalDebt')}
          value={new Intl.NumberFormat('uz-UZ').format(stats?.total_debt || 0)}
          icon={<TrendingDown className="h-5 w-5 text-destructive" />}
          variant="gradient"
        />
      </div>
    </div>
  );
};

export default AccountantDashboard;
