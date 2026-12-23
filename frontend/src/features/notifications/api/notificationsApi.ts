import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { Notification } from '@/shared/types/domain';

export const notificationsApi = {
  list: (params: { unread: boolean; page: number }) => http.get<Page<Notification>>(endpoints.notifications.list, params),
  unreadCount: () => http.get<{ count: number }>(endpoints.notifications.unreadCount),
  markRead: (id: string) => http.patch(endpoints.notifications.read(id)),
  markAllRead: () => http.patch(endpoints.notifications.readAll),
};
