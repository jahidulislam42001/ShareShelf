import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { useApiMutation } from '@/shared/hooks/useApiMutation';
import type { ItemDetail, ListingStatus } from '@/shared/types/domain';
import { itemsApi } from '../api/itemsApi';
import type { ItemRequest } from '../types';

const affected = [queryKeys.items, queryKeys.saved, queryKeys.categories];

export const useCategories = () => useQuery({ queryKey: queryKeys.categories, queryFn: itemsApi.categories, staleTime: 5 * 60_000 });
export const useMyItems = (status: ListingStatus | undefined, page: number) => useQuery({ queryKey: [...queryKeys.items, 'mine', status, page], queryFn: () => itemsApi.mine({ status, page }), placeholderData: keepPreviousData });
export const useOwnerItems = (userId: string) => useQuery({ queryKey: [...queryKeys.items, 'owner', userId], queryFn: () => itemsApi.byOwner(userId) });
export const useItem = (id: string) => useQuery({ queryKey: [...queryKeys.items, id], queryFn: () => itemsApi.get(id) });

interface SaveItem { id?: string; body: ItemRequest; status: 'DRAFT' | 'AVAILABLE' | undefined; photos: File[] }
/** Saves the listing first, then its photos. If only the photos fail, the listing is kept and the page says so. */
export const useSaveItem = (onSaved: (item: ItemDetail, photosFailed: boolean) => void) => useApiMutation(async ({ id, body, status, photos }: SaveItem) => {
  const item = id ? await itemsApi.update(id, { ...body, status }) : await itemsApi.create({ ...body, status: status ?? 'AVAILABLE' });
  if (!photos.length) return { item, photosFailed: false };
  try {
    return { item: await itemsApi.addImages(item.id, photos), photosFailed: false };
  } catch {
    return { item, photosFailed: true };
  }
}, { invalidate: affected, toastError: false, onSuccess: ({ item, photosFailed }) => onSaved(item, photosFailed) });

const statusMessage: Record<ListingStatus, string> = { REMOVED: 'Listing taken down', AVAILABLE: 'Your listing is live', PAUSED: 'Listing paused', ARCHIVED: 'Listing archived', DRAFT: 'Draft saved' };
export const useSetListingStatus = () => useApiMutation(({ id, status }: { id: string; status: ListingStatus }) => itemsApi.update(id, { status }), { invalidate: affected, success: (item) => statusMessage[item.status] });
export const useRemoveImage = (id: string) => useApiMutation((imageId: string) => itemsApi.removeImage(id, imageId), { invalidate: affected, success: 'Photo removed' });
