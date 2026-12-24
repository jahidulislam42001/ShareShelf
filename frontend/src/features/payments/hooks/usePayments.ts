import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { PaymentMethod, PayoutMethod } from '@/shared/types/domain';
import { paymentsApi } from '../api/paymentsApi';

/** Lives under the borrowings key, because every borrowing step can move money. */
const key = [...queryKeys.borrowings, 'payments'];
export const useMoneySummary = () => useQuery({ queryKey: [...key, 'summary'], queryFn: paymentsApi.summary });
export const useTransactions = (page: number) => useQuery({ queryKey: [...key, 'list', page], queryFn: () => paymentsApi.list(page), placeholderData: keepPreviousData });
export const usePay = (borrowingId: string, onPaid: () => void) => useApiMutation((method: PaymentMethod) => paymentsApi.pay(borrowingId, method), {
  invalidate: [queryKeys.borrowings, queryKeys.notifications], toastError: false,
  success: ({ redirectUrl }) => (redirectUrl ? 'Opening the payment page' : 'Payment received'),
  onSuccess: ({ redirectUrl }) => { if (redirectUrl) window.location.assign(redirectUrl); else onPaid(); },
});
export const useWithdraw = (onSuccess: () => void) => useApiMutation((method: PayoutMethod) => paymentsApi.withdraw(method), { invalidate: [key], success: 'Withdrawal sent', toastError: false, onSuccess });
