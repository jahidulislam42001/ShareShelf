import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { toImageForm } from '@/shared/lib/images';
import type { CurrentUser, StudentIdReview } from '@/shared/types/domain';

export interface StudentIdDecision { userId: string; status: 'VERIFIED' | 'REJECTED'; reason?: string }
export const studentApi = {
  submitId: (photo: File) => http.post<CurrentUser>(endpoints.users.myStudentId, toImageForm([photo])),
  reviews: () => http.get<StudentIdReview[]>(endpoints.admin.studentIds),
  decide: ({ userId, ...body }: StudentIdDecision) => http.patch(endpoints.admin.studentId(userId), body),
};
