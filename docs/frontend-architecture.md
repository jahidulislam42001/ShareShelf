# Frontend architecture

React, TypeScript (strict), Vite, React Router, TanStack Query, Axios, React Hook Form, Zod and Tailwind CSS.

```
frontend/src
  app/        routes, guards, layouts, providers
  features/   one folder per module: api, hooks, schemas, components, pages
  shared/     API client, types, UI components, hooks, date and label helpers
  mocks/      the simulated backend (development and demo only)
  test/       test setup and helpers
```

## How a screen gets its data

1. A page calls a hook from its feature, such as `useBorrowing(id)`.
2. The hook uses TanStack Query with a key from `shared/api/queryKeys.ts`.
3. The feature's `api` file calls `http` with a path from `shared/api/endpoints.ts`.
4. `QueryView` draws the loading, error or loaded state.

Mutations go through `useApiMutation`, which refreshes the affected queries and shows the result. Errors always arrive as an `ApiError` with a stable `code`, a readable message and optional field errors, which forms show beside the field.

## Sessions and roles

The token is kept for the browser tab, or longer when the person chooses “Remember me”. A 401 ends the session everywhere and clears cached data. `RequireAuth` and `RequireRole` decide which pages open. `StudentsOnly` sends admins without a student ID to the admin dashboard. They are a convenience only: the server must check every request.

## The simulated backend

`src/mocks` replaces the Axios adapter, so the rest of the app cannot tell the difference. `main.tsx` is the only application file that loads it, and only when `VITE_USE_MOCKS=true`. Data is stored in the browser under `shareshelf.mockdb.v5`.

## Borrowing steps

`features/borrowing/lib/nextStep.ts` is the single place that decides what each person can do at each status. The page only draws its answer.

## Styling

Colours, fonts and illustration tones are CSS variables in `styles/index.css`, with a second set for the dark theme. Items without a photo get a drawing chosen by category. The typeface is Quicksand. The student card uses Arial with a Caveat signature, like a printed card. The orange itself (`brand`) is for large text, icons and lines, `accent` is the darker step for small text, and `cta` fills buttons. `shared/components/Scene.tsx` draws the UIU campus used in the hero, page headers, login and footer. Its moving parts (students, lights, trees, birds) are in `SceneLife.tsx`. They stop while the scene is off the screen, and for people who turned animations off on their device.

The university's name, email domain and ID format are in `shared/config/university.ts`. Checking student IDs is in `features/student`.

Prices are formatted in `shared/lib/money.ts`. Everything about paying is in `features/payments`: checkout, the payment card on a borrowing, the balance page and withdrawals.

## Tests

Tests render the whole application at a path with the simulated backend behind it, then act as a person would. They cover registration, student ID checks, who can see an ID, login, route protection, roles, form checks, memberships, listings, search, borrowing from request to review, date conflicts, messages, deposits, admin accounts, administration and API errors.
