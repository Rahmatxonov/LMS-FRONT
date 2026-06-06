import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarOff, Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { useGroups, useReschedules, useCreateReschedule, useDeleteReschedule } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type CancellationStatus = 'cancelled' | 'rescheduled' | 'completed';

const statusConfig: Record<CancellationStatus, { label: string; cls: string; icon: React.ElementType }> = {
  cancelled: { label: 'Qoldirilgan', cls: 'bg-destructive/15 text-destructive border-destructive/30', icon: CalendarOff },
  rescheduled: { label: 'Ko\'chirilgan', cls: 'bg-warning/15 text-warning border-warning/30', icon: Clock },
  completed: { label: 'O\'tib berilgan', cls: 'bg-success/15 text-success border-success/30', icon: CheckCircle2 },
};

const LessonCancellations: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: cancellations = [], isLoading: isCancellationsLoading } = useReschedules();

  const createReschedule = useCreateReschedule();
  const deleteReschedule = useDeleteReschedule();

  const branchGroups = useMemo(() => {
    if (!user) return [];
    if (user.role === 'superadmin') return groups;
    if (user.role === 'admin' || !user.branchId) return groups;
    return groups.filter(g => g.branchId === user.branchId);
  }, [groups, user]);

  const branchCancellations = useMemo(() => {
    const ids = new Set(branchGroups.map(g => g.id));
    return cancellations.filter(c => ids.has(c.groupId));
  }, [cancellations, branchGroups]);

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | CancellationStatus>('all');
  const [form, setForm] = useState({
    groupId: '',
    date: new Date().toISOString().slice(0, 10),
    reason: '',
    rescheduledTo: '',
    hours: 2,
  });

  const filtered = filter === 'all' ? branchCancellations : branchCancellations.filter(c => c.status === filter);

  const handleSubmit = async () => {
    if (!form.groupId || !form.reason.trim()) {
      toast.error('Guruh va sababni kiriting');
      return;
    }
    const group = branchGroups.find(g => g.id === form.groupId);
    if (!group || !user) return;

    const status: CancellationStatus = form.rescheduledTo ? 'rescheduled' : 'cancelled';
    
    try {
      await createReschedule.mutateAsync({
        groupId: group.id,
        date: form.date,
        reason: form.reason.trim(),
        status,
        rescheduledTo: form.rescheduledTo || undefined,
        hours: Number(form.hours) || 2,
      });
      toast.success('Dars qoldirildi va saqlandi');
      setOpen(false);
      setForm({ groupId: '', date: new Date().toISOString().slice(0, 10), reason: '', rescheduledTo: '', hours: 2 });
    } catch (e) {}
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReschedule.mutateAsync(id);
      toast.success('Muvaffaqiyatli o\'chirildi');
    } catch (e) {}
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Qoldirilgan darslar</h1>
          <p className="text-sm text-muted-foreground mt-1">Bayram, kasal yoki boshqa sabablar bilan dars qoldirish</p>
        </div>
        <Button onClick={() => setOpen(true)} className="rounded-xl">
          <Plus className="h-4 w-4 mr-1.5" /> Dars qoldirish
        </Button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'cancelled', 'rescheduled', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
              filter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground border-border hover:bg-muted'
            }`}
          >
            {f === 'all' ? t('common.all') : statusConfig[f].label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="grid gap-3">
        {isCancellationsLoading ? (
          <div className="text-center py-10 text-muted-foreground">{t('common.loading')}...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-10 text-center text-muted-foreground">
            Hech qanday qoldirilgan dars yo'q
          </div>
        ) : (
          filtered.map(c => {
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
                        <span className="text-xs text-muted-foreground">• {c.teacherName}</span>
                      </div>
                      <p className="text-sm text-foreground mt-1.5">{c.reason}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span>📅 {c.date}</span>
                        {c.rescheduledTo && <span>↪ Yangi sana: {c.rescheduledTo}</span>}
                        <span>⏱ {c.hours} soat</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(c.id)}
                    className="text-destructive hover:bg-destructive/10 rounded-xl"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Dars qoldirish</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Guruh *</Label>
              <Select value={form.groupId} onValueChange={v => setForm({ ...form, groupId: v })}>
                <SelectTrigger><SelectValue placeholder="Guruhni tanlang" /></SelectTrigger>
                <SelectContent>
                  {branchGroups.map(g => (
                    <SelectItem key={g.id} value={g.id}>{g.name} — {g.teacherName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Dars sanasi *</Label>
                <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <Label>Soatlar</Label>
                <Input type="number" min={1} max={8} value={form.hours} onChange={e => setForm({ ...form, hours: Number(e.target.value) })} />
              </div>
            </div>
            <div>
              <Label>Sabab *</Label>
              <Textarea
                rows={3}
                placeholder="Masalan: Bayram munosabati bilan, ustoz kasal..."
                value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
              />
            </div>
            <div>
              <Label>Boshqa kunga ko'chirish (ixtiyoriy)</Label>
              <Input type="date" value={form.rescheduledTo} onChange={e => setForm({ ...form, rescheduledTo: e.target.value })} />
              <p className="text-xs text-muted-foreground mt-1">
                Agar to'ldirsangiz — dars "ko'chirilgan" deb belgilanadi va o'tib bergach maoshga qo'shiladi
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>{t('common.cancel')}</Button>
            <Button onClick={handleSubmit}>E'lon qilish</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LessonCancellations;
