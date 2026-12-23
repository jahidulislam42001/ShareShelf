import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { savedApi } from '../api/savedApi';

export const useSavedItems = (page: number) => useQuery({ queryKey: [...queryKeys.saved, page], queryFn: () => savedApi.list(page) });
export const useToggleSaved = () => useApiMutation(({ id, saved }: { id: string; saved: boolean }) => (saved ? savedApi.remove(id) : savedApi.save(id)), {
  invalidate: [queryKeys.saved, queryKeys.items], success: (_, { saved }) => (saved ? 'Removed from saved items' : 'Saved'),
});
