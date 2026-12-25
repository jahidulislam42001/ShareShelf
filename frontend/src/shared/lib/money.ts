import { inclusiveDays } from './dates';
import type { LocalDate } from '@/shared/types/api';

/** Every price is a whole number of Bangladeshi taka. */
const amount = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export const formatMoney = (value: number) => `৳${amount.format(value)}`;
export const MAX_PRICE_PER_DAY = 100_000;
export const MAX_DEPOSIT = 50_000;

/** Both the first and the last day are charged. */
export const rentalTotal = (pricePerDay: number, start: LocalDate, end: LocalDate) => pricePerDay * inclusiveDays(start, end);
