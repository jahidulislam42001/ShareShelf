import { z } from 'zod';

export const itemSchema = z.object({
  title: z.string().trim().min(3, 'Use at least 3 characters.').max(100, 'Use at most 100 characters.'),
  description: z.string().trim().min(20, 'Describe the item in at least 20 characters.').max(2000, 'Use at most 2,000 characters.'),
  instructions: z.string().trim().max(1000, 'Use at most 1,000 characters.'),
  categoryId: z.string().min(1, 'Choose a category.'),
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'], 'Choose the condition.'),
  areaId: z.string().min(1, 'Choose a community.'),
  visibility: z.enum(['NEIGHBORHOOD', 'NEARBY_AREAS', 'CITY', 'SELECTED_COMMUNITIES']),
  visibleAreaIds: z.array(z.string()),
  maxBorrowDays: z.number('Enter a number of days.').int('Use whole days.').min(1, 'Allow at least 1 day.').max(90, 'Allow at most 90 days.'),
}).refine((v) => (v.visibility !== 'NEARBY_AREAS' && v.visibility !== 'SELECTED_COMMUNITIES') || v.visibleAreaIds.length > 0, { path: ['visibleAreaIds'], message: 'Choose at least one area.' });
export type ItemForm = z.infer<typeof itemSchema>;
