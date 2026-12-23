import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { renderApp } from '@/test/utils';

describe('route protection', () => {
  it.each(['/dashboard', '/items/new', '/borrowings', '/moderation', '/admin/users'])('sends a visitor from %s to login', async (route) => {
    const { path } = renderApp(route);
    await waitFor(() => expect(path()).toBe('/login'));
  });

  it('lets a visitor browse', async () => {
    renderApp('/browse');
    expect(await screen.findByRole('heading', { name: 'Browse items' })).toBeVisible();
    expect(await screen.findByText(/^\d+ items$/)).toBeVisible();
  });

  it.each([['/moderation', 'nadia'], ['/admin', 'nadia'], ['/admin', 'farhan']] as const)('keeps %s closed to %s', async (route, person) => {
    renderApp(route, person);
    expect(await screen.findByRole('heading', { name: 'You don’t have access to this page' })).toBeVisible();
  });

  it('opens staff pages to the right role', async () => {
    renderApp('/moderation', 'farhan');
    expect(await screen.findByRole('heading', { name: 'Moderation' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
  });

  it('signs a person out when the server ends their session', async () => {
    const { router, path } = renderApp('/dashboard', 'nadia');
    await screen.findByRole('heading', { name: /Hello/ });
    db.sessions.length = 0;
    await router.navigate('/my-items');
    await waitFor(() => expect(path()).toBe('/login'));
  });

  it('shows a not found page for an unknown address', async () => {
    renderApp('/nothing-here');
    expect(await screen.findByRole('heading', { name: 'This page isn’t on the shelf' })).toBeVisible();
  });
});
