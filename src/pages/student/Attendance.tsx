import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { attendanceService, studentService } from '@/services';
import { Check, X, Calendar } from 'lucide-react';

const StudentAttendance: React.FC = () => {
  const { t } = useTranslation();

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: () => studentService.getProfile(),
  });

  const { data: attendances = [], isLoading: isAttendancesLoading } = useQuery({
    queryKey: ['student-attendances'],
    queryFn: async () => {
      const res = await attendanceService.list();
      return res;
    },
  });

  if (isProfileLoading || isAttendancesLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">{t('sidebar.attendance')}</h1>
        <div className="text-center py-10 text-muted-foreground text-sm">Yuklanmoqda...</div>
      </div>
    );
  }

  // Calculate statistics
  const presentCount = attendances.filter(a => a.is_present).length;
  const absentCount = attendances.filter(a => !a.is_present).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.attendance')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border p-5 shadow-card flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-primary">{attendances.length}</span>
          <span className="text-sm text-muted-foreground mt-1">Jami darslar</span>
        </div>
        <div className="bg-card rounded-2xl border border-success/30 p-5 shadow-card flex flex-col items-center justify-center">
           <div className="flex items-center gap-2">
             <Check className="h-6 w-6 text-success" />
             <span className="text-3xl font-bold text-success">{presentCount}</span>
           </div>
          <span className="text-sm text-muted-foreground mt-1">Qatnashgan</span>
        </div>
        <div className="bg-card rounded-2xl border border-destructive/30 p-5 shadow-card flex flex-col items-center justify-center">
           <div className="flex items-center gap-2">
             <X className="h-6 w-6 text-destructive" />
             <span className="text-3xl font-bold text-destructive">{absentCount}</span>
           </div>
          <span className="text-sm text-muted-foreground mt-1">Qoldirgan</span>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border bg-muted/30">
          <h3 className="font-semibold text-foreground">Davomat tarixi</h3>
        </div>
        {attendances.length > 0 ? (
          <div className="divide-y divide-border">
            {attendances.slice().reverse().map((att) => (
              <div key={att.id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${att.is_present ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                     {att.is_present ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{profile?.group_name || 'Guruh'} - dars</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3 w-3" /> {new Date(att.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  <span className={`text-sm font-semibold px-2.5 py-1 rounded-full ${att.is_present ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'}`}>
                    {att.is_present ? "Kelgan" : "Kelmagan"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-muted-foreground text-sm">Davomat ma'lumotlari mavjud emas</div>
        )}
      </div>
    </div>
  );
};

export default StudentAttendance;
