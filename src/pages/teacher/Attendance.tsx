import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, ChevronLeft, ChevronRight, Users, Clock, AlertCircle, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGroups, useStudents, useAttendances, useCreateAttendance, useUpdateAttendance } from '@/hooks/useApi';
import { toast } from 'sonner';

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getLessonWeekday(year: number, month: number, day: number) {
  return (new Date(year, month, day).getDay() + 6) % 7;
}

/** Dars hozir davom etayotganligini tekshiradi */
function isLessonActive(group: any): { active: boolean; message: string } {
  if (!group) return { active: false, message: "Guruh tanlanmagan." };

  const now = new Date();
  const todayWeekday = (now.getDay() + 6) % 7; // Mon=0 ... Sun=6

  const lessonWeekdays: number[] = group.lessonDayDetails?.map((d: any) => d.weekday) ?? [];
  if (!lessonWeekdays.includes(todayWeekday)) {
    const days = group.lessonDayDetails?.map((d: any) => d.name).join(', ') || '';
    return { active: false, message: `Bugun dars kuni emas. Dars kunlari: ${days || 'Belgilanmagan'}` };
  }

  if (!group.start_time || !group.end_time) {
    // Vaqt belgilanmagan — ruxsat beriladi
    return { active: true, message: '' };
  }

  const [sh, sm] = group.start_time.split(':').map(Number);
  const [eh, em] = group.end_time.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const nowMin = now.getHours() * 60 + now.getMinutes();

  if (nowMin >= startMin && nowMin <= endMin) {
    return { active: true, message: '' };
  }
  return {
    active: false,
    message: `Davomat faqat dars vaqtida (${group.start_time} – ${group.end_time}) o'zgartirilishi mumkin.`,
  };
}

// ----------- Excuse Modal -----------
interface ExcuseModalProps {
  studentName: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

const ExcuseModal: React.FC<ExcuseModalProps> = ({ studentName, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-500/15 p-2.5">
            <MessageSquare className="h-5 w-5 text-orange-500" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Sababli yo'qlik sababi</h3>
            <p className="text-xs text-muted-foreground">{studentName}</p>
          </div>
        </div>
        <textarea
          autoFocus
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Masalan: kasalligi, safar, oilaviy vaziyat..."
          className="w-full h-28 rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm border border-border text-muted-foreground hover:bg-muted transition-colors"
          >
            Bekor qilish
          </button>
          <button
            onClick={() => {
              if (!reason.trim()) {
                toast.error("Iltimos sabab kiriting");
                return;
              }
              onConfirm(reason.trim());
            }}
            className="px-4 py-2 rounded-xl text-sm bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors"
          >
            Tasdiqlash
          </button>
        </div>
      </div>
    </div>
  );
};

// ----------- Attendance Cell -----------
interface AttendanceCellProps {
  status?: string;
  excuseReason?: string | null;
  canEdit: boolean;
  onClick: () => void;
}

const AttendanceCell: React.FC<AttendanceCellProps> = ({ status, excuseReason, canEdit, onClick }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const cellClass =
    status === 'present'
      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-400/40 hover:bg-emerald-500/25'
      : status === 'excused'
      ? 'bg-orange-500/15 text-orange-500 border border-orange-400/40 hover:bg-orange-500/25'
      : status === 'absent'
      ? 'bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25'
      : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent';

  const label =
    status === 'present' ? '+' : status === 'absent' ? '−' : status === 'excused' ? '−' : '·';

  return (
    <div className="relative flex items-center justify-center">
      <button
        onClick={onClick}
        disabled={!canEdit}
        onMouseEnter={() => status === 'excused' && excuseReason && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${cellClass} ${!canEdit ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
      >
        {label}
      </button>

      {/* Hover tooltip — faqat excused uchun */}
      {showTooltip && excuseReason && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 animate-fade-in pointer-events-none">
          <div className="bg-popover border border-orange-400/30 rounded-xl shadow-xl px-3 py-2 w-48">
            <p className="text-[10px] text-orange-500 font-semibold mb-0.5 flex items-center gap-1">
              <MessageSquare className="w-3 h-3" /> Sabab:
            </p>
            <p className="text-xs text-foreground leading-snug">{excuseReason}</p>
          </div>
          <div className="w-2 h-2 bg-popover border-r border-b border-orange-400/30 rotate-45 mx-auto -mt-1" />
        </div>
      )}
    </div>
  );
};

// ----------- Main Component -----------
interface Props {
  readOnly?: boolean;
  branchId?: string;
  studentId?: string;
  studentGroupId?: string;
  title?: string;
}

const TeacherAttendance: React.FC<Props> = ({
  readOnly = false,
  branchId,
  studentId,
  studentGroupId,
  title,
}) => {
  const { t } = useTranslation();

  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: students = [], isLoading: isStudentsLoading } = useStudents();

  const initialGroup = studentGroupId || null;
  const [selectedGroup, setSelectedGroup] = useState<string | null>(initialGroup);

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const daysInMonth = getDaysInMonth(year, month);
  const today = now.getDate();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();

  const { data: attendances = [], isLoading: isAttendancesLoading } = useAttendances();

  const createAttendance = useCreateAttendance();
  const updateAttendance = useUpdateAttendance();

  // Excuse modal state
  const [excuseModal, setExcuseModal] = useState<{ sid: string; day: number } | null>(null);

  const visibleGroups = useMemo(
    () => groups.filter((g) => (branchId ? g.branchId === branchId : true)),
    [groups, branchId],
  );

  const groupStudents = useMemo(() => {
    if (!selectedGroup) return [];
    const list = students.filter(s => s.groupId === selectedGroup);
    return studentId ? list.filter(s => s.id === studentId) : list;
  }, [students, selectedGroup, studentId]);

  const dateKey = (d: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const group = useMemo(
    () => visibleGroups.find(g => g.id === selectedGroup) || groups.find(g => g.id === selectedGroup),
    [visibleGroups, groups, selectedGroup],
  );

  const lessonStatus = useMemo(() => isLessonActive(group), [group]);

  // canEdit: readOnly bo'lmasa, student view bo'lmasa, va dars aktiv bo'lsa
  const canEdit = !readOnly && !studentId && lessonStatus.active;

  const handleToggle = async (sid: string, day: number) => {
    if (!canEdit || !selectedGroup) return;
    const sel = groups.find((g: any) => g.id === selectedGroup);
    const lessonWeekdays = new Set((sel as any)?.lessonDayDetails?.map((ld: any) => ld.weekday) || []);
    if (!lessonWeekdays.has(getLessonWeekday(year, month, day))) return;

    const dk = dateKey(day);
    const match = attendances.find(
      (att: any) => att.studentId === sid && att.groupId === selectedGroup && att.date === dk,
    );

    // Cycle: no record → present → absent → excused (open modal) → present → ...
    const currentStatus = match?.status;

    try {
      if (!match) {
        // No record → create as present
        await createAttendance.mutateAsync({ studentId: sid, groupId: selectedGroup, date: dk, status: 'present' });
      } else if (currentStatus === 'present') {
        // present → absent
        await updateAttendance.mutateAsync({
          id: match.id,
          payload: { studentId: sid, groupId: selectedGroup, date: dk, status: 'absent' },
        });
      } else if (currentStatus === 'absent') {
        // absent → excused (open modal for reason)
        setExcuseModal({ sid, day });
      } else if (currentStatus === 'excused') {
        // excused → present
        await updateAttendance.mutateAsync({
          id: match.id,
          payload: { studentId: sid, groupId: selectedGroup, date: dk, status: 'present', excuseReason: null },
        });
      }
    } catch (e) {}
  };

  const handleExcuseConfirm = async (reason: string) => {
    if (!excuseModal || !selectedGroup) return;
    const { sid, day } = excuseModal;
    const dk = dateKey(day);
    const match = attendances.find(
      (att: any) => att.studentId === sid && att.groupId === selectedGroup && att.date === dk,
    );
    setExcuseModal(null);
    try {
      if (match) {
        await updateAttendance.mutateAsync({
          id: match.id,
          payload: { studentId: sid, groupId: selectedGroup, date: dk, status: 'excused', excuseReason: reason },
        });
      } else {
        await createAttendance.mutateAsync({
          studentId: sid, groupId: selectedGroup, date: dk, status: 'excused', excuseReason: reason,
        });
      }
    } catch (e) {}
  };

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1);
  };

  const getStats = (sid: string) => {
    if (!selectedGroup) return { present: 0, absent: 0, excused: 0 };
    const sel = groups.find((g: any) => g.id === selectedGroup);
    let present = 0, absent = 0, excused = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const weekday = getLessonWeekday(year, month, d);
      if (!(sel as any)?.lessonDayDetails?.some((ld: any) => ld.weekday === weekday)) continue;
      const match = attendances.find(
        (att: any) => att.studentId === sid && att.groupId === selectedGroup && att.date === dateKey(d),
      );
      if (match?.status === 'present') present++;
      else if (match?.status === 'excused') excused++;
      else if (match?.status === 'absent') absent++;
    }
    return { present, absent, excused };
  };

  // -------- Group selection screen --------
  if (!selectedGroup && !studentId) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{title || t('sidebar.attendance')}</h1>
        {isGroupsLoading ? (
          <div className="text-muted-foreground text-sm">{t('common.loading')}...</div>
        ) : visibleGroups.length === 0 ? (
          <p className="text-muted-foreground text-sm">Guruhlar topilmadi</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleGroups.map(g => {
              const count = students.filter(s => s.groupId === g.id).length;
              const status = isLessonActive(g);
              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGroup(g.id)}
                  className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-2.5">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground">{g.name}</h3>
                      <p className="text-xs text-muted-foreground">{count} ta talaba</p>
                      <p className="text-xs text-muted-foreground">
                        Dars kunlari: {(g as any).lessonDayDetails?.map((ld: any) => ld.name).join(', ') || 'Belgilanmagan'}
                      </p>
                      {(g as any).start_time && (g as any).end_time && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {(g as any).start_time} – {(g as any).end_time}
                        </p>
                      )}
                    </div>
                    {/* Active badge */}
                    <div className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${status.active ? 'bg-emerald-500/15 text-emerald-500' : 'bg-muted text-muted-foreground'}`}>
                      {status.active ? 'Dars bor' : 'Dars yo\'q'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const lessonWeekdays = new Set((group as any)?.lessonDayDetails?.map((ld: any) => ld.weekday) || []);
  const lessonDayLabel = (group as any)?.lessonDayDetails?.map((ld: any) => ld.name).join(', ');

  return (
    <>
      {/* Excuse reason modal */}
      {excuseModal && (
        <ExcuseModal
          studentName={
            groupStudents.find(s => s.id === excuseModal.sid)
              ? `${groupStudents.find(s => s.id === excuseModal.sid)!.firstName} ${groupStudents.find(s => s.id === excuseModal.sid)!.lastName}`
              : 'O\'quvchi'
          }
          onConfirm={handleExcuseConfirm}
          onCancel={() => setExcuseModal(null)}
        />
      )}

      <div className="space-y-4 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-3">
          {!studentId && (
            <Button variant="ghost" size="icon" onClick={() => setSelectedGroup(null)} className="rounded-xl">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">
              {studentId ? (title || t('sidebar.attendance')) : `${group?.name || ''} — ${t('sidebar.attendance')}`}
            </h1>
            {group && (group as any).start_time && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Clock className="h-3 w-3" />
                Dars vaqti: {(group as any).start_time} – {(group as any).end_time}
              </p>
            )}
          </div>
        </div>

        {/* Lesson active status banner */}
        {!readOnly && !studentId && (
          <div className={`flex items-center gap-2.5 rounded-xl px-4 py-3 border text-sm font-medium ${
            lessonStatus.active
              ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-600'
              : 'bg-amber-500/10 border-amber-400/30 text-amber-600'
          }`}>
            {lessonStatus.active
              ? <Check className="h-4 w-4 shrink-0" />
              : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{lessonStatus.active ? 'Dars davom etmoqda — davomat qilish mumkin' : lessonStatus.message}</span>
          </div>
        )}

        {/* Month filter */}
        <div className="flex items-center justify-between bg-card rounded-2xl border border-border px-4 py-3 shadow-card">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold text-foreground">{MONTHS[month]} {year}</span>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium bg-emerald-500/15 text-emerald-600 border-emerald-400/30">
            <Check className="h-3.5 w-3.5" /> Darsda bor (+)
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium bg-destructive/15 text-destructive border-destructive/30">
            <X className="h-3.5 w-3.5" /> Sababsiz yo'q (−)
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium bg-orange-500/15 text-orange-500 border-orange-400/30">
            <X className="h-3.5 w-3.5" /> Sababli yo'q (−) <span className="opacity-60">hover = sabab</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium bg-muted text-muted-foreground border-border ml-auto">
            {lessonDayLabel || 'Belgilanmagan'}
          </div>
        </div>

        {/* Click cycle hint */}
        {canEdit && (
          <p className="text-xs text-muted-foreground px-1">
            💡 Bosish tartibi: <span className="text-emerald-500 font-medium">Bor</span> → <span className="text-destructive font-medium">Sababsiz yo'q</span> → <span className="text-orange-500 font-medium">Sababli yo'q</span> → <span className="text-emerald-500 font-medium">Bor</span>
          </p>
        )}

        {/* Journal table */}
        <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            {isStudentsLoading || isAttendancesLoading ? (
              <div className="text-center py-8 text-sm text-muted-foreground">{t('common.loading')}...</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-3 py-3 font-semibold text-foreground sticky left-0 bg-card z-10 min-w-[140px]">
                      {t('common.name')}
                    </th>
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                      const isLesson = lessonWeekdays.has(getLessonWeekday(year, month, day));
                      const isToday = isCurrentMonth && day === today;
                      return (
                        <th
                          key={day}
                          className={`px-1 py-3 text-center font-medium min-w-[32px] ${
                            isLesson ? 'text-muted-foreground' : 'text-muted-foreground/30'
                          } ${isToday ? 'bg-primary/10 text-primary' : ''}`}
                        >
                          {day}
                        </th>
                      );
                    })}
                    <th className="px-2 py-3 text-center font-semibold text-emerald-500 min-w-[28px]" title="Darsda bor">+</th>
                    <th className="px-2 py-3 text-center font-semibold text-destructive min-w-[28px]" title="Sababsiz yo'q">−</th>
                    <th className="px-2 py-3 text-center font-semibold text-orange-500 min-w-[28px]" title="Sababli yo'q">S</th>
                  </tr>
                </thead>
                <tbody>
                  {groupStudents.map(student => {
                    const stats = getStats(student.id);
                    const name = `${student.firstName} ${student.lastName}`;
                    return (
                      <tr key={student.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                        <td className="px-3 py-2 font-medium text-foreground sticky left-0 bg-card z-10 whitespace-nowrap">
                          {name}
                        </td>
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                          const isLesson = lessonWeekdays.has(getLessonWeekday(year, month, day));
                          const isToday = isCurrentMonth && day === today;
                          if (!isLesson) {
                            return (
                              <td key={day} className={`px-1 py-2 text-center text-muted-foreground/20 ${isToday ? 'bg-primary/5' : ''}`}>
                                —
                              </td>
                            );
                          }
                          const match = attendances.find(
                            (att: any) => att.studentId === student.id && att.groupId === selectedGroup && att.date === dateKey(day),
                          );
                          return (
                            <td key={day} className={`px-1 py-2 text-center ${isToday ? 'bg-primary/5' : ''}`}>
                              <AttendanceCell
                                status={match?.status}
                                excuseReason={match?.excuseReason}
                                canEdit={canEdit}
                                onClick={() => handleToggle(student.id, day)}
                              />
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-center text-xs font-bold text-emerald-500">{stats.present}</td>
                        <td className="px-2 py-2 text-center text-xs font-bold text-destructive">{stats.absent}</td>
                        <td className="px-2 py-2 text-center text-xs font-bold text-orange-500">{stats.excused}</td>
                      </tr>
                    );
                  })}
                  {groupStudents.length === 0 && (
                    <tr>
                      <td colSpan={daysInMonth + 4} className="px-3 py-8 text-center text-muted-foreground">
                        Talabalar topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TeacherAttendance;
