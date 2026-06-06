import api from '@/lib/axios';

export interface TeacherVideo {
  id: number;
  title: string;
  description: string;
  video_file?: string | null;
  video_url?: string | null;
  created_at: string;
  group: number;
}

export interface TeacherVideoCreate {
  title: string;
  description: string;
  group: number;
  video_url?: string | null;
  video_file?: File | null;
}
export type TeacherVideoUpdate = Partial<TeacherVideoCreate>;

const BASE = '/core/teacher/videos/';

const toFormData = (payload: TeacherVideoCreate | TeacherVideoUpdate): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    fd.append(k, v as any);
  });
  return fd;
};

export const teacherVideoService = {
  list: async (params?: Record<string, unknown>): Promise<TeacherVideo[]> => {
    const { data } = await api.get<TeacherVideo[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<TeacherVideo> => {
    const { data } = await api.get<TeacherVideo>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: TeacherVideoCreate): Promise<TeacherVideo> => {
    const { data } = await api.post<TeacherVideo>(BASE, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  update: async (id: number, payload: TeacherVideoCreate): Promise<TeacherVideo> => {
    const { data } = await api.put<TeacherVideo>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  patch: async (id: number, payload: TeacherVideoUpdate): Promise<TeacherVideo> => {
    const { data } = await api.patch<TeacherVideo>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
