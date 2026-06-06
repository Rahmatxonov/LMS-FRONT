import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { studentSubmissionService, studentExamResultService } from '@/services';
import { FileText, FileCheck2, Calendar } from 'lucide-react';

const StudentGrades: React.FC = () => {
  const { t } = useTranslation();

  const { data: submissions = [], isLoading: isSubLoading } = useQuery({
    queryKey: ['student-submissions'],
    queryFn: () => studentSubmissionService.list(),
  });

  const { data: examResults = [], isLoading: isExamLoading } = useQuery({
    queryKey: ['student-exam-results'],
    queryFn: () => studentExamResultService.list(),
  });

  if (isSubLoading || isExamLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.grades')}</h1>
        <div className="text-center py-10 text-muted-foreground text-sm">Yuklanmoqda...</div>
      </div>
    );
  }

  // Combine and sort by date descending
  const allGrades = [
    ...submissions.map(sub => ({
      id: `hw-${sub.id}`,
      type: 'homework',
      title: `Uy ishi #${sub.homework}`,
      score: sub.score,
      date: sub.submitted_at,
      comment: sub.teacher_comment
    })),
    ...examResults.map(exam => ({
      id: `ex-${exam.id}`,
      type: 'exam',
      title: `Imtihon #${exam.exam}`,
      score: exam.score,
      date: exam.submitted_at,
      comment: exam.teacher_comment
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getScoreColor = (score: number | null) => {
    if (score === null || score === undefined) return 'text-muted-foreground';
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.grades')}</h1>

      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border bg-muted/30">
          <h3 className="font-semibold text-foreground">Barcha baholar</h3>
        </div>
        {allGrades.length > 0 ? (
          <div className="divide-y divide-border">
            {allGrades.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${item.type === 'exam' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                    {item.type === 'exam' ? <FileCheck2 className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {new Date(item.date).toLocaleString()}
                      </p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${item.type === 'exam' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                        {item.type === 'exam' ? 'Imtihon' : 'Uy ishi'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1">
                  <div className="text-sm font-semibold">
                    {item.score !== null ? (
                      <span className={`text-lg ${getScoreColor(item.score)}`}>{item.score} ball</span>
                    ) : (
                      <span className="text-muted-foreground">Baholanmagan</span>
                    )}
                  </div>
                  {item.comment && (
                    <p className="text-xs text-muted-foreground italic max-w-xs text-right truncate" title={item.comment}>
                      "{item.comment}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-muted-foreground text-sm">Hozircha baholar yo'q</div>
        )}
      </div>
    </div>
  );
};

export default StudentGrades;
