import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Branch } from '@/types';

const defaultBranches: Branch[] = [
  { id: 'b1', name: 'Filial 1', address: 'Toshkent sh., Yunusobod tumani, Amir Temur ko\'chasi 12', phone: '+998 71 200 11 11', createdAt: '2024-01-01' },
  { id: 'b2', name: 'Filial 2', address: 'Toshkent sh., Chilonzor tumani, Bunyodkor shoh ko\'chasi 45', phone: '+998 71 200 22 22', createdAt: '2024-01-01' },
  { id: 'b3', name: 'Filial 3', address: 'Samarqand sh., Registon ko\'chasi 7', phone: '+998 66 200 33 33', createdAt: '2024-01-01' },
];

interface BranchState {
  branches: Branch[];
  add: (b: Omit<Branch, 'id' | 'createdAt'>) => void;
  update: (id: string, b: Partial<Branch>) => void;
  remove: (id: string) => void;
  getById: (id?: string) => Branch | undefined;
}

export const useBranchStore = create<BranchState>()(
  persist(
    (set, get) => ({
      branches: defaultBranches,
      add: b => set(state => ({
        branches: [...state.branches, { ...b, id: 'b' + Date.now(), createdAt: new Date().toISOString() }],
      })),
      update: (id, b) => set(state => ({
        branches: state.branches.map(x => x.id === id ? { ...x, ...b } : x),
      })),
      remove: id => set(state => ({ branches: state.branches.filter(x => x.id !== id) })),
      getById: id => get().branches.find(x => x.id === id),
    }),
    { name: 'lms_branches' }
  )
);
