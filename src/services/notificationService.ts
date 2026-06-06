import api from '@/lib/axios';

export interface Notification {
  id: number;
  group: number;
  title: string;
  message: string;
  created_at: string;
}

const BASE = '/core/notifications/';

export const notificationService = {
  list: async (params?: Record<string, unknown>): Promise<Notification[]> => {
    const { data } = await api.get<Notification[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<Notification> => {
    const { data } = await api.get<Notification>(`${BASE}${id}/`);
    return data;
  },
};

export default notificationService;
