import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { http } from '@/shared/api/apiClient';
import { renderApp, signIn } from '@/test/utils';

describe('administration', () => {
  it('adds a club to the university', async () => {
    const { user } = renderApp('/admin/areas', 'admin');
    await user.click(await screen.findByRole('button', { name: 'Add a department or club to United International University' }));
    await user.type(await screen.findByLabelText('Name'), 'Robotics Club');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Edit Robotics Club' })).toBeVisible();
    expect(db.auditLogs.some((l) => l.detail.includes('Robotics Club'))).toBe(true);
  });

  it('merges two departments and moves their listings', async () => {
    const { user } = renderApp('/admin/areas', 'admin');
    const from = db.areas.find((a) => a.name === 'Civil Engineering')?.id;
    const to = db.areas.find((a) => a.name === 'Electrical & Electronic Engineering')?.id ?? '';
    const moved = db.items.filter((i) => i.areaId === from).map((i) => i.id);
    expect(moved.length).toBeGreaterThan(0);
    await user.click(await screen.findByRole('button', { name: 'Merge Civil Engineering' }));
    await user.selectOptions(await screen.findByLabelText('Keep'), to);
    await user.click(screen.getByRole('button', { name: 'Merge' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Edit Civil Engineering' })).not.toBeInTheDocument());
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
