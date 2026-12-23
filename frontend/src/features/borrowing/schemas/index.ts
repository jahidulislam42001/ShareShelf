import { z } from 'zod';
import { inclusiveDays, rangesOverlap, today } from '@/shared/lib/dates';
import type { BlockedPeriod } from '@/shared/types/domain';

/** Early feedback only. The server repeats every one of these checks. */
export const borrowRequestSchema = (maxDays: number, periods: BlockedPeriod[]) => z.object({
  startDate: z.string().min(1, 'Choose the day you want to collect it.').refine((d) => !d || d >= today(), 'Choose today or a later date.'),
  returnDate: z.string().min(1, 'Choose the day you will bring it back.'),
  message: z.string().trim().min(1, 'Tell the owner what you need it for.').max(500, 'Use at most 500 characters.'),
}).superRefine(({ startDate, returnDate }, context) => {
  if (!startDate || !returnDate) return;
  const fail = (message: string) => context.addIssue({ code: 'custom', path: ['returnDate'], message });
  if (returnDate < startDate) fail('The return date can’t be before the start date.');
  else if (inclusiveDays(startDate, returnDate) > maxDays) fail(`This item can be borrowed for up to ${maxDays} days.`);
  else if (periods.some((p) => rangesOverlap(p.startDate, p.endDate, startDate, returnDate))) fail('These dates include days when the item isn’t available.');
});
export type BorrowRequestForm = z.infer<ReturnType<typeof borrowRequestSchema>>;

export const conditionSchema = z.object({
  condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'], 'Choose the condition.'),
  description: z.string().trim().min(5, 'Add a short description.').max(1000, 'Use at most 1,000 characters.'),
  existingDamage: z.string().trim().max(1000, 'Use at most 1,000 characters.'),
});
export type ConditionForm = z.infer<typeof conditionSchema>;
