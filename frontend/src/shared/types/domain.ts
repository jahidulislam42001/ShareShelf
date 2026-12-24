import type { Instant, LocalDate, UUID } from './api';

export type Role = 'MEMBER' | 'MODERATOR' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

/* ---------- Areas and communities ---------- */
export type AreaType = 'COUNTRY' | 'DIVISION' | 'CITY' | 'RESIDENTIAL_AREA' | 'NEIGHBORHOOD';
export type MembershipStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
export type MembershipType = 'PRIMARY' | 'ADDITIONAL';
export type JoinPolicy = 'OPEN' | 'APPROVAL_REQUIRED';

export interface AreaRef {
  id: UUID;
  name: string;
  type: AreaType;
}

export interface Area extends AreaRef {
  parentId: UUID | null;
  description: string;
  active: boolean;
  /** Approximate centre of the whole area. Never a person's location. */
  centroid: { latitude: number; longitude: number } | null;
  childCount: number;
  /** Ancestors from the root down to the direct parent. */
  path: AreaRef[];
  createdAt: Instant;
}

export interface UserRef {
  id: UUID;
  fullName: string;
  avatarUrl: string | null;
}

export interface MembershipSummary {
  status: MembershipStatus;
  type: MembershipType;
}

/** A joinable area (residential area or neighbourhood) seen as a community. */
export interface Community extends AreaRef {
  description: string;
  path: AreaRef[];
  active: boolean;
  joinPolicy: JoinPolicy;
  memberCount: number;
  itemCount: number;
  myMembership: MembershipSummary | null;
}

export interface CommunityDetail extends Community {
  rules: string[];
  moderators: UserRef[];
  neighbors: AreaRef[];
}

export interface Membership {
  id: UUID;
  area: AreaRef;
  type: MembershipType;
  status: MembershipStatus;
  joinedAt: Instant;
}

export interface MembershipRequest {
  id: UUID;
  user: UserRef;
  area: AreaRef;
  message: string;
  requestedAt: Instant;
}

/* ---------- Users ---------- */
export interface CurrentUser extends UserRef {
  email: string;
  emailVerified: boolean;
  role: Role;
  status: AccountStatus;
  bio: string;
  phone: string | null;
  primaryArea: AreaRef | null;
  memberships: Membership[];
  preferredAreaIds: UUID[];
  moderatedAreas: AreaRef[];
  createdAt: Instant;
}

export interface MoneySummary {
  /** Released to this person as an owner, whether or not it was withdrawn. */
  earned: number;
  /** Paid by borrowers and held by the site until the return. */
  held: number;
  /** Earned and not yet withdrawn. */
  balance: number;
  /** Paid for loans, without refunds. */
  spent: number;
  /** What the borrowed items cost to buy, minus what was paid to borrow them. */
  saved: number;
}

/** What other people can see. Has no email, phone or address by design. */
export interface PublicProfile extends UserRef {
  bio: string;
  primaryArea: AreaRef | null;
  communities: AreaRef[];
  emailVerified: boolean;
  averageRating: number | null;
  reviewCount: number;
  completedLendings: number;
  completedBorrowings: number;
  createdAt: Instant;
  blockedByMe: boolean;
}

/* ---------- Items ---------- */
export type ItemCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
export type ListingStatus = 'DRAFT' | 'AVAILABLE' | 'PAUSED' | 'ARCHIVED';
export type ItemVisibility = 'NEIGHBORHOOD' | 'NEARBY_AREAS' | 'CITY' | 'SELECTED_COMMUNITIES';
export type Proximity = 'PRIMARY' | 'NEARBY' | 'OTHER';

export interface Category {
  id: UUID;
  name: string;
  slug: string;
  active: boolean;
  itemCount: number;
}

export interface ItemImage {
  id: UUID;
  url: string;
}

export interface ItemSummary {
  id: UUID;
  title: string;
  category: Pick<Category, 'id' | 'name' | 'slug'>;
  condition: ItemCondition;
  status: ListingStatus;
  area: AreaRef;
  owner: UserRef;
  ownerRating: number | null;
  coverImageUrl: string | null;
  maxBorrowDays: number;
  /** In whole taka, set by the owner. */
  pricePerDay: number;
  /** What the item costs to buy, if the owner told us. */
  purchasePrice: number | null;
  /** False while someone currently has the item. */
  availableToday: boolean;
  proximity: Proximity;
  savedByMe: boolean;
  requestCount: number;
  createdAt: Instant;
}

export interface ItemDetail extends ItemSummary {
  description: string;
  instructions: string;
  visibility: ItemVisibility;
  visibleAreas: AreaRef[];
  images: ItemImage[];
}

/** A listing as its owner sees it. */
export interface MyItem extends ItemSummary {
  earned: number;
}

export type PeriodKind = 'RESERVED' | 'BORROWED' | 'UNAVAILABLE';
export interface BlockedPeriod {
  id: UUID;
  kind: PeriodKind;
  startDate: LocalDate;
  endDate: LocalDate;
}
export interface Availability {
  itemId: UUID;
  maxBorrowDays: number;
  periods: BlockedPeriod[];
}

/* ---------- Borrowing ---------- */
export type BorrowingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'HANDOVER_PENDING'
  | 'BORROWED'
  | 'RETURN_REQUESTED'
  | 'RETURNED'
  | 'DISPUTED';

export type PlaceType = 'COMMUNITY_GATE' | 'LIBRARY' | 'CAFE' | 'CAMPUS' | 'TRANSIT_STATION' | 'MARKET' | 'PARK';

export interface Handover {
  placeType: PlaceType;
  placeLabel: string;
  scheduledAt: Instant;
  note: string;
  proposedBy: UUID;
  acceptedAt: Instant | null;
  ownerConfirmedAt: Instant | null;
  borrowerConfirmedAt: Instant | null;
}

export type PaymentMethod = 'BKASH' | 'NAGAD' | 'CARD';
export type PayoutMethod = 'BKASH' | 'NAGAD' | 'BANK';
/** The site holds a payment until the item is returned, then releases it to the owner. A cancelled loan is refunded in full. */
export type PaymentStatus = 'HELD' | 'RELEASED' | 'REFUNDED';
export interface Payment {
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  paidAt: Instant;
  /** When it was released or refunded. */
  settledAt: Instant | null;
}
export type TransactionKind = 'PAYMENT' | 'REFUND' | 'HELD' | 'EARNING' | 'WITHDRAWAL';
/** One line in a person's payment history, seen from their side. */
export interface Transaction {
  id: string;
  kind: TransactionKind;
  amount: number;
  method: PaymentMethod | PayoutMethod | null;
  borrowing: { id: UUID; itemTitle: string } | null;
  createdAt: Instant;
}

export interface BorrowingEvent {
  id: UUID;
  type: string;
  message: string;
  actor: UserRef;
  createdAt: Instant;
}

export interface BorrowingSummary {
  id: UUID;
  item: Pick<ItemSummary, 'id' | 'title' | 'coverImageUrl' | 'category' | 'area'>;
  borrower: UserRef;
  owner: UserRef;
  startDate: LocalDate;
  returnDate: LocalDate;
  status: BorrowingStatus;
  overdue: boolean;
  /** The daily price when the request was sent. Later price changes don't affect it. */
  pricePerDay: number;
  totalPrice: number;
  /** Null until the borrower has paid. */
  payment: Payment | null;
  createdAt: Instant;
}

export interface BorrowingDetail extends BorrowingSummary {
  message: string;
  rejectionReason: string | null;
  disputeReason: string | null;
  handover: Handover | null;
  events: BorrowingEvent[];
  reviewedByMe: boolean;
}

export type ConditionStage = 'HANDOVER' | 'RETURN';
export interface ConditionReport {
  id: UUID;
  stage: ConditionStage;
  condition: ItemCondition;
  description: string;
  existingDamage: string;
  images: ItemImage[];
  author: UserRef;
  createdAt: Instant;
}

/* ---------- Trust ---------- */
export interface Review {
  id: UUID;
  author: UserRef;
  itemTitle: string;
  reviewedAs: 'OWNER' | 'BORROWER';
  reliability: number;
  communication: number;
  itemCondition: number;
  overall: number;
  comment: string;
  createdAt: Instant;
}

export type ReportCategory =
  | 'SUSPICIOUS_USER'
  | 'INAPPROPRIATE_LISTING'
  | 'MISLEADING_DESCRIPTION'
  | 'DAMAGED_ITEM'
  | 'HARASSMENT'
  | 'BORROWING_DISPUTE'
  | 'FAKE_ACCOUNT';
export type ReportStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED' | 'ESCALATED';
export type ReportTarget = 'USER' | 'ITEM' | 'BORROWING';

export interface ReportHistoryEntry {
  id: UUID;
  status: ReportStatus;
  note: string;
  actor: UserRef;
  createdAt: Instant;
}

export interface Report {
  id: UUID;
  targetType: ReportTarget;
  targetId: UUID;
  targetLabel: string;
  category: ReportCategory;
  description: string;
  status: ReportStatus;
  area: AreaRef | null;
  reporter: UserRef;
  history: ReportHistoryEntry[];
  createdAt: Instant;
}

/* ---------- Notifications ---------- */
export type NotificationType =
  | 'REQUEST_RECEIVED'
  | 'REQUEST_APPROVED'
  | 'REQUEST_REJECTED'
  | 'REQUEST_CANCELLED'
  | 'PAYMENT'
  | 'HANDOVER_UPDATE'
  | 'RETURN_DUE'
  | 'OVERDUE'
  | 'RETURN_REQUESTED'
  | 'RETURN_CONFIRMED'
  | 'DISPUTE'
  | 'REVIEW_RECEIVED'
  | 'MEMBERSHIP'
  | 'MODERATION'
  | 'ITEM_AVAILABLE';

export interface Notification {
  id: UUID;
  type: NotificationType;
  title: string;
  body: string;
  /** In-app path to open, or null. */
  link: string | null;
  read: boolean;
  createdAt: Instant;
}

/* ---------- Administration ---------- */
export interface AdminUser extends UserRef {
  email: string;
  role: Role;
  status: AccountStatus;
  primaryArea: AreaRef | null;
  moderatedAreas: AreaRef[];
  createdAt: Instant;
}

export interface PlatformStatistics {
  totalMembers: number;
  activeMembers: number;
  totalCommunities: number;
  totalListings: number;
  availableItems: number;
  activeBorrowings: number;
  completedBorrowings: number;
  overdueBorrowings: number;
  popularCategories: { id: UUID; name: string; count: number }[];
  activeCommunities: { id: UUID; name: string; count: number }[];
}

export interface AuditLogEntry {
  id: UUID;
  action: string;
  detail: string;
  actor: UserRef;
  createdAt: Instant;
}
