import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { BorrowingDetail, PlaceType } from '@/shared/types/domain';

export interface HandoverRequest { placeType: PlaceType; placeLabel: string; scheduledAt: string; note: string }
export const handoverApi = { propose: (borrowingId: string, body: HandoverRequest) => http.post<BorrowingDetail>(endpoints.borrowings.action(borrowingId, 'handover'), body) };
