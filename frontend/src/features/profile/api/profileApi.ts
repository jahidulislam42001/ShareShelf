import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { toImageForm } from '@/shared/lib/images';
import type { CurrentUser, MoneySummary, PublicProfile, UserRef } from '@/shared/types/domain';

export interface ProfileUpdate { fullName?: string; bio?: string; phone?: string; preferredAreaIds?: string[] }
export const profileApi = {
  update: (body: ProfileUpdate) => http.patch<CurrentUser>(endpoints.users.me, body),
  setAvatar: (file: File) => http.post<CurrentUser>(endpoints.users.myAvatar, toImageForm([file])),
  changePassword: (body: { currentPassword: string; newPassword: string }) => http.put(endpoints.users.myPassword, body),
  publicProfile: (id: string) => http.get<PublicProfile>(endpoints.users.byId(id)),
  earnings: () => http.get<MoneySummary>(endpoints.users.myEarnings),
  blocks: () => http.get<UserRef[]>(endpoints.users.myBlocks),
  block: (id: string) => http.post(endpoints.users.block(id)),
  unblock: (id: string) => http.delete(endpoints.users.block(id)),
};
