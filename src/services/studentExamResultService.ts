import api from '@/lib/axios';

export interface StudentExamResult {
  id: number;
  file: string | null;
  score: number | null;
  teacher_comment: string | null;
  submitted_at: string;
  exam: number;
  student: number;
}

const BASE = '/core/student/exam-results/';

export const studentExamResultService = {
  list: async (params?: Record<string, unknown>): Promise<StudentExamResult[]> => {
    const { data } = await api.get<StudentExamResult[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<StudentExamResult> => {
    const { data } = await api.get<StudentExamResult>(`${BASE}${id}/`);
    return data;
  },
  patch: async (id: number, payload: Partial<StudentExamResult>): Promise<StudentExamResult> => {
    const { data } = await api.patch<StudentExamResult>(`${BASE}${id}/`, payload);
    return data;
  },
};

export default studentExamResultService;
