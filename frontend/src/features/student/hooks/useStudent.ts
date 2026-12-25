import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { studentApi } from '../api/studentApi';

export const useSubmitStudentId = () => useApiMutation(studentApi.submitId, { invalidate: [queryKeys.me], success: 'Student ID sent', toastError: false });
export const useStudentIdReviews = () => useQuery({ queryKey: [...queryKeys.admin, 'student-ids'], queryFn: studentApi.reviews });
export const useDecideStudentId = (onSuccess?: () => void) => useApiMutation(studentApi.decide, { invalidate: [queryKeys.admin, queryKeys.moderation, queryKeys.users], success: (_, { status }) => (status === 'VERIFIED' ? 'Student verified' : 'Student ID declined'), toastError: false, onSuccess });
