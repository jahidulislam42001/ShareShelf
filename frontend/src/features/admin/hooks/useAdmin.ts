import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { AccountStatus, Role } from '@/shared/types/domain';
import { adminApi, type UserQuery } from '../api/adminApi';
import type { AreaRequest } from '../types';

const key = queryKeys.admin;
const areaEffects = [key, queryKeys.areas, queryKeys.communities, queryKeys.items];
export const useStatistics = () => useQuery({ queryKey: [...key, 'statistics'], queryFn: adminApi.statistics });
export const useAdminUsers = (params: UserQuery) => useQuery({ queryKey: [...key, 'users', params], queryFn: () => adminApi.users(params), placeholderData: keepPreviousData });
export const useSetUserStatus = (onSuccess: () => void) => useApiMutation(({ id, status }: { id: string; status: AccountStatus }) => adminApi.setUserStatus(id, status), { invalidate: [key], success: (u) => (u.status === 'ACTIVE' ? 'Account reactivated' : 'Account suspended'), toastError: false, onSuccess });
export const useSetUserRole = (onSuccess: () => void) => useApiMutation((v: { id: string; role: Role; areaIds: string[] }) => adminApi.setUserRole(v.id, v.role, v.areaIds), { invalidate: [key, queryKeys.communities], success: 'Role updated', toastError: false, onSuccess });
export const useAdminAreas = () => useQuery({ queryKey: [...key, 'areas'], queryFn: adminApi.areas });
export const useSaveArea = (onSuccess: () => void) => useApiMutation(async ({ id, body, neighborIds }: { id?: string; body: AreaRequest; neighborIds: string[] }) => {
  const area = id ? await adminApi.updateArea(id, body) : await adminApi.createArea(body);
  await adminApi.setNeighbors(area.id, neighborIds);
  return area;
}, { invalidate: areaEffects, success: (a) => `${a.name} saved`, toastError: false, onSuccess });
export const useToggleArea = () => useApiMutation(({ id, active }: { id: string; active: boolean }) => adminApi.updateArea(id, { active }), { invalidate: areaEffects, success: (a) => `${a.name} ${a.active ? 'activated' : 'deactivated'}` });
export const useMergeArea = (onSuccess: () => void) => useApiMutation(({ id, targetId }: { id: string; targetId: string }) => adminApi.mergeArea(id, targetId), { invalidate: areaEffects, success: 'Areas merged', toastError: false, onSuccess });
export const useAdminCategories = () => useQuery({ queryKey: [...key, 'categories'], queryFn: adminApi.categories });
export const useCreateCategory = (onSuccess: () => void) => useApiMutation(adminApi.createCategory, { invalidate: [key, queryKeys.categories], success: 'Category added', toastError: false, onSuccess });
export const useUpdateCategory = () => useApiMutation(({ id, ...body }: { id: string; name?: string; active?: boolean }) => adminApi.updateCategory(id, body), { invalidate: [key, queryKeys.categories], success: 'Category updated' });
export const useAuditLogs = (page: number) => useQuery({ queryKey: [...key, 'audit', page], queryFn: () => adminApi.auditLogs(page) });
