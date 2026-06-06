import api from '@/lib/axios';

export interface LibraryItem {
  id: number;
  title: string;
  pdf_file: string;
  course: number;
}

export interface LibraryCreate {
  title: string;
  title_uz?: string | null;
  title_ru?: string | null;
  title_en?: string | null;
  course: number;
  pdf_file?: File;
}

export type LibraryUpdate = LibraryCreate;
export type LibraryPatch = Partial<LibraryCreate>;

const BASE = '/core/library/';

const toFormData = (payload: Record<string, any>): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, v as any);
  });
  return fd;
};

export const libraryService = {
  list: async (): Promise<LibraryItem[]> => {
    const { data } = await api.get<LibraryItem[]>(BASE);
    return data;
  },
  get: async (id: number): Promise<LibraryItem> => {
    const { data } = await api.get<LibraryItem>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: LibraryCreate): Promise<LibraryItem> => {
    const { data } = await api.post<LibraryItem>(BASE, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  update: async (id: number, payload: LibraryUpdate): Promise<LibraryItem> => {
    const { data } = await api.put<LibraryItem>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  patch: async (id: number, payload: LibraryPatch): Promise<LibraryItem> => {
    const { data } = await api.patch<LibraryItem>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
