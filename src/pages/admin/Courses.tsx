import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { z } from 'zod';
import { Download } from 'lucide-react';
import { useCourses, useCreateCourse, useUpdateCourse, useDeleteCourse } from '@/hooks/useApi';
import type { Column } from '@/types';

const courseSchema = z.object({
  name: z.string().min(2),
  duration: z.coerce.number().min(1),
  price: z.coerce.number().min(0),
  syllabus: z.any().optional(),
});

const AdminCourses: React.FC = () => {
  const { t } = useTranslation();
  
  const { data: courses = [], isLoading } = useCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const columns: Column<any>[] = [
    { key: 'name', label: 'Nomi' },
    { key: 'duration', label: 'Davomiyligi (oy)' },
    { key: 'price', label: t('common.amount'), type: 'currency' },
    {
      key: 'syllabusUrl',
      label: "O'quv reja",
      render: (_v, row) =>
        row.syllabus ? (
          <a
            href={row.syllabus}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 hover:underline font-medium"
          >
            <Download className="h-3.5 w-3.5" /> PDF yuklash
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  const fields = [
    { type: 'text' as const, name: 'name', label: 'Nomi', required: true },
    { type: 'number' as const, name: 'duration', label: 'Davomiyligi (oy)', required: true },
    { type: 'number' as const, name: 'price', label: t('common.amount'), required: true },
    { type: 'file' as const, name: 'syllabus_file', label: "O'quv reja (PDF)", accept: '.pdf', required: false },
  ];

  const handleSubmit = async (data: any) => {
    try {
      const payload = {
        name: data.name,
        duration: Number(data.duration),
        price: Number(data.price),
        syllabus_file: data.syllabus_file?.[0] || null,
      };
      if (editItem) {
        await updateCourse.mutateAsync({ id: editItem.id, payload });
      } else {
        await createCourse.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  return (
    <>
      <CRUDManager
        title={t('sidebar.courses')}
        data={courses}
        columns={columns}
        isLoading={isLoading}
        searchable
        searchKeys={['name']}
        onCreate={() => { setEditItem(null); setModalOpen(true); }}
        onEdit={row => { setEditItem(row); setModalOpen(true); }}
        onDelete={async (id) => {
          try {
            await deleteCourse.mutateAsync(id);
          } catch (e) {}
        }}
      />
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? t('common.edit') : t('common.add')}
        schema={courseSchema}
        fields={fields}
        defaultValues={editItem ? { name: editItem.name, duration: editItem.duration, price: editItem.price } : undefined}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default AdminCourses;
