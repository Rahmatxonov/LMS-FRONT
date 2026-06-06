import api from '@/lib/axios';

export interface Staff {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: number;
  user: number;
  course?: number | null;
  branches: number[];
}

export interface StaffCreate {
  user: number;
  course?: number | null;
  branches: number[];
}

export type StaffUpdate = Partial<StaffCreate>;

const BASE = '/core/staffs/';

export const staffService = {
  list: async (params?: Record<string, unknown>): Promise<Staff[]> => {
    const { data } = await api.get<Staff[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<Staff> => {
    const { data } = await api.get<Staff>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: StaffCreate): Promise<Staff> => {
    const { data } = await api.post<Staff>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: StaffCreate): Promise<Staff> => {
    const { data } = await api.put<Staff>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: StaffUpdate): Promise<Staff> => {
    const { data } = await api.patch<Staff>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};

export default staffService;
