import React from 'react';
import { useTranslation } from 'react-i18next';
import { CreditCard, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { studentService } from '@/services';

const statusIcons = {
  paid: { icon: CheckCircle, className: 'text-success' },
  unpaid: { icon: AlertTriangle, className: 'text-destructive' },
  pending: { icon: Clock, className: 'text-warning' },
};

const StudentPayments: React.FC = () => {
  const { t } = useTranslation();
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentService.getProfile(),
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['student-payments', profile?.id],
    queryFn: () => studentService.getPayments(Number(profile?.id)),
    enabled: !!profile?.id,
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.payments')}</h1>
      
      {profile && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
          <div className="bg-card rounded-2xl border border-border p-5 shadow-card flex flex-col items-center justify-center">
             <span className="text-3xl font-bold text-success">{new Intl.NumberFormat('uz-UZ').format(Number(profile.total_paid || 0))} so'm</span>
             <span className="text-sm text-muted-foreground mt-1">Jami to'langan</span>
          </div>
          <div className="bg-card rounded-2xl border border-destructive/30 p-5 shadow-card flex flex-col items-center justify-center">
             <span className="text-3xl font-bold text-destructive">{new Intl.NumberFormat('uz-UZ').format(Number(profile.debt || 0))} so'm</span>
             <span className="text-sm text-muted-foreground mt-1">Qarzdorlik</span>
          </div>
        </div>
      )}
      {isLoading ? (
         <div className="text-center py-10 text-muted-foreground">Yuklanmoqda...</div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          {payments.map((p, i) => {
            const config = statusIcons[p.status as keyof typeof statusIcons] || statusIcons.pending;
            const Icon = config.icon;
            return (
              <div key={p.id || i} className="flex items-center justify-between px-5 py-4 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">To'lov</p>
                    <p className="text-xs text-muted-foreground">{new Date(p.paid_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-foreground">{new Intl.NumberFormat('uz-UZ').format(Number(p.amount))} so'm</span>
                  <Icon className={`h-5 w-5 ${config.className}`} />
                </div>
              </div>
            );
          })}
          {payments.length === 0 && (
             <div className="text-center py-6 text-muted-foreground">{t('common.noData')}</div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentPayments;
