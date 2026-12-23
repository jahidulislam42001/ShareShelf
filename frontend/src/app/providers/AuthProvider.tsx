import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '@/features/auth/api/authApi';
import { AuthContext, type AuthState } from '@/features/auth/hooks/useAuth';
import { setUnauthorizedHandler } from '@/shared/api/apiClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { tokenStore } from '@/shared/lib/tokenStore';

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [hasToken, setHasToken] = useState(() => tokenStore.get() !== null);
  const me = useQuery({ queryKey: queryKeys.me, queryFn: authApi.me, enabled: hasToken, staleTime: 60_000 });

  const endSession = useCallback(() => {
    tokenStore.clear();
    setHasToken(false);
    client.clear(); // Nothing one person loaded may stay in memory for the next.
  }, [client]);
  useEffect(() => setUnauthorizedHandler(endSession), [endSession]);

  const login = useCallback<AuthState['login']>(async (credentials, remember) => {
    const { accessToken, user } = await authApi.login(credentials);
    client.clear();
    tokenStore.set(accessToken, remember);
    client.setQueryData(queryKeys.me, user);
    setHasToken(true);
    return user;
  }, [client]);
  const logout = useCallback(async () => {
    await authApi.logout().catch(() => undefined); // Sign out here even if the server can't be reached.
    endSession();
  }, [endSession]);

  const user = hasToken ? (me.data ?? null) : null;
  const value = useMemo<AuthState>(() => ({ user, loading: hasToken && me.isPending, login, logout }), [user, hasToken, me.isPending, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
