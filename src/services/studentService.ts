import api from '@/lib/axios';

export interface Student {
  id: number;
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  pnfl: string;
  phone: string;
  group: number;
  group_name?: string;
}

export interface StudentCreate {
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  pnfl: string;
  phone: string;
  group: number;
}

export interface Payment {
  id: number;
  student: number;
  student_name?: string;
  amount: string;
  debt: string;
  status: 'paid' | 'unpaid';
  paid_at: string;
}

export interface PaymentCreate {
  amount: number;
  status?: 'paid' | 'unpaid';
  month?: number;
  year?: number;
}

const BASE = '/core/students/';

export const studentService = {
  list: async (params?: Record<string, unknown>): Promise<Student[]> => {
    const { data } = await api.get<Student[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<Student> => {
    const { data } = await api.get<Student>(`${BASE}${id}/`);
    return data;
  },
  create: async (payload: StudentCreate): Promise<Student> => {
    const { data } = await api.post<Student>(BASE, payload);
    return data;
  },
  update: async (id: number, payload: StudentCreate): Promise<Student> => {
    const { data } = await api.put<Student>(`${BASE}${id}/`, payload);
    return data;
  },
  patch: async (id: number, payload: Partial<StudentCreate>): Promise<Student> => {
    const { data } = await api.patch<Student>(`${BASE}${id}/`, payload);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
  getPayments: async (studentId: number, month?: number, year?: number): Promise<Payment[]> => {
    const params: Record<string, string> = {};
    if (month !== undefined && year !== undefined) {
      params.month = String(month);
      params.year = String(year);
    }
    const { data } = await api.get<Payment[]>(`${BASE}${studentId}/pay/`, { params });
    return data;
  },
  makePayment: async (studentId: number, payload: PaymentCreate): Promise<Payment> => {
    const { data } = await api.post<Payment>(`${BASE}${studentId}/pay/`, payload);
    return data;
  },
  getProfile: async (): Promise<Student> => {
    const { data } = await api.get<Student[] | Student>('/core/student/profile/');
    return Array.isArray(data) ? data[0] : data;
  },
};

export default studentService;
