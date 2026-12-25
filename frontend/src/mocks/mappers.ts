import { rangesOverlap, today } from '@/shared/lib/dates';
import { formatMoney, rentalTotal } from '@/shared/lib/money';
import type {
  AdminListing, AdminUser, Area, AreaRef, BlockedPeriod, BorrowingDetail, BorrowingStatus, BorrowingSummary, Category, Community, CommunityDetail, CurrentUser, ItemDetail,
  ItemSummary, Membership, MoneySummary, MyItem, NotificationType, Proximity, PublicProfile, Report, Review, StudentIdentity, StudentIdReview, StudentRecord, Transaction, TransactionKind, UserRef,
} from '@/shared/types/domain';
import { db, newId, now, type AreaRow, type BorrowingRow, type CategoryRow, type ItemRow, type ReportRow, type ReviewRow, type UserRow } from './db';
import { forbidden, notFound } from './server';

export const findUser = (id: string) => { const row = db.users.find((u) => u.id === id); if (!row) throw notFound('This person'); return row; };
export const findArea = (id: string) => { const row = db.areas.find((a) => a.id === id); if (!row) throw notFound('This department or club'); return row; };
export const findCategory = (id: string) => { const row = db.categories.find((c) => c.id === id); if (!row) throw notFound('This category'); return row; };

export const areaRef = ({ id, name, type }: AreaRow): AreaRef => ({ id, name, type });
export const userRef = (id: string): UserRef => { const { fullName, avatarUrl } = findUser(id); return { id, fullName, avatarUrl }; };

/* ---------- University, departments and clubs ---------- */
export function ancestors(id: string): AreaRow[] {
  const path: AreaRow[] = [];
  let parent = findArea(id).parentId;
  while (parent) { const row = findArea(parent); path.unshift(row); parent = row.parentId; }
  return path;
}
export function descendantIds(id: string): string[] {
  return [id, ...db.areas.filter((a) => a.parentId === id).flatMap((a) => descendantIds(a.id))];
}
export const neighborIds = (id: string) => db.neighbors.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
const universityOf = (id: string) => [...ancestors(id), findArea(id)].find((a) => a.type === 'UNIVERSITY')?.id;

export const activeMemberships = (userId: string) => db.memberships.filter((m) => m.userId === userId && m.status === 'ACTIVE');
export const primaryAreaId = (userId: string) => activeMemberships(userId).find((m) => m.type === 'PRIMARY')?.areaId;

export const toArea = (row: AreaRow): Area => ({
  ...areaRef(row), parentId: row.parentId, description: row.description, active: row.active, centroid: row.centroid, createdAt: row.createdAt,
  childCount: db.areas.filter((a) => a.parentId === row.id).length, path: ancestors(row.id).map(areaRef),
});
export const isCommunity = (row: AreaRow) => row.type === 'DEPARTMENT' || row.type === 'CLUB';
export function toCommunity(row: AreaRow, viewer: UserRow | null): Community {
  const mine = viewer && db.memberships.find((m) => m.userId === viewer.id && m.areaId === row.id);
  return {
    ...areaRef(row), description: row.description, path: ancestors(row.id).map(areaRef), active: row.active, joinPolicy: row.joinPolicy,
    memberCount: db.memberships.filter((m) => m.areaId === row.id && m.status === 'ACTIVE').length,
    itemCount: db.items.filter((i) => descendantIds(row.id).includes(i.areaId) && i.status === 'AVAILABLE' && canView(i, viewer)).length,
    myMembership: mine ? { status: mine.status, type: mine.type } : null,
  };
}
export const toCommunityDetail = (row: AreaRow, viewer: UserRow | null): CommunityDetail => ({
  ...toCommunity(row, viewer), rules: row.rules, neighbors: neighborIds(row.id).map((id) => areaRef(findArea(id))),
  moderators: db.users.filter((u) => u.role === 'MODERATOR' && u.moderatedAreaIds.includes(row.id)).map((u) => userRef(u.id)),
});

/* ---------- People ---------- */
export const isBlocked = (a: string, b: string) => db.blocks.some((x) => (x.blockerId === a && x.blockedId === b) || (x.blockerId === b && x.blockedId === a));
const toMembership = (m: (typeof db.memberships)[number]): Membership => ({ id: m.id, area: areaRef(findArea(m.areaId)), type: m.type, status: m.status, joinedAt: m.joinedAt });
/** Staff accounts have no student record. */
export function studentIdentity(u: UserRow): StudentIdentity | null {
  return u.student && { fullName: u.fullName, studentId: u.student.studentId, department: findArea(u.student.departmentId).name, academicYear: u.student.academicYear };
}
export function toStudentRecord(u: UserRow): StudentRecord | null {
  const identity = studentIdentity(u);
  return identity && u.student && { ...identity, status: u.student.status, rejectionReason: u.student.rejectionReason, verifiedAt: u.student.verifiedAt };
}
export function toStudentIdReview(u: UserRow): StudentIdReview {
  const identity = studentIdentity(u);
  if (!identity || !u.student) throw notFound('This student ID');
  return { ...identity, user: userRef(u.id), email: u.email, photoUrl: u.student.photoUrl, submittedAt: u.student.submittedAt ?? u.createdAt };
}
/** Listing and borrowing are for students whose email and ID were both checked. */
export function requireVerifiedStudent(u: UserRow, action: string): void {
  if (!u.emailVerified) throw forbidden(`Confirm your email address before you ${action}.`);
  if (u.student?.status !== 'VERIFIED') throw forbidden(u.student?.status === 'PENDING' ? `Your student ID is still being checked. You can ${action} once it’s verified.` : `Verify your student ID before you ${action}.`);
}
export function toCurrentUser(u: UserRow): CurrentUser {
  const primary = primaryAreaId(u.id);
  return {
    ...userRef(u.id), email: u.email, emailVerified: u.emailVerified, role: u.role, status: u.status, bio: u.bio, phone: u.phone, student: toStudentRecord(u),
    primaryArea: primary ? areaRef(findArea(primary)) : null, memberships: db.memberships.filter((m) => m.userId === u.id).map(toMembership),
    preferredAreaIds: u.preferredAreaIds, moderatedAreas: u.moderatedAreaIds.map((id) => areaRef(findArea(id))), createdAt: u.createdAt,
  };
}
export const averageRating = (userId: string) => {
  const scores = db.reviews.filter((r) => r.subjectId === userId).map((r) => r.overall);
  return scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
};
export function toPublicProfile(u: UserRow, viewer: UserRow | null): PublicProfile {
  const primary = primaryAreaId(u.id);
  const returned = db.borrowings.filter((b) => b.status === 'RETURNED');
  return {
    ...userRef(u.id), bio: u.bio, studentVerified: u.student?.status === 'VERIFIED', department: studentIdentity(u)?.department ?? null, academicYear: u.student?.academicYear ?? null, primaryArea: primary ? areaRef(findArea(primary)) : null,
    communities: activeMemberships(u.id).map((m) => areaRef(findArea(m.areaId))), averageRating: averageRating(u.id), reviewCount: db.reviews.filter((r) => r.subjectId === u.id).length,
    completedLendings: returned.filter((b) => b.ownerId === u.id).length, completedBorrowings: returned.filter((b) => b.borrowerId === u.id).length,
    createdAt: u.createdAt, blockedByMe: !!viewer && db.blocks.some((b) => b.blockerId === viewer.id && b.blockedId === u.id),
  };
}
export function toAdminUser(u: UserRow): AdminUser {
  const { email, role, status, primaryArea, moderatedAreas, createdAt } = toCurrentUser(u);
  return { ...userRef(u.id), email, role, status, studentIdStatus: u.student?.status ?? null, primaryArea, moderatedAreas, createdAt };
}

/* ---------- Items ---------- */
/** Visitors only see listings shared with the whole university. */
export function canView(item: ItemRow, viewer: UserRow | null): boolean {
  if (viewer && (viewer.id === item.ownerId || viewer.role === 'ADMIN')) return true;
  // A suspended owner can't answer requests, so their things leave the shelf until the account is back.
  if (item.status !== 'AVAILABLE' || findUser(item.ownerId).status !== 'ACTIVE') return false;
  if (viewer && isBlocked(viewer.id, item.ownerId)) return false;
  if (item.visibility === 'UNIVERSITY' && !viewer) return true;
  if (!viewer) return false;
  const mine = activeMemberships(viewer.id).map((m) => m.areaId);
  if (mine.includes(item.areaId)) return true;
  if (item.visibility === 'GROUP') return false;
  if (item.visibility === 'UNIVERSITY') return [...mine, viewer.student?.departmentId].some((id) => id && universityOf(id) === universityOf(item.areaId));
  return mine.some((id) => item.visibleAreaIds.includes(id));
}
export function findItem(id: string, viewer: UserRow | null): ItemRow {
  const row = db.items.find((i) => i.id === id);
  // Someone who already borrowed the item can still open it after it is paused or archived.
  if (!row || !(canView(row, viewer) || (viewer && moderates(viewer, row.areaId)) || (viewer && db.borrowings.some((b) => b.itemId === id && b.borrowerId === viewer.id)))) throw notFound('This item');
  return row;
}
export const HOLDS: BorrowingStatus[] = ['APPROVED', 'HANDOVER_PENDING', 'BORROWED', 'RETURN_REQUESTED', 'DISPUTED'];
/** An overdue item keeps its dates blocked until it is really back. */
export const holdEnd = (b: BorrowingRow) => (['BORROWED', 'RETURN_REQUESTED', 'DISPUTED'].includes(b.status) && b.returnDate < today() ? today() : b.returnDate);
export function blockedPeriods(itemId: string): BlockedPeriod[] {
  return [
    ...db.borrowings.filter((b) => b.itemId === itemId && HOLDS.includes(b.status)).map((b): BlockedPeriod => ({ id: b.id, kind: b.status === 'APPROVED' || b.status === 'HANDOVER_PENDING' ? 'RESERVED' : 'BORROWED', startDate: b.startDate, endDate: holdEnd(b) })),
    ...db.blackouts.filter((b) => b.itemId === itemId).map((b): BlockedPeriod => ({ id: b.id, kind: 'UNAVAILABLE', startDate: b.startDate, endDate: b.endDate })),
  ].sort((a, b) => a.startDate.localeCompare(b.startDate));
}
export const hasConflict = (itemId: string, start: string, end: string) => blockedPeriods(itemId).some((p) => rangesOverlap(p.startDate, p.endDate, start, end));

export function proximityOf(areaId: string, viewer: UserRow | null): Proximity {
  const primary = viewer && primaryAreaId(viewer.id);
  if (!viewer || !primary) return 'OTHER';
  if (primary === areaId || descendantIds(primary).includes(areaId)) return 'PRIMARY';
  return neighborIds(primary).includes(areaId) || viewer.preferredAreaIds.includes(areaId) ? 'NEARBY' : 'OTHER';
}
const categoryRef = ({ id, name, slug }: CategoryRow) => ({ id, name, slug });
export const toCategory = (c: CategoryRow): Category => ({ ...categoryRef(c), active: c.active, itemCount: db.items.filter((i) => i.categoryId === c.id && i.status === 'AVAILABLE').length });
export function toItemSummary(row: ItemRow, viewer: UserRow | null): ItemSummary {
  return {
    id: row.id, title: row.title, category: categoryRef(findCategory(row.categoryId)), condition: row.condition, status: row.status, area: areaRef(findArea(row.areaId)),
    owner: userRef(row.ownerId), ownerRating: averageRating(row.ownerId), coverImageUrl: row.images[0]?.url ?? null, maxBorrowDays: row.maxBorrowDays, pricePerDay: row.pricePerDay, deposit: row.deposit, purchasePrice: row.purchasePrice,
    availableToday: row.status === 'AVAILABLE' && !hasConflict(row.id, today(), today()), proximity: proximityOf(row.areaId, viewer),
    savedByMe: !!viewer && db.saved.some((s) => s.userId === viewer.id && s.itemId === row.id), requestCount: db.borrowings.filter((b) => b.itemId === row.id).length, createdAt: row.createdAt,
  };
}
export const toItemDetail = (row: ItemRow, viewer: UserRow | null): ItemDetail => ({
  ...toItemSummary(row, viewer), description: row.description, instructions: row.instructions, visibility: row.visibility,
  visibleAreas: row.visibleAreaIds.map((id) => areaRef(findArea(id))), images: row.images,
  removalReason: viewer && (viewer.id === row.ownerId || moderates(viewer, row.areaId)) ? row.removalReason : null,
});
export const toAdminListing = (row: ItemRow): AdminListing => ({
  id: row.id, title: row.title, categorySlug: findCategory(row.categoryId).slug, coverImageUrl: row.images[0]?.url ?? null, owner: userRef(row.ownerId), area: areaRef(findArea(row.areaId)),
  status: row.status, pricePerDay: row.pricePerDay, removalReason: row.removalReason, createdAt: row.createdAt,
});

/* ---------- Borrowing ---------- */
export const totalOf = (b: BorrowingRow) => rentalTotal(b.pricePerDay, b.startDate, b.returnDate);
const sum = (rows: BorrowingRow[]) => rows.reduce((total, b) => total + totalOf(b), 0);
const isReleased = (b: BorrowingRow) => b.payment?.status === 'RELEASED';
const wasBorrowed = (b: BorrowingRow) => !!b.handover?.borrowerConfirmedAt && b.status !== 'CANCELLED';
const kept = (rows: BorrowingRow[]) => rows.reduce((total, b) => total + (b.payment?.depositKept ?? 0), 0);
/** Money leaves the site's hands here. After a return the owner gets the rent and the borrower the deposit, except what a moderator kept back. After a cancellation the borrower gets everything. */
export function settlePayment(b: BorrowingRow, depositKept = 0): void {
  if (b.payment?.status !== 'HELD' || (b.status !== 'RETURNED' && b.status !== 'CANCELLED')) return;
  const released = b.status === 'RETURNED';
  Object.assign(b.payment, { status: released ? 'RELEASED' : 'REFUNDED', depositKept: released ? depositKept : 0, settledAt: now() });
  const { amount, deposit } = b.payment;
  if (!released) return notify(b.borrowerId, 'PAYMENT', `${formatMoney(amount + deposit)} was refunded`, 'You got the full amount back.', '/payments');
  notify(b.ownerId, 'PAYMENT', `You earned ${formatMoney(amount + depositKept)}`, depositKept ? `That includes ${formatMoney(depositKept)} of the deposit.` : 'It is in your balance now.', '/payments');
  if (deposit > depositKept) notify(b.borrowerId, 'PAYMENT', `Your ${formatMoney(deposit - depositKept)} deposit is back`, depositKept ? `The owner got ${formatMoney(depositKept)} of it for the damage.` : 'You got all of it back.', '/payments');
}
export const toMyItem = (row: ItemRow, viewer: UserRow): MyItem => ({ ...toItemSummary(row, viewer), earned: sum(db.borrowings.filter((b) => b.itemId === row.id && isReleased(b))) });
export function toMoneySummary(userId: string): MoneySummary {
  const lent = db.borrowings.filter((b) => b.ownerId === userId);
  const borrowed = db.borrowings.filter((b) => b.borrowerId === userId && wasBorrowed(b));
  const known = db.items.filter((i) => i.purchasePrice !== null && borrowed.some((b) => b.itemId === i.id));
  const earned = sum(lent.filter(isReleased)) + kept(lent);
  const paidForKnown = sum(borrowed.filter((b) => known.some((i) => i.id === b.itemId)));
  return {
    earned, held: sum(lent.filter((b) => b.payment?.status === 'HELD')),
    balance: earned - db.withdrawals.filter((w) => w.userId === userId).reduce((total, w) => total + w.amount, 0),
    spent: sum(db.borrowings.filter((b) => b.borrowerId === userId && b.payment && b.payment.status !== 'REFUNDED')) + kept(db.borrowings.filter((b) => b.borrowerId === userId)),
    deposits: db.borrowings.reduce((total, b) => total + (b.borrowerId === userId && b.payment?.status === 'HELD' ? b.payment.deposit : 0), 0),
    saved: Math.max(0, known.reduce((total, i) => total + (i.purchasePrice ?? 0), 0) - paidForKnown),
  };
}
export function toTransactions(userId: string): Transaction[] {
  const loans = db.borrowings.flatMap((b): Transaction[] => {
    if (!b.payment || (b.borrowerId !== userId && b.ownerId !== userId)) return [];
    const { amount, deposit, depositKept, method, status, paidAt, settledAt } = b.payment;
    const settled = settledAt ?? paidAt;
    const borrowing = { id: b.id, itemTitle: db.items.find((i) => i.id === b.itemId)?.title ?? 'Removed item' };
    const line = (kind: TransactionKind, value: number, createdAt: string, shown: Transaction['method'] = null): Transaction => ({ id: `${b.id}-${kind}`, kind, amount: value, method: shown, borrowing, createdAt });
    if (b.ownerId === userId) {
      if (status !== 'RELEASED') return status === 'HELD' ? [line('HELD', amount, paidAt)] : [];
      return [line('EARNING', amount, settled), ...(depositKept ? [line('COMPENSATION', depositKept, settled)] : [])];
    }
    return [
      line('PAYMENT', amount + deposit, paidAt, method), ...(status === 'REFUNDED' ? [line('REFUND', amount + deposit, settled, method)] : []),
      ...(status === 'RELEASED' && deposit > depositKept ? [line('DEPOSIT_RETURN', deposit - depositKept, settled, method)] : []),
    ];
  });
  const withdrawn = db.withdrawals.filter((w) => w.userId === userId).map(({ id, amount, method, createdAt }): Transaction => ({ id, kind: 'WITHDRAWAL', amount, method, borrowing: null, createdAt }));
  return [...loans, ...withdrawn].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function toBorrowingSummary(b: BorrowingRow): BorrowingSummary {
  const item = db.items.find((i) => i.id === b.itemId);
  if (!item) throw notFound('This item');
  return {
    id: b.id, item: { id: item.id, title: item.title, coverImageUrl: item.images[0]?.url ?? null, category: categoryRef(findCategory(item.categoryId)), area: areaRef(findArea(item.areaId)) },
    borrower: userRef(b.borrowerId), owner: userRef(b.ownerId), startDate: b.startDate, returnDate: b.returnDate, status: b.status,
    overdue: b.status === 'BORROWED' && b.returnDate < today(), pricePerDay: b.pricePerDay, totalPrice: totalOf(b), deposit: b.deposit, payment: b.payment, createdAt: b.createdAt,
  };
}
/** The owner can see who has their item while the loan runs. Staff see it only to settle a dispute, and the borrower never needs it. */
const canSeeIdentity = (b: BorrowingRow, viewer: UserRow) => HOLDS.includes(b.status) && (viewer.id === b.ownerId || (b.status === 'DISPUTED' && viewer.id !== b.borrowerId));
export const toBorrowingDetail = (b: BorrowingRow, viewer: UserRow): BorrowingDetail => ({
  ...toBorrowingSummary(b), message: b.message, rejectionReason: b.rejectionReason, disputeReason: b.disputeReason, handover: b.handover,
  events: b.events.map(({ actorId, ...e }) => ({ ...e, actor: userRef(actorId) })), reviewedByMe: db.reviews.some((r) => r.borrowingId === b.id && r.authorId === viewer.id),
  borrowerIdentity: canSeeIdentity(b, viewer) ? studentIdentity(findUser(b.borrowerId)) : null,
});

/* ---------- Trust ---------- */
export function toReview(r: ReviewRow): Review {
  const b = db.borrowings.find((x) => x.id === r.borrowingId);
  return {
    id: r.id, author: userRef(r.authorId), itemTitle: db.items.find((i) => i.id === b?.itemId)?.title ?? 'Removed item', reviewedAs: b?.ownerId === r.subjectId ? 'OWNER' : 'BORROWER',
    reliability: r.reliability, communication: r.communication, itemCondition: r.itemCondition, overall: r.overall, comment: r.comment, createdAt: r.createdAt,
  };
}
export function toReport(r: ReportRow): Report {
  const label = r.targetType === 'USER' ? findUser(r.targetId).fullName
    : db.items.find((i) => i.id === (r.targetType === 'ITEM' ? r.targetId : db.borrowings.find((b) => b.id === r.targetId)?.itemId))?.title ?? 'Removed';
  return {
    id: r.id, targetType: r.targetType, targetId: r.targetId, targetLabel: label, category: r.category, description: r.description, status: r.status,
    area: r.areaId ? areaRef(findArea(r.areaId)) : null, reporter: userRef(r.reporterId), createdAt: r.createdAt, history: r.history.map(({ actorId, ...h }) => ({ ...h, actor: userRef(actorId) })),
  };
}

/* ---------- Side effects ---------- */
export function notify(userId: string, type: NotificationType, title: string, body: string, link: string | null): void {
  db.notifications.unshift({ id: newId(), userId, type, title, body, link, read: false, createdAt: now() });
}
export function audit(actor: UserRow, action: string, detail: string): void {
  db.auditLogs.unshift({ id: newId(), action, detail, actorId: actor.id, createdAt: now() });
}
export function requireAdmin(user: UserRow): void {
  if (user.role !== 'ADMIN') throw forbidden('Only administrators can do this.');
}
export const moderates = (user: UserRow, areaId: string | null) => user.role === 'ADMIN' || (user.role === 'MODERATOR' && !!areaId && user.moderatedAreaIds.includes(areaId));
/** The moderators of a group, or every administrator where a group has none. So nothing waits unseen. */
export function staffFor(areaId: string | null): UserRow[] {
  const active = db.users.filter((u) => u.status === 'ACTIVE');
  const moderators = active.filter((u) => u.role === 'MODERATOR' && moderates(u, areaId));
  return moderators.length ? moderators : active.filter((u) => u.role === 'ADMIN');
}
export function requireStaff(user: UserRow): void {
  if (user.role === 'MEMBER') throw forbidden('Only moderators and administrators can do this.');
}
