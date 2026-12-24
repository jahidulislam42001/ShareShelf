import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { ItemCondition, ItemSummary } from '@/shared/types/domain';

export type SearchScope = 'ALL' | 'PRIMARY' | 'NEARBY';
export type SearchSort = 'NEAREST' | 'NEWEST' | 'POPULAR' | 'PRICE';
export interface ItemSearchRequest { q?: string; categoryId?: string[]; condition?: ItemCondition[]; areaId?: string; maxPrice?: number; available?: boolean; scope?: SearchScope; sort?: SearchSort; page?: number; size?: number }

export const searchApi = { items: (params: ItemSearchRequest) => http.get<Page<ItemSummary>>(endpoints.search.items, params) };
