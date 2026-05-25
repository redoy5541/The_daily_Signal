import { apiRequest } from '@/lib/api/client';

export type NotificationItem = {
  id: string;
  type: string;
  text: string;
  read: boolean;
  createdAt: string;
  postId?: string | null;
  commentId?: string | null;
};

export function listNotifications() {
  return apiRequest<{
    notifications: NotificationItem[];
    unreadCount: number;
  }>('/api/notifications', { cache: 'no-store' });
}

export function markNotificationsRead() {
  return apiRequest<{ success: true }>('/api/notifications', {
    method: 'PATCH',
  });
}
