import type { Instant, LocalDate, UUID } from './api';

export type Role = 'MEMBER' | 'MODERATOR' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

/* ---------- Universities, departments and clubs ---------- */
/** An area is a university or a group inside it. The API keeps the general name, so other kinds can be added. */
export type AreaType = 'UNIVERSITY' | 'DEPARTMENT' | 'CLUB';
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
  /** Approximate centre of the campus. Never a person's location. */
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

/** A department or club that students can join. */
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

/* ---------- Students ---------- */
/** MISSING until the student sends a photo of their ID card, then an administrator checks it. */
export type StudentIdStatus = 'MISSING' | 'PENDING' | 'VERIFIED' | 'REJECTED';
/** What identifies a student. Shown to the student, to administrators, and to an owner during an approved loan. */
export interface StudentIdentity {
  fullName: string;
  studentId: string;
  department: string;
  academicYear: string;
}
export interface StudentRecord extends StudentIdentity {
  status: StudentIdStatus;
  /** Why the last photo was not accepted. */
  rejectionReason: string | null;
  verifiedAt: Instant | null;
}
export interface StudentIdReview extends StudentIdentity {
  user: UserRef;
  email: string;
  /** Deleted as soon as the review is decided. */
  photoUrl: string | null;
  submittedAt: Instant;
}

/* ---------- Users ---------- */
export interface CurrentUser extends UserRef {
  email: string;
  emailVerified: boolean;
  role: Role;
  status: AccountStatus;
  bio: string;
  phone: string | null;
  /** Null for administrators who are not students. */
  student: StudentRecord | null;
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
  /** Deposits this person paid and gets back after the return. */
  deposits: number;
  /** What the borrowed items cost to buy, minus what was paid to borrow them. */
  saved: number;
}

/** What other people can see. Has no email, phone, address or student ID number by design. */
export interface PublicProfile extends UserRef {
  bio: string;
  primaryArea: AreaRef | null;
  communities: AreaRef[];
  /** True once an administrator checked the student ID. */
  studentVerified: boolean;
  department: string | null;
  academicYear: string | null;
  averageRating: number | null;
  reviewCount: number;
  completedLendings: number;
  completedBorrowings: number;
  createdAt: Instant;
  blockedByMe: boolean;
}

/* ---------- Items ---------- */
export type ItemCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
/** REMOVED means that a moderator or administrator took the listing down. Only they can put it back. */
export type ListingStatus = 'DRAFT' | 'AVAILABLE' | 'PAUSED' | 'ARCHIVED' | 'REMOVED';
export type ItemVisibility = 'GROUP' | 'SELECTED_GROUPS' | 'UNIVERSITY';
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
  /** Paid on top, and returned after the loan unless something was damaged. Zero when the owner asks for none. */
  deposit: number;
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
  /** Why it was taken down. Only the owner and staff get it. */
  removalReason: string | null;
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

export type PlaceType = 'CAMPUS_GATE' | 'LIBRARY' | 'CANTEEN' | 'COFFEE_SHOP' | 'LOBBY' | 'PLAYGROUND';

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
  /** The rent. The deposit comes on top. */
  amount: number;
  deposit: number;
  /** The part of the deposit that a moderator gave to the owner for damage or loss. */
  depositKept: number;
  paidAt: Instant;
  /** When it was released or refunded. */
  settledAt: Instant | null;
}
export type TransactionKind = 'PAYMENT' | 'REFUND' | 'DEPOSIT_RETURN' | 'HELD' | 'EARNING' | 'COMPENSATION' | 'WITHDRAWAL';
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
  /** Fixed when the request was sent, like the price. */
  deposit: number;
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
  /** The borrower's checked student ID. Only the owner gets it, from approval until the loan ends, and staff during a dispute. */
  borrowerIdentity: StudentIdentity | null;
}

/** One message between the owner and the borrower. Moderators can read them during a dispute. */
export interface BorrowingMessage {
  id: UUID;
  author: UserRef;
  text: string;
  createdAt: Instant;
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
  | 'STUDENT_ID'
  | 'ADMIN_REQUEST'
  | 'MESSAGE'
  | 'LISTING_REMOVED'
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
  /** Null for administrators who are not students. */
  studentIdStatus: StudentIdStatus | null;
  primaryArea: AreaRef | null;
  moderatedAreas: AreaRef[];
  createdAt: Instant;
}

/** Someone who asked for an administrator account. The account exists only after another administrator approves. */
export interface AdminRequest {
  id: UUID;
  fullName: string;
  email: string;
  position: string;
  reason: string;
  emailVerified: boolean;
  createdAt: Instant;
}

export interface AdminListing {
  id: UUID;
  title: string;
  categorySlug: string;
  coverImageUrl: string | null;
  owner: UserRef;
  area: AreaRef;
  status: ListingStatus;
  pricePerDay: number;
  removalReason: string | null;
  createdAt: Instant;
}

/** How many things wait for a decision by the signed-in moderator or administrator. */
export interface StaffQueue {
  reports: number;
  disputes: number;
  memberships: number;
  /** Zero for moderators, who don't handle these. */
  studentIds: number;
  adminRequests: number;
}

export interface PlatformStatistics {
  students: number;
  verifiedStudents: number;
  /** Rent and deposits that the site holds right now, in taka. */
  moneyHeld: number;
  /** Everything released to owners so far. */
  moneyReleased: number;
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
