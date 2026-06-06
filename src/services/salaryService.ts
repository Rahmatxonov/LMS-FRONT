import api from '@/lib/axios';

export interface SalaryBreakdown {
  student_id: number;
  student_name: string;
  absences: number;
  payments_amount: number;
  salary_share: number;
  status: 'counted' | 'rolled_over';
}

export interface CalculatedSalary {
  staff_id: number;
  staff_name: string;
  salary_type: 'percent' | 'fixed';
  salary_percentage: number;
  fixed_salary: number;
  total_students: number;
  total_payments: number;
  calculated_salary: number;
  breakdowns: SalaryBreakdown[];
}

export interface SalaryRecord {
  id: number;
  staff_member: number;
  staff_name: string;
  year: number;
  month: number;
  total_students: number;
  total_payments: string;
  calculated_salary: string;
  status: 'pending' | 'paid';
  breakdowns?: {
    id: number;
    student: number;
    student_name: string;
    absences: number;
    payments_amount: string;
    salary_share: string;
    status: 'counted' | 'rolled_over';
  }[];
}

const BASE = '/core/accountant/salaries/';

export const salaryService = {
  list: async (params?: Record<string, unknown>): Promise<SalaryRecord[]> => {
    const { data } = await api.get<SalaryRecord[]>(BASE, { params });
    return data;
  },
  get: async (id: number): Promise<SalaryRecord> => {
    const { data } = await api.get<SalaryRecord>(`${BASE}${id}/`);
    return data;
  },
  calculate: async (payload: { year: number; month: number }): Promise<CalculatedSalary[]> => {
    const { data } = await api.post<CalculatedSalary[]>(`${BASE}calculate/`, payload);
    return data;
  },
  saveReport: async (payload: { year: number; month: number }): Promise<SalaryRecord[]> => {
    const { data } = await api.post<SalaryRecord[]>(`${BASE}save-report/`, payload);
    return data;
  },
  pay: async (id: number): Promise<SalaryRecord> => {
    const { data } = await api.post<SalaryRecord>(`${BASE}${id}/pay/`);
    return data;
  },
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE}${id}/`);
  },
};

export default salaryService;
