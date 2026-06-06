import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Layers, Users } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useGroups, useStudents } from '@/hooks/useApi';

const TeacherGroups: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: students = [], isLoading: isStudentsLoading } = useStudents();

  const mine = useMemo(() => {
    if (!user) return [];
    const teacherName = `${user.firstName} ${user.lastName}`.toLowerCase();
    return groups
      .filter((g: any) => 
        (g.teacherName && g.teacherName.toLowerCase().includes(teacherName)) || 
        String(g.teacherId) === String(user.id)
      )
      .map((g: any) => ({
        ...g,
        studentCount: students.filter((s: any) => s.groupId === g.id).length,
      }));
  }, [groups, students, user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.myGroups')}</h1>
      {isGroupsLoading || isStudentsLoading ? (
        <div className="text-muted-foreground text-sm">Yuklanmoqda...</div>
      ) : mine.length === 0 ? (
        <p className="text-muted-foreground text-sm">Sizga biriktirilgan guruhlar mavjud emas.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {mine.map(g => (
            <div key={g.id} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <div className="rounded-xl bg-primary/10 p-2.5"><Layers className="h-5 w-5 text-primary" /></div>
                <div>
                  <h3 className="font-semibold text-foreground">{g.name}</h3>
                  <p className="text-xs text-muted-foreground">{g.courseName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" /> {g.studentCount} ta talaba
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherGroups;
