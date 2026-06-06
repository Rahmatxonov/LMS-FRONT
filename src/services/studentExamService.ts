import api from '@/lib/axios';

export interface StudentExam {
  id: number;
  title: string;
  description: string;
  file: string | null;
  deadline: string;
  max_score: number;
  created_at: string;
  group: number;
}

export interface StudentExamSubmitPayload {
  file: File;
}

const BASE = '/core/student/exams/';

export const studentExamService = {
  list: async (): Promise<StudentExam[]> => {
    const { data } = await api.get<StudentExam[]>(BASE);
    return data;
  },

  get: async (id: number): Promise<StudentExam> => {
    const { data } = await api.get<StudentExam>(`${BASE}${id}/`);
    return data;
  },

  submitResult: async (id: number, payload: StudentExamSubmitPayload) => {
    const fd = new FormData();
    fd.append('file', payload.file);
    const { data } = await api.post(`${BASE}${id}/submit-result/`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export default studentExamService;
