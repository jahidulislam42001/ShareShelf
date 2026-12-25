import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { toImageForm } from '@/shared/lib/images';
import type { LocalDate, Page } from '@/shared/types/api';
import type { BorrowingDetail, BorrowingMessage, BorrowingSummary, ConditionReport, ConditionStage, ItemCondition } from '@/shared/types/domain';

export type Direction = 'incoming' | 'outgoing';
export type BorrowingGroup = 'ACTIVE' | 'PAST';
/** Steps that need no extra input. */
export type SimpleAction = 'approve' | 'cancel' | 'accept-handover' | 'confirm-handover' | 'confirm-receipt' | 'request-return' | 'confirm-return';
export interface BorrowRequest { startDate: LocalDate; returnDate: LocalDate; message: string }
export interface ConditionRequest { stage: ConditionStage; condition: ItemCondition; description: string; existingDamage: string }

export const borrowingApi = {
  request: (itemId: string, body: BorrowRequest) => http.post<BorrowingDetail>(endpoints.items.requests(itemId), body),
  list: (direction: Direction, params: { group: BorrowingGroup; page: number }) => http.get<Page<BorrowingSummary>>(endpoints.borrowings[direction], params),
  get: (id: string) => http.get<BorrowingDetail>(endpoints.borrowings.byId(id)),
  act: (id: string, action: SimpleAction) => http.post<BorrowingDetail>(endpoints.borrowings.action(id, action)),
  reject: (id: string, reason: string) => http.post<BorrowingDetail>(endpoints.borrowings.action(id, 'reject'), { reason }),
  dispute: (id: string, reason: string) => http.post<BorrowingDetail>(endpoints.borrowings.action(id, 'dispute'), { reason }),
  messages: (id: string) => http.get<BorrowingMessage[]>(endpoints.borrowings.messages(id)),
  sendMessage: (id: string, text: string) => http.post<BorrowingMessage>(endpoints.borrowings.messages(id), { text }),
  conditionReports: (id: string) => http.get<ConditionReport[]>(endpoints.borrowings.conditionReports(id)),
  addConditionReport: async (id: string, body: ConditionRequest, photos: File[]) => {
    const report = await http.post<ConditionReport>(endpoints.borrowings.conditionReports(id), body);
    if (photos.length) await http.post(`${endpoints.borrowings.conditionReports(id)}/${report.id}/images`, toImageForm(photos));
  },
};
