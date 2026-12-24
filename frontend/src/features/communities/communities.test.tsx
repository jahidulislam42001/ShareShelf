import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { renderApp } from '@/test/utils';

const community = async (name: string) => {
  const heading = await screen.findByRole('heading', { name });
  return within(heading.closest('article') as HTMLElement);
};

describe('group membership', () => {
  it('joins an open department at once', async () => {
    const { user } = renderApp('/communities', 'nadia');
    await user.type(await screen.findByLabelText('Search departments and clubs'), 'Economics');
    const card = await community('Economics');
    await user.click(card.getByRole('button', { name: 'Join' }));
    expect(await (await community('Economics')).findByRole('button', { name: 'Leave' })).toBeVisible();
  });

  it('asks a moderator when approval is needed, and the moderator can approve', async () => {
    const first = renderApp('/communities', 'nadia');
    await first.user.type(await screen.findByLabelText('Search departments and clubs'), 'Photography');
    await first.user.click((await community('Photography Club')).getByRole('button', { name: 'Ask to join' }));
    await first.user.type(await screen.findByLabelText(/Message to the moderator/), 'I take photos at every fest.');
    await first.user.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByRole('button', { name: 'Withdraw' })).toBeVisible();
    first.unmount();

    const second = renderApp('/moderation/memberships', 'farhan');
    const row = (await screen.findByText('I take photos at every fest.')).closest('li') as HTMLElement;
    await second.user.click(within(row).getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(db.memberships.find((m) => m.message === 'I take photos at every fest.')?.status).toBe('ACTIVE'));
  });

  it('sends a visitor to login before joining', async () => {
    const { user, path } = renderApp('/communities');
    await user.click((await community('Computer Science & Engineering')).getByRole('button', { name: 'Join' }));
    await waitFor(() => expect(path()).toBe('/login'));
  });
});
