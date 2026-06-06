import api from '@/lib/axios';

export interface StudentSubmission {
  id: number;
  score: number | null;
  teacher_comment: string | null;
  file: string | null;
  submitted_at: string;
  homework: number;
  student: number;
}

const BASE = '/core/student/submissions/';

export const studentSubmissionService = {
  list: async (params?: Record<string, unknown>): Promise<StudentSubmission[]> => {
    const { data } = await api.get<StudentSubmission[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<StudentSubmission> => {
    const { data } = await api.get<StudentSubmission>(`${BASE}${id}/`);
    return data;
  },
};

export default studentSubmissionService;
