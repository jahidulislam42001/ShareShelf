import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { DEMO_PASSWORD } from '@/mocks/seed';
import { renderApp } from '@/test/utils';

const newPassword = 'sunflower42';

type User = ReturnType<typeof renderApp>['user'];
async function fillIn(user: User, details: { name: string; studentId: string; email: string }) {
  await user.type(await screen.findByLabelText('Full name'), details.name);
  await user.type(screen.getByLabelText('Student ID'), details.studentId);
  await user.selectOptions(screen.getByLabelText('Academic year'), '1st year');
  await screen.findByRole('option', { name: 'Pharmacy' });
  await user.selectOptions(screen.getByLabelText('Department'), 'Pharmacy');
  await user.type(screen.getByLabelText('University email'), details.email);
  await user.type(screen.getByLabelText('Password'), newPassword);
  await user.type(screen.getByLabelText('Repeat password'), newPassword);
  await user.click(screen.getByRole('checkbox', { name: /current UIU student/ }));
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('registration', () => {
  it('explains every missing field and sends nothing', async () => {
    const before = db.users.length;
    const { user } = renderApp('/register');
    await user.click(await screen.findByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Enter your full name.')).toBeVisible();
    for (const message of ['Enter your student ID.', 'Choose your year.', 'Choose your department.', 'Enter your email.']) expect(screen.getByText(message)).toBeVisible();
    expect(screen.getByText('ShareShelf is for current UIU students aged 18 or over.')).toBeVisible();
    expect(db.users).toHaveLength(before);
  });

  it('accepts only university addresses', async () => {
    const before = db.users.length;
    const { user } = renderApp('/register');
    await fillIn(user, { name: 'Rumana Haque', studentId: '0719990099', email: 'rumana@notuiu.ac.bd' });
    expect(await screen.findByText('Use your university email. It ends in uiu.ac.bd.')).toBeVisible();
    expect(db.users).toHaveLength(before);
  });

  it('creates an account, asks for email confirmation, and lets the person in afterwards', async () => {
    const email = 'rhaque990099@bpharm.uiu.ac.bd';
    const created = () => db.users.find((u) => u.email === email);
    const { user, router } = renderApp('/register');
    await fillIn(user, { name: 'Rumana Haque', studentId: '0719990099', email });
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeVisible();
    expect(created()).toMatchObject({ role: 'MEMBER', emailVerified: false, student: { studentId: '0719990099', status: 'MISSING' } });

    const link = db.emails[0]?.link;
    if (!link) throw new Error('No confirmation email was sent');
    await router.navigate(link);
    await waitFor(() => expect(created()?.emailVerified).toBe(true));
  });

  it('shows the server’s message next to the field when the student ID is taken', async () => {
    const { user } = renderApp('/register');
    await fillIn(user, { name: 'Nadia Two', studentId: '0119990001', email: 'ntwo990001@bscse.uiu.ac.bd' });
    await waitFor(() => expect(screen.getByLabelText('Student ID')).toHaveAttribute('aria-invalid', 'true'));
  });
});

describe('asking for an admin account', () => {
  it('sends a request that waits for approval, and gives no access before', async () => {
    const { user, router } = renderApp('/register');
    await user.click(await screen.findByRole('button', { name: 'As admin' }));
    expect(screen.queryByLabelText('Student ID')).not.toBeInTheDocument();
    await user.type(await screen.findByLabelText('Full name'), 'Rumana Haque');
    await user.type(screen.getByLabelText('Position'), 'Lab assistant');
    await user.type(screen.getByLabelText('Why do you need admin access?'), 'I check IDs for our labs.');
    await user.type(screen.getByLabelText('Email'), 'rumana@example.com');
    await user.type(screen.getByLabelText('Password'), newPassword);
    await user.type(screen.getByLabelText('Repeat password'), newPassword);
    await user.click(screen.getByRole('button', { name: 'Ask for approval' }));
    expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeVisible();
    expect(db.users.some((u) => u.email === 'rumana@example.com')).toBe(false);

    await router.navigate(db.emails[0]?.link ?? '');
    expect(await screen.findByText(/An administrator reads your request next/)).toBeVisible();
    await router.navigate('/login?as=admin');
    await user.type(await screen.findByLabelText('Email'), 'rumana@example.com');
    await user.type(screen.getByLabelText('Password'), newPassword);
    await user.click(screen.getByRole('button', { name: 'Log in as admin' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('still has to approve');
  });
});

describe('login', () => {
  it('opens the admin dashboard for an admin', async () => {
    const { user, path } = renderApp('/login?as=admin');
    await user.type(await screen.findByLabelText('Email'), 'admin@example.test');
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in as admin' }));
    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeVisible();
    expect(path()).toBe('/admin');
  });

  it('refuses a student on the admin side', async () => {
    const { user } = renderApp('/login?as=admin');
    await user.type(await screen.findByLabelText('Email'), 'nadia@example.test');
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in as admin' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('isn’t an admin account');
  });

  it('returns the person to the page they asked for', async () => {
    const { user, path } = renderApp('/my-items');
    await user.type(await screen.findByLabelText('University email'), 'nadia@example.test');
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('heading', { name: 'My items' })).toBeVisible();
    expect(path()).toBe('/my-items');
  });

  it('rejects a wrong password and stays on the form', async () => {
    const { user, path } = renderApp('/login');
    await user.type(await screen.findByLabelText('University email'), 'nadia@example.test');
    await user.type(screen.getByLabelText('Password'), 'not-the-password1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(path()).toBe('/login');
  });

  it('logs out and closes the private pages', async () => {
    const { user, router, path } = renderApp('/dashboard', 'nadia');
    await user.click((await screen.findAllByRole('button', { name: 'Log out' }))[0] as HTMLElement);
    await waitFor(() => expect(path()).not.toBe('/dashboard'));
    await router.navigate('/dashboard');
    await waitFor(() => expect(path()).toBe('/login'));
  });
});
