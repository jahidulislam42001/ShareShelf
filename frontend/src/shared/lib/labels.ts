import type {
  AccountStatus, AreaType, BorrowingStatus, ItemCondition, ItemVisibility, ListingStatus, MembershipStatus,
  PaymentMethod, PayoutMethod, PlaceType, ReportCategory, ReportStatus, Role, StudentIdStatus,
} from '@/shared/types/domain';
import { university } from '@/shared/config/university';

export const conditionLabels: Record<ItemCondition, string> = { NEW: 'New', LIKE_NEW: 'Like new', GOOD: 'Good', FAIR: 'Fair' };
export const listingStatusLabels: Record<ListingStatus, string> = { DRAFT: 'Draft', AVAILABLE: 'Available', PAUSED: 'Paused', ARCHIVED: 'Archived', REMOVED: 'Taken down' };
export const visibilityLabels: Record<ItemVisibility, string> = {
  UNIVERSITY: `Everyone at ${university.shortName}`, GROUP: 'One department or club', SELECTED_GROUPS: 'Departments and clubs I choose',
};
export const borrowingStatusLabels: Record<BorrowingStatus, string> = {
  PENDING: 'Waiting for owner', APPROVED: 'Approved', REJECTED: 'Declined', CANCELLED: 'Cancelled', HANDOVER_PENDING: 'Handover planned',
  BORROWED: 'Borrowed', RETURN_REQUESTED: 'Return requested', RETURNED: 'Returned', DISPUTED: 'Disputed',
};
export const areaTypeLabels: Record<AreaType, string> = {
  UNIVERSITY: 'University', DEPARTMENT: 'Department', CLUB: 'Club',
};
export const membershipStatusLabels: Record<MembershipStatus, string> = { PENDING: 'Awaiting approval', ACTIVE: 'Member', REJECTED: 'Not approved', SUSPENDED: 'Suspended' };
export const reportCategoryLabels: Record<ReportCategory, string> = {
  SUSPICIOUS_USER: 'Suspicious user', INAPPROPRIATE_LISTING: 'Inappropriate listing', MISLEADING_DESCRIPTION: 'Misleading description',
  DAMAGED_ITEM: 'Damaged item', HARASSMENT: 'Harassment', BORROWING_DISPUTE: 'Borrowing dispute', FAKE_ACCOUNT: 'Fake account',
};
export const reportStatusLabels: Record<ReportStatus, string> = { PENDING: 'Pending', UNDER_REVIEW: 'Under review', RESOLVED: 'Resolved', DISMISSED: 'Dismissed', ESCALATED: 'Escalated' };
export const placeTypeLabels: Record<PlaceType, string> = {
  CAMPUS_GATE: 'Campus gate', LIBRARY: 'Library', CANTEEN: 'Canteen', COFFEE_SHOP: 'Coffee shop', LOBBY: 'Building lobby', PLAYGROUND: 'Playground',
};
export const paymentMethodLabels: Record<PaymentMethod | PayoutMethod, string> = { BKASH: 'bKash', NAGAD: 'Nagad', CARD: 'Card', BANK: 'Bank transfer' };
export const roleLabels: Record<Role, string> = { MEMBER: 'Student', MODERATOR: 'Student moderator', ADMIN: 'Administrator' };
export const studentIdStatusLabels: Record<StudentIdStatus, string> = { MISSING: 'ID not sent', PENDING: 'ID being checked', VERIFIED: 'Verified student', REJECTED: 'ID not accepted' };
export const accountStatusLabels: Record<AccountStatus, string> = { ACTIVE: 'Active', SUSPENDED: 'Suspended', DEACTIVATED: 'Deactivated' };

/** USER_ROLE_CHANGED becomes User role changed. */
export const auditActionLabel = (action: string) => { const text = action.replaceAll('_', ' ').toLowerCase().replace(/\bid\b/, 'ID'); return text.charAt(0).toUpperCase() + text.slice(1); };

export const optionsOf = <K extends string>(labels: Record<K, string>) =>
  (Object.entries(labels) as [K, string][]).map(([value, label]) => ({ value, label }));
