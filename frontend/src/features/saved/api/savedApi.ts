import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { ItemSummary } from '@/shared/types/domain';

export const savedApi = {
  list: (page: number) => http.get<Page<ItemSummary>>(endpoints.saved.list, { page }),
  save: (itemId: string) => http.post(endpoints.saved.byId(itemId)),
  remove: (itemId: string) => http.delete(endpoints.saved.byId(itemId)),
};
