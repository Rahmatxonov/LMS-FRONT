import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useLibrary, useCreateLibrary, useUpdateLibrary, useDeleteLibrary, useCourses } from '@/hooks/useApi';
import { z } from 'zod';
import { BookOpen, Download } from 'lucide-react';
import type { Column } from '@/types';

const librarySchema = z.object({
  title: z.string().min(2),
  courseId: z.string().min(1),
  file: z.any().optional(),
});

const LibraryPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const { data: libraryItems = [], isLoading: isLibraryLoading } = useLibrary();
  const { data: courses = [], isLoading: isCoursesLoading } = useCourses();

  const createLibrary = useCreateLibrary();
  const updateLibrary = useUpdateLibrary();
  const deleteLibrary = useDeleteLibrary();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const courseOptions = useMemo(() => courses.map(c => ({ value: c.id, label: c.name })), [courses]);
  const courseMap = useMemo(() => Object.fromEntries(courses.map(c => [c.id, c.name])), [courses]);

  const data = useMemo(() => {
    return libraryItems.map(item => ({
      ...item,
      titleUz: typeof item.title === 'object' ? item.title.uz : item.title,
      courseName: item.course_name || courseMap[String(item.course)] || 'General',
    }));
  }, [libraryItems, courseMap]);

  const columns: Column<any>[] = [
    { key: 'titleUz', label: 'Nomi' },
    { key: 'courseName', label: 'Kurs' },
    {
      key: 'pdf_file',
      label: 'Fayl',
      render: (val: any) => val ? (
        <a
          href={val}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 hover:underline font-medium"
        >
          <Download className="h-3.5 w-3.5" /> PDF yuklash
        </a>
      ) : (
        <span className="text-xs text-muted-foreground">Fayl yo'q</span>
      )
    }
  ];

  const fields = [
    { type: 'text' as const, name: 'title', label: 'Nomi', required: true },
    { type: 'select' as const, name: 'courseId', label: 'Kurs', required: true, options: courseOptions },
    { type: 'file' as const, name: 'file', label: 'Fayl (PDF)', accept: '.pdf', required: !editItem },
  ];

  const handleSubmit = async (formData: any) => {
    try {
      const payload = {
        title: formData.title,
        courseId: formData.courseId,
        file: formData.file?.[0] || null,
      };
      if (editItem) {
        await updateLibrary.mutateAsync({ id: editItem.id, payload });
      } else {
        await createLibrary.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  if (isAdmin) {
    return (
      <>
        <CRUDManager
          title={t('sidebar.library')}
          data={data}
          columns={columns}
          isLoading={isLibraryLoading || isCoursesLoading}
          searchable
          searchKeys={['titleUz', 'courseName']}
          onCreate={() => { setEditItem(null); setModalOpen(true); }}
          onEdit={row => { setEditItem(row); setModalOpen(true); }}
          onDelete={async (id) => {
            try {
              await deleteLibrary.mutateAsync(id);
            } catch (e) {}
          }}
        />
        <ModalForm
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editItem ? t('common.edit') : t('common.add')}
          schema={librarySchema}
          fields={fields}
          defaultValues={editItem ? { title: editItem.titleUz, courseId: String(editItem.course) } : undefined}
          onSubmit={handleSubmit}
        />
      </>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.library')}</h1>
      {isLibraryLoading ? (
        <div className="text-center py-8 text-sm text-muted-foreground">{t('common.loading')}...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map(book => (
            <div key={book.id} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated transition-shadow">
              <div className="rounded-xl bg-muted p-3 inline-flex mb-3"><BookOpen className="h-6 w-6 text-primary" /></div>
              <h3 className="font-semibold text-foreground mb-1">{book.titleUz}</h3>
              <p className="text-xs text-muted-foreground mb-4">{book.courseName}</p>
              {book.fileUrl && (
                <a
                  href={book.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  <Download className="h-4 w-4" /> Yuklab olish
                </a>
              )}
            </div>
          ))}
          {data.length === 0 && (
            <p className="col-span-full text-center text-sm text-muted-foreground py-8">{t('common.noData')}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
