import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { renderApp } from '@/test/utils';

const community = async (name: string) => {
  const heading = await screen.findByRole('heading', { name });
  return within(heading.closest('article') as HTMLElement);
};

describe('community membership', () => {
  it('joins an open community at once', async () => {
    const { user } = renderApp('/communities', 'nadia');
    await user.type(await screen.findByLabelText('Search communities'), 'Road 5');
    const card = await community('Road 5 Area');
    await user.click(card.getByRole('button', { name: 'Join' }));
    expect(await (await community('Road 5 Area')).findByRole('button', { name: 'Leave' })).toBeVisible();
  });

  it('asks a moderator when approval is needed, and the moderator can approve', async () => {
    const first = renderApp('/communities', 'nadia');
    await first.user.type(await screen.findByLabelText('Search communities'), 'Sector 12');
    await first.user.click((await community('Sector 12')).getByRole('button', { name: 'Ask to join' }));
    await first.user.type(await screen.findByLabelText(/Message to the moderator/), 'My aunt lives there.');
    await first.user.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByRole('button', { name: 'Withdraw' })).toBeVisible();
    first.unmount();

    const second = renderApp('/moderation/memberships', 'farhan');
    const row = (await screen.findByText('My aunt lives there.')).closest('li') as HTMLElement;
    await second.user.click(within(row).getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(db.memberships.find((m) => m.message === 'My aunt lives there.')?.status).toBe('ACTIVE'));
  });

  it('sends a visitor to login before joining', async () => {
    const { user, path } = renderApp('/communities');
    await user.click((await community('Sector 7')).getByRole('button', { name: 'Join' }));
    await waitFor(() => expect(path()).toBe('/login'));
  });
});
