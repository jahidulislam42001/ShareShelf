import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/utils';

const titles = () => screen.getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);

describe('search and filters', () => {
  it('finds items by text and keeps the search in the address', async () => {
    const { user, router } = renderApp('/browse');
    await screen.findByText(/^\d+ items$/);
    await user.type(screen.getByLabelText('Search items'), 'guitar');
    await waitFor(() => expect(titles()).toEqual(['Yamaha acoustic guitar']));
    expect(router.state.location.search).toContain('q=guitar');
  });

  it('puts the member’s own department first', async () => {
    renderApp('/browse', 'nadia');
    await screen.findByText(/^\d+ items$/);
    expect(within(screen.getAllByRole('article')[0] as HTMLElement).getByText(/Computer Science & Engineering, your department/)).toBeVisible();
  });

  it('filters by category and clears again', async () => {
    const { user } = renderApp('/browse');
    const all = (await screen.findByText(/^\d+ items$/)).textContent;
    await user.click(await screen.findByLabelText('Calculators'));
    expect(await screen.findByText('1 item')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText(all ?? '')).toBeVisible();
  });

  it('opens a filtered address directly and offers a way out of an empty result', async () => {
    const { user } = renderApp('/browse?q=submarine');
    expect(await screen.findByRole('heading', { name: 'Nothing here yet' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(await screen.findByText(/^\d+ items$/)).toBeVisible();
  });

  it('filters and sorts by price', async () => {
    const { user, router } = renderApp('/browse');
    await screen.findByText(/^\d+ items$/);
    await user.selectOptions(screen.getByLabelText('Price'), '50');
    await user.selectOptions(screen.getByLabelText('Sort by'), 'PRICE');
    await waitFor(() => {
      const prices = screen.getAllByText(/^৳\d+/).map((e) => parseInt((e.textContent ?? '').slice(1), 10));
      expect(Math.max(...prices)).toBeLessThanOrEqual(50);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });
    expect(router.state.location.search).toContain('max=50');
  });

  it('moves between pages', async () => {
    const { user, router } = renderApp('/browse');
    await screen.findByText(/^\d+ items$/);
    const first = titles();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(router.state.location.search).toContain('page=2'));
    await waitFor(() => expect(titles()).not.toEqual(first));
  });
});
