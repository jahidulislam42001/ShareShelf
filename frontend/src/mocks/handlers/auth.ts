import { db, newId, now, type AdminRequestRow, type EmailPurpose, type UserRow } from '../db';
import { academicYears, isUniversityEmail, university, universityEmailMessage } from '@/shared/config/university';
import { findArea, isBlocked, toCurrentUser, toItemSummary, toPublicProfile, toReview, findUser, canView, notify, userRef } from '../mappers';
import { HttpError, conflict, forbidden, invalid, paginate, route } from '../server';
import { oneOf, storeImages, stringList, text } from './util';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function checkPassword(value: string, field = 'password') {
  if (value.length < 8 || !/[a-z]/i.test(value) || !/\d/.test(value)) throw invalid(field, 'Use at least 8 characters with a letter and a number.');
  return value;
}
function sendEmail(to: { email: string; fullName: string }, purpose: 'VERIFY' | 'RESET') {
  const token = newId();
  const verify = purpose === 'VERIFY';
  db.emails.unshift({
    id: newId(), to: to.email, purpose, token, used: false, createdAt: now(), subject: verify ? 'Confirm your email address' : 'Choose a new password',
    body: verify ? `Hi ${to.fullName}, open the link to confirm this address.` : 'Open the link to choose a new password. If you didn’t ask for this, ignore it.',
    link: `/${verify ? 'verify-email' : 'reset-password'}?token=${token}`,
  });
}
function useToken<T extends { email: string }>(token: unknown, purpose: EmailPurpose, people: T[]): T {
  const email = db.emails.find((e) => e.token === token && e.purpose === purpose && !e.used);
  const user = email && people.find((u) => u.email === email.to);
  if (!email || !user) throw new HttpError(400, 'INVALID_TOKEN', 'This link has expired or was already used. Request a new one.');
  email.used = true;
  return user;
}

const emailInUse = (email: string) => db.users.some((u) => u.email === email) || db.adminRequests.some((r) => r.email === email && r.status === 'PENDING');
const taken = (message: string) => new HttpError(409, 'EMAIL_TAKEN', message, [{ field: 'email', message }]);

route('POST', '/auth/register', ({ body }) => {
  const fullName = text(body, 'fullName', { min: 2, max: 80, label: 'Your name' });
  const email = text(body, 'email', { label: 'Email' }).toLowerCase();
  if (!EMAIL.test(email)) throw invalid('email', 'Enter a valid email address.');
  if (!isUniversityEmail(email)) throw invalid('email', universityEmailMessage);
  const password = checkPassword(text(body, 'password', { label: 'Password' }));
  if (body.studentConfirmed !== true) throw invalid('studentConfirmed', `ShareShelf is for current ${university.shortName} students aged 18 or over.`);
  const studentId = text(body, 'studentId', { label: 'Student ID' });
  if (!university.studentIdPattern.test(studentId)) throw invalid('studentId', university.studentIdHint);
  const academicYear = oneOf(body, 'academicYear', academicYears);
  const department = findArea(text(body, 'departmentId', { label: 'Your department' }));
  if (!department.active || department.type !== 'DEPARTMENT') throw invalid('departmentId', 'Choose your department.');
  if (emailInUse(email)) throw taken('An account with this email already exists.');
  if (db.users.some((u) => u.student?.studentId === studentId)) throw new HttpError(409, 'STUDENT_ID_TAKEN', 'This student ID already has an account.', [{ field: 'studentId', message: 'This student ID already has an account.' }]);
  const user: UserRow = { id: newId(), fullName, email, password, phone: null, bio: '', avatarUrl: null, role: 'MEMBER', status: 'ACTIVE', emailVerified: false, preferredAreaIds: [], moderatedAreaIds: [], createdAt: now(),
    student: { studentId, departmentId: department.id, academicYear, status: 'MISSING', photoUrl: null, submittedAt: null, verifiedAt: null, rejectionReason: null } };
  db.users.push(user);
  db.memberships.push({ id: newId(), userId: user.id, areaId: department.id, type: 'PRIMARY', status: 'ACTIVE', message: 'Joined at registration.', joinedAt: now() });
  sendEmail(user, 'VERIFY');
  // The verification token is never part of the response: it only travels by email.
  return { email };
});
/** Anyone can ask to become an administrator, but this creates no account: another administrator has to approve first. */
route('POST', '/auth/admin-requests', ({ body }) => {
  const fullName = text(body, 'fullName', { min: 2, max: 80, label: 'Your name' });
  const email = text(body, 'email', { label: 'Email' }).toLowerCase();
  if (!EMAIL.test(email)) throw invalid('email', 'Enter a valid email address.');
  const position = text(body, 'position', { min: 2, max: 80, label: 'Your position' });
  const reason = text(body, 'reason', { min: 10, max: 500, label: 'The reason' });
  const password = checkPassword(text(body, 'password', { label: 'Password' }));
  if (emailInUse(email)) throw taken('This email already has an account or an open request.');
  const row: AdminRequestRow = { id: newId(), fullName, email, password, position, reason, emailVerified: false, status: 'PENDING', createdAt: now() };
  db.adminRequests = [...db.adminRequests.filter((r) => r.email !== email), row]; // A new request replaces one that was declined.
  sendEmail(row, 'VERIFY');
  db.users.filter((u) => u.role === 'ADMIN' && u.status === 'ACTIVE').forEach((u) => notify(u.id, 'ADMIN_REQUEST', `${fullName} asks to become an administrator`, position, '/admin/admins'));
  return { email };
});
route('POST', '/auth/login', ({ body }) => {
  const email = String(body.email ?? '').trim().toLowerCase();
  const user = db.users.find((u) => u.email === email);
  const request = db.adminRequests.find((r) => r.email === email);
  if (!user && request && request.password === body.password) {
    if (request.status === 'REJECTED') throw new HttpError(403, 'ADMIN_DECLINED', 'Your request for an admin account was declined. The email we sent you says why.');
    throw new HttpError(403, 'ADMIN_PENDING', request.emailVerified ? 'An administrator still has to approve your account. We’ll email you the answer.' : 'Confirm your email first. After that, an administrator approves your account.');
  }
  if (!user || user.password !== body.password) throw new HttpError(401, 'BAD_CREDENTIALS', 'The email or password is not correct.');
  if (user.status !== 'ACTIVE') throw new HttpError(403, 'ACCOUNT_SUSPENDED', 'An administrator suspended this account.');
  // Asked for by the admin side of the login page, so nobody lands on the wrong side by accident.
  if (body.asAdmin === true && user.role !== 'ADMIN') throw new HttpError(403, 'NOT_ADMIN', 'This isn’t an admin account. Choose “As student” to log in.');
  const accessToken = newId();
  db.sessions.push({ token: accessToken, userId: user.id });
  return { accessToken, user: toCurrentUser(user) };
});
route('POST', '/auth/logout', ({ user }) => { db.sessions = db.sessions.filter((s) => s.userId !== user.id); });
route('GET', '/auth/me', ({ user }) => toCurrentUser(user));
route('POST', '/auth/verify-email', ({ body }) => {
  const person = useToken<UserRow | AdminRequestRow>(body.token, 'VERIFY', [...db.users, ...db.adminRequests]);
  person.emailVerified = true;
  return { admin: !('role' in person) };
});
route('POST', '/auth/resend-verification', ({ user }) => {
  if (user.emailVerified) throw conflict('ALREADY_VERIFIED', 'Your email is already confirmed.');
  sendEmail(user, 'VERIFY');
});
route('POST', '/auth/forgot-password', ({ body }) => {
  const user = db.users.find((u) => u.email === String(body.email ?? '').trim().toLowerCase());
  if (user) sendEmail(user, 'RESET'); // Same answer either way, so nobody can test which emails are registered.
});
route('POST', '/auth/reset-password', ({ body }) => {
  const password = checkPassword(text(body, 'password', { label: 'Password' }));
  const user = useToken(body.token, 'RESET', db.users);
  user.password = password;
  db.sessions = db.sessions.filter((s) => s.userId !== user.id);
});

route('GET', '/users/me', ({ user }) => toCurrentUser(user));
route('PATCH', '/users/me', ({ user, body }) => {
  if ('fullName' in body) {
    const fullName = text(body, 'fullName', { min: 2, max: 80, label: 'Your name' });
    // The name was compared with the ID card, so it can't change afterwards.
    if (fullName !== user.fullName && (user.student?.status === 'VERIFIED' || user.student?.status === 'PENDING')) throw invalid('fullName', 'Your name matches your student ID, so it can’t be changed.');
    user.fullName = fullName;
  }
  if ('bio' in body) user.bio = String(body.bio ?? '').trim().slice(0, 300);
  if ('phone' in body) user.phone = String(body.phone ?? '').trim() || null;
  if ('preferredAreaIds' in body) user.preferredAreaIds = stringList(body.preferredAreaIds).filter((id) => db.areas.some((a) => a.id === id && a.active));
  return toCurrentUser(user);
});
route('POST', '/users/me/avatar', async ({ user, files }) => {
  const [image] = await storeImages(files.slice(0, 1));
  if (!image) throw invalid('images', 'Choose a photo.');
  user.avatarUrl = image.url;
  return toCurrentUser(user);
});
route('POST', '/users/me/student-id', async ({ user, files }) => {
  if (!user.student) throw forbidden('This account isn’t a student account.');
  if (user.student.status === 'VERIFIED' || user.student.status === 'PENDING') throw conflict('ALREADY_SENT', 'Your student ID is already checked or waiting.');
  const [image] = await storeImages(files.slice(0, 1));
  if (!image) throw invalid('images', 'Choose a photo of your student ID card.');
  Object.assign(user.student, { status: 'PENDING', photoUrl: image.url, submittedAt: now(), rejectionReason: null });
  db.users.filter((u) => u.role === 'ADMIN').forEach((u) => notify(u.id, 'STUDENT_ID', 'A student ID needs checking', user.fullName, '/admin/student-ids'));
  return toCurrentUser(user);
});
route('PUT', '/users/me/password', ({ user, body }) => {
  if (user.password !== body.currentPassword) throw invalid('currentPassword', 'This isn’t your current password.');
  user.password = checkPassword(text(body, 'newPassword', { label: 'Password' }), 'newPassword');
});
route('GET', '/users/me/blocks', ({ user }) => db.blocks.filter((b) => b.blockerId === user.id).map((b) => userRef(b.blockedId)));
route('GET', '/users/:id', ({ params, viewer }) => toPublicProfile(findUser(params.id ?? ''), viewer));
route('GET', '/users/:id/reviews', ({ params, query }) => {
  const page = paginate(db.reviews.filter((r) => r.subjectId === params.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), query, 10);
  return { ...page, content: page.content.map(toReview) };
});
route('GET', '/users/:id/items', ({ params, viewer }) => db.items.filter((i) => i.ownerId === params.id && i.status === 'AVAILABLE' && canView(i, viewer)).map((i) => toItemSummary(i, viewer)));
route('POST', '/users/:id/block', ({ params, user }) => {
  const other = findUser(params.id ?? '');
  if (other.id === user.id) throw forbidden('You can’t block yourself.');
  if (!db.blocks.some((b) => b.blockerId === user.id && b.blockedId === other.id)) db.blocks.push({ blockerId: user.id, blockedId: other.id });
  // Blocking withdraws requests that have not been answered yet.
  db.borrowings.filter((b) => b.status === 'PENDING' && isBlocked(b.ownerId, b.borrowerId)).forEach((b) => { b.status = 'CANCELLED'; });
});
route('DELETE', '/users/:id/block', ({ params, user }) => { db.blocks = db.blocks.filter((b) => !(b.blockerId === user.id && b.blockedId === params.id)); });

route('GET', '/notifications', ({ user, query }) => {
  const page = paginate(db.notifications.filter((n) => n.userId === user.id && (query.get('unread') !== 'true' || !n.read)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), query, 15);
  return { ...page, content: page.content.map(({ userId: _userId, ...n }) => n) };
});
route('GET', '/notifications/unread-count', ({ user }) => ({ count: db.notifications.filter((n) => n.userId === user.id && !n.read).length }));
route('PATCH', '/notifications/read-all', ({ user }) => { db.notifications.filter((n) => n.userId === user.id).forEach((n) => { n.read = true; }); });
route('PATCH', '/notifications/:id/read', ({ user, params }) => { db.notifications.filter((n) => n.userId === user.id && n.id === params.id).forEach((n) => { n.read = true; }); });

