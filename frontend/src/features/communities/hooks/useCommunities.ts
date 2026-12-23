import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import { communitiesApi, type CommunityQuery } from '../api/communitiesApi';

/** Membership decides which items are visible, so items refresh with it. */
const affected = [queryKeys.communities, queryKeys.me, queryKeys.items];

export const useCommunities = (params: CommunityQuery) => useQuery({ queryKey: [...queryKeys.communities, 'list', params], queryFn: () => communitiesApi.list(params), placeholderData: keepPreviousData });
export const useCommunity = (id: string) => useQuery({ queryKey: [...queryKeys.communities, id], queryFn: () => communitiesApi.get(id) });
export const useCommunityMembers = (id: string, page: number, enabled: boolean) => useQuery({ queryKey: [...queryKeys.communities, id, 'members', page], queryFn: () => communitiesApi.members(id, page), enabled });
export const useJoinCommunity = () => useApiMutation((id: string) => communitiesApi.join(id), { invalidate: affected, success: (c) => `You joined ${c.name}` });
export const useRequestMembership = (onSuccess: () => void) => useApiMutation(({ id, message }: { id: string; message: string }) => communitiesApi.requestMembership(id, message), { invalidate: affected, success: 'Membership request sent', toastError: false, onSuccess });
export const useLeaveCommunity = (onSuccess?: () => void) => useApiMutation((id: string) => communitiesApi.leave(id), { invalidate: affected, success: 'You left the community', toastError: false, onSuccess });
export const useMakePrimary = () => useApiMutation((id: string) => communitiesApi.makePrimary(id), { invalidate: affected, success: 'Primary community changed' });
