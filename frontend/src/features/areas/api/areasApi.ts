import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Area, AreaType } from '@/shared/types/domain';

export const areasApi = {
  list: (params: { type?: AreaType; q?: string } = {}) => http.get<Area[]>(endpoints.areas.list, params),
};
