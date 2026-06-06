import { create } from 'zustand';
import type { User, Role } from '@/types';
import { authService } from '@/services/authService';

function decodeJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

const roleMap: Record<number, Role> = {
  1: 'superadmin',
  2: 'admin',
  3: 'accountant',
  4: 'teacher',
  5: 'student'
};

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('lms_user') || 'null'),
  token: localStorage.getItem('lms_token'),
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login({ email, password });
      const access = response.access_token;
      const refresh = response.refresh_token;
      
      const payload = decodeJwt(access);
      const role = roleMap[payload?.role] || 'student';
      
      const user: User = {
        id: String(payload?.user_id || ''),
        firstName: payload?.first_name || (payload?.email ? payload.email.split('@')[0] : 'User'),
        lastName: payload?.last_name || '',
        email: payload?.email || email,
        phone: '',
        role,
        branchId: payload?.branch_id ? String(payload.branch_id) : payload?.branch ? String(payload.branch) : payload?.branches?.[0] ? String(payload.branches[0]) : undefined,
        createdAt: new Date().toISOString()
      };
      
      localStorage.setItem('lms_user', JSON.stringify(user));
      localStorage.setItem('lms_token', access);
      localStorage.setItem('lms_refresh', refresh);
      set({ user, token: access, isLoading: false, error: null });
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Email yoki parol noto\'g\'ri';
      set({ isLoading: false, error: msg });
      throw err;
    }
  },

  logout: () => {
    const refresh = localStorage.getItem('lms_refresh') || '';
    const access = localStorage.getItem('lms_token') || '';
    authService.logout({ refresh_token: refresh, access_token: access }).catch(console.error);

    localStorage.removeItem('lms_user');
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_refresh');
    set({ user: null, token: null });
  },

  clearError: () => set({ error: null }),
}));

export const getRolePath = (role: Role): string => {
  const paths: Record<Role, string> = {
    superadmin: '/superadmin/dashboard',
    admin: '/admin/dashboard',
    teacher: '/teacher/dashboard',
    student: '/student/dashboard',
    accountant: '/accountant/dashboard',
  };
  return paths[role];
};
