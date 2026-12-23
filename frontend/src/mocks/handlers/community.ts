import { db, newId, now } from '../db';
import { activeMemberships, descendantIds, findArea, isCommunity, moderates, neighborIds, notify, primaryAreaId, toArea, toCommunity, toCommunityDetail, toCurrentUser, userRef } from '../mappers';
import { conflict, notFound, paginate, route } from '../server';

const matches = (name: string, query: string | null) => name.toLowerCase().includes((query ?? '').trim().toLowerCase());
const community = (id = '') => {
  const row = findArea(id);
  if (!isCommunity(row) || !row.active) throw notFound('This community');
  return row;
};

route('GET', '/areas', ({ query }) => db.areas.filter((a) => a.active && matches(a.name, query.get('q')) && (!query.get('type') || a.type === query.get('type'))).map(toArea));
route('GET', '/areas/:id', ({ params }) => toArea(findArea(params.id ?? '')));
route('GET', '/areas/:id/children', ({ params }) => db.areas.filter((a) => a.active && a.parentId === params.id).map(toArea));
route('GET', '/areas/:id/neighbors', ({ params }) => neighborIds(params.id ?? '').map((id) => toArea(findArea(id))));

route('GET', '/communities', ({ query, viewer }) => {
  const within = query.get('areaId');
  const scope = within ? descendantIds(within) : null;
  const near = viewer ? primaryAreaId(viewer.id) : undefined;
  const rank = (id: string) => (id === near ? 0 : near && neighborIds(near).includes(id) ? 1 : 2);
  const rows = db.areas.filter((a) => a.active && isCommunity(a) && matches(a.name, query.get('q')) && (!scope || scope.includes(a.id)) && (query.get('nearby') !== 'true' || rank(a.id) === 1))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name, undefined, { numeric: true }));
  const page = paginate(rows, query, 12);
  return { ...page, content: page.content.map((a) => toCommunity(a, viewer)) };
});
route('GET', '/communities/:id', ({ params, viewer }) => toCommunityDetail(community(params.id), viewer));
route('GET', '/communities/:id/members', ({ params, query, user: _user }) =>
  paginate(db.memberships.filter((m) => m.areaId === params.id && m.status === 'ACTIVE').map((m) => userRef(m.userId)), query, 24));

function join(userId: string, areaId: string, message: string) {
  const area = community(areaId);
  const existing = db.memberships.find((m) => m.userId === userId && m.areaId === area.id);
  if (existing?.status === 'ACTIVE' || existing?.status === 'PENDING') throw conflict('ALREADY_MEMBER', 'You already joined this community or your request is waiting.');
  if (existing?.status === 'SUSPENDED') throw conflict('MEMBERSHIP_SUSPENDED', 'Your membership of this community is suspended.');
  db.memberships = db.memberships.filter((m) => m !== existing);
  const open = area.joinPolicy === 'OPEN';
  db.memberships.push({ id: newId(), userId, areaId: area.id, type: open && !primaryAreaId(userId) ? 'PRIMARY' : 'ADDITIONAL', status: open ? 'ACTIVE' : 'PENDING', message, joinedAt: now() });
  if (!open) db.users.filter((u) => u.role === 'MODERATOR' && moderates(u, area.id)).forEach((u) => notify(u.id, 'MEMBERSHIP', `New membership request for ${area.name}`, 'Review it in moderation.', '/moderation/memberships'));
}
route('POST', '/communities/:id/join', ({ params, user }) => {
  if (community(params.id).joinPolicy !== 'OPEN') throw conflict('APPROVAL_REQUIRED', 'This community reviews new members. Send a membership request instead.');
  join(user.id, params.id ?? '', '');
  return toCommunityDetail(community(params.id), user);
});
route('POST', '/communities/:id/membership-requests', ({ params, user, body }) => {
  join(user.id, params.id ?? '', String(body.message ?? '').slice(0, 500));
  return toCommunityDetail(community(params.id), user);
});
route('DELETE', '/communities/:id/leave', ({ params, user }) => {
  const mine = db.memberships.find((m) => m.userId === user.id && m.areaId === params.id);
  if (!mine) throw notFound('This membership');
  if (mine.type === 'PRIMARY' && activeMemberships(user.id).length > 1) throw conflict('PRIMARY_COMMUNITY', 'This is your primary community. Choose another primary community first.');
  if (db.items.some((i) => i.ownerId === user.id && i.areaId === params.id && i.status !== 'ARCHIVED')) throw conflict('HAS_LISTINGS', 'You still have listings here. Archive or move them first.');
  db.memberships = db.memberships.filter((m) => m !== mine);
});
route('PUT', '/communities/:id/primary', ({ params, user }) => {
  const mine = activeMemberships(user.id).find((m) => m.areaId === params.id);
  if (!mine) throw conflict('NOT_A_MEMBER', 'Join this community before making it your primary one.');
  db.memberships.filter((m) => m.userId === user.id).forEach((m) => { m.type = 'ADDITIONAL'; });
  mine.type = 'PRIMARY';
  return toCurrentUser(user);
});
