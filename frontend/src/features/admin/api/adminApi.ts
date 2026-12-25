import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import type { Page } from '@/shared/types/api';
import type { AccountStatus, AdminListing, AdminRequest, AdminUser, AuditLogEntry, Category, PlatformStatistics, Role, StaffQueue } from '@/shared/types/domain';
import type { AdminArea, AreaRequest } from '../types';

export interface UserQuery { q?: string; role?: string; status?: string; page: number }
export interface ListingQuery { q?: string; status?: string; page: number }
export interface AdminRequestDecision { id: string; status: 'APPROVED' | 'REJECTED'; reason?: string }
export const adminApi = {
  queue: () => http.get<StaffQueue>(endpoints.moderation.queue),
  requests: () => http.get<AdminRequest[]>(endpoints.admin.requests),
  decideRequest: ({ id, ...body }: AdminRequestDecision) => http.patch(endpoints.admin.request(id), body),
  listings: (params: ListingQuery) => http.get<Page<AdminListing>>(endpoints.admin.items, params),
  statistics: () => http.get<PlatformStatistics>(endpoints.admin.statistics),
  users: (params: UserQuery) => http.get<Page<AdminUser>>(endpoints.admin.users, params),
  setUserStatus: (id: string, status: AccountStatus) => http.patch<AdminUser>(endpoints.admin.userStatus(id), { status }),
  setUserRole: (id: string, role: Role, moderatedAreaIds: string[]) => http.patch<AdminUser>(endpoints.admin.userRole(id), { role, moderatedAreaIds }),
  areas: () => http.get<AdminArea[]>(endpoints.admin.areas),
  createArea: (body: AreaRequest) => http.post<AdminArea>(endpoints.admin.areas, body),
  updateArea: (id: string, body: Partial<AreaRequest> & { active?: boolean }) => http.patch<AdminArea>(endpoints.admin.area(id), body),
  setNeighbors: (id: string, neighborIds: string[]) => http.put(endpoints.admin.areaNeighbors(id), { neighborIds }),
  mergeArea: (id: string, targetId: string) => http.post(endpoints.admin.areaMerge(id), { targetId }),
  categories: () => http.get<Category[]>(endpoints.admin.categories),
  createCategory: (name: string) => http.post<Category>(endpoints.admin.categories, { name }),
  updateCategory: (id: string, body: { name?: string; active?: boolean }) => http.patch<Category>(endpoints.admin.category(id), body),
  auditLogs: (page: number) => http.get<Page<AuditLogEntry>>(endpoints.admin.auditLogs, { page }),
};
