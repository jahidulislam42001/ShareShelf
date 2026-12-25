import { inclusiveDays, today } from '@/shared/lib/dates';
import type { BorrowingStatus, ItemCondition, PlaceType } from '@/shared/types/domain';
import { db, newId, now, type BorrowingRow, type UserRow } from '../db';
import { findItem, findUser, hasConflict, isBlocked, moderates, notify, requireVerifiedStudent, settlePayment, staffFor, toBorrowingDetail, toBorrowingSummary, toReview, userRef } from '../mappers';
import { conflict, forbidden, invalid, notFound, paginate, route } from '../server';
import { oneOf, storeImages, text } from './util';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PLACES: PlaceType[] = ['CAMPUS_GATE', 'LIBRARY', 'CANTEEN', 'COFFEE_SHOP', 'LOBBY', 'PLAYGROUND'];
const itemOf = (b: BorrowingRow) => { const row = db.items.find((i) => i.id === b.itemId); if (!row) throw notFound('This item'); return row; };
const linkTo = (b: BorrowingRow) => `/borrowings/${b.id}`;

function participant(id: string | undefined, user: UserRow): BorrowingRow {
  const row = db.borrowings.find((b) => b.id === id);
  if (!row || (row.ownerId !== user.id && row.borrowerId !== user.id)) throw notFound('This borrowing');
  return row;
}
function only(b: BorrowingRow, user: UserRow, who: 'owner' | 'borrower') {
  if ((who === 'owner' ? b.ownerId : b.borrowerId) !== user.id) throw forbidden(`Only the ${who} can do this.`);
}
function expectStatus(b: BorrowingRow, ...allowed: BorrowingStatus[]) {
  if (!allowed.includes(b.status)) throw conflict('INVALID_TRANSITION', 'This borrowing has moved on. Refresh to see where it stands.');
}
function log(b: BorrowingRow, user: UserRow, type: string, message: string) {
  b.events.push({ id: newId(), type, message, actorId: user.id, createdAt: now() });
}
const other = (b: BorrowingRow, user: UserRow) => (b.ownerId === user.id ? b.borrowerId : b.ownerId);

route('POST', '/items/:id/requests', ({ user, params, body }) => {
  const item = findItem(params.id ?? '', user);
  requireVerifiedStudent(user, 'send a request');
  if (item.ownerId === user.id) throw forbidden('You can’t borrow your own item.');
  if (isBlocked(user.id, item.ownerId)) throw forbidden('You can’t interact with this person.');
  if (item.status !== 'AVAILABLE') throw conflict('ITEM_UNAVAILABLE', 'This item is not available right now.');
  const startDate = String(body.startDate ?? '');
  const returnDate = String(body.returnDate ?? '');
  if (!DATE.test(startDate) || startDate < today()) throw invalid('startDate', 'Choose today or a later date.');
  if (!DATE.test(returnDate) || returnDate < startDate) throw invalid('returnDate', 'The return date can’t be before the start date.');
  if (inclusiveDays(startDate, returnDate) > item.maxBorrowDays) throw invalid('returnDate', `This item can be borrowed for up to ${item.maxBorrowDays} days.`);
  if (hasConflict(item.id, startDate, returnDate)) throw conflict('DATE_CONFLICT', 'Someone already has these dates. Choose different ones.');
  if (db.borrowings.some((b) => b.itemId === item.id && b.borrowerId === user.id && b.status === 'PENDING')) throw conflict('DUPLICATE_REQUEST', 'You already have a request waiting for this item.');
  const row: BorrowingRow = {
    id: newId(), itemId: item.id, borrowerId: user.id, ownerId: item.ownerId, startDate, returnDate, pricePerDay: item.pricePerDay, deposit: item.deposit, status: 'PENDING', message: text(body, 'message', { max: 500, label: 'A message' }),
    rejectionReason: null, disputeReason: null, handover: null, payment: null, events: [], createdAt: now(),
  };
  log(row, user, 'REQUESTED', 'Sent a borrowing request');
  db.borrowings.push(row);
  notify(item.ownerId, 'REQUEST_RECEIVED', `${user.fullName} wants to borrow ${item.title}`, 'Reply to the request so they can plan.', linkTo(row));
  return toBorrowingDetail(row, user);
});

const ACTIVE: BorrowingStatus[] = ['PENDING', 'APPROVED', 'HANDOVER_PENDING', 'BORROWED', 'RETURN_REQUESTED', 'DISPUTED'];
(['incoming', 'outgoing'] as const).forEach((direction) =>
  route('GET', `/borrowings/${direction}`, ({ user, query }) => {
    const group = query.get('group');
    const rows = db.borrowings.filter((b) => (direction === 'incoming' ? b.ownerId : b.borrowerId) === user.id && (!group || ACTIVE.includes(b.status) === (group === 'ACTIVE'))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(rows, query, 10);
    return { ...page, content: page.content.map(toBorrowingSummary) };
  }));
route('GET', '/borrowings/:id', ({ user, params }) => {
  const row = db.borrowings.find((b) => b.id === params.id);
  // Staff can open a borrowing only while it is disputed.
  if (row?.status === 'DISPUTED' && moderates(user, itemOf(row).areaId)) return toBorrowingDetail(row, user);
  return toBorrowingDetail(participant(params.id, user), user);
});

route('POST', '/borrowings/:id/approve', ({ user, params }) => {
  const b = participant(params.id, user);
  only(b, user, 'owner');
  expectStatus(b, 'PENDING');
  if (b.returnDate < today()) throw conflict('DATES_PASSED', 'These dates have passed. Decline the request instead.');
  // The real server repeats this check inside a locked transaction, so two approvals can't both win.
  if (hasConflict(b.itemId, b.startDate, b.returnDate)) throw conflict('DATE_CONFLICT', 'These dates overlap a reservation you already approved.');
  b.status = 'APPROVED';
  log(b, user, 'APPROVED', 'Approved the request');
  notify(b.borrowerId, 'REQUEST_APPROVED', `${user.fullName} approved your request`, `Pay for ${itemOf(b).title} to keep your dates.`, linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/reject', ({ user, params, body }) => {
  const b = participant(params.id, user);
  only(b, user, 'owner');
  expectStatus(b, 'PENDING');
  b.status = 'REJECTED';
  b.rejectionReason = String(body.reason ?? '').trim().slice(0, 300) || null;
  log(b, user, 'REJECTED', 'Declined the request');
  notify(b.borrowerId, 'REQUEST_REJECTED', `${user.fullName} declined your request`, b.rejectionReason ?? `For ${itemOf(b).title}.`, linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/cancel', ({ user, params }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'PENDING', 'APPROVED', 'HANDOVER_PENDING');
  if (b.status === 'PENDING') only(b, user, 'borrower');
  if (b.handover?.ownerConfirmedAt) throw conflict('ALREADY_HANDED_OVER', 'The item was already handed over, so this can’t be cancelled.');
  b.status = 'CANCELLED';
  log(b, user, 'CANCELLED', 'Cancelled the borrowing');
  notify(other(b, user), 'REQUEST_CANCELLED', `${user.fullName} cancelled`, `The borrowing of ${itemOf(b).title} won’t go ahead.`, linkTo(b));
  settlePayment(b);
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/handover', ({ user, params, body }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'APPROVED', 'HANDOVER_PENDING');
  if (!b.payment) throw conflict('NOT_PAID', 'The borrower has to pay before you can plan the handover.');
  if (b.handover?.ownerConfirmedAt) throw conflict('ALREADY_HANDED_OVER', 'The item was already handed over.');
  const scheduledAt = text(body, 'scheduledAt', { label: 'A date and time' });
  if (Number.isNaN(Date.parse(scheduledAt)) || Date.parse(scheduledAt) < Date.now()) throw invalid('scheduledAt', 'Choose a time in the future.');
  b.handover = {
    placeType: oneOf(body, 'placeType', PLACES), placeLabel: text(body, 'placeLabel', { max: 120, label: 'A meeting point' }), note: String(body.note ?? '').trim().slice(0, 300),
    scheduledAt, proposedBy: user.id, acceptedAt: null, ownerConfirmedAt: null, borrowerConfirmedAt: null,
  };
  b.status = 'HANDOVER_PENDING';
  log(b, user, 'HANDOVER_PROPOSED', 'Proposed a handover time and place');
  notify(other(b, user), 'HANDOVER_UPDATE', `${user.fullName} proposed a handover`, 'Check the time and place.', linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/accept-handover', ({ user, params }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'HANDOVER_PENDING');
  if (!b.handover || b.handover.proposedBy === user.id) throw forbidden('The other person has to accept this plan.');
  b.handover.acceptedAt = now();
  log(b, user, 'HANDOVER_ACCEPTED', 'Accepted the handover plan');
  notify(other(b, user), 'HANDOVER_UPDATE', `${user.fullName} accepted the handover plan`, b.handover.placeLabel, linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/confirm-handover', ({ user, params }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'HANDOVER_PENDING');
  if (!b.handover?.acceptedAt) throw conflict('PLAN_NOT_ACCEPTED', 'Agree on a time and place first.');
  only(b, user, 'owner');
  b.handover.ownerConfirmedAt = now();
  log(b, user, 'HANDED_OVER', 'Confirmed handing over the item');
  notify(b.borrowerId, 'HANDOVER_UPDATE', 'Confirm that you have the item', `${user.fullName} marked ${itemOf(b).title} as handed over.`, linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/confirm-receipt', ({ user, params }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'HANDOVER_PENDING');
  only(b, user, 'borrower');
  if (!b.handover?.ownerConfirmedAt) throw conflict('NOT_HANDED_OVER', 'The owner has to confirm the handover first.');
  b.handover.borrowerConfirmedAt = now();
  b.status = 'BORROWED';
  log(b, user, 'RECEIVED', 'Confirmed receiving the item');
  notify(b.ownerId, 'HANDOVER_UPDATE', `${user.fullName} has your item`, `${itemOf(b).title} is due back on ${b.returnDate}.`, linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/request-return', ({ user, params }) => {
  const b = participant(params.id, user);
  only(b, user, 'borrower');
  expectStatus(b, 'BORROWED');
  b.status = 'RETURN_REQUESTED';
  log(b, user, 'RETURN_REQUESTED', 'Asked to return the item');
  notify(b.ownerId, 'RETURN_REQUESTED', `${user.fullName} is returning ${itemOf(b).title}`, 'Confirm once you have it back.', linkTo(b));
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/confirm-return', ({ user, params }) => {
  const b = participant(params.id, user);
  only(b, user, 'owner');
  expectStatus(b, 'RETURN_REQUESTED');
  b.status = 'RETURNED';
  log(b, user, 'RETURNED', 'Confirmed the return');
  notify(b.borrowerId, 'RETURN_CONFIRMED', 'Return confirmed', `Thanks for returning ${itemOf(b).title}. You can now leave a review.`, linkTo(b));
  settlePayment(b);
  return toBorrowingDetail(b, user);
});
route('POST', '/borrowings/:id/dispute', ({ user, params, body }) => {
  const b = participant(params.id, user);
  expectStatus(b, 'HANDOVER_PENDING', 'BORROWED', 'RETURN_REQUESTED');
  b.disputeReason = text(body, 'reason', { min: 10, max: 1000, label: 'The reason' });
  b.status = 'DISPUTED';
  log(b, user, 'DISPUTED', 'Raised a concern');
  const item = itemOf(b);
  notify(other(b, user), 'DISPUTE', `${user.fullName} raised a concern`, `A moderator will look at the borrowing of ${item.title}.`, linkTo(b));
  staffFor(item.areaId).forEach((u) => notify(u.id, 'DISPUTE', 'A dispute needs review', item.title, '/moderation/disputes'));
  return toBorrowingDetail(b, user);
});

/** The two people involved write here. Staff can read along only while they settle a dispute. */
route('GET', '/borrowings/:id/messages', ({ user, params }) => {
  const b = db.borrowings.find((x) => x.id === params.id);
  if (!b || !(b.ownerId === user.id || b.borrowerId === user.id || (b.status === 'DISPUTED' && moderates(user, itemOf(b).areaId)))) throw notFound('This borrowing');
  return db.messages.filter((m) => m.borrowingId === b.id).sort((a, x) => a.createdAt.localeCompare(x.createdAt)).map(({ id, authorId, text: body, createdAt }) => ({ id, author: userRef(authorId), text: body, createdAt }));
});
route('POST', '/borrowings/:id/messages', ({ user, params, body }) => {
  const b = participant(params.id, user);
  if (!ACTIVE.includes(b.status)) throw conflict('CONVERSATION_CLOSED', 'This borrowing is over, so the conversation is closed.');
  if (isBlocked(b.ownerId, b.borrowerId)) throw forbidden('You can’t interact with this person.');
  const row = { id: newId(), borrowingId: b.id, authorId: user.id, text: text(body, 'text', { max: 1000, label: 'A message' }), createdAt: now() };
  db.messages.push(row);
  // One notification per conversation is enough until it is read.
  if (!db.notifications.some((n) => n.userId === other(b, user) && n.type === 'MESSAGE' && !n.read && n.link === linkTo(b))) notify(other(b, user), 'MESSAGE', `${user.fullName} sent you a message`, `About ${itemOf(b).title}.`, linkTo(b));
  return { id: row.id, author: userRef(user.id), text: row.text, createdAt: row.createdAt };
});

route('GET', '/borrowings/:id/condition-reports', ({ user, params }) => {
  const b = db.borrowings.find((x) => x.id === params.id);
  if (!b || !(b.ownerId === user.id || b.borrowerId === user.id || (b.status === 'DISPUTED' && moderates(user, itemOf(b).areaId)))) throw notFound('This borrowing');
  return db.conditionReports.filter((r) => r.borrowingId === b.id).sort((a, x) => a.createdAt.localeCompare(x.createdAt)).map(({ authorId, borrowingId: _b, ...r }) => ({ ...r, author: userRef(authorId) }));
});
/** Append-only: a new report never replaces an earlier one. */
route('POST', '/borrowings/:id/condition-reports', ({ user, params, body }) => {
  const b = participant(params.id, user);
  const stage = oneOf(body, 'stage', ['HANDOVER', 'RETURN'] as const);
  if (stage === 'HANDOVER') { only(b, user, 'owner'); expectStatus(b, 'APPROVED', 'HANDOVER_PENDING'); }
  else { only(b, user, 'borrower'); expectStatus(b, 'BORROWED', 'RETURN_REQUESTED'); }
  const row = {
    id: newId(), borrowingId: b.id, stage, condition: oneOf<ItemCondition>(body, 'condition', ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']), description: text(body, 'description', { min: 5, max: 1000, label: 'The description' }),
    existingDamage: String(body.existingDamage ?? '').trim().slice(0, 1000), images: [], authorId: user.id, createdAt: now(),
  };
  db.conditionReports.push(row);
  log(b, user, 'CONDITION_REPORT', stage === 'HANDOVER' ? 'Recorded the condition before handover' : 'Recorded the condition at return');
  return { ...row, author: userRef(user.id) };
});
route('POST', '/borrowings/:id/condition-reports/:reportId/images', async ({ user, params, files }) => {
  participant(params.id, user);
  const report = db.conditionReports.find((r) => r.id === params.reportId && r.authorId === user.id);
  if (!report) throw notFound('This report');
  if (report.images.length) throw conflict('ALREADY_SUBMITTED', 'Photos can’t be changed after a report is submitted.');
  report.images = await storeImages(files);
});

route('POST', '/borrowings/:id/reviews', ({ user, params, body }) => {
  const b = participant(params.id, user);
  if (b.status !== 'RETURNED') throw conflict('NOT_COMPLETED', 'You can review a borrowing once it is completed.');
  if (db.reviews.some((r) => r.borrowingId === b.id && r.authorId === user.id)) throw conflict('ALREADY_REVIEWED', 'You already reviewed this borrowing.');
  const score = (field: string) => { const n = Number(body[field]); if (!Number.isInteger(n) || n < 1 || n > 5) throw invalid(field, 'Choose 1 to 5 stars.'); return n; };
  const subject = findUser(other(b, user));
  const row = {
    id: newId(), borrowingId: b.id, authorId: user.id, subjectId: subject.id, reliability: score('reliability'), communication: score('communication'), itemCondition: score('itemCondition'), overall: score('overall'),
    comment: String(body.comment ?? '').trim().slice(0, 600), createdAt: now(),
  };
  db.reviews.push(row);
  notify(subject.id, 'REVIEW_RECEIVED', `${user.fullName} reviewed you`, `You received ${row.overall} out of 5.`, `/users/${subject.id}`);
  return toReview(row);
});

/** Stands in for the server's scheduled task. Requests that nobody answered or paid for end on their first day, and each borrowing gets each reminder once. */
export function runReminders(): void {
  db.borrowings.filter((b) => b.startDate < today() && (b.status === 'PENDING' || (b.status === 'APPROVED' && !b.payment))).forEach((b) => {
    const unpaid = b.status === 'APPROVED';
    b.status = 'CANCELLED';
    b.events.push({ id: newId(), type: 'EXPIRED', message: unpaid ? 'Did not pay before the first day, so the dates are open again' : 'Did not answer before the first day, so the request ended', actorId: unpaid ? b.borrowerId : b.ownerId, createdAt: now() });
    [b.ownerId, b.borrowerId].forEach((id) => notify(id, 'REQUEST_CANCELLED', `The request for ${itemOf(b).title} ended`, unpaid ? 'It wasn’t paid in time.' : 'It wasn’t answered in time.', linkTo(b)));
  });
  db.borrowings.filter((b) => b.status === 'BORROWED').forEach((b) => {
    const left = inclusiveDays(today(), b.returnDate) - 1;
    const type = left < 0 ? 'OVERDUE' : left <= 1 ? 'RETURN_DUE' : null;
    if (!type || db.notifications.some((n) => n.userId === b.borrowerId && n.type === type && n.link === linkTo(b))) return;
    notify(b.borrowerId, type, type === 'OVERDUE' ? `${itemOf(b).title} is overdue` : `${itemOf(b).title} is due soon`, `The return date is ${b.returnDate}.`, linkTo(b));
  });
}
