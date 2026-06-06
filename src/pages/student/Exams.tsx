import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Upload, File, X, CheckCircle, ExternalLink, GraduationCap, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentExamService, studentExamResultService, studentService } from '@/services';
import { toast } from 'sonner';

const StudentExams: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [uploadingExamId, setUploadingExamId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: exams = [], isLoading: isExamsLoading } = useQuery({
    queryKey: ['student-exams'],
    queryFn: () => studentExamService.list(),
  });

  const { data: results = [], isLoading: isResultsLoading } = useQuery({
    queryKey: ['student-exam-results'],
    queryFn: () => studentExamResultService.list(),
  });

  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentService.getProfile(),
  });

  const submitMutation = useMutation({
    mutationFn: (data: { examId: number; file: File }) =>
      studentExamService.submitResult(data.examId, { file: data.file }),
    onSuccess: () => {
      toast.success(t('exams.submittedSuccessfully', 'Imtihon muvaffaqiyatli topshirildi'));
      queryClient.invalidateQueries({ queryKey: ['student-exam-results'] });
      setUploadingExamId(null);
      setSelectedFile(null);
    },
    onError: () => {
      toast.error(t('exams.submitError', 'Xatolik yuz berdi'));
    },
  });

  const handleSubmit = () => {
    if (!uploadingExamId || !selectedFile) return;
    submitMutation.mutate({ examId: uploadingExamId, file: selectedFile });
  };

  const getMySubmission = (examId: number) => results.find(r => r.exam === examId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary/10 p-2.5">
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.exams')}</h1>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setSelectedFile(f);
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isExamsLoading || isResultsLoading ? (
          <div className="col-span-full text-center py-10 text-muted-foreground text-sm">Yuklanmoqda...</div>
        ) : exams.map((exam) => {
          const sub = getMySubmission(exam.id);
          const isPast = new Date(exam.deadline) < new Date();
          return (
            <div key={exam.id} className="bg-card rounded-2xl border border-border overflow-hidden shadow-card">
              {exam.file && (
                <div className="w-full h-20 bg-muted flex items-center justify-center border-b border-border">
                   <File className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="p-5">
                <h3 className="font-semibold text-foreground">{exam.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{exam.description}</p>

                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" /> {new Date(exam.deadline).toLocaleString()}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isPast ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
                    }`}
                  >
                    {isPast ? t('exams.expired', "Muddati o'tgan") : t('exams.active', "Faol")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t('exams.maxScore', "Maksimal ball")}: {exam.max_score}
                  </span>
                </div>

                {sub ? (
                  <div className="mt-4 p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                    <div className="flex items-center gap-2 text-xs text-success">
                      <CheckCircle className="h-3.5 w-3.5" />
                      {t('exams.submittedAt', "Topshirildi")}: {new Date(sub.submitted_at).toLocaleString()}
                    </div>
                    {sub.file && (
                      <a
                        href={sub.file}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Faylni ko'rish
                      </a>
                    )}
                    {sub.score !== null && sub.score !== undefined ? (
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <span className="text-xs text-muted-foreground">{t('exams.grade', "Baho")}</span>
                        <span className={`text-base font-bold ${sub.score >= exam.max_score * 0.7 ? 'text-success' : 'text-destructive'}`}>
                          {sub.score} / {exam.max_score}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> {t('exams.awaitingGrade', "Baholanish kutilmoqda")}
                      </div>
                    )}
                    {sub.teacher_comment && (
                      <p className="text-xs text-muted-foreground italic">"{sub.teacher_comment}"</p>
                    )}
                    <Button size="sm" variant="outline" className="rounded-xl gap-1 w-full mt-1"
                      onClick={() => { setUploadingExamId(exam.id); setSelectedFile(null); }}>
                      <Upload className="h-3.5 w-3.5" /> {t('exams.resubmit', "Qayta topshirish")}
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    className="rounded-xl gap-2 w-full mt-4"
                    disabled={isPast}
                    onClick={() => { setUploadingExamId(exam.id); setSelectedFile(null); }}
                  >
                    <Upload className="h-3.5 w-3.5" /> {t('exams.submit', "Topshirish")}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        {!isExamsLoading && !isResultsLoading && exams.length === 0 && (
          <div className="col-span-full text-center py-10 text-muted-foreground text-sm">{t('common.noData')}</div>
        )}
      </div>

      {/* Upload modal */}
      {uploadingExamId && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-foreground/20 backdrop-blur-sm"
          onClick={() => { setUploadingExamId(null); setSelectedFile(null); }}
        >
          <div
            className="bg-card rounded-t-2xl md:rounded-2xl shadow-elevated w-full max-w-md mx-0 md:mx-4 p-6 animate-slide-up md:animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{t('exams.submit', "Topshirish")}</h3>
              <button onClick={() => { setUploadingExamId(null); setSelectedFile(null); }} className="p-1.5 rounded-xl hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {selectedFile ? (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-xl mb-4">
                <File className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={() => setSelectedFile(null)} className="p-1 rounded-lg hover:bg-background">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/30 transition-colors mb-4"
              >
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{t('exams.pickFile', "Faylni tanlang")}</p>
              </button>
            )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setUploadingExamId(null); setSelectedFile(null); }}>
                {t('common.cancel')}
              </Button>
              <Button className="flex-1 rounded-xl" disabled={!selectedFile || submitMutation.isPending} onClick={handleSubmit}>
                {submitMutation.isPending ? "Yuklanmoqda..." : t('exams.submit', "Topshirish")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentExams;
