import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Users, FileCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  useExamResults,
  useGradeExamResult,
  useGradeTeacherSubmission,
  useGroups,
  useTeacherExams,
  useTeacherHomeworks,
  useTeacherSubmissions,
} from '@/hooks/useApi';

interface GradeCell {
  value: number;
  type: 'homework' | 'exam';
  title: string;
}

interface Props {
  readOnly?: boolean;
  branchId?: string;
  studentName?: string;
  studentGroupId?: string;
  title?: string;
}

const TeacherGrades: React.FC<Props> = ({ readOnly = false, branchId, studentName, studentGroupId, title }) => {
  const { t } = useTranslation();
  const { data: allGroups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: homeworks = [], isLoading: isHomeworksLoading } = useTeacherHomeworks();
  const { data: homeworkSubs = [], isLoading: isHomeworkSubsLoading } = useTeacherSubmissions();
  const { data: exams = [], isLoading: isExamsLoading } = useTeacherExams();
  const { data: examSubs = [], isLoading: isExamSubsLoading } = useExamResults();
  const gradeHomeworkSub = useGradeTeacherSubmission();
  const gradeExamSub = useGradeExamResult();

  const groups = useMemo(
    () => allGroups.filter((g) => (branchId ? g.branchId === branchId : true)),
    [allGroups, branchId],
  );

  const [selectedGroup, setSelectedGroup] = useState<string | null>(studentGroupId || null);

  // Default: current month (YYYY-MM)
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState<string>(defaultMonth);

  const [editingCell, setEditingCell] = useState<string | null>(null);

  const groupTasks = useMemo(
    () => selectedGroup
      ? homeworks
          .filter((task: any) => task.groupId === selectedGroup)
          .map((task: any) => ({
            ...task,
            submissions: homeworkSubs.filter((sub: any) => sub.homeworkId === task.id),
          }))
      : [],
    [homeworks, homeworkSubs, selectedGroup],
  );
  const groupExams = useMemo(
    () => (selectedGroup ? exams.filter((e: any) => e.groupId === selectedGroup) : []),
    [exams, selectedGroup],
  );

  // Build month days (1..N)
  const [yearStr, monthStr] = month.split('-');
  const year = parseInt(yearStr);
  const monthIdx = parseInt(monthStr) - 1;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Available months derived from data + current
  const availableMonths = useMemo(() => {
    const set = new Set<string>([defaultMonth]);
    groupTasks.forEach((t) => {
      t.submissions.forEach((s) => set.add(s.submittedAt.slice(0, 7)));
      if (t.dueDate) set.add(t.dueDate.slice(0, 7));
    });
    groupExams.forEach((e) => {
      if (e.deadline) set.add(e.deadline.slice(0, 7));
    });
    examSubs.forEach((s) => set.add(s.submittedAt.slice(0, 7)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [groupTasks, groupExams, examSubs, defaultMonth]);

  // All students in this group (from homework + exam submissions)
  const allStudents = useMemo(() => {
    const names = new Set<string>();
    groupTasks.forEach((t) => t.submissions.forEach((s) => names.add(s.studentName)));
    groupExams.forEach((e) => {
      examSubs.filter((s) => s.examId === e.id).forEach((s) => names.add(s.studentName));
    });
    let arr = Array.from(names).sort();
    if (studentName) arr = arr.filter((n) => n === studentName);
    return arr;
  }, [groupTasks, groupExams, examSubs, studentName]);

  // Build grade map: studentName -> day -> GradeCell[]
  const gradeMap = useMemo(() => {
    const map: Record<string, Record<number, GradeCell[]>> = {};

    const addCell = (studentName: string, dateStr: string, cell: GradeCell) => {
      if (!dateStr || !studentName) return;
      if (!dateStr.startsWith(month)) return;
      const day = parseInt(dateStr.slice(8, 10));
      if (isNaN(day)) return;
      if (!map[studentName]) map[studentName] = {};
      if (!map[studentName][day]) map[studentName][day] = [];
      map[studentName][day].push(cell);
    };

    groupTasks.forEach((task) => {
      task.submissions.forEach((sub) => {
        if (sub.grade === undefined) return;
        addCell(sub.studentName, (sub.gradedAt || sub.submittedAt).slice(0, 10), {
          value: sub.grade,
          type: 'homework',
          title: task.title,
        });
      });
    });

    groupExams.forEach((exam) => {
      examSubs
        .filter((s) => s.examId === exam.id && s.grade !== undefined)
        .forEach((sub) => {
          addCell(sub.studentName, (sub.gradedAt || sub.submittedAt).slice(0, 10), {
            value: sub.grade!,
            type: 'exam',
            title: exam.title,
          });
        });
    });

    return map;
  }, [groupTasks, groupExams, examSubs, month]);

  // Days with exam deadlines (for header marker)
  const examDays = useMemo(() => {
    const set = new Set<number>();
    groupExams.forEach((e) => {
      if (e.deadline?.startsWith(month)) {
        set.add(parseInt(e.deadline.slice(8, 10)));
      }
    });
    return set;
  }, [groupExams, month]);

  // Per-student average
  const getStudentAvg = (name: string): number | null => {
    const all: number[] = [];
    Object.values(gradeMap[name] || {}).forEach((cells) => {
      cells.forEach((c) => all.push(c.value));
    });
    if (!all.length) return null;
    return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-warning';
    return 'text-destructive';
  };

  const getCellKey = (name: string, day: number) => `${name}__${day}`;

  // Editing: only one cell per student/day. If multiple grades exist, show first; on save update first matching.
  const handleSave = (studentName: string, day: number, rawValue: string) => {
    if (readOnly) { setEditingCell(null); return; }
    const cells = gradeMap[studentName]?.[day] || [];
    if (!cells.length) {
      setEditingCell(null);
      return;
    }
    const first = cells[0];
    const val = Math.max(0, Math.min(100, parseInt(rawValue) || 0));

    if (first.type === 'homework') {
      // find matching submission
      for (const task of groupTasks) {
        const sub = task.submissions.find(
          (s) => s.studentName === studentName && (s.gradedAt || s.submittedAt).slice(0, 10) === `${month}-${String(day).padStart(2, '0')}`,
        );
        if (sub) {
          gradeHomeworkSub.mutate({ id: sub.id, score: val, teacher_comment: sub.feedback });
          break;
        }
      }
    } else {
      for (const exam of groupExams) {
        const sub = examSubs.find(
          (s) =>
            s.examId === exam.id &&
            s.studentName === studentName &&
            (s.gradedAt || s.submittedAt).slice(0, 10) === `${month}-${String(day).padStart(2, '0')}`,
        );
        if (sub) {
          gradeExamSub.mutate({ id: sub.id, score: val, teacher_comment: sub.feedback });
          break;
        }
      }
    }
    setEditingCell(null);
  };

  if ((!selectedGroup || !groups.find((g) => g.id === selectedGroup)) && !studentName) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{title || t('sidebar.grades')}</h1>
        {isGroupsLoading || isHomeworksLoading || isHomeworkSubsLoading || isExamsLoading || isExamSubsLoading ? (
          <div className="text-sm text-muted-foreground">{t('common.loading')}...</div>
        ) : <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id)}
              className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all text-left"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-2.5">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{g.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {homeworks.filter((task: any) => task.groupId === g.id).length} ta uy ishi - {exams.filter((e: any) => e.groupId === g.id).length} ta imtihon
                  </p>
                </div>
              </div>
            </button>
          ))}
          {groups.length === 0 && <p className="text-muted-foreground text-sm">Guruhlar topilmadi</p>}
        </div>}
      </div>
    );
  }

  const group = groups.find((g) => g.id === selectedGroup);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          {!studentName && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedGroup(null);
                setEditingCell(null);
              }}
              className="rounded-xl"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <h1 className="text-xl font-bold text-foreground">
            {studentName ? (title || t('sidebar.grades')) : `${group?.name || ''} — ${t('sidebar.grades')}`}
          </h1>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value || defaultMonth);
            setEditingCell(null);
          }}
          list="grades-months"
          className="h-10 rounded-xl border border-border bg-card px-3 text-sm"
        />
        <datalist id="grades-months">
          {availableMonths.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary/20 border border-primary/40" />
          Uy ishi
        </span>
        <span className="flex items-center gap-1.5">
          <FileCheck2 className="h-3.5 w-3.5 text-destructive" />
          Imtihon kuni
        </span>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="text-sm border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-3 py-2 font-semibold text-foreground sticky left-0 bg-muted/50 z-10 min-w-[160px] border-r border-border">
                  Talaba
                </th>
                {days.map((d) => {
                  const isExamDay = examDays.has(d);
                  return (
                    <th
                      key={d}
                      className={`text-center px-1 py-2 font-medium min-w-[40px] border-r border-border ${
                        isExamDay ? 'bg-destructive/10 text-destructive' : 'text-muted-foreground'
                      }`}
                      title={isExamDay ? 'Imtihon kuni' : undefined}
                    >
                      <div className="flex flex-col items-center">
                        <span>{d}</span>
                        {isExamDay && <FileCheck2 className="h-3 w-3 mt-0.5" />}
                      </div>
                    </th>
                  );
                })}
                <th className="text-center px-3 py-2 font-semibold text-foreground bg-muted/50 sticky right-0 z-10 min-w-[70px] border-l border-border">
                  O'rtacha
                </th>
              </tr>
            </thead>
            <tbody>
              {allStudents.map((studentName) => {
                const avg = getStudentAvg(studentName);
                return (
                  <tr key={studentName} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="px-3 py-2 font-medium text-foreground sticky left-0 bg-card z-10 border-r border-border whitespace-nowrap">
                      {studentName}
                    </td>
                    {days.map((day) => {
                      const cells = gradeMap[studentName]?.[day] || [];
                      const cellKey = getCellKey(studentName, day);
                      const isEditing = editingCell === cellKey;
                      const first = cells[0];

                      return (
                        <td key={day} className="px-1 py-1 text-center border-r border-border align-middle">
                          {isEditing && first ? (
                            <input
                              type="number"
                              min={0}
                              max={100}
                              defaultValue={first.value}
                              autoFocus
                              className="w-12 h-7 text-center text-xs rounded border border-primary bg-background text-foreground outline-none"
                              onBlur={(e) => handleSave(studentName, day, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSave(studentName, day, (e.target as HTMLInputElement).value);
                                if (e.key === 'Escape') setEditingCell(null);
                              }}
                            />
                          ) : first ? (
                            <button
                              onClick={() => !readOnly && setEditingCell(cellKey)}
                              title={`${first.title} (${first.type === 'exam' ? 'Imtihon' : 'Uy ishi'})${cells.length > 1 ? ` +${cells.length - 1}` : ''}`}
                              className={`w-10 h-7 rounded text-xs font-bold transition-all hover:ring-2 hover:ring-primary/40 ${
                                first.type === 'exam'
                                  ? 'bg-destructive/15 ' + getScoreColor(first.value)
                                  : 'bg-primary/10 ' + getScoreColor(first.value)
                              }`}
                            >
                              {first.value}
                              {cells.length > 1 && <sup className="text-[8px] ml-0.5">+{cells.length - 1}</sup>}
                            </button>
                          ) : (
                            <span className="text-muted-foreground/40 text-xs">·</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-center font-bold sticky right-0 bg-card z-10 border-l border-border">
                      {avg !== null ? <span className={getScoreColor(avg)}>{avg}</span> : <span className="text-muted-foreground">—</span>}
                    </td>
                  </tr>
                );
              })}
              {allStudents.length === 0 && (
                <tr>
                  <td colSpan={days.length + 2} className="px-3 py-8 text-center text-muted-foreground">
                    Hozircha topshiriqlar yo'q
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherGrades;
