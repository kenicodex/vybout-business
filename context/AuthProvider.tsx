'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, login as loginRequest, register as registerRequest, signOut as signOutRequest } from '@/services/authService';
import { getStoredUser, getToken, clearSession, type SessionUser } from '@/lib/session';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; displayName: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);

  // Session restore: a stored token is only trusted once GET /users/me confirms it.
  // The API client clears the session itself on 401 (expired or suspended account).
  useEffect(() => {
    let cancelled = false;
    if (!getToken()) {
      setStatus('anonymous');
      return;
    }
    const cached = getStoredUser();
    if (cached) setUser(cached);
    fetchMe()
      .then((me) => {
        if (cancelled) return;
        setUser({ id: me.id, email: me.email, roles: me.roles });
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
        setUser(null);
        setStatus('anonymous');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest({ email, password });
    setUser(result.user);
    setStatus('authenticated');
  }, []);

  const register = useCallback(
    async (input: { email: string; password: string; displayName: string }) => {
      const result = await registerRequest(input);
      setUser(result.user);
      setStatus('authenticated');
    },
    [],
  );

  const logout = useCallback(() => {
    signOutRequest();
    setUser(null);
    setStatus('anonymous');
  }, []);

  const value = useMemo(() => ({ status, user, login, register, logout }), [status, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
