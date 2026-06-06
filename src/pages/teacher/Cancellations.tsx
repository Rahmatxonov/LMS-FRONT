import React, { useMemo } from 'react';
import { CalendarOff, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { useReschedules, useUpdateReschedule } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';

type CancellationStatus = 'cancelled' | 'rescheduled' | 'completed';

const statusConfig: Record<CancellationStatus, { label: string; cls: string; icon: React.ElementType }> = {
  cancelled: { label: 'Qoldirilgan', cls: 'bg-destructive/15 text-destructive border-destructive/30', icon: CalendarOff },
  rescheduled: { label: 'Ko\'chirilgan', cls: 'bg-warning/15 text-warning border-warning/30', icon: Clock },
  completed: { label: 'O\'tib berilgan', cls: 'bg-success/15 text-success border-success/30', icon: CheckCircle2 },
};

const TeacherCancellations: React.FC = () => {
  const { user } = useAuthStore();
  const { data: cancellations = [], isLoading } = useReschedules();
  const updateReschedule = useUpdateReschedule();

  const mine = useMemo(() => {
    if (!user) return [];
    const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
    return cancellations.filter((c: any) => 
      c.teacherName.toLowerCase().includes(fullName) || 
      String(c.teacherId) === String(user.id)
    );
  }, [cancellations, user]);

  const handleComplete = async (c: any) => {
    try {
      await updateReschedule.mutateAsync({
        id: c.id,
        payload: {
          groupId: c.groupId,
          date: c.date,
          reason: c.reason,
          rescheduledTo: c.rescheduledTo,
          status: 'completed',
        }
      });
      toast.success('Dars o\'tib berilgan deb belgilandi');
    } catch (e) {}
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Mening qoldirilgan darslarim</h1>
        <p className="text-sm text-muted-foreground mt-1">Qoldirilgan darsni o'tib bergach "O'tib berdim" tugmasini bosing</p>
      </div>

      <div className="grid gap-3">
        {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">Yuklanmoqda...</div>
        ) : mine.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-10 text-center text-muted-foreground">
            Hech qanday qoldirilgan dars yo'q
          </div>
        ) : (
          mine.map(c => {
            const cfg = statusConfig[c.status as CancellationStatus] || statusConfig.cancelled;
            const Icon = cfg.icon;
            return (
              <div key={c.id} className="bg-card rounded-2xl border border-border p-4 shadow-card">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${cfg.cls}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-foreground">{c.groupName}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-lg border ${cfg.cls}`}>{cfg.label}</span>
                      </div>
                      <p className="text-sm text-foreground mt-1.5">{c.reason}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span>📅 {c.date}</span>
                        {c.rescheduledTo && <span>↪ Yangi sana: {c.rescheduledTo}</span>}
                        <span>⏱ {c.hours} soat</span>
                      </div>
                    </div>
                  </div>
                  {c.status !== 'completed' && (
                    <Button onClick={() => handleComplete(c)} className="rounded-xl">
                      <CheckCircle2 className="h-4 w-4 mr-1.5" /> O'tib berdim
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TeacherCancellations;
