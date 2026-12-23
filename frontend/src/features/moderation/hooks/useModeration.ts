import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { ReportStatus } from '@/shared/types/domain';
import { moderationApi, type DisputeOutcome } from '../api/moderationApi';

const key = queryKeys.moderation;
const invalidate = [key, queryKeys.admin];
export const useReports = (status: ReportStatus | undefined, page: number) => useQuery({ queryKey: [...key, 'reports', status, page], queryFn: () => moderationApi.reports({ status, page }) });
export const useUpdateReport = (onSuccess: () => void) => useApiMutation(({ id, ...body }: { id: string; status: ReportStatus; note: string }) => moderationApi.updateReport(id, body), { invalidate, success: 'Report updated', toastError: false, onSuccess });
export const useDisputes = () => useQuery({ queryKey: [...key, 'disputes'], queryFn: moderationApi.disputes });
export const useResolveDispute = (onSuccess: () => void) => useApiMutation(({ id, ...body }: { id: string; outcome: DisputeOutcome; note: string }) => moderationApi.resolveDispute(id, body), { invalidate: [...invalidate, queryKeys.borrowings], success: 'Dispute resolved', toastError: false, onSuccess });
export const useMembershipRequests = () => useQuery({ queryKey: [...key, 'memberships'], queryFn: moderationApi.membershipRequests });
export const useDecideMembership = () => useApiMutation(({ id, status }: { id: string; status: 'ACTIVE' | 'REJECTED' }) => moderationApi.decideMembership(id, status), { invalidate: [...invalidate, queryKeys.communities], success: (_, { status }) => (status === 'ACTIVE' ? 'Member approved' : 'Request declined') });
