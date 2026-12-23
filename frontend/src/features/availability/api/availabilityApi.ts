import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { LocalDate } from '@/shared/types/api';
import type { Availability } from '@/shared/types/domain';

export const availabilityApi = {
  get: (itemId: string) => http.get<Availability>(endpoints.items.availability(itemId)),
  close: (itemId: string, body: { startDate: LocalDate; endDate: LocalDate }) => http.post(endpoints.items.unavailable(itemId), body),
  reopen: (itemId: string, periodId: string) => http.delete(endpoints.items.unavailableById(itemId, periodId)),
};
