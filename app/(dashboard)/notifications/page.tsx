'use client';
import { ErrorBlock, LoadingBlock, PageHeader, Panel, EmptyState } from '@/components/business';
import { Button } from '@/components/ui/Button';
import { useAsync } from '@/hooks/useAsync';
import { notificationService } from '@/services/notificationService';
import { formatDateTime } from '@/lib/format';
import { useState } from 'react';
import { ApiError } from '@/lib/apiClient';

export default function NotificationsPage() {
  const notifications = useAsync(() => notificationService.list(), []);
  const [error, setError] = useState<string | null>(null);

  const markRead = async (id: string) => {
    setError(null);
    try {
      await notificationService.markRead(id);
      notifications.reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update the notification.');
    }
  };

  const markAll = async () => {
    setError(null);
    try {
      await notificationService.markAllRead();
      notifications.reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update notifications.');
    }
  };

  const unread = notifications.data?.filter((n) => !n.read).length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread` : 'You are all caught up.'}
      />
      {notifications.loading && <LoadingBlock />}
      {notifications.error && <ErrorBlock message={notifications.error} onRetry={notifications.reload} />}
      {error && <ErrorBlock message={error} />}
      {notifications.data && (
        <Panel
          action={unread > 0 ? <Button variant="outline" size="sm" onClick={markAll}>Mark all read</Button> : undefined}
        >
          {notifications.data.length === 0 ? (
            <EmptyState message="No notifications yet." />
          ) : (
            <ul className="divide-y">
              {notifications.data.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-4 py-3">
                  <div className={n.read ? 'text-gray-500' : 'text-gray-900'}>
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm">{n.body}</p>
                    <p className="text-xs text-gray-400">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>Mark read</Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
    </div>
  );
}
