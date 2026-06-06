import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useStaff, useCreateStaff, useUpdateStaff, useDeleteStaff, useBranches } from '@/hooks/useApi';
import { z } from 'zod';
import type { Column } from '@/types';

const adminSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(9),
  branchId: z.string().min(1),
  fixed_salary: z.coerce.number().min(0).optional(),
  password: z.string().min(6).optional(),
});

const SuperadminAdmins: React.FC = () => {
  const { t } = useTranslation();
  const { data: staff = [], isLoading: isStaffLoading } = useStaff();
  const { data: branches = [], isLoading: isBranchesLoading } = useBranches();
  
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const branchMap = useMemo(() => Object.fromEntries(branches.map(b => [b.id, b.name])), [branches]);
  const admins = useMemo(() => staff.filter((s: any) => s.role === 'admin').map((a: any) => ({ ...a, branchName: branchMap[a.branchId] || '-' })), [staff, branchMap]);

  const columns: Column<typeof admins[0]>[] = [
    { key: 'firstName', label: t('student.firstName') },
    { key: 'lastName', label: t('student.lastName') },
    { key: 'email', label: t('common.email') },
    { key: 'phone', label: t('common.phone') },
    { key: 'branchName', label: t('branch.branch') },
    {
      key: 'fixed_salary',
      label: 'Maosh (so\'m)',
      render: (val: any) => `${Number(val || 0).toLocaleString()} so'm`
    }
  ];

  const branchOptions = branches.map(b => ({ value: b.id, label: b.name }));

  const fields = [
    { type: 'text' as const, name: 'firstName', label: t('student.firstName'), required: true },
    { type: 'text' as const, name: 'lastName', label: t('student.lastName'), required: true },
    { type: 'email' as const, name: 'email', label: t('common.email'), required: true },
    { type: 'phone' as const, name: 'phone', label: t('common.phone'), required: true },
    { type: 'select' as const, name: 'branchId', label: t('branch.branch'), required: true, options: branchOptions },
    { type: 'number' as const, name: 'fixed_salary', label: 'Ruxsat etilgan oylik (so\'m)', required: true },
    ...(!editItem ? [{ type: 'password' as const, name: 'password', label: t('login.password'), required: true }] : []),
  ];

  const handleSubmit = async (data: any) => {
    try {
      if (editItem) {
        await updateStaff.mutateAsync({ id: editItem.id, payload: data });
      } else {
        await createStaff.mutateAsync({ ...data, role: 'admin' });
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  return (
    <>
      <CRUDManager
        title={t('sidebar.admins')}
        data={admins}
        columns={columns}
        isLoading={isStaffLoading || isBranchesLoading}
        searchable
        searchKeys={['firstName', 'lastName', 'email']}
        filters={[{ key: 'branchId', label: t('branch.branch'), options: [{ value: '', label: t('branch.all') }, ...branchOptions] }]}
        exportFilename="admins"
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
        title={editItem ? t('common.edit') : t('common.add')}
        schema={adminSchema}
        fields={fields}
        defaultValues={editItem || undefined}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default SuperadminAdmins;
