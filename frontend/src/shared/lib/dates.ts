import type { LocalDate } from '@/shared/types/api';

const pad = (n: number) => String(n).padStart(2, '0');

export function toLocalDate(date: Date): LocalDate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
/** Parses as local midnight, so a date never shifts by a day across time zones. */
export function parseLocalDate(value: LocalDate): Date {
  const [y = 1970, m = 1, d = 1] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export const today = (): LocalDate => toLocalDate(new Date());

export function addDays(value: LocalDate, days: number): LocalDate {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + days);
  return toLocalDate(date);
}
/** Days covered including both ends: the 3rd to the 5th is three days. */
export function inclusiveDays(start: LocalDate, end: LocalDate): number {
  return Math.round((parseLocalDate(end).getTime() - parseLocalDate(start).getTime()) / 86_400_000) + 1;
}
export function rangesOverlap(aStart: LocalDate, aEnd: LocalDate, bStart: LocalDate, bEnd: LocalDate): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const shortFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export const formatDate = (value: LocalDate) => dateFormat.format(parseLocalDate(value));
export const formatInstantDate = (value: string) => dateFormat.format(new Date(value));
export const formatDateTime = (value: string) => timeFormat.format(new Date(value));
export const formatRange = (start: LocalDate, end: LocalDate) =>
  start === end ? formatDate(start) : `${shortFormat.format(parseLocalDate(start))} to ${formatDate(end)}`;

export function timeAgo(value: string): string {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return days === 1 ? 'Yesterday' : `${days} days ago`;
  return formatInstantDate(value);
}
