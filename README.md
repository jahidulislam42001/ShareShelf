# ShareShelf

Neighbours earn money by lending things they own, and save money by borrowing instead of buying. Owners set a price per day, and borrowers pay through the site, which holds the money until the item is returned.

**Current state: frontend only.** There is no backend in this repository yet. The app runs on a simulated API inside the browser, with fictional people and items. Every screen calls the REST contract in [docs/api-contract.md](docs/api-contract.md), so a real server can replace the simulation without changing the screens.

## Run it

Needs Node.js 22 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The **Demo data** button in the corner logs you in as a member, an area moderator or an administrator, shows the emails the app would have sent, and resets the data.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Automated tests (Vitest and Testing Library) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run build` | Type check and production build in `dist/` |

## Connect a real backend

Create `frontend/.env.local` with this line:

```
VITE_USE_MOCKS=false
```

Then start the app with the address of the server:

```bash
API_PROXY_TARGET=http://localhost:8080 npm run dev
```

The dev server then forwards `/api` and `/uploads` to that address. A production build leaves the simulation out completely unless `VITE_USE_MOCKS=true` is set when building.

## What is included

- Registration with area selection and age confirmation, email confirmation, login, password reset
- Communities based on real areas, with open joining or moderator approval
- Listings with photos, visibility by area, drafts, pausing and closed dates
- A price per day on every item, the full price before a request is sent, and what each person has earned and saved
- Payment through the site after approval, held until the return, with refunds, a balance, withdrawals and a history
- Search with area-first ordering, filters, sorting and pages
- Borrowing from request to review: approval, handover plan, both-sided confirmation, condition reports, return, disputes
- Notifications, saved items, public profiles, reviews, blocking and reporting
- Moderation for an area, and administration of users, areas, categories, statistics and the audit log
- Light and dark theme, phone to desktop layouts, keyboard and reduced-motion support

## Known limits

- Payments and withdrawals are simulated. No payment provider is connected, no real money moves, and the app never asks for card, wallet or bank details.
- Emails are not sent. Notifications and return reminders are simulated.
- The simulated server runs in the browser, so its permission checks are for demonstration. The real server must enforce every rule in [docs/business-rules.md](docs/business-rules.md).
- Uploaded photos stay in the browser’s storage and can fill it up. If that happens, changes last only until the page is reloaded.

## Documentation

- [Frontend architecture](docs/frontend-architecture.md)
- [API contract](docs/api-contract.md)
- [Business rules](docs/business-rules.md)
