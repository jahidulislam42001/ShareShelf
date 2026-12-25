import type { ItemCondition, ItemVisibility, ListingStatus } from '@/shared/types/domain';
import { today } from '@/shared/lib/dates';
import { formatMoney, MAX_DEPOSIT, MAX_PRICE_PER_DAY } from '@/shared/lib/money';
import { db, newId, now, type ItemRow, type UserRow } from '../db';
import { activeMemberships, blockedPeriods, canView, descendantIds, findCategory, findItem, hasConflict, HOLDS, notify, primaryAreaId, proximityOf, requireVerifiedStudent, toCategory, toItemDetail, toItemSummary, toMyItem } from '../mappers';
import { conflict, forbidden, invalid, notFound, paginate, route, type Context } from '../server';
import { oneOf, storeImages, stringList, text } from './util';

const CONDITIONS: ItemCondition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'];
const VISIBILITIES: ItemVisibility[] = ['GROUP', 'SELECTED_GROUPS', 'UNIVERSITY'];
const rank = { PRIMARY: 0, NEARBY: 1, OTHER: 2 };

function owned(id: string | undefined, user: UserRow): ItemRow {
  const row = db.items.find((i) => i.id === id);
  if (!row) throw notFound('This item');
  if (row.ownerId !== user.id) throw forbidden('Only the owner can change this listing.');
  if (row.status === 'REMOVED') throw conflict('LISTING_REMOVED', 'This listing was taken down, so it can’t be changed.');
  return row;
}

route('GET', '/categories', () => db.categories.filter((c) => c.active).map(toCategory));

function search({ query, viewer }: Context) {
  const q = (query.get('q') ?? '').trim().toLowerCase();
  const categories = query.getAll('categoryId');
  const conditions = query.getAll('condition');
  const areaId = query.get('areaId');
  const inArea = areaId ? descendantIds(areaId) : null;
  const scope = query.get('scope');
  const maxPrice = Number(query.get('maxPrice')) || Infinity;
  const rows = db.items.filter((i) => {
    if (i.status !== 'AVAILABLE' || !canView(i, viewer)) return false;
    // Your own things are under My items. A group's page still shows them.
    if (i.ownerId === viewer?.id && !inArea) return false;
    if (q && !`${i.title} ${i.description}`.toLowerCase().includes(q)) return false;
    if (categories.length && !categories.includes(i.categoryId)) return false;
    if (conditions.length && !conditions.includes(i.condition)) return false;
    if (i.pricePerDay > maxPrice) return false;
    if (inArea && !inArea.includes(i.areaId)) return false;
    if (query.get('available') === 'true' && hasConflict(i.id, today(), today())) return false;
    const near = proximityOf(i.areaId, viewer);
    return !(scope === 'PRIMARY' && near !== 'PRIMARY') && !(scope === 'NEARBY' && near === 'OTHER');
  });
  const requests = (i: ItemRow) => db.borrowings.filter((b) => b.itemId === i.id).length;
  const sort = query.get('sort') ?? 'NEAREST';
  rows.sort((a, b) =>
    (sort === 'NEAREST' ? rank[proximityOf(a.areaId, viewer)] - rank[proximityOf(b.areaId, viewer)] : 0) ||
    (sort === 'PRICE' ? a.pricePerDay - b.pricePerDay : 0) ||
    (sort === 'POPULAR' ? requests(b) - requests(a) : 0) || b.createdAt.localeCompare(a.createdAt));
  const page = paginate(rows, query, 12);
  return { ...page, content: page.content.map((i) => toItemSummary(i, viewer)) };
}
route('GET', '/items', search);
route('GET', '/search/items', search);

route('GET', '/items/mine', ({ user, query }) => {
  const page = paginate(db.items.filter((i) => i.ownerId === user.id && (!query.get('status') || i.status === query.get('status'))).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), query, 12);
  return { ...page, content: page.content.map((i) => toMyItem(i, user)) };
});
route('GET', '/items/:id', ({ params, viewer }) => toItemDetail(findItem(params.id ?? '', viewer), viewer));

/** Reads only the fields an owner may set, so owner id and counters can never be mass-assigned. */
function readItem(body: Context['body'], user: UserRow) {
  const areaId = text(body, 'areaId', { label: 'Department or club' });
  if (!activeMemberships(user.id).some((m) => m.areaId === areaId)) throw invalid('areaId', 'Choose a department or club you belong to.');
  const visibility = oneOf(body, 'visibility', VISIBILITIES);
  const visibleAreaIds = visibility === 'SELECTED_GROUPS' ? stringList(body.visibleAreaIds) : [];
  if (visibility === 'SELECTED_GROUPS' && !visibleAreaIds.length) throw invalid('visibleAreaIds', 'Choose at least one department or club.');
  const maxBorrowDays = Number(body.maxBorrowDays);
  if (!Number.isInteger(maxBorrowDays) || maxBorrowDays < 1 || maxBorrowDays > 90) throw invalid('maxBorrowDays', 'Choose between 1 and 90 days.');
  const pricePerDay = Number(body.pricePerDay);
  if (!Number.isInteger(pricePerDay) || pricePerDay < 1 || pricePerDay > MAX_PRICE_PER_DAY) throw invalid('pricePerDay', 'Enter a price of at least ৳1 in whole taka.');
  const purchasePrice = body.purchasePrice === null || body.purchasePrice === undefined ? null : Number(body.purchasePrice);
  if (purchasePrice !== null && (!Number.isInteger(purchasePrice) || purchasePrice < 1)) throw invalid('purchasePrice', 'Enter a whole amount in taka, or leave it empty.');
  const deposit = Number(body.deposit ?? 0);
  if (!Number.isInteger(deposit) || deposit < 0 || deposit > MAX_DEPOSIT) throw invalid('deposit', `Enter a whole amount of at most ${formatMoney(MAX_DEPOSIT)}, or leave it empty.`);
  if (purchasePrice !== null && deposit > purchasePrice) throw invalid('deposit', 'The deposit can’t be more than the price of a new one.');
  return {
    title: text(body, 'title', { min: 3, max: 100, label: 'Title' }), description: text(body, 'description', { min: 20, label: 'Description' }), instructions: String(body.instructions ?? '').trim().slice(0, 1000),
    categoryId: findCategory(text(body, 'categoryId', { label: 'Category' })).id, condition: oneOf(body, 'condition', CONDITIONS), areaId, visibility, visibleAreaIds, maxBorrowDays, pricePerDay, deposit, purchasePrice,
  };
}
route('POST', '/items', ({ user, body }) => {
  requireVerifiedStudent(user, 'list an item');
  if (!primaryAreaId(user.id)) throw forbidden('Your membership is still waiting for approval.');
  const row: ItemRow = { id: newId(), ownerId: user.id, images: [], removalReason: null, createdAt: now(), status: body.status === 'DRAFT' ? 'DRAFT' : 'AVAILABLE', ...readItem(body, user) };
  db.items.push(row);
  return toItemDetail(row, user);
});
route('PATCH', '/items/:id', ({ user, params, body }) => {
  const row = owned(params.id, user);
  if ('title' in body) Object.assign(row, readItem(body, user));
  if ('status' in body) {
    const next = oneOf<ListingStatus>(body, 'status', ['AVAILABLE', 'PAUSED', 'ARCHIVED']);
    if (next === 'ARCHIVED' && db.borrowings.some((b) => b.itemId === row.id && HOLDS.includes(b.status))) throw conflict('ACTIVE_BORROWING', 'This item has an active borrowing. Finish it before archiving.');
    const reopened = row.status === 'PAUSED' && next === 'AVAILABLE';
    row.status = next;
    if (reopened) db.saved.filter((s) => s.itemId === row.id).forEach((s) => notify(s.userId, 'ITEM_AVAILABLE', `${row.title} is available again`, 'You saved this item.', `/items/${row.id}`));
  }
  return toItemDetail(row, user);
});
/** Archives instead of erasing, so past borrowings keep their history. */
route('DELETE', '/items/:id', ({ user, params }) => {
  const row = owned(params.id, user);
  if (db.borrowings.some((b) => b.itemId === row.id && HOLDS.includes(b.status))) throw conflict('ACTIVE_BORROWING', 'This item has an active borrowing. Finish it before archiving.');
  row.status = 'ARCHIVED';
});
route('POST', '/items/:id/images', async ({ user, params, files }) => {
  const row = owned(params.id, user);
  if (row.images.length + files.length > 6) throw invalid('images', 'A listing can have up to 6 photos.');
  row.images.push(...(await storeImages(files)));
  return toItemDetail(row, user);
});
route('DELETE', '/items/:id/images/:imageId', ({ user, params }) => {
  const row = owned(params.id, user);
  row.images = row.images.filter((i) => i.id !== params.imageId);
  return toItemDetail(row, user);
});
route('GET', '/items/:id/availability', ({ params, viewer }) => {
  const row = findItem(params.id ?? '', viewer);
  return { itemId: row.id, maxBorrowDays: row.maxBorrowDays, periods: blockedPeriods(row.id).filter((p) => p.endDate >= today()) };
});
route('POST', '/items/:id/unavailable-periods', ({ user, params, body }) => {
  const row = owned(params.id, user);
  const startDate = text(body, 'startDate', { label: 'First day' });
  const endDate = text(body, 'endDate', { label: 'Last day' });
  if (startDate < today()) throw invalid('startDate', 'Choose today or a later date.');
  if (endDate < startDate) throw invalid('endDate', 'The last day can’t be before the first day.');
  if (hasConflict(row.id, startDate, endDate)) throw conflict('DATE_CONFLICT', 'These dates overlap a borrowing or another closed period.');
  db.blackouts.push({ id: newId(), itemId: row.id, startDate, endDate });
});
route('DELETE', '/items/:id/unavailable-periods/:periodId', ({ user, params }) => {
  owned(params.id, user);
  db.blackouts = db.blackouts.filter((b) => b.id !== params.periodId);
});

route('GET', '/saved-items', ({ user, query }) => {
  const rows = db.saved.filter((s) => s.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).flatMap((s) => db.items.find((i) => i.id === s.itemId && (canView(i, user) || i.status === 'PAUSED')) ?? []);
  const page = paginate(rows, query, 12);
  return { ...page, content: page.content.map((i) => toItemSummary(i, user)) };
});
route('POST', '/saved-items/:id', ({ user, params }) => {
  if (!user.student) throw forbidden('Saved items are for student accounts.');
  const row = findItem(params.id ?? '', user);
  if (!db.saved.some((s) => s.userId === user.id && s.itemId === row.id)) db.saved.push({ userId: user.id, itemId: row.id, createdAt: now() });
});
route('DELETE', '/saved-items/:id', ({ user, params }) => { db.saved = db.saved.filter((s) => !(s.userId === user.id && s.itemId === params.id)); });
