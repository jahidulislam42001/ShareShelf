import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { Review } from '@/shared/types/domain';

export interface ReviewRequest { reliability: number; communication: number; itemCondition: number; overall: number; comment: string }
export const reviewsApi = {
  forUser: (userId: string, page: number) => http.get<Page<Review>>(endpoints.users.reviews(userId), { page }),
  create: (borrowingId: string, body: ReviewRequest) => http.post<Review>(endpoints.borrowings.reviews(borrowingId), body),
};
