import api from '@/lib/axios';

export interface Group {
  id: number;
  students_count: number;
  name: string;
  start_time?: string | null;
  end_time?: string | null;
  branch: number;
  course: number;
  teacher?: number | null;
  lesson_days: number[];
  lesson_day_details?: LessonDay[];
}

export interface LessonDay {
  id: number;
  name: string;
  weekday: number;
}

export type GroupCreate = Omit<Group, 'id' | 'students_count'>;
export type GroupUpdate = Partial<GroupCreate>;

const BASE = '/core/groups/';
const LESSON_DAYS_BASE = '/core/lesson-days/';

export const groupService = {
  list: async (params?: Record<string, unknown>): Promise<Group[]> => {
    const { data } = await api.get<Group[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<Group> => {
    const { data } = await api.get<Group>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: GroupCreate): Promise<Group> => {
    const { data } = await api.post<Group>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: GroupCreate): Promise<Group> => {
    const { data } = await api.put<Group>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: GroupUpdate): Promise<Group> => {
    const { data } = await api.patch<Group>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};

export const lessonDayService = {
  list: async (): Promise<LessonDay[]> => {
    const { data } = await api.get<LessonDay[]>(LESSON_DAYS_BASE);
    return data;
  },
};
