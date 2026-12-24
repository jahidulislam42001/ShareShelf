import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { MoneySummary, PaymentMethod, PayoutMethod, Transaction } from '@/shared/types/domain';

export const paymentsApi = {
  /** A real provider takes the details on its own page, so the site never sees them. The simulation has no such page and returns null. */
  pay: (borrowingId: string, method: PaymentMethod) => http.post<{ redirectUrl: string | null }>(endpoints.borrowings.action(borrowingId, 'pay'), { method }),
  summary: () => http.get<MoneySummary>(endpoints.payments.summary),
  list: (page: number) => http.get<Page<Transaction>>(endpoints.payments.list, { page }),
  withdraw: (method: PayoutMethod) => http.post(endpoints.payments.withdrawals, { method }),
};
