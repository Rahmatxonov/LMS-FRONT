import api from '@/lib/axios';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user?: {
    id: number;
    email: string;
    role?: string;
    first_name?: string;
    last_name?: string;
  };
}

export interface LogoutPayload {
  refresh_token: string;
  access_token: string;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export interface AdminResetPasswordPayload {
  user_id: number;
  new_password: string;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/auth/login/', payload);
    return data;
  },
  logout: async (payload: LogoutPayload): Promise<void> => {
    await api.post('/auth/logout/', payload);
  },
  changePassword: async (payload: ChangePasswordPayload): Promise<{ message: string }> => {
    const { data } = await api.post<{ message: string }>('/auth/change-password/', payload);
    return data;
  },
  adminResetPassword: async (payload: AdminResetPasswordPayload): Promise<{ message: string }> => {
    const { data } = await api.post<{ message: string }>('/auth/admin-reset-password/', payload);
    return data;
  },
};
