import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { borrowingId, renderApp, signIn } from '@/test/utils';

const unpaid = borrowingId(3); // Farhan approved Nadia's request for the camera.
const payment = (id: string) => db.borrowings.find((b) => b.id === id)?.payment;

describe('paying for a loan', () => {
  it('needs a payment before a handover can be planned', async () => {
    signIn('nadia');
    await expect(http.post(endpoints.borrowings.action(unpaid, 'handover'), {})).rejects.toMatchObject({ status: 409, code: 'NOT_PAID' });
  });

  it('lets only the borrower pay, and only once', async () => {
    signIn('farhan');
    await expect(http.post(endpoints.borrowings.action(unpaid, 'pay'), { method: 'CARD' })).rejects.toMatchObject({ status: 404 });
    signIn('nadia');
    await http.post(endpoints.borrowings.action(unpaid, 'pay'), { method: 'CARD' });
    await expect(http.post(endpoints.borrowings.action(unpaid, 'pay'), { method: 'CARD' })).rejects.toMatchObject({ code: 'ALREADY_PAID' });
  });

  it('shows the owner that the borrower still has to pay', async () => {
    renderApp(`/borrowings/${unpaid}`, 'farhan');
    expect(await screen.findByRole('heading', { name: 'Waiting for Nadia Rahman to pay' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Pay now' })).not.toBeInTheDocument();
  });

  it('refunds the full amount when a paid loan is cancelled', async () => {
    signIn('nadia');
    await http.post(endpoints.borrowings.action(unpaid, 'pay'), { method: 'BKASH' });
    const { user } = renderApp(`/borrowings/${unpaid}`, 'nadia');
    await user.click(await screen.findByRole('button', { name: 'Cancel borrowing' }));
    expect(await screen.findByText(/The full ৳7,400 goes back to you/)).toBeVisible();
    await user.click(screen.getAllByRole('button', { name: 'Cancel borrowing' }).at(-1) as HTMLElement);
    await waitFor(() => expect(payment(unpaid)?.status).toBe('REFUNDED'));
    expect(await screen.findByText('Refunded')).toBeVisible();
  });

  it('refunds the borrower when a moderator cancels a disputed loan', async () => {
    signIn('admin');
    await http.post(endpoints.moderation.resolveDispute(borrowingId(11)), { outcome: 'CANCELLED', note: 'The item was not usable.' });
    expect(payment(borrowingId(11))?.status).toBe('REFUNDED');
  });
});

describe('the deposit', () => {
  it('is part of what the borrower pays, and comes back after the return', async () => {
    const { user } = renderApp(`/borrowings/${unpaid}`, 'nadia');
    await user.click(await screen.findByRole('button', { name: 'Pay now' }));
    await user.click(await screen.findByLabelText('Nagad'));
    await user.click(screen.getByRole('button', { name: 'Pay ৳7,400' }));
    await waitFor(() => expect(payment(unpaid)).toMatchObject({ status: 'HELD', amount: 2400, deposit: 5000 }));
    const loan = db.borrowings.find((b) => b.id === unpaid);
    if (loan) loan.status = 'RETURN_REQUESTED';
    signIn('farhan');
    await http.post(endpoints.borrowings.action(unpaid, 'confirm-return'));
    expect(payment(unpaid)).toMatchObject({ status: 'RELEASED', depositKept: 0 });
    signIn('nadia');
    const history = await http.get<{ content: { kind: string; amount: number }[] }>(endpoints.payments.list);
    expect(history.content).toContainEqual(expect.objectContaining({ kind: 'DEPOSIT_RETURN', amount: 5000 }));
  });

  it('can be shared with the owner by a moderator, up to its full amount', async () => {
    const id = borrowingId(11);
    const deposit = payment(id)?.deposit ?? 0;
    expect(deposit).toBeGreaterThan(300);
    signIn('admin');
    const resolve = (keepDeposit: number) => http.post(endpoints.moderation.resolveDispute(id), { outcome: 'RETURNED', note: 'The handle has to be replaced.', keepDeposit });
    await expect(resolve(deposit + 1)).rejects.toMatchObject({ status: 422 });
    await resolve(300);
    expect(payment(id)).toMatchObject({ status: 'RELEASED', depositKept: 300 });
  });
});

describe('the balance', () => {
  it('releases held money after the return and lets the owner withdraw it once', async () => {
    const { user } = renderApp('/payments', 'nadia');
    expect(await screen.findByText('On hold for you')).toBeVisible();
    expect(await http.get(endpoints.payments.summary)).toMatchObject({ balance: 180, held: 320 });
    await http.post(endpoints.borrowings.action(borrowingId(6), 'confirm-return'));
    await user.click(screen.getByRole('button', { name: 'Withdraw' }));
    await user.click(await screen.findByLabelText('Bank transfer'));
    await user.click(screen.getByRole('button', { name: /^Withdraw ৳/ }));
    expect(await screen.findByText('Balance withdrawal')).toBeVisible();
    expect(await http.get(endpoints.payments.summary)).toMatchObject({ balance: 0, held: 0, earned: 500 });
    expect(db.withdrawals).toHaveLength(1);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Withdraw' })).toBeDisabled());
  });
});
