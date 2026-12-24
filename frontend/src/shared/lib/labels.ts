import type {
  AccountStatus, AreaType, BorrowingStatus, ItemCondition, ItemVisibility, ListingStatus, MembershipStatus,
  PaymentMethod, PayoutMethod, PlaceType, ReportCategory, ReportStatus, Role,
} from '@/shared/types/domain';

export const conditionLabels: Record<ItemCondition, string> = { NEW: 'New', LIKE_NEW: 'Like new', GOOD: 'Good', FAIR: 'Fair' };
export const listingStatusLabels: Record<ListingStatus, string> = { DRAFT: 'Draft', AVAILABLE: 'Available', PAUSED: 'Paused', ARCHIVED: 'Archived' };
export const visibilityLabels: Record<ItemVisibility, string> = {
  NEIGHBORHOOD: 'Same neighbourhood', NEARBY_AREAS: 'Selected nearby areas', CITY: 'Entire city', SELECTED_COMMUNITIES: 'Selected communities',
};
export const borrowingStatusLabels: Record<BorrowingStatus, string> = {
  PENDING: 'Waiting for owner', APPROVED: 'Approved', REJECTED: 'Declined', CANCELLED: 'Cancelled', HANDOVER_PENDING: 'Handover planned',
  BORROWED: 'Borrowed', RETURN_REQUESTED: 'Return requested', RETURNED: 'Returned', DISPUTED: 'Disputed',
};
export const areaTypeLabels: Record<AreaType, string> = {
  COUNTRY: 'Country', DIVISION: 'Division or state', CITY: 'City', RESIDENTIAL_AREA: 'Residential area', NEIGHBORHOOD: 'Neighbourhood',
};
export const membershipStatusLabels: Record<MembershipStatus, string> = { PENDING: 'Awaiting approval', ACTIVE: 'Member', REJECTED: 'Not approved', SUSPENDED: 'Suspended' };
export const reportCategoryLabels: Record<ReportCategory, string> = {
  SUSPICIOUS_USER: 'Suspicious user', INAPPROPRIATE_LISTING: 'Inappropriate listing', MISLEADING_DESCRIPTION: 'Misleading description',
  DAMAGED_ITEM: 'Damaged item', HARASSMENT: 'Harassment', BORROWING_DISPUTE: 'Borrowing dispute', FAKE_ACCOUNT: 'Fake account',
};
export const reportStatusLabels: Record<ReportStatus, string> = { PENDING: 'Pending', UNDER_REVIEW: 'Under review', RESOLVED: 'Resolved', DISMISSED: 'Dismissed', ESCALATED: 'Escalated' };
export const placeTypeLabels: Record<PlaceType, string> = {
  COMMUNITY_GATE: 'Community gate', LIBRARY: 'Library', CAFE: 'Café', CAMPUS: 'Campus', TRANSIT_STATION: 'Bus or metro station', MARKET: 'Market or shopping centre', PARK: 'Park',
};
export const paymentMethodLabels: Record<PaymentMethod | PayoutMethod, string> = { BKASH: 'bKash', NAGAD: 'Nagad', CARD: 'Card', BANK: 'Bank transfer' };
export const roleLabels: Record<Role, string> = { MEMBER: 'Member', MODERATOR: 'Area moderator', ADMIN: 'Administrator' };
export const accountStatusLabels: Record<AccountStatus, string> = { ACTIVE: 'Active', SUSPENDED: 'Suspended', DEACTIVATED: 'Deactivated' };

export const optionsOf = <K extends string>(labels: Record<K, string>) =>
  (Object.entries(labels) as [K, string][]).map(([value, label]) => ({ value, label }));
