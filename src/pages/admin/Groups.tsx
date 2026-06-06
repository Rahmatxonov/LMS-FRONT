import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useGroups, useCreateGroup, useUpdateGroup, useDeleteGroup, useBranches, useCourses, useLessonDays, useStaff } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import { z } from 'zod';
import type { Column } from '@/types';

const groupSchema = z.object({
  name: z.string().min(1),
  branchId: z.string().min(1),
  courseId: z.string().min(1),
  teacherId: z.string().min(1),
  start_time: z.string().min(1),
  end_time: z.string().min(1),
  lessonDayIds: z.array(z.string()).min(1, 'Kamida bitta dars kunini tanlang'),
});

const AdminGroups: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const isSuperadmin = user?.role === 'superadmin';
  const canManageAdminData = user?.role === 'superadmin' || user?.role === 'admin';

  const { data: groups = [], isLoading: isGroupsLoading } = useGroups();
  const { data: branches = [], isLoading: isBranchesLoading } = useBranches(canManageAdminData);
  const { data: courses = [], isLoading: isCoursesLoading } = useCourses();
  const { data: lessonDays = [], isLoading: isLessonDaysLoading } = useLessonDays();
  const { data: staff = [], isLoading: isStaffLoading } = useStaff(undefined, canManageAdminData);

  const createGroup = useCreateGroup();
  const updateGroup = useUpdateGroup();
  const deleteGroup = useDeleteGroup();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);

  // Scope: admin sees own branch, superadmin sees all
  const visible = useMemo(() => {
    const list = isSuperadmin || user?.role === 'admin' || !user?.branchId
      ? groups
      : groups.filter((g: any) => g.branchId === user.branchId);
    return list.map((g: any) => ({ ...g, branchName: branchMap[g.branchId] || '-' }));
  }, [groups, user, isSuperadmin, branchMap]);

  const teacherOptions = useMemo(() => staff
    .filter((s: any) => s.role === 'teacher' && (isSuperadmin || user?.role === 'admin' || !user?.branchId || s.branchId === user.branchId))
    .map((s: any) => ({ value: s.userId, label: `${s.firstName} ${s.lastName}` })), [staff, isSuperadmin, user]);

  const branchOptions = branches.map(b => ({ value: b.id, label: b.name }));
  const courseOptions = courses.map(c => ({ value: c.id, label: c.name }));
  const lessonDayOptions = lessonDays.map(day => ({ value: day.id, label: day.name }));

  const columns: Column<typeof visible[0]>[] = [
    { key: 'name', label: t('common.name') },
    ...(canManageAdminData ? [{ key: 'branchName' as any, label: t('branch.branch') }] : []),
    { key: 'courseName', label: t('sidebar.courses') },
    { key: 'teacherName', label: t('sidebar.teachers') },
    {
      key: 'lessonDayDetails',
      label: 'Dars kunlari',
      render: value => value?.map((day: any) => day.name).join(', ') || '-',
    },
    { key: 'start_time', label: 'Boshlanish', render: value => value || '-' },
    { key: 'end_time', label: 'Tugash', render: value => value || '-' },
    { key: 'studentCount', label: t('dashboard.totalStudents') },
  ];

  const fields = [
    { type: 'text' as const, name: 'name', label: t('common.name'), required: true },
    {
      type: 'select' as const, name: 'branchId', label: t('branch.branch'), required: true,
      options: canManageAdminData || !user?.branchId ? branchOptions : branchOptions.filter(o => o.value === user.branchId),
    },
    { type: 'select' as const, name: 'courseId', label: t('sidebar.courses'), required: true, options: courseOptions },
    { type: 'select' as const, name: 'teacherId', label: t('sidebar.teachers'), required: true, options: teacherOptions },
    { type: 'checkbox-group' as const, name: 'lessonDayIds', label: 'Dars kunlari', required: true, options: lessonDayOptions },
    { type: 'time' as const, name: 'start_time', label: 'Dars boshlanishi', required: true },
    { type: 'time' as const, name: 'end_time', label: 'Dars tugashi', required: true },
  ];

  const handleSubmit = async (data: any) => {
    try {
      if (editItem) {
        await updateGroup.mutateAsync({ id: editItem.id, payload: data });
      } else {
        await createGroup.mutateAsync(data);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  const filters = canManageAdminData && branchOptions.length > 0
    ? [{ key: 'branchId', label: t('branch.branch'), options: [{ value: '', label: t('branch.all') }, ...branchOptions] }]
    : undefined;

  return (
    <>
      <CRUDManager
        title={t('sidebar.groups')}
        data={visible}
        columns={columns}
        isLoading={isGroupsLoading || isBranchesLoading || isCoursesLoading || isLessonDaysLoading || isStaffLoading}
        searchable
        searchKeys={['name', 'courseName', 'teacherName']}
        filters={filters}
        exportFilename="groups"
        permissions={{ create: canManageAdminData, edit: canManageAdminData, delete: canManageAdminData }}
        onRowClick={row => navigate(`/${user?.role === 'superadmin' ? 'superadmin' : 'admin'}/students?groupId=${row.id}`)}
        onCreate={() => { setEditItem(null); setModalOpen(true); }}
        onEdit={row => { setEditItem(row); setModalOpen(true); }}
        onDelete={async (id) => {
          try {
            await deleteGroup.mutateAsync(id);
          } catch (e) {}
        }}
      />
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? t('common.edit') : t('common.add')}
        schema={groupSchema}
        fields={fields}
        defaultValues={editItem || (user?.branchId ? { branchId: user.branchId } : undefined)}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminGroups;
