import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Calendar, Plus, ChevronLeft, Users, CheckCircle, Eye, ExternalLink, X, Upload, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useCreateTeacherHomework,
  useDeleteTeacherHomework,
  useGradeTeacherSubmission,
  useGroups,
  useTeacherHomeworks,
  useTeacherSubmissions,
} from '@/hooks/useApi';

const TeacherHomework: React.FC = () => {
  const { t } = useTranslation();
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: homeworks = [], isLoading: isHomeworksLoading } = useTeacherHomeworks();
  const { data: submissions = [], isLoading: isSubmissionsLoading } = useTeacherSubmissions();
  const createHomework = useCreateTeacherHomework();
  const deleteHomework = useDeleteTeacherHomework();
  const gradeSubmission = useGradeTeacherSubmission();

  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [viewingHw, setViewingHw] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draftGrades, setDraftGrades] = useState<Record<string, string>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState({ title: '', description: '', deadline: '' });
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const submissionsByHomework = useMemo(() => {
    const map: Record<string, any[]> = {};
    submissions.forEach((sub: any) => {
      map[sub.homeworkId] = [...(map[sub.homeworkId] || []), sub];
    });
    return map;
  }, [submissions]);

  const homeworkByGroup = useMemo(() => {
    const map: Record<string, any[]> = {};
    groups.forEach((group: any) => {
      map[group.id] = homeworks.filter((task: any) => task.groupId === group.id);
    });
    return map;
  }, [groups, homeworks]);

  const filteredHomework = selectedGroup ? homeworkByGroup[selectedGroup] || [] : [];
  const viewedHw = homeworks.find((task: any) => task.id === viewingHw);
  const viewedSubs = viewingHw ? submissionsByHomework[viewingHw] || [] : [];

  const resetDraft = () => {
    setDraft({ title: '', description: '', deadline: '' });
    setFile(null);
  };

  const saveHomework = async () => {
    if (!selectedGroup || !draft.title.trim() || !draft.deadline) return;
    await createHomework.mutateAsync({
      group: Number(selectedGroup),
      title: draft.title.trim(),
      description: draft.description.trim(),
      deadline: draft.deadline,
      file,
    });
    resetDraft();
    setShowCreateForm(false);
  };

  const saveGrade = async (submissionId: string) => {
    const raw = draftGrades[submissionId];
    if (raw === undefined || raw.trim() === '') return;
    const score = Number(raw);
    if (Number.isNaN(score)) return;
    await gradeSubmission.mutateAsync({
      id: submissionId,
      score,
      teacher_comment: comments[submissionId],
    });
  };

  if (!selectedGroup) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.homework')}</h1>
        {isGroupsLoading || isHomeworksLoading ? (
          <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {groups.map((group: any) => (
              <button key={group.id} onClick={() => setSelectedGroup(group.id)}
                className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5"><Users className="h-5 w-5 text-primary" /></div>
                  <div>
                    <h3 className="font-semibold text-foreground">{group.name}</h3>
                    <p className="text-xs text-muted-foreground">{(homeworkByGroup[group.id] || []).length} ta vazifa</p>
                  </div>
                </div>
              </button>
            ))}
            {groups.length === 0 && <p className="text-sm text-muted-foreground">{t('common.noData')}</p>}
          </div>
        )}
      </div>
    );
  }

  if (viewedHw) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setViewingHw(null)} className="rounded-xl">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">{viewedHw.title}</h1>
            <p className="text-sm text-muted-foreground">{viewedHw.description}</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <span className="text-sm font-semibold text-foreground">Topshirganlar: {viewedSubs.length}</span>
          </div>
          {isSubmissionsLoading ? (
            <div className="text-center py-10 text-muted-foreground text-sm">{t('common.loading')}...</div>
          ) : viewedSubs.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>
          ) : viewedSubs.map((sub: any) => (
            <div key={sub.id} className="flex flex-col md:flex-row md:items-center justify-between px-5 py-3 border-b border-border last:border-0 gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{sub.studentName}</p>
                <p className="text-xs text-muted-foreground">{sub.fileName} - {new Date(sub.submittedAt).toLocaleString()}</p>
                {sub.fileUrl && (
                  <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary mt-1 hover:underline">
                    <ExternalLink className="h-3 w-3" /> Faylni ko'rish
                  </a>
                )}
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <Input defaultValue={sub.feedback || ''} placeholder="Izoh (ixtiyoriy)" className="h-9 sm:w-48" onChange={e => setComments(prev => ({ ...prev, [sub.id]: e.target.value }))} />
                <Input type="number" min={0} max={100} defaultValue={sub.grade ?? ''} placeholder="Baho" className="w-20 h-9 text-center" onChange={e => setDraftGrades(prev => ({ ...prev, [sub.id]: e.target.value }))} />
                <Button size="sm" onClick={() => saveGrade(sub.id)}>{t('common.save')}</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const group = groups.find((item: any) => item.id === selectedGroup);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setSelectedGroup(null)} className="rounded-xl">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">{group?.name} - {t('sidebar.homework')}</h1>
        </div>
        <Button className="gap-2 rounded-xl" onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4" /> {t('common.add')}
        </Button>
      </div>

      <div className="space-y-3">
        {filteredHomework.map((hw: any) => {
          const isPast = new Date(hw.dueDate) < new Date();
          const hwSubs = submissionsByHomework[hw.id] || [];
          return (
            <div key={hw.id} className="bg-card rounded-2xl border border-border p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />{hw.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">{hw.description}</p>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" /> Muddat: {hw.dueDate}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${isPast ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}>
                      {isPast ? "Muddati o'tgan" : 'Faol'}
                    </span>
                    {hw.fileUrl && <a href={hw.fileUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">Fayl</a>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5 text-success" />
                    <span className="text-sm font-medium text-foreground">{hwSubs.length}</span>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl gap-1 text-xs" onClick={() => setViewingHw(hw.id)}>
                    <Eye className="h-3.5 w-3.5" /> Ko'rish
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-xl text-destructive" onClick={() => deleteHomework.mutateAsync(hw.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
        {filteredHomework.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>}
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={() => setShowCreateForm(false)}>
          <div className="bg-card rounded-t-2xl md:rounded-2xl shadow-elevated w-full max-w-lg mx-0 md:mx-4 p-6 animate-slide-up md:animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Uy ishi qo'shish</h3>
              <button onClick={() => setShowCreateForm(false)} className="p-1.5 rounded-xl hover:bg-muted"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <Input value={draft.title} placeholder="Vazifa nomi" onChange={e => setDraft({ ...draft, title: e.target.value })} />
              <textarea value={draft.description} placeholder="Tavsif" onChange={e => setDraft({ ...draft, description: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <Input type="datetime-local" value={draft.deadline} onChange={e => setDraft({ ...draft, deadline: e.target.value })} />
              <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
              <Button variant="outline" className="w-full gap-2 rounded-xl" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> {file ? file.name : 'Fayl tanlash'}
              </Button>
            </div>
            <div className="flex gap-3 mt-5">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowCreateForm(false)}>{t('common.cancel')}</Button>
              <Button className="flex-1 rounded-xl" onClick={saveHomework} disabled={createHomework.isPending}>{t('common.save')}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherHomework;
