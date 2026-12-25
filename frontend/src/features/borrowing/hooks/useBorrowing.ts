import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { BorrowingDetail } from '@/shared/types/domain';
import { borrowingApi, type BorrowingGroup, type BorrowRequest, type ConditionRequest, type Direction, type SimpleAction } from '../api/borrowingApi';

export const borrowingEffects = [queryKeys.borrowings, queryKeys.items, queryKeys.notifications];

export const useBorrowings = (direction: Direction, group: BorrowingGroup, page = 0) => useQuery({ queryKey: [...queryKeys.borrowings, direction, group, page], queryFn: () => borrowingApi.list(direction, { group, page }), placeholderData: keepPreviousData });
export const useBorrowing = (id: string) => useQuery({ queryKey: [...queryKeys.borrowings, id], queryFn: () => borrowingApi.get(id) });
export const useConditionReports = (id: string) => useQuery({ queryKey: [...queryKeys.borrowings, id, 'conditions'], queryFn: () => borrowingApi.conditionReports(id) });
/** Asks again now and then while the conversation is open, until the server can push new messages. */
export const useMessages = (id: string, open: boolean) => useQuery({ queryKey: [...queryKeys.borrowings, id, 'messages'], queryFn: () => borrowingApi.messages(id), refetchInterval: open ? 20_000 : false });
export const useSendMessage = (id: string, onSuccess: () => void) => useApiMutation((text: string) => borrowingApi.sendMessage(id, text), { invalidate: [[...queryKeys.borrowings, id, 'messages']], toastError: false, onSuccess });
export const useRequestItem = (itemId: string, onSuccess: (borrowing: BorrowingDetail) => void) => useApiMutation((body: BorrowRequest) => borrowingApi.request(itemId, body), { invalidate: borrowingEffects, success: 'Request sent', toastError: false, onSuccess });

const messages: Record<SimpleAction, string> = {
  approve: 'Request approved', cancel: 'Borrowing cancelled', 'accept-handover': 'Handover plan accepted', 'confirm-handover': 'Handover confirmed',
  'confirm-receipt': 'Receipt confirmed', 'request-return': 'The owner knows you’re returning it', 'confirm-return': 'Return confirmed',
};
export const useBorrowingAction = (id: string, onSuccess?: () => void) => useApiMutation((action: SimpleAction) => borrowingApi.act(id, action), { invalidate: borrowingEffects, success: (_, action) => messages[action], onSuccess });
export const useRejectRequest = (id: string, onSuccess: () => void) => useApiMutation((reason: string) => borrowingApi.reject(id, reason), { invalidate: borrowingEffects, success: 'Request declined', toastError: false, onSuccess });
export const useDispute = (id: string, onSuccess: () => void) => useApiMutation((reason: string) => borrowingApi.dispute(id, reason), { invalidate: borrowingEffects, success: 'A moderator will take a look', toastError: false, onSuccess });
export const useAddConditionReport = (id: string, onSuccess: () => void) => useApiMutation(({ body, photos }: { body: ConditionRequest; photos: File[] }) => borrowingApi.addConditionReport(id, body, photos), { invalidate: [queryKeys.borrowings], success: 'Condition report saved', toastError: false, onSuccess });
