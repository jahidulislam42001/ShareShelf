import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { BorrowingDetail, MembershipRequest, Report, ReportStatus } from '@/shared/types/domain';

export type DisputeOutcome = 'RETURNED' | 'BORROWED' | 'CANCELLED';
export const moderationApi = {
  reports: (params: { status?: ReportStatus; page: number }) => http.get<Page<Report>>(endpoints.moderation.reports, params),
  updateReport: (id: string, body: { status: ReportStatus; note: string }) => http.patch<Report>(endpoints.moderation.report(id), body),
  disputes: () => http.get<BorrowingDetail[]>(endpoints.moderation.disputes),
  resolveDispute: (id: string, body: { outcome: DisputeOutcome; note: string; keepDeposit: number }) => http.post(endpoints.moderation.resolveDispute(id), body),
  takeDown: (itemId: string, reason: string) => http.post(endpoints.moderation.takeDown(itemId), { reason }),
  restore: (itemId: string) => http.post(endpoints.moderation.restore(itemId)),
  membershipRequests: () => http.get<MembershipRequest[]>(endpoints.moderation.membershipRequests),
  decideMembership: (id: string, status: 'ACTIVE' | 'REJECTED') => http.patch(endpoints.moderation.decideMembership(id), { status }),
};
