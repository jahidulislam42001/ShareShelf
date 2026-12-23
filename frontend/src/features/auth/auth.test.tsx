import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { DEMO_PASSWORD } from '@/mocks/seed';
import { renderApp } from '@/test/utils';

const newPassword = 'sunflower42';

describe('registration', () => {
  it('explains every missing field and sends nothing', async () => {
    const before = db.users.length;
    const { user } = renderApp('/register');
    await user.click(await screen.findByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Enter your full name.')).toBeVisible();
    expect(screen.getByText('Enter your email.')).toBeVisible();
    expect(screen.getByText('Choose the area you live in.')).toBeVisible();
    expect(screen.getByText('You must be at least 18 to use ShareShelf.')).toBeVisible();
    expect(db.users).toHaveLength(before);
  });

  it('creates an account, asks for email confirmation, and lets the person in afterwards', async () => {
    const { user, router } = renderApp('/register');
    await user.type(await screen.findByLabelText('Full name'), 'Rumana Haque');
    await user.type(screen.getByLabelText('Email'), 'rumana@example.test');
    await user.type(screen.getByLabelText('Password'), newPassword);
    await user.type(screen.getByLabelText('Repeat password'), newPassword);
    await user.selectOptions(await screen.findByLabelText('Country'), await screen.findByRole('option', { name: 'Bangladesh' }));
    await user.selectOptions(screen.getByLabelText('Division or state'), 'Dhaka Division');
    await user.selectOptions(screen.getByLabelText('City'), 'Dhaka');
    await user.selectOptions(screen.getByLabelText('Residential area'), 'Uttara');
    await user.selectOptions(screen.getByLabelText('Neighbourhood'), 'Sector 7');
    await user.click(screen.getByLabelText('I am at least 18 years old.'));
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeVisible();
    expect(db.users.find((u) => u.email === 'rumana@example.test')).toMatchObject({ role: 'MEMBER', emailVerified: false });

    const link = db.emails[0]?.link;
    if (!link) throw new Error('No confirmation email was sent');
    await router.navigate(link);
    await waitFor(() => expect(db.users.find((u) => u.email === 'rumana@example.test')?.emailVerified).toBe(true));
  });

  it('shows the server’s message next to the field when the email is taken', async () => {
    const { user } = renderApp('/register');
    await user.type(await screen.findByLabelText('Full name'), 'Nadia Two');
    await user.type(screen.getByLabelText('Email'), 'nadia@example.test');
    await user.type(screen.getByLabelText('Password'), newPassword);
    await user.type(screen.getByLabelText('Repeat password'), newPassword);
    await user.selectOptions(await screen.findByLabelText('Country'), await screen.findByRole('option', { name: 'Bangladesh' }));
    await user.selectOptions(screen.getByLabelText('Division or state'), 'Dhaka Division');
    await user.selectOptions(screen.getByLabelText('City'), 'Dhaka');
    await user.selectOptions(screen.getByLabelText('Residential area'), 'Uttara');
    await user.click(screen.getByLabelText('I am at least 18 years old.'));
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true'));
  });
});

describe('login', () => {
  it('returns the person to the page they asked for', async () => {
    const { user, path } = renderApp('/my-items');
    await user.type(await screen.findByLabelText('Email'), 'nadia@example.test');
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('heading', { name: 'My items' })).toBeVisible();
    expect(path()).toBe('/my-items');
  });

  it('rejects a wrong password and stays on the form', async () => {
    const { user, path } = renderApp('/login');
    await user.type(await screen.findByLabelText('Email'), 'nadia@example.test');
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
