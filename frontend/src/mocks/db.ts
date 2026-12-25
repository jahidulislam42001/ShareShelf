import { storage } from '@/shared/lib/storage';
import type {
  AccountStatus, AreaType, BorrowingStatus, ConditionStage, Handover, ItemCondition, ItemVisibility, JoinPolicy, ListingStatus,
  MembershipStatus, MembershipType, NotificationType, Payment, PayoutMethod, ReportCategory, ReportStatus, ReportTarget, Role, StudentIdStatus,
} from '@/shared/types/domain';
import { seed } from './seed';

export interface StudentRow { studentId: string; departmentId: string; academicYear: string; status: StudentIdStatus; photoUrl: string | null; submittedAt: string | null; verifiedAt: string | null; rejectionReason: string | null }
export interface UserRow { id: string; fullName: string; email: string; password: string; phone: string | null; bio: string; avatarUrl: string | null; role: Role; status: AccountStatus; emailVerified: boolean; preferredAreaIds: string[]; moderatedAreaIds: string[]; student: StudentRow | null; createdAt: string }
export interface AreaRow { id: string; name: string; type: AreaType; parentId: string | null; description: string; active: boolean; centroid: { latitude: number; longitude: number } | null; joinPolicy: JoinPolicy; rules: string[]; createdAt: string }
export interface MembershipRow { id: string; userId: string; areaId: string; type: MembershipType; status: MembershipStatus; message: string; joinedAt: string }
export interface CategoryRow { id: string; name: string; slug: string; active: boolean }
export interface ImageRow { id: string; url: string }
export interface ItemRow { id: string; ownerId: string; title: string; description: string; instructions: string; categoryId: string; condition: ItemCondition; status: ListingStatus; areaId: string; visibility: ItemVisibility; visibleAreaIds: string[]; maxBorrowDays: number; pricePerDay: number; deposit: number; purchasePrice: number | null; images: ImageRow[]; removalReason: string | null; createdAt: string }
export interface BlackoutRow { id: string; itemId: string; startDate: string; endDate: string }
export interface EventRow { id: string; type: string; message: string; actorId: string; createdAt: string }
export interface BorrowingRow { id: string; itemId: string; borrowerId: string; ownerId: string; startDate: string; returnDate: string; pricePerDay: number; deposit: number; status: BorrowingStatus; message: string; rejectionReason: string | null; disputeReason: string | null; handover: Handover | null; payment: Payment | null; events: EventRow[]; createdAt: string }
export interface MessageRow { id: string; borrowingId: string; authorId: string; text: string; createdAt: string }
export interface ConditionRow { id: string; borrowingId: string; stage: ConditionStage; condition: ItemCondition; description: string; existingDamage: string; images: ImageRow[]; authorId: string; createdAt: string }
export interface ReviewRow { id: string; borrowingId: string; authorId: string; subjectId: string; reliability: number; communication: number; itemCondition: number; overall: number; comment: string; createdAt: string }
export interface NotificationRow { id: string; userId: string; type: NotificationType; title: string; body: string; link: string | null; read: boolean; createdAt: string }
export interface ReportRow { id: string; reporterId: string; targetType: ReportTarget; targetId: string; category: ReportCategory; description: string; status: ReportStatus; areaId: string | null; history: { id: string; status: ReportStatus; note: string; actorId: string; createdAt: string }[]; createdAt: string }
export interface WithdrawalRow { id: string; userId: string; amount: number; method: PayoutMethod; createdAt: string }
export type EmailPurpose = 'VERIFY' | 'RESET' | 'ADMIN_DECISION';
export interface EmailRow { id: string; to: string; subject: string; body: string; link: string; token: string; purpose: EmailPurpose; used: boolean; createdAt: string }
/** Kept apart from users, so that nobody can log in before the approval. */
export interface AdminRequestRow { id: string; fullName: string; email: string; password: string; position: string; reason: string; emailVerified: boolean; status: 'PENDING' | 'REJECTED'; createdAt: string }

export interface Database {
  users: UserRow[];
  areas: AreaRow[];
  neighbors: [string, string][];
  memberships: MembershipRow[];
  categories: CategoryRow[];
  items: ItemRow[];
  blackouts: BlackoutRow[];
  borrowings: BorrowingRow[];
  withdrawals: WithdrawalRow[];
  conditionReports: ConditionRow[];
  reviews: ReviewRow[];
  notifications: NotificationRow[];
  reports: ReportRow[];
  blocks: { blockerId: string; blockedId: string }[];
  saved: { userId: string; itemId: string; createdAt: string }[];
  auditLogs: { id: string; action: string; detail: string; actorId: string; createdAt: string }[];
  sessions: { token: string; userId: string }[];
  emails: EmailRow[];
  messages: MessageRow[];
  adminRequests: AdminRequestRow[];
}

const KEY = 'shareshelf.mockdb.v5';
export const db: Database = seed();

export function loadPersisted(): void {
  const saved = storage.get('local', KEY);
  if (saved) Object.assign(db, JSON.parse(saved) as Database);
}
let persistent = false;
export const enablePersistence = () => { persistent = true; };
export function persist(): void {
  if (persistent) storage.set('local', KEY, JSON.stringify(db));
}
export function resetDatabase(): void {
  Object.assign(db, seed());
  storage.remove('local', KEY);
}
export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
