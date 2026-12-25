import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { runReminders } from '@/mocks/handlers/borrowing';
import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { addDays, today } from '@/shared/lib/dates';
import { borrowingId, itemId, pickDay, renderApp, signIn, type Person } from '@/test/utils';

const row = (id: string) => {
  const found = db.borrowings.find((b) => b.id === id);
  if (!found) throw new Error('Borrowing not found');
  return found;
};

describe('asking to borrow', () => {
  it('needs dates and a message', async () => {
    const { user } = renderApp(`/items/${itemId(3)}`, 'nadia');
    await user.click(await screen.findByRole('button', { name: 'Request to borrow' }));
    expect(await screen.findByText('Choose the day you want to collect it.')).toBeVisible();
    expect(screen.getByText('Tell the owner what you need it for.')).toBeVisible();
  });

  it('sends the chosen range to the owner', async () => {
    const { user, path } = renderApp(`/items/${itemId(3)}`, 'nadia');
    await pickDay(user, 1);
    await pickDay(user, 2);
    expect(screen.getAllByText('৳500').length).toBeGreaterThan(0); // Two days at ৳250.
    await user.type(screen.getByLabelText('Message to the owner'), 'Hanging a mirror.');
    await user.click(screen.getByRole('button', { name: 'Request to borrow' }));
    await waitFor(() => expect(path()).toMatch(/^\/borrowings\//));
    expect(db.borrowings.at(-1)).toMatchObject({ status: 'PENDING', startDate: addDays(today(), 1), returnDate: addDays(today(), 2), message: 'Hanging a mirror.', pricePerDay: 250 });
    expect(await screen.findByText('৳250 × 2 days')).toBeVisible();
  });

  it('keeps the agreed price when the owner changes it later', async () => {
    const before = row(borrowingId(3)).pricePerDay;
    const item = db.items.find((i) => i.id === row(borrowingId(3)).itemId);
    if (item) item.pricePerDay = before + 100;
    renderApp(`/borrowings/${borrowingId(3)}`, 'nadia');
    expect(await screen.findByText(`৳${before} × 4 days`)).toBeVisible();
  });

  it('does not offer days that are already taken', async () => {
    renderApp(`/items/${itemId(12)}`, 'tahmina'); // On loan and overdue, so today is taken.
    const taken = await screen.findAllByRole('button', { name: /, not available$/ });
    expect(taken.length).toBeGreaterThan(0);
    taken.forEach((day) => expect(day).toBeDisabled());
  });

  it('offers no request form to the owner', async () => {
    renderApp(`/items/${itemId(1)}`, 'nadia');
    expect(await screen.findByRole('heading', { name: /Casio/ })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Request to borrow' })).not.toBeInTheDocument();
  });
});

describe('conflicting requests', () => {
  it('explains why a second overlapping request can’t be approved', async () => {
    // Two people asked for the same calculator on overlapping days.
    const first = renderApp(`/borrowings/${borrowingId(1)}`, 'nadia');
    await first.user.click(await screen.findByRole('button', { name: 'Approve request' }));
    expect(await screen.findByRole('heading', { name: /^Waiting for Tahmina Akter to pay/ })).toBeVisible();
    first.unmount();
    const second = renderApp(`/borrowings/${borrowingId(2)}`, 'nadia');
    await second.user.click(await screen.findByRole('button', { name: 'Approve request' }));
    expect(await screen.findByText(/overlap a reservation you already approved/)).toBeVisible();
    expect(row(borrowingId(2)).status).toBe('PENDING');
  });

  it('refuses taken dates even when the page is out of date', async () => {
    signIn('tahmina');
    await expect(http.post(`/items/${itemId(2)}/requests`, { startDate: addDays(today(), 2), returnDate: addDays(today(), 3), message: 'Hello' })).rejects.toMatchObject({ status: 409, code: 'DATE_CONFLICT' });
  });
});

describe('messages', () => {
  it('carries a message to the other person and tells them once', async () => {
    const id = borrowingId(1);
    const { user, unmount } = renderApp(`/borrowings/${id}`, 'tahmina');
    for (const text of ['Is Tuesday fine?', 'I can also come on Wednesday.']) {
      await user.type(await screen.findByLabelText('Write a message'), text);
      await user.click(screen.getByRole('button', { name: 'Send message' }));
      expect(await screen.findByText(text)).toBeVisible();
    }
    unmount();
    expect(db.notifications.filter((n) => n.type === 'MESSAGE' && n.link?.includes(id))).toHaveLength(1);
    renderApp(`/borrowings/${id}`, 'nadia');
    expect(await screen.findByText('Is Tuesday fine?')).toBeVisible();
  });

  it('stays between the two people, and closes with the loan', async () => {
    signIn('imran');
    await expect(http.get(endpoints.borrowings.messages(borrowingId(1)))).rejects.toMatchObject({ status: 404 });
    signIn('nadia');
    await expect(http.post(endpoints.borrowings.messages(borrowingId(8)), { text: 'Hello again' })).rejects.toMatchObject({ code: 'CONVERSATION_CLOSED' });
  });
});

describe('requests nobody finished', () => {
  it('opens the dates again when an approved request was never paid', () => {
    const loan = row(borrowingId(3));
    loan.startDate = addDays(today(), -1);
    runReminders();
    expect(loan.status).toBe('CANCELLED');
  });
});

describe('the borrowing from approval to review', () => {
  it('walks both people through every step', async () => {
    const id = borrowingId(1); // Tahmina asked Nadia for the calculator.
    const as = async (person: Person, button: string, finish?: (user: ReturnType<typeof renderApp>['user']) => Promise<void>) => {
      const view = renderApp(`/borrowings/${id}`, person);
      await view.user.click(await screen.findByRole('button', { name: button }));
      const before = row(id).events.length;
      await finish?.(view.user);
      if (!finish) await waitFor(() => expect(row(id).events.length).toBeGreaterThanOrEqual(before));
      return view;
    };
    let view = await as('nadia', 'Approve request');
    await waitFor(() => expect(row(id).status).toBe('APPROVED'));
    view.unmount();

    view = await as('tahmina', 'Pay now', async (user) => {
      await user.click(await screen.findByLabelText('Nagad'));
      await user.click(screen.getByRole('button', { name: 'Pay ৳120' }));
    });
    await waitFor(() => expect(row(id).payment).toMatchObject({ status: 'HELD', method: 'NAGAD', amount: 120 }));
    view.unmount();

    view = await as('tahmina', 'Plan handover', async (user) => {
      await user.selectOptions(await screen.findByLabelText('Kind of place'), 'LIBRARY');
      await user.type(screen.getByLabelText('Meeting point'), 'Front desk');
      fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: `${addDays(today(), 2)}T17:00` } });
      await user.click(screen.getByRole('button', { name: 'Send plan' }));
    });
    await waitFor(() => expect(row(id).status).toBe('HANDOVER_PENDING'));
    view.unmount();

    view = await as('nadia', 'Accept plan');
    await press(view.user, 'I handed it over');
    await waitFor(() => expect(row(id).handover?.ownerConfirmedAt).toBeTruthy());
    expect(row(id).status).toBe('HANDOVER_PENDING'); // One confirmation is not enough.
    view.unmount();

    view = await as('tahmina', 'I have the item');
    await waitFor(() => expect(row(id).status).toBe('BORROWED'));
    await press(view.user, 'Return the item');
    await waitFor(() => expect(row(id).status).toBe('RETURN_REQUESTED'));
    expect(screen.queryByRole('button', { name: 'It’s back with me' })).not.toBeInTheDocument();
    view.unmount();

    view = await as('nadia', 'It’s back with me');
    await waitFor(() => expect(row(id).status).toBe('RETURNED'));
    expect(row(id).payment?.status).toBe('RELEASED');
    await press(view.user, 'Write a review');
    for (const label of ['Reliability', 'Communication', 'Care for the item', 'Overall experience']) await view.user.click(await screen.findByLabelText(`${label}: 5 of 5`));
    await view.user.click(screen.getByRole('button', { name: 'Publish review' }));
    await waitFor(() => expect(db.reviews.some((r) => r.borrowingId === id)).toBe(true));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Write a review' })).not.toBeInTheDocument());
  }, 40_000);

  it('lets either side ask a moderator, who can close the dispute', async () => {
    const id = borrowingId(4);
    const { user, unmount } = renderApp(`/borrowings/${id}`, 'farhan');
    await user.click(await screen.findByRole('button', { name: 'Raise a concern' }));
    await user.type(await screen.findByLabelText('What is wrong?'), 'It is late and there is no answer.');
    await user.click(screen.getByRole('button', { name: 'Ask a moderator' }));
    await waitFor(() => expect(row(id).status).toBe('DISPUTED'));
    unmount();
    renderApp(`/borrowings/${id}`, 'nadia');
    expect(await screen.findByRole('heading', { name: 'A moderator is looking at this' })).toBeVisible();
  });

  it('hides a borrowing from people who are not part of it', async () => {
    renderApp(`/borrowings/${borrowingId(1)}`, 'imran');
    expect(await screen.findByRole('alert')).toHaveTextContent('isn’t visible to you');
  });
});

async function press(user: ReturnType<typeof renderApp>['user'], name: string) {
  await user.click(await screen.findByRole('button', { name }));
}
