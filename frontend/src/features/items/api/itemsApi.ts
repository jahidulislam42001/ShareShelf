import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { toImageForm } from '@/shared/lib/images';
import type { Page } from '@/shared/types/api';
import type { Category, ItemDetail, ItemSummary, ListingStatus, MyItem } from '@/shared/types/domain';
import type { ItemRequest } from '../types';

export const itemsApi = {
  categories: () => http.get<Category[]>(endpoints.categories),
  mine: (params: { status?: ListingStatus; page?: number }) => http.get<Page<MyItem>>(endpoints.items.mine, params),
  byOwner: (userId: string) => http.get<ItemSummary[]>(endpoints.users.items(userId)),
  get: (id: string) => http.get<ItemDetail>(endpoints.items.byId(id)),
  create: (body: ItemRequest & { status: 'DRAFT' | 'AVAILABLE' }) => http.post<ItemDetail>(endpoints.items.list, body),
  update: (id: string, body: Partial<ItemRequest> & { status?: ListingStatus }) => http.patch<ItemDetail>(endpoints.items.byId(id), body),
  archive: (id: string) => http.delete(endpoints.items.byId(id)),
  addImages: (id: string, files: File[]) => http.post<ItemDetail>(endpoints.items.images(id), toImageForm(files)),
  removeImage: (id: string, imageId: string) => http.delete<ItemDetail>(endpoints.items.image(id, imageId)),
};
