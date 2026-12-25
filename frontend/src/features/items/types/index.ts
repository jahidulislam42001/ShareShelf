import type { ItemCondition, ItemVisibility } from '@/shared/types/domain';

export interface ItemRequest {
  title: string;
  description: string;
  instructions: string;
  categoryId: string;
  condition: ItemCondition;
  areaId: string;
  visibility: ItemVisibility;
  visibleAreaIds: string[];
  maxBorrowDays: number;
  pricePerDay: number;
  deposit: number;
  purchasePrice: number | null;
}
