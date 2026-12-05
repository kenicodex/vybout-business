import api from '@/lib/apiClient';
import { clearSession, saveSession } from '@/lib/session';
import type { AuthResult, MeResponse } from '@/lib/api/types';

export async function register(input: { email: string; password: string; displayName: string }) {
  const { data } = await api.post<AuthResult>('/auth/register', input);
  saveSession(data.accessToken, data.user);
  return data;
}

export async function login(input: { email: string; password: string }) {
  const { data } = await api.post<AuthResult>('/auth/login', input);
  saveSession(data.accessToken, data.user);
  return data;
}

// Session restore: the token is only trusted after the backend confirms it.
export async function fetchMe(): Promise<MeResponse> {
  const { data } = await api.get<MeResponse>('/users/me');
  return data;
}

export function signOut(): void {
  clearSession();
}
