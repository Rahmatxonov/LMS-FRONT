import api from '@/lib/axios';

export interface StudentVideo {
  id: number;
  title: string;
  description: string;
  video_url: string | null;
  video_file: string | null;
  created_at: string;
  group: number;
}

const BASE = '/core/student/videos/';

export const studentVideoService = {
  list: async (params?: Record<string, unknown>): Promise<StudentVideo[]> => {
    const { data } = await api.get<StudentVideo[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<StudentVideo> => {
    const { data } = await api.get<StudentVideo>(`${BASE}${id}/`);
    return data;
  },
};

export default studentVideoService;
