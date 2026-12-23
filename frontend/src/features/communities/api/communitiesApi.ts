import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { Community, CommunityDetail, CurrentUser, UserRef } from '@/shared/types/domain';

export interface CommunityQuery { q?: string; areaId?: string; nearby?: boolean; page?: number; size?: number }
export const communitiesApi = {
  list: (params: CommunityQuery) => http.get<Page<Community>>(endpoints.communities.list, params),
  get: (id: string) => http.get<CommunityDetail>(endpoints.communities.byId(id)),
  members: (id: string, page: number) => http.get<Page<UserRef>>(endpoints.communities.members(id), { page }),
  join: (id: string) => http.post<CommunityDetail>(endpoints.communities.join(id)),
  requestMembership: (id: string, message: string) => http.post<CommunityDetail>(endpoints.communities.membershipRequests(id), { message }),
  leave: (id: string) => http.delete(endpoints.communities.leave(id)),
  makePrimary: (id: string) => http.put<CurrentUser>(endpoints.communities.primary(id)),
};
