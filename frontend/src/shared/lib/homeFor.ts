import type { CurrentUser } from '@/shared/types/domain';

/** Where someone starts after logging in. */
export const homeFor = (user: Pick<CurrentUser, 'role'>) => (user.role === 'ADMIN' ? '/admin' : '/dashboard');
