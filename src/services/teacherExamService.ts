import api from '@/lib/axios';

export interface TeacherExam {
  id: number;
  title: string;
  description: string;
  file?: string | null;
  deadline: string;
  max_score: number;
  created_at?: string;
  group: number;
  group_name?: string;
}

export interface TeacherExamCreate {
  group: number;
  title: string;
  description: string;
  deadline: string;
  max_score: number;
  file?: File | null;
}

export type TeacherExamUpdate = Partial<TeacherExamCreate>;

const BASE = '/core/teacher/exams/';

const toFormData = (payload: TeacherExamCreate | TeacherExamUpdate): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    fd.append(key, value as any);
  });
  return fd;
};

const hasFile = (payload: TeacherExamCreate | TeacherExamUpdate) => payload.file instanceof File;

export const teacherExamService = {
  list: async (params?: Record<string, unknown>): Promise<TeacherExam[]> => {
    const { data } = await api.get<TeacherExam[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<TeacherExam> => {
    const { data } = await api.get<TeacherExam>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: TeacherExamCreate): Promise<TeacherExam> => {
    const body = hasFile(payload) ? toFormData(payload) : payload;
    const { data } = await api.post<TeacherExam>(BASE, body, {
      headers: hasFile(payload) ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return data;
  },
  patch: async (id: number, payload: TeacherExamUpdate): Promise<TeacherExam> => {
    const body = hasFile(payload) ? toFormData(payload) : payload;
    const { data } = await api.patch<TeacherExam>(`${BASE}${id}/`, body, {
      headers: hasFile(payload) ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};

export default teacherExamService;
