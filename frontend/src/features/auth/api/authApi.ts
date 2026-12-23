import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { CurrentUser } from '@/shared/types/domain';
import type { LoginRequest, LoginResponse, RegisterRequest } from '../types';

export const authApi = {
  login: (body: LoginRequest) => http.post<LoginResponse>(endpoints.auth.login, body),
  register: (body: RegisterRequest) => http.post<{ email: string }>(endpoints.auth.register, body),
  logout: () => http.post(endpoints.auth.logout),
  me: () => http.get<CurrentUser>(endpoints.auth.me),
  verifyEmail: (token: string) => http.post(endpoints.auth.verifyEmail, { token }),
  resendVerification: () => http.post(endpoints.auth.resendVerification),
  forgotPassword: (email: string) => http.post(endpoints.auth.forgotPassword, { email }),
  resetPassword: (body: { token: string; password: string }) => http.post(endpoints.auth.resetPassword, body),
};
