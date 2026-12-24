import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { queryKeys } from '@/shared/api/queryKeys';
import type { ItemCondition } from '@/shared/types/domain';
import { searchApi, type ItemSearchRequest, type SearchScope, type SearchSort } from '../api/searchApi';

export const useItemSearch = (request: ItemSearchRequest) => useQuery({ queryKey: [...queryKeys.items, 'search', request], queryFn: () => searchApi.items(request), placeholderData: keepPreviousData });

const pick = <T extends string>(value: string | null, allowed: readonly T[], fallback: T): T => (allowed.includes(value as T) ? (value as T) : fallback);
const CONDITIONS: ItemCondition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'];

/** Keeps every filter in the URL, so a search can be shared, bookmarked and stepped back through. */
export function useSearchFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => ({
    q: params.get('q') ?? '', categoryId: params.getAll('category'), condition: params.getAll('condition').filter((c): c is ItemCondition => CONDITIONS.includes(c as ItemCondition)),
    areaId: params.get('area') ?? '', maxPrice: Math.max(0, Math.round(Number(params.get('max')) || 0)), available: params.get('available') === 'true', scope: pick<SearchScope>(params.get('scope'), ['ALL', 'PRIMARY', 'NEARBY'], 'ALL'),
    sort: pick<SearchSort>(params.get('sort'), ['NEAREST', 'NEWEST', 'POPULAR', 'PRICE'], 'NEAREST'), page: Math.max(0, (Number(params.get('page')) || 1) - 1),
  }), [params]);
  /** Changing any filter goes back to the first page. */
  const update = useCallback((changes: Record<string, string | string[] | null>) => setParams((current) => {
    const next = new URLSearchParams(current);
    if (!('page' in changes)) next.delete('page');
    Object.entries(changes).forEach(([key, value]) => {
      next.delete(key);
      (Array.isArray(value) ? value : value ? [value] : []).forEach((v) => next.append(key, v));
    });
    return next;
  }, { replace: !('page' in changes) }), [setParams]);
  const clear = useCallback(() => setParams({}), [setParams]);
  const activeCount = filters.categoryId.length + filters.condition.length + Number(!!filters.areaId) + Number(!!filters.maxPrice) + Number(filters.available) + Number(filters.scope !== 'ALL');
  return { filters, update, clear, activeCount };
}
