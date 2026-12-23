import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { reviewsApi, type ReviewRequest } from '../api/reviewsApi';

export const useUserReviews = (userId: string, page: number) => useQuery({ queryKey: [...queryKeys.users, userId, 'reviews', page], queryFn: () => reviewsApi.forUser(userId, page) });
export const useCreateReview = (borrowingId: string, onSuccess: () => void) => useApiMutation((body: ReviewRequest) => reviewsApi.create(borrowingId, body), { invalidate: [queryKeys.borrowings, queryKeys.users, queryKeys.items], success: 'Review published', toastError: false, onSuccess });
