import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AttendanceStatus = 'present' | 'absent';

export interface StudentLite {
  id: string;
  name: string;
  groupId: string;
}

// Master student list per group (shared across roles)
export const STUDENTS_BY_GROUP: Record<string, StudentLite[]> = {
  g1: [
    { id: 's1', name: 'Jasur Karimov', groupId: 'g1' },
    { id: 's2', name: 'Dilnoza Tosheva', groupId: 'g1' },
    { id: 's3', name: 'Bobur Aliyev', groupId: 'g1' },
    { id: 's4', name: 'Malika Rahimova', groupId: 'g1' },
    { id: 's5', name: 'Sherzod Nazarov', groupId: 'g1' },
  ],
  g2: [
    { id: 's6', name: 'Akbar Tursunov', groupId: 'g2' },
    { id: 's7', name: 'Gulnora Ismoilova', groupId: 'g2' },
    { id: 's8', name: 'Sardor Yusupov', groupId: 'g2' },
    { id: 's9', name: 'Nodira Karimova', groupId: 'g2' },
  ],
  g3: [
    { id: 's10', name: 'Asal Mirzayeva', groupId: 'g3' },
    { id: 's11', name: 'Diyor Rasulov', groupId: 'g3' },
  ],
  g4: [
    { id: 's12', name: 'Munisa Olimova', groupId: 'g4' },
    { id: 's13', name: 'Sanjar Qodirov', groupId: 'g4' },
  ],
  g5: [
    { id: 's14', name: 'Aziza Yo\'ldosheva', groupId: 'g5' },
    { id: 's15', name: 'Otabek Nuriddinov', groupId: 'g5' },
  ],
};

export const getGroupStudents = (groupId: string): StudentLite[] =>
  STUDENTS_BY_GROUP[groupId] || [];

// Map: `${groupId}|${studentId}|${YYYY-MM-DD}` -> status
interface AttendanceState {
  marks: Record<string, AttendanceStatus>;
  setMark: (groupId: string, studentId: string, date: string, status: AttendanceStatus) => void;
  toggle: (groupId: string, studentId: string, date: string) => void;
  getMark: (groupId: string, studentId: string, date: string) => AttendanceStatus | undefined;
}

const key = (g: string, s: string, d: string) => `${g}|${s}|${d}`;

// Seed: random present/absent for current month so preview looks alive
const seedMarks = (): Record<string, AttendanceStatus> => {
  const out: Record<string, AttendanceStatus> = {};
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  Object.values(STUDENTS_BY_GROUP).flat().forEach((st) => {
    for (let d = 1; d <= Math.min(days, now.getDate()); d++) {
      const dow = new Date(y, m, d).getDay();
      if (dow === 0) continue;
      const date = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      out[key(st.groupId, st.id, date)] = Math.random() > 0.15 ? 'present' : 'absent';
    }
  });
  return out;
};

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set, get) => ({
      marks: seedMarks(),
      setMark: (g, s, d, status) =>
        set((state) => ({ marks: { ...state.marks, [key(g, s, d)]: status } })),
      toggle: (g, s, d) =>
        set((state) => {
          const cur = state.marks[key(g, s, d)];
          const next: AttendanceStatus = cur === 'present' ? 'absent' : 'present';
          return { marks: { ...state.marks, [key(g, s, d)]: next } };
        }),
      getMark: (g, s, d) => get().marks[key(g, s, d)],
    }),
    { name: 'lms_attendance_v2' },
  ),
);
