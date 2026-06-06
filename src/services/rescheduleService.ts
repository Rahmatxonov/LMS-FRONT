import api from '@/lib/axios';

export interface RescheduleItem {
  id: number;
  group: number;
  group_name?: string;
  teacher_name?: string;
  original_date: string;
  new_date?: string;
  reason: string;
  status: 'missed' | 'moved' | 'done';
}

const BASE = '/core/reschedules/';

export const rescheduleService = {
  list: async (): Promise<RescheduleItem[]> => {
    const { data } = await api.get<RescheduleItem[]>(BASE);
    return data;
  },
  create: async (payload: { group: number; original_date: string; new_date?: string; reason: string; status: 'missed' | 'moved' | 'done' }): Promise<RescheduleItem> => {
    const { data } = await api.post<RescheduleItem>(BASE, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
  patch: async (id: number, payload: Partial<RescheduleItem>): Promise<RescheduleItem> => {
    const { data } = await api.patch<RescheduleItem>(`${BASE}${id}/`, payload);
    return data;
  },
};
