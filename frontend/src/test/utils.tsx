import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router-dom';
import { App } from '@/app/App';
import { routes } from '@/app/router';
import { db } from '@/mocks';
import { addDays, parseLocalDate, today } from '@/shared/lib/dates';
import { tokenStore } from '@/shared/lib/tokenStore';

export type Person = 'nadia' | 'farhan' | 'admin' | 'tahmina' | 'imran' | 'sadia' | 'ayesha' | 'rakib';

/** Starts a session without going through the login form. */
export function signIn(person: Person): void {
  const user = db.users.find((u) => u.email === `${person}@example.test`);
  if (!user) throw new Error(`No test account for ${person}`);
  const token = `test-${person}`;
  db.sessions.push({ token, userId: user.id });
  tokenStore.set(token, false);
}

/** Renders the whole application at a path, with the simulated API behind it. */
export function renderApp(path: string, person?: Person) {
  if (person) signIn(person);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(<App router={router} />);
  return { ...view, router, user: userEvent.setup(), path: () => router.state.location.pathname };
}

const dayLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
/** Clicks a day in the availability calendar, turning the page when the day is in a later month. */
export async function pickDay(user: ReturnType<typeof userEvent.setup>, daysFromToday: number) {
  const day = parseLocalDate(addDays(today(), daysFromToday));
  const title = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(day);
  await screen.findByRole('button', { name: 'Next month' });
  for (let i = 0; i < 12 && !screen.queryByText(title); i++) await user.click(screen.getByRole('button', { name: 'Next month' }));
  await user.click(screen.getByRole('button', { name: dayLabel.format(day) }));
}
export const borrowingId = (n: number) => `00000006-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const itemId = (n: number) => `00000004-0000-4000-8000-${String(n).padStart(12, '0')}`;
