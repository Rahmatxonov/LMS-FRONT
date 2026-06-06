import api from '@/lib/axios';

export interface TeacherHomework {
  id: number;
  title: string;
  description: string;
  file?: string | null;
  deadline: string;
  created_at?: string;
  group: number;
  group_name?: string;
}

export interface TeacherHomeworkCreate {
  group: number;
  title: string;
  description: string;
  deadline: string;
  file?: File | null;
}

export type TeacherHomeworkUpdate = Partial<TeacherHomeworkCreate>;

const BASE = '/core/teacher/homeworks/';

const toFormData = (payload: TeacherHomeworkCreate | TeacherHomeworkUpdate): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    fd.append(key, value as any);
  });
  return fd;
};

const hasFile = (payload: TeacherHomeworkCreate | TeacherHomeworkUpdate) => payload.file instanceof File;

export const teacherHomeworkService = {
  list: async (params?: Record<string, unknown>): Promise<TeacherHomework[]> => {
    const { data } = await api.get<TeacherHomework[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<TeacherHomework> => {
    const { data } = await api.get<TeacherHomework>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: TeacherHomeworkCreate): Promise<TeacherHomework> => {
    const body = hasFile(payload) ? toFormData(payload) : payload;
    const { data } = await api.post<TeacherHomework>(BASE, body, {
      headers: hasFile(payload) ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return data;
  },
  patch: async (id: number, payload: TeacherHomeworkUpdate): Promise<TeacherHomework> => {
    const body = hasFile(payload) ? toFormData(payload) : payload;
    const { data } = await api.patch<TeacherHomework>(`${BASE}${id}/`, body, {
      headers: hasFile(payload) ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};

export default teacherHomeworkService;
