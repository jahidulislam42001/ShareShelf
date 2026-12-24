import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { profileApi, type ProfileUpdate } from '../api/profileApi';

/** Blocking hides people and their listings in many places. */
const blockEffects = [queryKeys.users, queryKeys.items, queryKeys.borrowings, queryKeys.saved];
export const usePublicProfile = (id: string) => useQuery({ queryKey: [...queryKeys.users, id], queryFn: () => profileApi.publicProfile(id) });
/** Lives under the borrowings key, because every borrowing step can change it. */
export const useEarnings = () => useQuery({ queryKey: [...queryKeys.borrowings, 'earnings'], queryFn: profileApi.earnings });
export const useBlocks = () => useQuery({ queryKey: [...queryKeys.users, 'blocks'], queryFn: profileApi.blocks });
export const useUpdateProfile = () => useApiMutation((body: ProfileUpdate) => profileApi.update(body), { invalidate: [queryKeys.me, queryKeys.users, queryKeys.items], success: 'Changes saved', toastError: false });
export const useSetAvatar = () => useApiMutation(profileApi.setAvatar, { invalidate: [queryKeys.me, queryKeys.users, queryKeys.items], success: 'Profile photo updated' });
export const useChangePassword = (onSuccess: () => void) => useApiMutation(profileApi.changePassword, { success: 'Password changed', toastError: false, onSuccess });
export const useBlockUser = (onSuccess?: () => void) => useApiMutation(profileApi.block, { invalidate: blockEffects, success: 'Person blocked', onSuccess });
export const useUnblockUser = () => useApiMutation(profileApi.unblock, { invalidate: blockEffects, success: 'Person unblocked' });
