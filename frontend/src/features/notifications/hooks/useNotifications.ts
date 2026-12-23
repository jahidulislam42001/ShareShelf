import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { notificationsApi } from '../api/notificationsApi';

export const useNotifications = (unread: boolean, page: number) => useQuery({ queryKey: [...queryKeys.notifications, { unread, page }], queryFn: () => notificationsApi.list({ unread, page }) });
export const useUnreadCount = (enabled: boolean) => useQuery({ queryKey: [...queryKeys.notifications, 'count'], queryFn: notificationsApi.unreadCount, enabled, refetchInterval: 60_000, select: (d) => d.count });
export const useMarkRead = () => useApiMutation(notificationsApi.markRead, { invalidate: [queryKeys.notifications] });
export const useMarkAllRead = () => useApiMutation(() => notificationsApi.markAllRead(), { invalidate: [queryKeys.notifications], success: 'All notifications marked as read' });
