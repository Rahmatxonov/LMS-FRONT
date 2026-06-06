import api from '@/lib/axios';

export interface Course {
  id: number;
  name: string;
  duration_month: number;
  price: string; // decimal as string
  syllabus_file?: string | null;
}

export interface CourseCreate {
  name: string;
  duration_month: number;
  price: string;
  syllabus_file?: File | null;
}

export type CourseUpdate = CourseCreate;
export type CoursePatch = Partial<CourseCreate>;

const BASE = '/core/courses/';

const toFormData = (payload: Record<string, any>): FormData => {
  const fd = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v !== undefined && v !== null) fd.append(k, v as any);
  });
  return fd;
};

export const courseService = {
  list: async (): Promise<Course[]> => {
    const { data } = await api.get<Course[]>(BASE);
    return data;
  },
  get: async (id: number): Promise<Course> => {
    const { data } = await api.get<Course>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: CourseCreate): Promise<Course> => {
    const { data } = await api.post<Course>(BASE, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  update: async (id: number, payload: CourseCreate): Promise<Course> => {
    const { data } = await api.put<Course>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  patch: async (id: number, payload: CoursePatch): Promise<Course> => {
    const { data } = await api.patch<Course>(`${BASE}${id}/`, toFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
