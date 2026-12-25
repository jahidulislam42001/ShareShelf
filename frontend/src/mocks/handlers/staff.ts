import type { AccountStatus, AreaType, JoinPolicy, ReportCategory, ReportStatus, ReportTarget, Role } from '@/shared/types/domain';
import { today } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { db, newId, now, type AreaRow, type ReportRow, type UserRow } from '../db';
import { areaRef, audit, descendantIds, findArea, findCategory, findItem, findUser, isCommunity, moderates, notify, primaryAreaId, requireAdmin, requireStaff, settlePayment, staffFor, toAdminListing, toAdminUser, toArea, toBorrowingDetail, toCategory, toReport, toStudentIdReview, userRef } from '../mappers';
import { conflict, forbidden, invalid, notFound, paginate, route, type Context } from '../server';
import { oneOf, stringList, text } from './util';

/* ---------- Reports ---------- */
const CATEGORIES: ReportCategory[] = ['SUSPICIOUS_USER', 'INAPPROPRIATE_LISTING', 'MISLEADING_DESCRIPTION', 'DAMAGED_ITEM', 'HARASSMENT', 'BORROWING_DISPUTE', 'FAKE_ACCOUNT'];
route('POST', '/reports', ({ user, body }) => {
  const targetType = oneOf<ReportTarget>(body, 'targetType', ['USER', 'ITEM', 'BORROWING']);
  const targetId = text(body, 'targetId');
  let areaId: string | null;
  if (targetType === 'USER') {
    if (findUser(targetId).id === user.id) throw forbidden('You can’t report yourself.');
    areaId = primaryAreaId(targetId) ?? null;
  } else {
    const b = targetType === 'BORROWING' ? db.borrowings.find((x) => x.id === targetId && (x.ownerId === user.id || x.borrowerId === user.id)) : undefined;
    if (targetType === 'BORROWING' && !b) throw notFound('This borrowing');
    areaId = findItem(b?.itemId ?? targetId, user).areaId;
  }
  const row = { id: newId(), reporterId: user.id, targetType, targetId, category: oneOf(body, 'category', CATEGORIES), description: text(body, 'description', { min: 10, max: 1000, label: 'The description' }), status: 'PENDING' as ReportStatus, areaId, history: [], createdAt: now() };
  db.reports.unshift(row);
  staffFor(areaId).filter((u) => handles(u, row)).forEach((u) => notify(u.id, 'MODERATION', 'A new report needs review', toReport(row).targetLabel, '/moderation'));
  return toReport(row);
});
/** Nobody decides about a report on themselves, on their own item, or one they wrote. An administrator sees those. */
function handles(user: UserRow, r: ReportRow): boolean {
  if (user.role === 'ADMIN') return r.targetId !== user.id;
  const owner = r.targetType === 'USER' ? r.targetId : db.items.find((i) => i.id === r.targetId)?.ownerId;
  const loan = db.borrowings.find((b) => b.id === r.targetId);
  return moderates(user, r.areaId) && ![r.reporterId, owner, loan?.ownerId, loan?.borrowerId].includes(user.id);
}
route('GET', '/reports/mine', ({ user }) => db.reports.filter((r) => r.reporterId === user.id).map(toReport));

route('GET', '/admin/reports', ({ user, query }) => {
  requireStaff(user);
  const page = paginate(db.reports.filter((r) => handles(user, r) && (!query.get('status') || r.status === query.get('status'))), query, 10);
  return { ...page, content: page.content.map(toReport) };
});
const reportFor = ({ user, params }: Pick<Context, 'user' | 'params'>) => {
  requireStaff(user);
  const row = db.reports.find((r) => r.id === params.id);
  if (!row || !handles(user, row)) throw notFound('This report');
  return row;
};
const NEXT: Record<ReportStatus, ReportStatus[]> = { PENDING: ['UNDER_REVIEW', 'DISMISSED', 'ESCALATED', 'RESOLVED'], UNDER_REVIEW: ['RESOLVED', 'DISMISSED', 'ESCALATED'], ESCALATED: ['RESOLVED', 'DISMISSED'], RESOLVED: [], DISMISSED: [] };
route('GET', '/admin/reports/:id', (context) => toReport(reportFor(context)));
route('PATCH', '/admin/reports/:id', (context) => {
  const { user, body } = context;
  const row = reportFor(context);
  const status = oneOf(body, 'status', NEXT[row.status]);
  if (row.status === 'ESCALATED' && user.role !== 'ADMIN') throw forbidden('An escalated report can only be closed by an administrator.');
  const note = text(body, 'note', { min: 5, max: 1000, label: 'The note' });
  row.status = status;
  row.history.push({ id: newId(), status, note, actorId: user.id, createdAt: now() });
  audit(user, `REPORT_${status}`, `${toReport(row).targetLabel}: ${note}`);
  if (status === 'RESOLVED' || status === 'DISMISSED') notify(row.reporterId, 'MODERATION', 'Your report was reviewed', `Outcome: ${status.toLowerCase()}.`, '/my-reports');
  if (status === 'ESCALATED') db.users.filter((u) => u.role === 'ADMIN').forEach((u) => notify(u.id, 'MODERATION', 'A report was escalated', toReport(row).targetLabel, '/moderation'));
  return toReport(row);
});

/* ---------- Disputes ---------- */
const areaOf = (itemId: string) => db.items.find((i) => i.id === itemId)?.areaId ?? null;
route('GET', '/admin/disputes', ({ user }) => { requireStaff(user); return db.borrowings.filter((b) => b.status === 'DISPUTED' && moderates(user, areaOf(b.itemId))).map((b) => toBorrowingDetail(b, user)); });
route('POST', '/admin/disputes/:id/resolve', ({ user, params, body }) => {
  requireStaff(user);
  const b = db.borrowings.find((x) => x.id === params.id && x.status === 'DISPUTED');
  if (!b || !moderates(user, areaOf(b.itemId))) throw notFound('This dispute');
  if (b.ownerId === user.id || b.borrowerId === user.id) throw forbidden('You can’t resolve a dispute you are part of.');
  const outcome = oneOf(body, 'outcome', ['RETURNED', 'BORROWED', 'CANCELLED'] as const);
  const note = text(body, 'note', { min: 5, max: 1000, label: 'The note' });
  const deposit = b.payment?.deposit ?? 0;
  const keepDeposit = outcome === 'RETURNED' ? Number(body.keepDeposit ?? 0) : 0;
  if (!Number.isInteger(keepDeposit) || keepDeposit < 0 || keepDeposit > deposit) throw invalid('keepDeposit', `Enter a whole amount from ৳0 to ${formatMoney(deposit)}.`);
  b.status = outcome;
  b.events.push({ id: newId(), type: 'DISPUTE_RESOLVED', message: `Resolved the dispute: ${note}`, actorId: user.id, createdAt: now() });
  [b.ownerId, b.borrowerId].forEach((id) => notify(id, 'DISPUTE', 'The dispute was resolved', note, `/borrowings/${b.id}`));
  settlePayment(b, keepDeposit);
  audit(user, 'DISPUTE_RESOLVED', keepDeposit ? `${note} (${formatMoney(keepDeposit)} of the deposit went to the owner)` : note);
});

/* ---------- Listings ---------- */
route('GET', '/admin/items', ({ user, query }) => {
  requireAdmin(user);
  const q = (query.get('q') ?? '').toLowerCase();
  const rows = db.items.filter((i) => i.status !== 'DRAFT' && `${i.title} ${findUser(i.ownerId).fullName}`.toLowerCase().includes(q) && (!query.get('status') || i.status === query.get('status'))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const page = paginate(rows, query, 10);
  return { ...page, content: page.content.map(toAdminListing) };
});
const listingFor = ({ user, params }: Pick<Context, 'user' | 'params'>) => {
  requireStaff(user);
  const row = db.items.find((i) => i.id === params.id);
  if (!row || row.status === 'DRAFT' || !moderates(user, row.areaId)) throw notFound('This listing');
  if (row.ownerId === user.id) throw forbidden('You can’t moderate your own listing.');
  return row;
};
route('POST', '/admin/items/:id/take-down', (context) => {
  const row = listingFor(context);
  if (row.status === 'REMOVED') throw conflict('ALREADY_REMOVED', 'This listing is already taken down.');
  row.removalReason = text(context.body, 'reason', { min: 5, max: 300, label: 'The reason' });
  row.status = 'REMOVED';
  notify(row.ownerId, 'LISTING_REMOVED', `${row.title} was taken down`, row.removalReason, `/items/${row.id}`);
  audit(context.user, 'LISTING_TAKEN_DOWN', `${row.title}: ${row.removalReason}`);
  return toAdminListing(row);
});
/** The owner decides when it goes live again, so it comes back paused. */
route('POST', '/admin/items/:id/restore', (context) => {
  const row = listingFor(context);
  if (row.status !== 'REMOVED') throw conflict('NOT_REMOVED', 'This listing isn’t taken down.');
  Object.assign(row, { status: 'PAUSED', removalReason: null });
  notify(row.ownerId, 'LISTING_REMOVED', `${row.title} was put back`, 'It is paused. Resume it when you’re ready to lend.', '/my-items');
  audit(context.user, 'LISTING_RESTORED', row.title);
  return toAdminListing(row);
});

/* ---------- What waits for a decision ---------- */
route('GET', '/admin/queue', ({ user }) => {
  requireStaff(user);
  const admin = user.role === 'ADMIN';
  return {
    reports: db.reports.filter((r) => handles(user, r) && (r.status === 'PENDING' || r.status === 'UNDER_REVIEW' || (admin && r.status === 'ESCALATED'))).length,
    disputes: db.borrowings.filter((b) => b.status === 'DISPUTED' && moderates(user, areaOf(b.itemId))).length,
    memberships: db.memberships.filter((m) => m.status === 'PENDING' && moderates(user, m.areaId)).length,
    studentIds: admin ? db.users.filter((u) => u.student?.status === 'PENDING').length : 0,
    adminRequests: admin ? db.adminRequests.filter((r) => r.status === 'PENDING').length : 0,
  };
});

/* ---------- Requests for an admin account ---------- */
route('GET', '/admin/requests', ({ user }) => {
  requireAdmin(user);
  return db.adminRequests.filter((r) => r.status === 'PENDING').map(({ password: _password, status: _status, ...r }) => r);
});
route('PATCH', '/admin/requests/:id', ({ user, params, body }) => {
  requireAdmin(user);
  const row = db.adminRequests.find((r) => r.id === params.id && r.status === 'PENDING');
  if (!row) throw notFound('This request');
  const approve = oneOf(body, 'status', ['APPROVED', 'REJECTED'] as const) === 'APPROVED';
  if (approve && !row.emailVerified) throw conflict('EMAIL_NOT_CONFIRMED', 'They have to confirm their email first.');
  const reason = approve ? '' : text(body, 'reason', { min: 5, max: 300, label: 'The reason' });
  if (approve) {
    db.users.push({ id: newId(), fullName: row.fullName, email: row.email, password: row.password, phone: null, bio: '', avatarUrl: null, role: 'ADMIN', status: 'ACTIVE', emailVerified: true, preferredAreaIds: [], moderatedAreaIds: [], student: null, createdAt: now() });
    db.adminRequests = db.adminRequests.filter((r) => r !== row);
  } else row.status = 'REJECTED';
  db.emails.unshift({
    id: newId(), to: row.email, purpose: 'ADMIN_DECISION', token: newId(), used: false, createdAt: now(), link: approve ? '/login?as=admin' : '/register?as=admin',
    subject: approve ? 'Your admin account is ready' : 'Your admin request was declined', body: approve ? 'You can log in now.' : reason,
  });
  audit(user, approve ? 'ADMIN_APPROVED' : 'ADMIN_DECLINED', reason ? `${row.fullName}: ${reason}` : row.fullName);
});

/* ---------- Membership requests ---------- */
route('GET', '/admin/membership-requests', ({ user }) => {
  requireStaff(user);
  return db.memberships.filter((m) => m.status === 'PENDING' && moderates(user, m.areaId)).map((m) => ({ id: m.id, user: userRef(m.userId), area: areaRef(findArea(m.areaId)), message: m.message, requestedAt: m.joinedAt }));
});
route('PATCH', '/admin/membership-requests/:id', ({ user, params, body }) => {
  requireStaff(user);
  const m = db.memberships.find((x) => x.id === params.id && x.status === 'PENDING');
  if (!m || !moderates(user, m.areaId)) throw notFound('This request');
  m.status = oneOf(body, 'status', ['ACTIVE', 'REJECTED'] as const);
  m.joinedAt = now();
  if (m.status === 'ACTIVE' && !primaryAreaId(m.userId)) m.type = 'PRIMARY';
  const name = findArea(m.areaId).name;
  notify(m.userId, 'MEMBERSHIP', m.status === 'ACTIVE' ? `Welcome to ${name}` : `Your request to join ${name} was declined`, m.status === 'ACTIVE' ? 'You can now see and share items here.' : 'You can still join other departments and clubs.', `/communities/${m.areaId}`);
  audit(user, `MEMBERSHIP_${m.status}`, `${findUser(m.userId).fullName} in ${name}`);
});

/* ---------- Student IDs ---------- */
route('GET', '/admin/student-ids', ({ user }) => {
  requireAdmin(user);
  return db.users.filter((u) => u.student?.status === 'PENDING').map(toStudentIdReview).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
});
route('PATCH', '/admin/student-ids/:id', ({ user, params, body }) => {
  requireAdmin(user);
  const target = db.users.find((u) => u.id === params.id);
  if (!target?.student || target.student.status !== 'PENDING') throw notFound('This student ID');
  const status = oneOf(body, 'status', ['VERIFIED', 'REJECTED'] as const);
  const reason = status === 'REJECTED' ? text(body, 'reason', { min: 5, max: 300, label: 'The reason' }) : null;
  // The photo has done its job once someone compared it with the form, so it isn't kept.
  Object.assign(target.student, { status, photoUrl: null, rejectionReason: reason, verifiedAt: reason ? null : now() });
  notify(target.id, 'STUDENT_ID', reason ? 'Your student ID wasn’t accepted' : 'You’re a verified student', reason ?? 'You can now list items and send requests.', reason ? '/student-id' : '/browse');
  audit(user, `STUDENT_ID_${status}`, target.fullName);
});

/* ---------- Administration ---------- */
route('GET', '/admin/statistics', ({ user }) => {
  requireAdmin(user);
  const listed = db.items.filter((i) => i.status !== 'DRAFT');
  const out = db.borrowings.filter((b) => ['BORROWED', 'RETURN_REQUESTED'].includes(b.status));
  const top = (rows: { id: string; name: string; count: number }[]) => rows.filter((r) => r.count).sort((a, b) => b.count - a.count).slice(0, 6);
  return {
    students: db.users.filter((u) => u.student).length, verifiedStudents: db.users.filter((u) => u.student?.status === 'VERIFIED').length,
    moneyHeld: db.borrowings.reduce((total, b) => total + (b.payment?.status === 'HELD' ? b.payment.amount + b.payment.deposit : 0), 0),
    moneyReleased: db.borrowings.reduce((total, b) => total + (b.payment?.status === 'RELEASED' ? b.payment.amount + b.payment.depositKept : 0), 0),
    totalCommunities: db.areas.filter((a) => a.active && isCommunity(a)).length, totalListings: listed.length,
    availableItems: listed.filter((i) => i.status === 'AVAILABLE').length, activeBorrowings: out.length, completedBorrowings: db.borrowings.filter((b) => b.status === 'RETURNED').length,
    overdueBorrowings: db.borrowings.filter((b) => b.status === 'BORROWED' && b.returnDate < today()).length,
    popularCategories: top(db.categories.map(({ id, name }) => ({ id, name, count: listed.filter((i) => i.categoryId === id).length }))),
    activeCommunities: top(db.areas.filter(isCommunity).map(({ id, name }) => ({ id, name, count: db.borrowings.filter((b) => areaOf(b.itemId) === id).length }))),
  };
});
route('GET', '/admin/users', ({ user, query }) => {
  requireAdmin(user);
  const q = (query.get('q') ?? '').toLowerCase();
  const rows = db.users.filter((u) => `${u.fullName} ${u.email}`.toLowerCase().includes(q) && (!query.get('role') || u.role === query.get('role')) && (!query.get('status') || u.status === query.get('status')));
  const page = paginate(rows, query, 10);
  return { ...page, content: page.content.map(toAdminUser) };
});
route('PATCH', '/admin/users/:id/status', ({ user, params, body }) => {
  requireAdmin(user);
  const target = findUser(params.id ?? '');
  if (target.id === user.id) throw forbidden('You can’t change your own account status.');
  target.status = oneOf<AccountStatus>(body, 'status', ['ACTIVE', 'SUSPENDED']);
  if (target.status === 'SUSPENDED') db.sessions = db.sessions.filter((s) => s.userId !== target.id);
  audit(user, `USER_${target.status}`, target.fullName);
  return toAdminUser(target);
});
route('PATCH', '/admin/users/:id/role', ({ user, params, body }) => {
  requireAdmin(user);
  const target = findUser(params.id ?? '');
  if (target.id === user.id) throw forbidden('You can’t change your own role.');
  const role = oneOf<Role>(body, 'role', ['MEMBER', 'MODERATOR', 'ADMIN']);
  if (!target.student && role !== 'ADMIN') throw forbidden('This account has no student ID, so it can only be an administrator. Suspend it to take the access away.');
  const areas = stringList(body.moderatedAreaIds);
  if (role === 'MODERATOR' && !areas.length) throw invalid('moderatedAreaIds', 'Choose at least one department or club to moderate.');
  target.role = role;
  target.moderatedAreaIds = role === 'MODERATOR' ? areas : [];
  audit(user, 'USER_ROLE_CHANGED', `${target.fullName} is now ${role}`);
  return toAdminUser(target);
});

const LEVELS: AreaType[] = ['UNIVERSITY', 'DEPARTMENT', 'CLUB'];
const adminArea = (a: AreaRow) => ({ ...toArea(a), joinPolicy: a.joinPolicy, rules: a.rules, neighborIds: db.neighbors.flatMap(([x, y]) => (x === a.id ? [y] : y === a.id ? [x] : [])) });
function readArea(body: Context['body'], id?: string) {
  const type = oneOf(body, 'type', LEVELS);
  const parentId = typeof body.parentId === 'string' && body.parentId ? body.parentId : null;
  if (type === 'UNIVERSITY' ? parentId : !parentId) throw invalid('parentId', type === 'UNIVERSITY' ? 'A university can’t sit inside another one.' : 'Choose a university.');
  if (parentId) {
    if (id && descendantIds(id).includes(parentId)) throw invalid('parentId', 'A group can’t sit inside itself.');
    if (findArea(parentId).type !== 'UNIVERSITY') throw invalid('parentId', 'Departments and clubs sit directly inside a university.');
  }
  const name = text(body, 'name', { min: 2, max: 80, label: 'Name' });
  if (db.areas.some((a) => a.id !== id && a.parentId === parentId && a.name.toLowerCase() === name.toLowerCase())) throw invalid('name', 'This name is already used here.');
  const latitude = Number(body.latitude), longitude = Number(body.longitude);
  const hasCentroid = body.latitude !== null && body.latitude !== undefined && body.longitude !== null && body.longitude !== undefined;
  return { name, type, parentId, description: String(body.description ?? '').trim().slice(0, 500), joinPolicy: oneOf<JoinPolicy>(body, 'joinPolicy', ['OPEN', 'APPROVAL_REQUIRED']), rules: stringList(body.rules).filter(Boolean), centroid: hasCentroid ? { latitude, longitude } : null };
}
route('GET', '/admin/areas', ({ user }) => { requireAdmin(user); return db.areas.map(adminArea); });
route('POST', '/admin/areas', ({ user, body }) => {
  requireAdmin(user);
  const row: AreaRow = { id: newId(), active: true, createdAt: now(), ...readArea(body) };
  db.areas.push(row);
  audit(user, 'AREA_CREATED', row.name);
  return adminArea(row);
});
route('PATCH', '/admin/areas/:id', ({ user, params, body }) => {
  requireAdmin(user);
  const row = findArea(params.id ?? '');
  if ('name' in body) Object.assign(row, readArea(body, row.id));
  if (typeof body.active === 'boolean') row.active = body.active;
  audit(user, 'AREA_UPDATED', `${row.name}${typeof body.active === 'boolean' ? (body.active ? ' activated' : ' deactivated') : ''}`);
  return adminArea(row);
});
route('PUT', '/admin/areas/:id/neighbors', ({ user, params, body }) => {
  requireAdmin(user);
  const id = findArea(params.id ?? '').id;
  db.neighbors = [...db.neighbors.filter(([a, b]) => a !== id && b !== id), ...stringList(body.neighborIds).filter((n) => n !== id && findArea(n)).map((n): [string, string] => [id, n])];
  audit(user, 'AREA_NEIGHBORS_CHANGED', findArea(id).name);
});
route('POST', '/admin/areas/:id/merge', ({ user, params, body }) => {
  requireAdmin(user);
  const from = findArea(params.id ?? ''), into = findArea(text(body, 'targetId', { label: 'The one to keep' }));
  if (from.id === into.id || from.type !== into.type) throw invalid('targetId', 'Choose a different one of the same kind.');
  db.items.forEach((i) => { if (i.areaId === from.id) i.areaId = into.id; i.visibleAreaIds = [...new Set(i.visibleAreaIds.map((a) => (a === from.id ? into.id : a)))]; });
  db.areas.forEach((a) => { if (a.parentId === from.id) a.parentId = into.id; });
  db.reports.forEach((r) => { if (r.areaId === from.id) r.areaId = into.id; });
  db.users.forEach((u) => { u.moderatedAreaIds = [...new Set(u.moderatedAreaIds.map((a) => (a === from.id ? into.id : a)))]; u.preferredAreaIds = u.preferredAreaIds.filter((a) => a !== from.id); });
  db.users.forEach((u) => { if (u.student?.departmentId === from.id) u.student.departmentId = into.id; });
  db.memberships = db.memberships.filter((m) => {
    if (m.areaId !== from.id) return true;
    const duplicate = db.memberships.find((x) => x.userId === m.userId && x.areaId === into.id);
    if (duplicate) { if (m.type === 'PRIMARY') { duplicate.type = 'PRIMARY'; duplicate.status = 'ACTIVE'; } return false; }
    m.areaId = into.id;
    return true;
  });
  db.neighbors = db.neighbors.filter(([a, b]) => a !== from.id && b !== from.id);
  db.areas = db.areas.filter((a) => a !== from);
  audit(user, 'AREA_MERGED', `${from.name} into ${into.name}`);
});

route('GET', '/admin/categories', ({ user }) => { requireAdmin(user); return db.categories.map(toCategory); });
const categoryName = (body: Context['body'], id?: string) => {
  const name = text(body, 'name', { min: 2, max: 60, label: 'Name' });
  if (db.categories.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) throw invalid('name', 'This category already exists.');
  return { name, slug: name.toLowerCase().replace(/\W+/g, '-') };
};
route('POST', '/admin/categories', ({ user, body }) => {
  requireAdmin(user);
  const row = { id: newId(), active: true, ...categoryName(body) };
  db.categories.push(row);
  audit(user, 'CATEGORY_CREATED', row.name);
  return toCategory(row);
});
route('PATCH', '/admin/categories/:id', ({ user, params, body }) => {
  requireAdmin(user);
  const row = findCategory(params.id ?? '');
  if ('name' in body) Object.assign(row, categoryName(body, row.id));
  if (typeof body.active === 'boolean') row.active = body.active;
  audit(user, 'CATEGORY_UPDATED', row.name);
  return toCategory(row);
});
route('GET', '/admin/audit-logs', ({ user, query }) => {
  requireAdmin(user);
  const page = paginate(db.auditLogs, query, 20);
  return { ...page, content: page.content.map(({ actorId, ...l }) => ({ ...l, actor: userRef(actorId) })) };
});
