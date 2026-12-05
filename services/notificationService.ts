import api from '@/lib/apiClient';
import type { AppNotification } from '@/lib/api/types';

export const notificationService = {
  list: () => api.get<AppNotification[]>('/notifications').then((r) => r.data),
  markRead: (id: string) => api.post(`/notifications/${id}/read`).then(() => undefined),
  markAllRead: () => api.post('/notifications/read-all').then(() => undefined),
};
