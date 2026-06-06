import api from '@/lib/axios';

export interface Attendance {
  id: number;
  date: string; // YYYY-MM-DD
  is_present: boolean;
  student: number;
  group: number;
}

export type AttendanceCreate = Omit<Attendance, 'id'>;
export type AttendanceUpdate = Partial<AttendanceCreate>;

const BASE = '/core/attendances/';

export const attendanceService = {
  list: async (params?: Record<string, unknown>): Promise<Attendance[]> => {
    const { data } = await api.get<Attendance[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<Attendance> => {
    const { data } = await api.get<Attendance>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: AttendanceCreate): Promise<Attendance> => {
    const { data } = await api.post<Attendance>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: AttendanceCreate): Promise<Attendance> => {
    const { data } = await api.put<Attendance>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: AttendanceUpdate): Promise<Attendance> => {
    const { data } = await api.patch<Attendance>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
