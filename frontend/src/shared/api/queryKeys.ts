/** Query keys start with their domain, so invalidating ['items'] refreshes everything about items. */
export const queryKeys = {
  me: ['me'] as const,
  areas: ['areas'] as const,
  communities: ['communities'] as const,
  categories: ['categories'] as const,
  items: ['items'] as const,
  borrowings: ['borrowings'] as const,
  notifications: ['notifications'] as const,
  users: ['users'] as const,
  saved: ['saved'] as const,
  reports: ['reports'] as const,
  moderation: ['moderation'] as const,
  admin: ['admin'] as const,
};
