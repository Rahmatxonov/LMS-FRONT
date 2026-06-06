import api from '@/lib/axios';

export interface TeacherSubmission {
  id: number;
  file?: string | null;
  description?: string | null;
  submitted_at: string;
  score?: number | null;
  teacher_comment?: string | null;
  homework: number;
  student: number;
}

export interface TeacherSubmissionCreate {
  homework: number;
  student: number;
  description?: string | null;
  score?: number | null;
  teacher_comment?: string | null;
}
export type TeacherSubmissionUpdate = Partial<TeacherSubmissionCreate>;

const BASE = '/core/teacher/submissions/';

export const teacherSubmissionService = {
  list: async (params?: Record<string, unknown>): Promise<TeacherSubmission[]> => {
    const { data } = await api.get<TeacherSubmission[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<TeacherSubmission> => {
    const { data } = await api.get<TeacherSubmission>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: TeacherSubmissionCreate): Promise<TeacherSubmission> => {
    const { data } = await api.post<TeacherSubmission>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: TeacherSubmissionCreate): Promise<TeacherSubmission> => {
    const { data } = await api.put<TeacherSubmission>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: TeacherSubmissionUpdate): Promise<TeacherSubmission> => {
    const { data } = await api.patch<TeacherSubmission>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
