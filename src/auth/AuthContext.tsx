import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, type LoginRequest, type RegisterRequest } from '../api';
import { setUnauthorizedHandler } from '../api/http';
import { tokenStore } from './tokenStore';

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (body: LoginRequest) => Promise<void>;
  /** Registers, then signs straight in (the backend's register response carries no token). */
  register: (body: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => tokenStore.get());

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    // Drop every cached query so the next user never sees the previous user's data.
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(
    async (body: LoginRequest) => {
      const { authToken } = await api.login(body);
      queryClient.clear();
      tokenStore.set(authToken);
      setToken(authToken);
    },
    [queryClient],
  );

  const register = useCallback(
    async (body: RegisterRequest) => {
      await api.register(body);
      await login({ email: body.email, password: body.plainPassword });
    },
    [login],
  );

  const value = useMemo(
    () => ({ isAuthenticated: token !== null, login, register, logout }),
    [token, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
