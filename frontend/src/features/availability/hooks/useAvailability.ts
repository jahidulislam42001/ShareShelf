import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { availabilityApi } from '../api/availabilityApi';

export const useAvailability = (itemId: string) => useQuery({ queryKey: [...queryKeys.items, itemId, 'availability'], queryFn: () => availabilityApi.get(itemId) });
export const useCloseDates = (itemId: string, onSuccess: () => void) => useApiMutation((body: { startDate: string; endDate: string }) => availabilityApi.close(itemId, body), { invalidate: [queryKeys.items], success: 'Dates closed', toastError: false, onSuccess });
export const useReopenDates = (itemId: string) => useApiMutation((periodId: string) => availabilityApi.reopen(itemId, periodId), { invalidate: [queryKeys.items], success: 'Dates open again' });
