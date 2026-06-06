import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { useStaff, useBranches, useGroups } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import type { Column } from '@/types';

const AdminTeachers: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const isSuperadmin = user?.role === 'superadmin';
  const canSeeAdminData = user?.role === 'superadmin' || user?.role === 'admin';

  const { data: staff = [], isLoading: isStaffLoading } = useStaff(undefined, canSeeAdminData);
  const { data: branches = [], isLoading: isBranchesLoading } = useBranches(canSeeAdminData);
  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  
  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);

  const teachers = useMemo(() => {
    if (canSeeAdminData) {
      return staff
        .filter((s: any) => s.role === 'teacher')
        .map((s: any) => ({ ...s, branchName: branchMap[s.branchId] || '-' }));
    }

    const byName = new Map<string, any>();
    groups
      .filter((g: any) => !user?.branchId || g.branchId === user.branchId)
      .forEach((g: any) => {
        if (!g.teacherName) return;
        const [firstName, ...rest] = g.teacherName.split(' ');
        byName.set(g.teacherName, {
          id: g.teacherId || g.teacherName,
          firstName,
          lastName: rest.join(' '),
          subject: g.courseName || '-',
          phone: '-',
          hourlyRate: '-',
        });
      });
    return Array.from(byName.values());
  }, [staff, groups, user, canSeeAdminData, branchMap]);

  const columns: Column<typeof teachers[0]>[] = [
    { key: 'firstName', label: t('student.firstName') },
    { key: 'lastName', label: t('student.lastName') },
    { key: 'subject', label: t('teacher.subject') },
    { key: 'phone', label: t('common.phone') },
    ...(canSeeAdminData ? [{ key: 'branchName' as any, label: t('branch.branch') }] : []),
    { key: 'hourlyRate', label: t('teacher.hourlyRate'), type: 'currency' as const },
  ];

  return (
    <CRUDManager
      title={t('sidebar.teachers')}
      data={teachers}
      columns={columns}
      isLoading={canSeeAdminData ? (isStaffLoading || isBranchesLoading) : isGroupsLoading}
      searchable
      searchKeys={['firstName', 'lastName', 'subject']}
      exportFilename="teachers"
      permissions={{ create: false, edit: false, delete: false }}
    />
  );
};

export default AdminTeachers;
