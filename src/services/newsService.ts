import api from '@/lib/axios';

export interface News {
  id: number;
  title: string;
  description: string;
  image?: string;
}

export interface NewsCreate {
  title: string;
  title_uz?: string | null;
  title_ru?: string | null;
  title_en?: string | null;
  description: string;
  description_uz?: string | null;
  description_ru?: string | null;
  description_en?: string | null;
  image?: File | null;
}

export type NewsUpdate = NewsCreate;
export type NewsPatch = Partial<NewsCreate>;

const BASE = '/core/news/';

const toFormData = (payload: Record<string, any>): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, v as any);
  });
  return fd;
};

export const newsService = {
  list: async (): Promise<News[]> => {
    const { data } = await api.get<News[]>(BASE);
    return data;
  },
  get: async (id: number): Promise<News> => {
    const { data } = await api.get<News>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: NewsCreate): Promise<News> => {
    const { data } = await api.post<News>(BASE, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  update: async (id: number, payload: NewsUpdate): Promise<News> => {
    const { data } = await api.put<News>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  patch: async (id: number, payload: NewsPatch): Promise<News> => {
    const { data } = await api.patch<News>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
