import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { http } from '@/shared/api/apiClient';
import type { BorrowingDetail, PublicProfile } from '@/shared/types/domain';
import { addDays, today } from '@/shared/lib/dates';
import { FreshText } from './components/FreshText';
import { borrowingId, itemId, renderApp, signIn, type Person } from '@/test/utils';

const person = (name: Person) => db.users.find((u) => u.email.startsWith(`${name}@`));
const identitySeenBy = async (viewer: Person, loan: number) => {
  signIn(viewer);
  return (await http.get<BorrowingDetail>(`/borrowings/${borrowingId(loan)}`)).borrowerIdentity;
};

describe('student ID checks', () => {
  it('takes a photo, then waits for an administrator', async () => {
    const rakib = person('rakib');
    if (rakib) rakib.emailVerified = true;
    const { user, container } = renderApp('/student-id', 'rakib');
    await screen.findByRole('heading', { name: 'Send a photo of your card' });
    await user.upload(container.querySelector('input[type=file]') as HTMLInputElement, new File(['x'], 'card.png', { type: 'image/png' }));
    await user.click(screen.getByRole('button', { name: 'Send for checking' }));
    expect(await screen.findByRole('heading', { name: 'We’re checking it' })).toBeVisible();
    expect(person('rakib')?.student?.status).toBe('PENDING');
  });

  it('lets an administrator verify a student and deletes the photo', async () => {
    const { user } = renderApp('/admin/student-ids', 'admin');
    const card = (await screen.findByRole('heading', { name: 'Ayesha Siddika' })).closest('li') as HTMLElement;
    await user.click(within(card).getByRole('button', { name: 'They match, verify' }));
    expect(await screen.findByRole('heading', { name: 'No IDs waiting' })).toBeVisible();
    expect(person('ayesha')?.student).toMatchObject({ status: 'VERIFIED', photoUrl: null });
  });

  it('keeps ID photos away from moderators', async () => {
    signIn('farhan');
    await expect(http.get('/admin/student-ids')).rejects.toMatchObject({ status: 403 });
  });

  it('stops unverified students from borrowing, on the page and on the server', async () => {
    renderApp(`/items/${itemId(2)}`, 'ayesha');
    expect(await screen.findByRole('heading', { name: 'Your student ID is being checked' })).toBeVisible();
    const before = db.borrowings.length;
    await expect(http.post(`/items/${itemId(2)}/requests`, { startDate: addDays(today(), 20), returnDate: addDays(today(), 21), message: 'May I borrow it for a day?' })).rejects.toMatchObject({ status: 403 });
    expect(db.borrowings).toHaveLength(before);
  });
});

describe('who sees a borrower’s student ID', () => {
  it('shows it to the owner once a loan is approved, and not before', async () => {
    expect(await identitySeenBy('nadia', 1)).toBeNull(); // Still a request.
    expect(await identitySeenBy('farhan', 3)).toMatchObject({ fullName: 'Nadia Rahman', studentId: '0119990001' });
  });

  it('hides it again after the loan', async () => {
    expect(await identitySeenBy('imran', 7)).toBeNull();
  });

  it('never puts it on a public profile', async () => {
    signIn('farhan');
    const profile = await http.get<PublicProfile>(`/users/${person('nadia')?.id}`);
    expect(profile.studentVerified).toBe(true);
    expect(JSON.stringify(profile)).not.toContain('0119990001');
  });

  it('shows the owner the card on the loan page', async () => {
    renderApp(`/borrowings/${borrowingId(3)}`, 'farhan');
    await waitFor(() => expect(screen.getByText('011 999 0001')).toBeVisible());
  });
});

describe('FreshText', () => {
  const lit = (root: HTMLElement) => [...root.querySelectorAll('.fresh')].map((e) => e.textContent);

  it('lights up only the characters that were just added', () => {
    const { container, rerender } = render(<FreshText text="Nad" />);
    expect(lit(container)).toEqual([]);
    rerender(<FreshText text="Nadi" />);
    rerender(<FreshText text="Nadia" />);
    expect(lit(container)).toEqual(['i', 'a']);
    rerender(<FreshText text="Nada" />);
    expect(lit(container)).toEqual(['a']);
    expect(container).toHaveTextContent('Nada');
  });

  it('lights up the whole value of a list when another one is chosen', () => {
    const { container, rerender } = render(<FreshText text="1st year" whole />);
    rerender(<FreshText text="2nd year" whole />);
    expect(lit(container).join('')).toBe('2nd year');
  });
});
