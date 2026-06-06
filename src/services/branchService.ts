import api from '@/lib/axios';

export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
}

export type BranchCreate = Omit<Branch, 'id'>;
export type BranchUpdate = Partial<BranchCreate>;

const BASE = '/core/branches/';

export const branchService = {
  list: async (): Promise<Branch[]> => {
    const { data } = await api.get<Branch[]>(BASE);
    return data;
  },
  get: async (id: number): Promise<Branch> => {
    const { data } = await api.get<Branch>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: BranchCreate): Promise<Branch> => {
    const { data } = await api.post<Branch>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: BranchCreate): Promise<Branch> => {
    const { data } = await api.put<Branch>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: BranchUpdate): Promise<Branch> => {
    const { data } = await api.patch<Branch>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};
