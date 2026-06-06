import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CourseRow {
  id: string;
  name: string;
  duration: number;
  price: number;
  syllabusUrl?: string;
  syllabusName?: string;
}

interface CourseState {
  courses: CourseRow[];
  add: (c: Omit<CourseRow, 'id'>) => void;
  update: (id: string, c: Partial<CourseRow>) => void;
  remove: (id: string) => void;
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set) => ({
      courses: [
        { id: '1', name: 'React Frontend', duration: 6, price: 500000 },
        { id: '2', name: 'Node.js Backend', duration: 5, price: 600000 },
        { id: '3', name: 'React Native Mobile', duration: 4, price: 550000 },
      ],
      add: (c) => set((s) => ({ courses: [...s.courses, { ...c, id: String(Date.now()) }] })),
      update: (id, c) => set((s) => ({ courses: s.courses.map((x) => (x.id === id ? { ...x, ...c } : x)) })),
      remove: (id) => set((s) => ({ courses: s.courses.filter((x) => x.id !== id) })),
    }),
    { name: 'course-store' }
  )
);
