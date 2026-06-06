import api from '@/lib/axios';

export interface StudentHomework {
  id: number;
  title: string;
  description: string;
  file: string | null;
  deadline: string;
  created_at: string;
  group: number;
}

export interface StudentHomeworkSubmitPayload {
  description?: string | null;
  file?: File | null;
}

const BASE = '/core/student/homeworks/';

const toFormData = (payload: StudentHomeworkSubmitPayload): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    fd.append(k, v as any);
  });
  return fd;
};

export const studentHomeworkService = {
  list: async (): Promise<StudentHomework[]> => {
    const { data } = await api.get<StudentHomework[]>(BASE);
    return data;
  },

  get: async (id: number): Promise<StudentHomework> => {
    const { data } = await api.get<StudentHomework>(`${BASE}${id}/`);
    return data;
  },

  submit: async (id: number, payload: StudentHomeworkSubmitPayload) => {
    const hasFile = payload.file instanceof File;
    const body = hasFile ? toFormData(payload) : payload;
    const { data } = await api.post(`${BASE}${id}/submit/`, body, {
      headers: hasFile ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return data;
  },
};

export default studentHomeworkService;
