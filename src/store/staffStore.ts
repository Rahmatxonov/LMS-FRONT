import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface StaffRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'admin' | 'teacher' | 'accountant';
  branchId: string;
  subject?: string;
  hourlyRate?: number;
}

const defaultStaff: StaffRow[] = [
  { id: 's1', firstName: 'Adminbek', lastName: 'Toshmatov', email: 'admin@lms.uz', phone: '+998901234567', role: 'admin', branchId: 'b1' },
  { id: 's2', firstName: 'Akmal', lastName: 'Yusupov', email: 'admin2@lms.uz', phone: '+998901234560', role: 'admin', branchId: 'b2' },
  { id: 's3', firstName: 'Sardor', lastName: 'Usmonov', email: 'sardor@lms.uz', phone: '+998901111111', role: 'teacher', branchId: 'b1', subject: 'Frontend', hourlyRate: 50000 },
  { id: 's4', firstName: 'Anvar', lastName: 'Karimov', email: 'anvar@lms.uz', phone: '+998902222222', role: 'teacher', branchId: 'b1', subject: 'Backend', hourlyRate: 60000 },
  { id: 's5', firstName: 'Rustam', lastName: 'Sobirov', email: 'rustam@lms.uz', phone: '+998903333333', role: 'teacher', branchId: 'b2', subject: 'Mobile', hourlyRate: 55000 },
  { id: 's6', firstName: 'Nodira', lastName: 'Tosheva', email: 'nodira@lms.uz', phone: '+998905555555', role: 'accountant', branchId: 'b1' },
];

interface StaffState {
  staff: StaffRow[];
  add: (s: Omit<StaffRow, 'id'>) => void;
  update: (id: string, s: Partial<StaffRow>) => void;
  remove: (id: string) => void;
}

export const useStaffStore = create<StaffState>()(
  persist(
    set => ({
      staff: defaultStaff,
      add: s => set(state => ({ staff: [...state.staff, { id: 's' + Date.now(), ...s }] })),
      update: (id, s) => set(state => ({ staff: state.staff.map(x => x.id === id ? { ...x, ...s } : x) })),
      remove: id => set(state => ({ staff: state.staff.filter(x => x.id !== id) })),
    }),
    { name: 'lms_staff' }
  )
);
