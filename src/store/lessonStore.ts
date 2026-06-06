import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CancellationStatus = 'cancelled' | 'rescheduled' | 'completed';

export interface CancelledLesson {
  id: string;
  groupId: string;
  groupName: string;
  branchId: string;
  teacherId: string;
  teacherName: string;
  date: string; // YYYY-MM-DD — original lesson date
  reason: string;
  status: CancellationStatus;
  rescheduledTo?: string; // YYYY-MM-DD
  hours: number; // lesson duration in hours, used for salary calc
  createdBy: string; // admin user id
  createdAt: string;
  completedAt?: string;
}

interface LessonState {
  cancellations: CancelledLesson[];
  add: (c: Omit<CancelledLesson, 'id' | 'createdAt'>) => CancelledLesson;
  markCompleted: (id: string) => void;
  remove: (id: string) => void;
}

export const useLessonStore = create<LessonState>()(
  persist(
    set => ({
      cancellations: [],
      add: c => {
        const item: CancelledLesson = {
          ...c,
          id: 'cl_' + Date.now(),
          createdAt: new Date().toISOString(),
        };
        set(state => ({ cancellations: [item, ...state.cancellations] }));
        return item;
      },
      markCompleted: id =>
        set(state => ({
          cancellations: state.cancellations.map(x =>
            x.id === id ? { ...x, status: 'completed', completedAt: new Date().toISOString() } : x
          ),
        })),
      remove: id => set(state => ({ cancellations: state.cancellations.filter(x => x.id !== id) })),
    }),
    { name: 'lms_cancellations' }
  )
);
