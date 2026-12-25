import type { PaymentMethod, PayoutMethod } from '@/shared/types/domain';
import { today } from '@/shared/lib/dates';
import { db, newId, now } from '../db';
import { notify, toMoneySummary, toTransactions, totalOf } from '../mappers';
import { conflict, notFound, paginate, route } from '../server';
import { oneOf } from './util';

/** Stands in for a payment provider. A real one confirms the payment to the server, never to the browser. */
route('POST', '/borrowings/:id/pay', ({ user, params, body }) => {
  const b = db.borrowings.find((x) => x.id === params.id && x.borrowerId === user.id);
  if (!b) throw notFound('This borrowing');
  if (b.payment) throw conflict('ALREADY_PAID', 'This loan is already paid.');
  if (b.status !== 'APPROVED') throw conflict('INVALID_TRANSITION', 'This borrowing has moved on. Refresh to see where it stands.');
  if (b.returnDate < today()) throw conflict('DATES_PASSED', 'These dates have passed. Cancel this one and ask for new dates.');
  b.payment = { method: oneOf<PaymentMethod>(body, 'method', ['BKASH', 'NAGAD', 'CARD']), status: 'HELD', amount: totalOf(b), deposit: b.deposit, depositKept: 0, paidAt: now(), settledAt: null };
  b.events.push({ id: newId(), type: 'PAID', message: 'Paid for the loan', actorId: user.id, createdAt: now() });
  notify(b.ownerId, 'PAYMENT', `${user.fullName} paid for the loan`, 'You can plan the handover now.', `/borrowings/${b.id}`);
  return { redirectUrl: null };
});
route('GET', '/payments/summary', ({ user }) => toMoneySummary(user.id));
route('GET', '/payments', ({ user, query }) => paginate(toTransactions(user.id), query, 10));
route('POST', '/payments/withdrawals', ({ user, body }) => {
  const { balance } = toMoneySummary(user.id);
  if (balance <= 0) throw conflict('EMPTY_BALANCE', 'There is nothing to withdraw yet.');
  db.withdrawals.push({ id: newId(), userId: user.id, amount: balance, method: oneOf<PayoutMethod>(body, 'method', ['BKASH', 'NAGAD', 'BANK']), createdAt: now() });
});
