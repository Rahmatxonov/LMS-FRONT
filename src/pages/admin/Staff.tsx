import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useStaff, useCreateStaff, useUpdateStaff, useDeleteStaff, useBranches, useCourses } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import { z } from 'zod';
import type { Column } from '@/types';

const staffSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(9),
  role: z.enum(['superadmin', 'admin', 'teacher', 'accountant']),
  branchId: z.string().min(1),
  courseId: z.string().optional(),
  salary_percentage: z.coerce.number().min(0).max(100).optional(),
  fixed_salary: z.coerce.number().min(0).optional(),
  password: z.string().min(6).optional(),
}).superRefine((data, ctx) => {
  if (data.role === 'teacher' && !data.courseId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['courseId'],
      message: 'Kursni tanlang',
    });
  }
});

const AdminStaff: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  
  const { data: staff = [], isLoading: isStaffLoading } = useStaff();
  const { data: branches = [], isLoading: isBranchesLoading } = useBranches();
  const { data: courses = [], isLoading: isCoursesLoading } = useCourses();
  
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const isSuperadmin = user?.role === 'superadmin';

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);

  const visible = useMemo(() => {
    let list = isSuperadmin ? staff : staff.filter((s: any) => s.branchId === user?.branchId);
    // Admin can not manage other admins (only superadmin can)
    if (!isSuperadmin) list = list.filter((s: any) => s.role !== 'admin');
    return list.map((s: any) => ({ ...s, branchName: branchMap[s.branchId] || '-' }));
  }, [staff, user, isSuperadmin, branchMap]);

  const branchOptions = branches.map(b => ({ value: b.id, label: b.name }));
  const courseOptions = courses.map(c => ({ value: c.id, label: c.name }));

  const roleOptions = (isSuperadmin
    ? [{ value: 'superadmin', label: 'Superadmin' }, { value: 'admin', label: t('staff.admin') }, { value: 'teacher', label: t('staff.teacher') }, { value: 'accountant', label: t('staff.accountant') }]
    : [{ value: 'teacher', label: t('staff.teacher') }, { value: 'accountant', label: t('staff.accountant') }]
  );

  const columns: Column<typeof visible[0]>[] = [
    { key: 'firstName', label: t('student.firstName') },
    { key: 'lastName', label: t('student.lastName') },
    { key: 'email', label: t('common.email') },
    { key: 'phone', label: t('common.phone') },
    { key: 'role', label: t('common.role'), type: 'badge' },
    ...(isSuperadmin ? [{ key: 'branchName' as any, label: t('branch.branch') }] : []),
    { key: 'subject', label: t('teacher.subject') },
    {
      key: 'salary',
      label: 'Maosh/Ulush',
      render: (_, row: any) => {
        if (row.role === 'teacher') {
          return `${row.salary_percentage}%`;
        }
        return `${Number(row.fixed_salary || 0).toLocaleString()} so'm`;
      }
    }
  ];

  const fields = [
    { type: 'text' as const, name: 'firstName', label: t('student.firstName'), required: true },
    { type: 'text' as const, name: 'lastName', label: t('student.lastName'), required: true },
    { type: 'email' as const, name: 'email', label: t('common.email'), required: true },
    { type: 'phone' as const, name: 'phone', label: t('common.phone'), required: true },
    { type: 'select' as const, name: 'role', label: t('common.role'), required: true, options: roleOptions },
    {
      type: 'select' as const, name: 'branchId', label: t('branch.branch'), required: true,
      options: isSuperadmin ? branchOptions : branchOptions.filter(o => o.value === user?.branchId),
    },
    {
      type: 'select' as const, name: 'courseId', label: t('sidebar.courses'), required: true, options: courseOptions,
      condition: (values: any) => values.role === 'teacher'
    },
    {
      type: 'number' as const, name: 'salary_percentage', label: 'Oylik foizi (%)', required: true,
      condition: (values: any) => values.role === 'teacher'
    },
    {
      type: 'number' as const, name: 'fixed_salary', label: 'Ruxsat etilgan oylik (so\'m)', required: true,
      condition: (values: any) => values.role === 'superadmin' || values.role === 'admin' || values.role === 'accountant'
    },
    ...(!editItem ? [{ type: 'password' as const, name: 'password', label: t('login.password'), required: true }] : []),
  ];

  const handleSubmit = async (data: any) => {
    try {
      if (editItem) {
        await updateStaff.mutateAsync({ id: editItem.id, payload: data });
      } else {
        await createStaff.mutateAsync(data);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  const filters = [
    { key: 'role', label: t('common.role'), options: [{ value: '', label: t('common.all') }, ...roleOptions] },
    ...(isSuperadmin ? [{ key: 'branchId', label: t('branch.branch'), options: [{ value: '', label: t('branch.all') }, ...branchOptions] }] : []),
  ];

  return (
    <>
      <CRUDManager
        title={t('staff.title')}
        data={visible}
        columns={columns}
        isLoading={isStaffLoading || isBranchesLoading || isCoursesLoading}
        searchable
        searchKeys={['firstName', 'lastName', 'email']}
        filters={filters}
        exportFilename="staff"
        onCreate={() => { setEditItem(null); setModalOpen(true); }}
        onEdit={row => { setEditItem(row); setModalOpen(true); }}
        onDelete={async (id) => {
          try {
            await deleteStaff.mutateAsync(id);
          } catch (e) {}
        }}
      />
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? t('staff.editStaff') : t('staff.addStaff')}
        schema={staffSchema}
        fields={fields}
        defaultValues={editItem || (user?.branchId ? { branchId: user.branchId, role: 'teacher' as const } : { role: 'teacher' as const })}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminStaff;
