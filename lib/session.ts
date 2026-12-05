// The single place that touches browser token storage.
// The backend issues a JWT (7 day lifetime) from POST /auth/login and /auth/register.

export type SessionUser = {
  id: string;
  email: string;
  roles: string[];
};

const TOKEN_KEY = 'vybout.business.accessToken';
const USER_KEY = 'vybout.business.user';

const hasStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export function getToken(): string | null {
  if (!hasStorage()) return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): SessionUser | null {
  if (!hasStorage()) return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: SessionUser): void {
  if (!hasStorage()) return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  if (!hasStorage()) return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}
