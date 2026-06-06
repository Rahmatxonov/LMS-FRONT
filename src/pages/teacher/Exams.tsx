import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Plus, Users, Calendar, Eye, ExternalLink, Trash2, Pencil, FileCheck2, X, GraduationCap, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useCreateTeacherExam,
  useDeleteTeacherExam,
  useExamResults,
  useGradeExamResult,
  useGroups,
  useTeacherExams,
  useUpdateTeacherExam,
} from '@/hooks/useApi';

const emptyDraft = {
  title: '',
  description: '',
  deadline: '',
  maxScore: 100,
};

interface TeacherExamsProps {
  readOnly?: boolean;
}

const TeacherExams: React.FC<TeacherExamsProps> = ({ readOnly = false }) => {
  const { t } = useTranslation();
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: exams = [], isLoading: isExamsLoading } = useTeacherExams();
  const { data: results = [], isLoading: isResultsLoading } = useExamResults();
  const createExam = useCreateTeacherExam();
  const updateExam = useUpdateTeacherExam();
  const deleteExam = useDeleteTeacherExam();
  const gradeResult = useGradeExamResult();

  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [viewingExamId, setViewingExamId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [file, setFile] = useState<File | null>(null);
  const [grades, setGrades] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const examsByGroup = useMemo(() => {
    const map: Record<string, any[]> = {};
    groups.forEach((group: any) => {
      map[group.id] = exams.filter((exam: any) => exam.groupId === group.id);
    });
    return map;
  }, [groups, exams]);

  const resultsByExam = useMemo(() => {
    const map: Record<string, any[]> = {};
    results.forEach((result: any) => {
      map[result.examId] = [...(map[result.examId] || []), result];
    });
    return map;
  }, [results]);

  const groupExams = selectedGroup ? examsByGroup[selectedGroup] || [] : [];
  const viewedExam = exams.find((exam: any) => exam.id === viewingExamId);
  const viewedResults = viewingExamId ? resultsByExam[viewingExamId] || [] : [];

  const openCreate = () => {
    setEditingExam(null);
    setDraft(emptyDraft);
    setFile(null);
    setShowForm(true);
  };

  const openEdit = (exam: any) => {
    setEditingExam(exam);
    setDraft({
      title: exam.title,
      description: exam.description || '',
      deadline: exam.deadline?.slice(0, 16) || '',
      maxScore: Number(exam.maxScore || 100),
    });
    setFile(null);
    setShowForm(true);
  };

  const saveExam = async () => {
    if (!draft.title.trim() || !draft.deadline || !selectedGroup) return;
    const payload = {
      group: Number(selectedGroup),
      title: draft.title.trim(),
      description: draft.description.trim(),
      deadline: draft.deadline,
      max_score: Number(draft.maxScore) || 100,
      file,
    };
    if (editingExam) {
      await updateExam.mutateAsync({ id: editingExam.id, payload });
    } else {
      await createExam.mutateAsync(payload);
    }
    setShowForm(false);
    setEditingExam(null);
    setDraft(emptyDraft);
    setFile(null);
  };

  const saveGrade = async (resultId: string) => {
    const raw = grades[resultId];
    if (raw === undefined || raw.trim() === '') return;
    const score = Number(raw);
    if (Number.isNaN(score)) return;
    await gradeResult.mutateAsync({
      id: resultId,
      score,
      teacher_comment: feedbacks[resultId],
    });
  };

  if (!selectedGroup) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5"><GraduationCap className="h-5 w-5 text-primary" /></div>
          <h1 className="text-2xl font-bold text-foreground">{t('sidebar.exams')}</h1>
        </div>
        {isGroupsLoading || isExamsLoading ? (
          <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group: any) => (
              <button key={group.id} onClick={() => setSelectedGroup(group.id)} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all text-left">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5"><Users className="h-5 w-5 text-primary" /></div>
                  <div>
                    <h3 className="font-semibold text-foreground">{group.name}</h3>
                    <p className="text-xs text-muted-foreground">{(examsByGroup[group.id] || []).length} {t('exams.examsCount')} - {group.studentCount || 0} {t('exams.studentsShort')}</p>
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

  if (viewedExam) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setViewingExamId(null)} className="rounded-xl">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-foreground truncate">{viewedExam.title}</h1>
            <p className="text-sm text-muted-foreground truncate">{viewedExam.description}</p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">{t('exams.submitted')}: {viewedResults.length}</span>
            <span className="text-xs text-muted-foreground">{t('exams.maxScore')}: {viewedExam.maxScore}</span>
          </div>
          {isResultsLoading ? (
            <div className="text-center py-10 text-muted-foreground text-sm">{t('common.loading')}...</div>
          ) : viewedResults.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>
          ) : viewedResults.map((result: any) => (
            <div key={result.id} className="px-5 py-4 border-b border-border last:border-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{result.studentName}</p>
                <p className="text-xs text-muted-foreground">{result.fileName} - {new Date(result.submittedAt).toLocaleString()}</p>
                {result.fileUrl && (
                  <a href={result.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary mt-1 hover:underline">
                    <ExternalLink className="h-3 w-3" /> {t('exams.viewFile')}
                  </a>
                )}
              </div>

              {readOnly ? (
                <span className="text-sm font-bold px-3 py-1.5 rounded-lg bg-success/10 text-success">
                  {result.grade ?? '-'} / {viewedExam.maxScore}
                </span>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Input placeholder={t('exams.feedbackPh')} defaultValue={result.feedback || ''} className="h-9 w-full sm:w-48" onChange={e => setFeedbacks(prev => ({ ...prev, [result.id]: e.target.value }))} />
                  <Input type="number" min={0} max={viewedExam.maxScore} defaultValue={result.grade ?? ''} className="w-20 h-9 text-center" onChange={e => setGrades(prev => ({ ...prev, [result.id]: e.target.value }))} />
                  <Button size="sm" onClick={() => saveGrade(result.id)}>{t('common.save')}</Button>
                </div>
              )}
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
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => setSelectedGroup(null)} className="rounded-xl">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground truncate">{group?.name} - {t('sidebar.exams')}</h1>
        </div>
        {!readOnly && <Button className="gap-2 rounded-xl" onClick={openCreate}><Plus className="h-4 w-4" /> {t('exams.create')}</Button>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groupExams.map((exam: any) => {
          const isPast = new Date(exam.deadline) < new Date();
          const resultCount = (resultsByExam[exam.id] || []).length;
          return (
            <div key={exam.id} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated transition-all">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary/10 p-3"><FileCheck2 className="h-5 w-5 text-primary" /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-foreground">{exam.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{exam.description}</p>
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3.5 w-3.5" /> {exam.deadline}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${isPast ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}>{isPast ? t('exams.expired') : t('exams.active')}</span>
                    <span className="text-xs text-muted-foreground">{resultCount} {t('exams.submitted')}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <Button variant="outline" size="sm" className="rounded-xl gap-1 flex-1" onClick={() => setViewingExamId(exam.id)}>
                  <Eye className="h-3.5 w-3.5" /> {t('exams.viewSubmissions')}
                </Button>
                {!readOnly && (
                  <>
                    <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => openEdit(exam)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="rounded-xl text-destructive" onClick={() => deleteExam.mutateAsync(exam.id)}><Trash2 className="h-4 w-4" /></Button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {groupExams.length === 0 && <div className="col-span-full text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>}
      </div>

      {showForm && !readOnly && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-foreground/20 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className="bg-card rounded-t-2xl md:rounded-2xl shadow-elevated w-full max-w-lg mx-0 md:mx-4 p-6 animate-slide-up md:animate-scale-in max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{editingExam ? t('exams.edit') : t('exams.create')}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-xl hover:bg-muted"><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <Input value={draft.title} placeholder={t('exams.title')} onChange={e => setDraft({ ...draft, title: e.target.value })} />
              <textarea value={draft.description} placeholder={t('exams.description')} onChange={e => setDraft({ ...draft, description: e.target.value })} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <Input type="datetime-local" value={draft.deadline} onChange={e => setDraft({ ...draft, deadline: e.target.value })} />
                <Input type="number" min={1} value={draft.maxScore} onChange={e => setDraft({ ...draft, maxScore: Number(e.target.value) || 100 })} />
              </div>
              <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
              <Button variant="outline" className="w-full gap-2 rounded-xl" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> {file ? file.name : 'Fayl tanlash'}
              </Button>
            </div>
            <div className="flex gap-3 mt-5">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setShowForm(false)}>{t('common.cancel')}</Button>
              <Button className="flex-1 rounded-xl" onClick={saveExam} disabled={createExam.isPending || updateExam.isPending}>{t('common.save')}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherExams;
