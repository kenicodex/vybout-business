import axios, { AxiosError } from 'axios';
import { clearSession, getToken } from './session';

// Error thrown by every API call. `message` is safe to show to the user.
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Backend envelope: { success, message, data } for successes.
// Errors use { success: false, message, data: null } (vybout-backend/src/common/filters/http-exception.filter.ts).
// `message` can be a string, or an array of strings for validation errors.
function extractMessage(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const message = (body as { message?: unknown }).message;
  if (typeof message === 'string' && message.trim()) return message;
  if (Array.isArray(message) && typeof message[0] === 'string') return message[0];
  return null;
}

const baseURL = process.env.NEXT_PUBLIC_API_URL;

const api = axios.create({ baseURL, timeout: 20_000 });

api.interceptors.request.use((config) => {
  if (!baseURL) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not set. Point it at the Vybout API.', 0);
  }
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    const body = response.data as { success?: boolean; data?: unknown } | undefined;
    // Unwrap the envelope so callers receive the payload directly.
    if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
      response.data = body.data;
    }
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const url = error.config?.url ?? '';
    const isAuthCall = url.startsWith('/auth/');

    // A 401 outside the sign-in/register calls means the token is missing, expired,
    // or the account is suspended (the backend re-checks status on every request).
    if (status === 401 && !isAuthCall) {
      clearSession();
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login?expired=1');
      }
    }

    let message: string;
    if (status === 0) message = 'Could not reach the Vybout server. Check your connection and try again.';
    else if (status >= 500) message = extractMessage(error.response?.data) ?? 'Something went wrong on our side. Try again shortly.';
    else message = extractMessage(error.response?.data) ?? 'Request failed.';

    return Promise.reject(new ApiError(message, status));
  },
);

export default api;
