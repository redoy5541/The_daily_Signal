'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  listNotifications,
  markNotificationsRead,
} from '@/lib/api/notifications';

export function useNotifications() {
  const queryClient = useQueryClient();
  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: listNotifications,
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return {
    notifications: notificationsQuery.data?.notifications || [],
    unreadCount: notificationsQuery.data?.unreadCount || 0,
    isLoading: notificationsQuery.isLoading,
    markAllRead: markReadMutation.mutate,
  };
}
