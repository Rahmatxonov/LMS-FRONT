import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useBranches, useCreateBranch, useUpdateBranch, useDeleteBranch } from '@/hooks/useApi';
import { z } from 'zod';
import type { Column, Branch } from '@/types';

const branchSchema = z.object({
  name: z.string().min(2),
  address: z.string().min(3),
  phone: z.string().optional(),
});

const Branches: React.FC = () => {
  const { t } = useTranslation();
  
  const { data: branches = [], isLoading } = useBranches();
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Branch | null>(null);

  const columns: Column<Branch>[] = [
    { key: 'name', label: t('branch.name') },
    { key: 'address', label: t('branch.address') },
    { key: 'phone', label: t('branch.phone') },
  ];

  const fields = [
    { type: 'text' as const, name: 'name', label: t('branch.name'), required: true },
    { type: 'text' as const, name: 'address', label: t('branch.address'), required: true },
    { type: 'phone' as const, name: 'phone', label: t('branch.phone') },
  ];

  const handleSubmit = async (data: any) => {
    try {
      if (editItem) {
        await updateBranch.mutateAsync({ id: editItem.id, payload: data });
      } else {
        await createBranch.mutateAsync(data);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  return (
    <>
      <CRUDManager
        title={t('branch.title')}
        data={branches}
        columns={columns}
        isLoading={isLoading}
        searchable
        searchKeys={['name', 'address']}
        exportFilename="branches"
        onCreate={() => { setEditItem(null); setModalOpen(true); }}
        onEdit={row => { setEditItem(row); setModalOpen(true); }}
        onDelete={async (id) => {
          try {
            await deleteBranch.mutateAsync(id);
          } catch (e) {}
        }}
      />
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? t('branch.edit') : t('branch.add')}
        schema={branchSchema}
        fields={fields}
        defaultValues={editItem || undefined}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default Branches;
