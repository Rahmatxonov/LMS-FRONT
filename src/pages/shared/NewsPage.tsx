import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { CRUDManager } from '@/components/shared/CRUDManager';
import { ModalForm } from '@/components/shared/ModalForm';
import { useNews, useCreateNews, useUpdateNews, useDeleteNews } from '@/hooks/useApi';
import { z } from 'zod';
import { Calendar } from 'lucide-react';
import type { Column } from '@/types';

const newsSchema = z.object({
  title: z.string().min(2),
  content: z.string().min(5),
  image: z.any().optional(),
});

const NewsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const canManageNews = user?.role === 'admin' || user?.role === 'superadmin';

  const { data: newsItems = [], isLoading } = useNews();
  const createNews = useCreateNews();
  const updateNews = useUpdateNews();
  const deleteNews = useDeleteNews();

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);

  const data = useMemo(() => {
    return newsItems.map(item => ({
      ...item,
      titleUz: typeof item.title === 'object' ? item.title.uz : item.title,
      contentUz: typeof item.content === 'object' ? item.content.uz : (item.description || item.content),
      date: item.publishedAt ? item.publishedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
    }));
  }, [newsItems]);

  const columns: Column<any>[] = [
    {
      key: 'imageUrl',
      label: 'Rasm',
      render: (val: any) => val ? (
        <img src={val} className="w-12 h-12 rounded-lg object-cover" alt="Yangilik" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground">Rasm yo'q</div>
      )
    },
    { key: 'titleUz', label: 'Nomi' },
    { key: 'contentUz', label: 'Tavsif' },
    { key: 'date', label: t('common.date') },
  ];

  const fields = [
    { type: 'text' as const, name: 'title', label: 'Nomi', required: true },
    { type: 'textarea' as const, name: 'content', label: 'Tavsif', required: true },
    { type: 'file' as const, name: 'image', label: 'Rasm', accept: 'image/*', required: false },
  ];

  const handleSubmit = async (formData: any) => {
    try {
      const payload = {
        title: formData.title,
        content: formData.content,
        image: formData.image?.[0] || null,
      };
      if (editItem) {
        await updateNews.mutateAsync({ id: editItem.id, payload });
      } else {
        await createNews.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (e) {
      throw e;
    }
  };

  if (canManageNews) {
    return (
      <>
        <CRUDManager
          title={t('sidebar.news')}
          data={data}
          columns={columns}
          isLoading={isLoading}
          searchable
          searchKeys={['titleUz', 'contentUz']}
          onCreate={() => { setEditItem(null); setModalOpen(true); }}
          onEdit={row => { setEditItem(row); setModalOpen(true); }}
          onDelete={async (id) => {
            try {
              await deleteNews.mutateAsync(id);
            } catch (e) {}
          }}
        />
        <ModalForm
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editItem ? t('common.edit') : t('common.add')}
          schema={newsSchema}
          fields={fields}
          defaultValues={editItem ? { title: editItem.titleUz, content: editItem.contentUz } : undefined}
          onSubmit={handleSubmit}
        />
      </>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">{t('sidebar.news')}</h1>
      {isLoading ? (
        <div className="text-center py-8 text-sm text-muted-foreground">{t('common.loading')}...</div>
      ) : (
        <div className="space-y-4">
          {data.map(item => (
            <div key={item.id} className="bg-card rounded-2xl border border-border p-5 shadow-card hover:shadow-elevated transition-shadow flex flex-col md:flex-row gap-5">
              {item.imageUrl && (
                <div className="md:w-48 h-32 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                  <img src={item.imageUrl} alt={item.titleUz} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">{item.titleUz}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{item.contentUz}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" /> {item.date}
                </div>
              </div>
            </div>
          ))}
          {data.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">{t('common.noData')}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default NewsPage;
