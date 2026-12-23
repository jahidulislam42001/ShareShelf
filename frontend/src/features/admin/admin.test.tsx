import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { http } from '@/shared/api/apiClient';
import { renderApp, signIn } from '@/test/utils';

describe('administration', () => {
  it('adds an area inside another one', async () => {
    const { user } = renderApp('/admin/areas', 'admin');
    await user.click(await screen.findByRole('button', { name: 'Add an area inside Uttara' }));
    await user.type(await screen.findByLabelText('Name'), 'Sector 14');
    await user.click(screen.getByRole('button', { name: 'Save area' }));
    expect(await screen.findByRole('button', { name: 'Edit Sector 14' })).toBeVisible();
    expect(db.auditLogs.some((l) => l.detail.includes('Sector 14'))).toBe(true);
  });

  it('merges two areas and moves their listings', async () => {
    const { user } = renderApp('/admin/areas', 'admin');
    const from = db.areas.find((a) => a.name === 'Sector 12')?.id;
    const to = db.areas.find((a) => a.name === 'Sector 10')?.id ?? '';
    const moved = db.items.filter((i) => i.areaId === from).map((i) => i.id);
    expect(moved.length).toBeGreaterThan(0);
    await user.click(await screen.findByRole('button', { name: 'Merge Sector 12' }));
    await user.selectOptions(await screen.findByLabelText('Area to keep'), to);
    await user.click(screen.getByRole('button', { name: 'Merge areas' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Edit Sector 12' })).not.toBeInTheDocument());
    expect(db.items.filter((i) => moved.includes(i.id)).every((i) => i.areaId === to)).toBe(true);
  });

  it('suspends an account after confirmation, which ends its session', async () => {
    signIn('imran');
    const { user } = renderApp('/admin/users', 'admin');
    const entry = (await screen.findByRole('link', { name: 'Imran Hossain' })).closest('li') as HTMLElement;
    await user.click(within(entry).getByRole('button', { name: 'Suspend' }));
    await user.click(await screen.findByRole('button', { name: 'Suspend account' }));
    expect(await within(entry).findByRole('button', { name: 'Reactivate' })).toBeVisible();
    signIn('imran');
    await expect(http.get('/users/me')).rejects.toMatchObject({ status: 401 });
  });
});

describe('role checks in the simulated server', () => {
  it.each(['/admin/users', '/admin/statistics', '/admin/audit-logs'])('refuses %s to a member', async (path) => {
    signIn('nadia');
    await expect(http.get(path)).rejects.toMatchObject({ status: 403 });
  });
});
