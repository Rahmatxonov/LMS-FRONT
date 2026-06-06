import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface GroupRow {
  id: string;
  name: string;
  branchId: string;
  courseName: string;
  teacherName: string;
  studentCount: number;
}

const defaultGroups: GroupRow[] = [
  { id: 'g1', name: 'Frontend-5', branchId: 'b1', courseName: 'React Frontend', teacherName: 'Sardor Usmonov', studentCount: 15 },
  { id: 'g2', name: 'Backend-3', branchId: 'b1', courseName: 'Node.js Backend', teacherName: 'Anvar Karimov', studentCount: 12 },
  { id: 'g3', name: 'Mobile-2', branchId: 'b2', courseName: 'React Native', teacherName: 'Rustam Sobirov', studentCount: 10 },
  { id: 'g4', name: 'UX/UI-1', branchId: 'b2', courseName: 'Figma Design', teacherName: 'Sardor Usmonov', studentCount: 8 },
  { id: 'g5', name: 'Python-2', branchId: 'b3', courseName: 'Python Backend', teacherName: 'Anvar Karimov', studentCount: 9 },
];

interface GroupState {
  groups: GroupRow[];
  add: (g: Omit<GroupRow, 'id' | 'studentCount'> & { studentCount?: number }) => void;
  update: (id: string, g: Partial<GroupRow>) => void;
  remove: (id: string) => void;
}

export const useGroupStore = create<GroupState>()(
  persist(
    set => ({
      groups: defaultGroups,
      add: g => set(state => ({
        groups: [...state.groups, { id: 'g' + Date.now(), studentCount: 0, ...g }],
      })),
      update: (id, g) => set(state => ({
        groups: state.groups.map(x => x.id === id ? { ...x, ...g } : x),
      })),
      remove: id => set(state => ({ groups: state.groups.filter(x => x.id !== id) })),
    }),
    { name: 'lms_groups' }
  )
);
