import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { areasApi } from '../api/areasApi';

/** Active areas with their place in the hierarchy. They change rarely, so they are cached for longer. */
export const useAreas = () => useQuery({ queryKey: queryKeys.areas, queryFn: () => areasApi.list(), staleTime: 10 * 60_000 });
