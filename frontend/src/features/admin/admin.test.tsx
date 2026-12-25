import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { http } from '@/shared/api/apiClient';
import { endpoints } from '@/shared/api/endpoints';
import { borrowingId, itemId, renderApp, signIn } from '@/test/utils';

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

describe('admin accounts', () => {
  const mahin = () => db.users.find((u) => u.email === 'mahin@example.test');

  it('gives access only after an administrator approves the request', async () => {
    const { user } = renderApp('/admin/admins', 'admin');
    expect(await screen.findByRole('heading', { name: 'Mahin Sarker' })).toBeVisible();
    expect(mahin()).toBeUndefined();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await user.click(await screen.findByRole('button', { name: 'Approve admin' }));
    await waitFor(() => expect(mahin()).toMatchObject({ role: 'ADMIN', student: null }));
    expect(await screen.findByText('No requests waiting')).toBeVisible();
  });

  it('declines with a reason and creates no account', async () => {
    const { user } = renderApp('/admin/admins', 'admin');
    await user.click(await screen.findByRole('button', { name: 'Decline' }));
    await user.type(await screen.findByLabelText('Reason'), 'We don’t know you yet.');
    await user.click(screen.getByRole('button', { name: 'Decline request' }));
    await waitFor(() => expect(db.adminRequests[0]?.status).toBe('REJECTED'));
    expect(mahin()).toBeUndefined();
  });

  it('keeps admins out of the student pages and menu', async () => {
    const { path } = renderApp('/dashboard', 'admin');
    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeVisible();
    expect(path()).toBe('/admin');
    expect(screen.queryByRole('link', { name: 'My items' })).not.toBeInTheDocument();
  });
});

describe('looking after listings', () => {
  it('takes a listing off the site and puts it back paused', async () => {
    const { user } = renderApp(`/items/${itemId(3)}`, 'admin');
    await user.click(await screen.findByRole('button', { name: 'Take down' }));
    await user.type(await screen.findByLabelText('Reason'), 'The photo is of another item.');
    await user.click(screen.getByRole('button', { name: 'Take down listing' }));
    expect(await screen.findByRole('button', { name: 'Put back' })).toBeVisible();
    signIn('tahmina');
    await expect(http.get(`/items/${itemId(3)}`)).rejects.toMatchObject({ status: 404 });
    signIn('admin');
    await http.post(endpoints.moderation.restore(itemId(3)));
    expect(db.items.find((i) => i.id === itemId(3))).toMatchObject({ status: 'PAUSED', removalReason: null });
  });

  it('hides the listings of a suspended owner', async () => {
    const owner = db.users.find((u) => u.id === db.items.find((i) => i.id === itemId(3))?.ownerId);
    if (owner) owner.status = 'SUSPENDED';
    signIn('tahmina');
    await expect(http.get(`/items/${itemId(3)}`)).rejects.toMatchObject({ status: 404 });
  });
});

describe('fair decisions', () => {
  it('never lets a moderator decide on a report about themselves', async () => {
    signIn('imran');
    const farhan = db.users.find((u) => u.email === 'farhan@example.test')?.id;
    await http.post(endpoints.reports.create, { targetType: 'USER', targetId: farhan, category: 'HARASSMENT', description: 'Rude messages about a late return.' });
    const report = db.reports.at(-1)?.id ?? '';
    signIn('farhan');
    await expect(http.get(endpoints.moderation.report(report))).rejects.toMatchObject({ status: 404 });
    signIn('admin');
    await expect(http.get(endpoints.moderation.report(report))).resolves.toMatchObject({ id: report });
  });

  it('counts what waits for each person', async () => {
    signIn('admin');
    expect(await http.get(endpoints.moderation.queue)).toMatchObject({ adminRequests: 1, disputes: 1 });
    await http.post(endpoints.moderation.resolveDispute(borrowingId(11)), { outcome: 'RETURNED', note: 'Settled between them.' });
    expect(await http.get(endpoints.moderation.queue)).toMatchObject({ disputes: 0 });
  });
});

describe('role checks in the simulated server', () => {
  it.each(['/admin/users', '/admin/statistics', '/admin/audit-logs', '/admin/requests', '/admin/items', '/admin/queue'])('refuses %s to a member', async (path) => {
    signIn('nadia');
    await expect(http.get(path)).rejects.toMatchObject({ status: 403 });
  });
});
