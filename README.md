# ShareShelf

Students of United International University (UIU) earn money by lending things they own, and save money by borrowing instead of buying. Every member's student ID is checked first, so an owner knows who has their item. Owners set a price per day, and borrowers pay through the site, which holds the money until the item is returned.

**Current state: frontend only.** There is no backend in this repository yet. The app runs on a simulated API inside the browser, with fictional people and items. Every screen calls the REST contract in [docs/api-contract.md](docs/api-contract.md), so a real server can replace the simulation without changing the screens.

ShareShelf is an independent project. It is not run or endorsed by United International University.

## Run it

Needs Node.js 22 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The **Demo data** button in the corner logs you in as a student, a student moderator or an administrator, shows the emails the app would have sent, and resets the data.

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

- Registration with a university email, student ID and department, email confirmation, login, password reset
- A separate admin side on the login and sign-up pages, where new admins need the approval of an existing one
- Student ID checks by an administrator before anyone lends or borrows
- Departments and clubs, with open joining or moderator approval
- Listings with photos, visibility by department or club, drafts, pausing and closed dates
- A price per day on every item, the full price before a request is sent, and what each person has earned and saved
- Payment through the site after approval, held until the return, with refunds, a balance, withdrawals and a history
- Optional refundable deposits, which a moderator can divide after damage
- Messages between borrower and owner on each borrowing
- Search with department-first ordering, filters, sorting and pages
- Borrowing from request to review: approval, handover plan, both-sided confirmation, condition reports, return, disputes
- Notifications, saved items, public profiles, reviews, blocking and reporting
- Moderation for a department or club, and administration of student IDs, admin accounts, users, listings, groups, categories, statistics and the audit log
- Light, dark and system theme, phone to desktop layouts, keyboard and reduced-motion support

## Known limits

- Payments and withdrawals are simulated. No payment provider is connected, no real money moves, and the app never asks for card, wallet or bank details.
- Emails are not sent. Notifications and return reminders are simulated.
- The simulated server runs in the browser, so its permission checks are for demonstration. The real server must enforce every rule in [docs/business-rules.md](docs/business-rules.md).
- Don't upload a real student ID to the demo. A real server needs private storage for these photos.
- The university, its email domain and its ID format are settings in `frontend/src/shared/config/university.ts`. The departments and clubs in the demo are sample data.
- Uploaded photos stay in the browser’s storage and can fill it up. If that happens, changes last only until the page is reloaded.

## Documentation

- [Frontend architecture](docs/frontend-architecture.md)
- [API contract](docs/api-contract.md)
- [Business rules](docs/business-rules.md)
