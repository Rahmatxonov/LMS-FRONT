import React from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Users, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { groupService } from '@/services';

const StudentCourses: React.FC = () => {
  const { t } = useTranslation();

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['student-groups'],
    queryFn: () => groupService.list(),
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.myCourses')}</h1>
      
      {isLoading ? (
        <div className="text-center py-10 text-muted-foreground">Yuklanmoqda...</div>
      ) : groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => (
            <div key={group.id} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated transition-shadow">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl gradient-primary p-4 shrink-0">
                  <BookOpen className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">{group.name}</h3>
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> Talabalar soni: {group.students_count || 0}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> Vaqt: {group.start_time?.slice(0, 5) || '--:--'} - {group.end_time?.slice(0, 5) || '--:--'}
                    </p>
                  </div>
                  {group.lesson_day_details && group.lesson_day_details.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {group.lesson_day_details.map(day => (
                        <span key={day.id} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {day.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-muted-foreground">{t('common.noData')}</div>
      )}
    </div>
  );
};

export default StudentCourses;
