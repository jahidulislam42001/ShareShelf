import { createContext, useContext } from 'react';
import type { CurrentUser } from '@/shared/types/domain';
import type { LoginRequest } from '../types';

export interface AuthState {
  user: CurrentUser | null;
  /** True while a stored session is being checked. */
  loading: boolean;
  login: (credentials: LoginRequest, remember: boolean) => Promise<CurrentUser>;
  logout: () => Promise<void>;
}
export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
/** For pages behind RequireAuth, where someone is always signed in. */
export function useCurrentUser(): CurrentUser {
  const { user } = useAuth();
  if (!user) throw new Error('useCurrentUser was used outside a protected route');
  return user;
}
