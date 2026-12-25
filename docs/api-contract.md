# API contract

Base path: `/api/v1`. This is what the frontend calls today, answered by the simulated backend until a server exists. Exact fields are in `frontend/src/shared/types/domain.ts` and in each feature's `api` file.

## Conventions

- Success: `{ "data": ... }`
- Error: `{ "status": 409, "code": "DATE_CONFLICT", "message": "...", "fieldErrors": [{ "field": "title", "message": "..." }] }`. The message is shown to people, so it must be readable.
- Pages: `page` (from 0) and `size` in the query. The answer is `{ content, page, size, totalElements, totalPages }`.
- Instants are ISO 8601 in UTC. Calendar dates are `YYYY-MM-DD`.
- Login returns `accessToken`, sent back as `Authorization: Bearer <token>`.
- Images are `multipart/form-data` with one or more `images` parts.
- 401 ends the session, 403 means no permission, 404 also covers things the person may not see, 409 is a rule conflict, 422 is invalid input.

Endpoints marked * were added while building the frontend and are not in the original brief.

## Accounts
| Method and path | Purpose |
| --- | --- |
| POST `/auth/register` | `fullName`, `studentId`, `academicYear`, `departmentId`, `email`, `password`, `studentConfirmed` |
| POST `/auth/login`, `/auth/logout` | Session. `asAdmin: true` refuses accounts that aren't administrators, with the code NOT_ADMIN. A request for an admin account that is still open or declined answers ADMIN_PENDING or ADMIN_DECLINED |
| POST `/auth/admin-requests`* | Ask for an admin account: `fullName`, `email`, `position`, `reason`, `password` |
| GET `/auth/me` | The signed-in person |
| POST `/auth/verify-email`, `/auth/resend-verification`* | Email confirmation. The answer has `admin`, true for a request for an admin account |
| POST `/auth/forgot-password`, `/auth/reset-password` | Password reset |
| GET, PATCH `/users/me` | Own profile |
| POST `/users/me/avatar`*, PUT `/users/me/password`*, GET `/users/me/blocks`* | Photo, password, blocked people |
| POST `/users/me/student-id`* | One photo of the student ID card, as `images`. Starts a check |
| GET `/users/{id}`, `/users/{id}/reviews`, `/users/{id}/items`* | Public profile |
| POST, DELETE `/users/{id}/block`* | Block and unblock |

`CurrentUser.student` holds the ID number, department, year and `status` (MISSING, PENDING, VERIFIED, REJECTED), or null for admin accounts. A public profile carries only `studentVerified`, `department` and `academicYear`.

## Departments and clubs
| Method and path | Purpose |
| --- | --- |
| GET `/areas`, `/areas/{id}`, `/areas/{id}/children`, `/areas/{id}/neighbors` | The university and its groups. `type` is UNIVERSITY, DEPARTMENT or CLUB |
| GET `/communities` (`q`, `areaId`, `nearby`), `/communities/{id}`, `/communities/{id}/members` | Find departments and clubs |
| POST `/communities/{id}/join`, `/communities/{id}/membership-requests` | Join, or ask to |
| DELETE `/communities/{id}/leave`*, PUT `/communities/{id}/primary`* | Leave, make main group |

A department or club is called a community in the paths. A community and its area share the same id.

## Items
| Method and path | Purpose |
| --- | --- |
| GET `/categories` | Active categories |
| GET `/search/items` | `q`, `categoryId` and `condition` (both repeatable), `areaId`, `available`, `maxPrice`*, `scope` (ALL, NEARBY, PRIMARY), `sort` (NEAREST, NEWEST, POPULAR, PRICE) |
| GET, POST `/items`; GET, PATCH, DELETE `/items/{id}` | Listings. DELETE archives |
| GET `/items/mine`* | Own listings, by `status`, each with `earned` |
| POST `/items/{id}/images`, DELETE `/items/{id}/images/{imageId}`* | Photos |
| GET `/items/{id}/availability` | Longest loan and blocked periods |
| POST `/items/{id}/unavailable-periods`*, DELETE `/items/{id}/unavailable-periods/{periodId}`* | Owner's closed dates |
| GET `/saved-items`; POST, DELETE `/saved-items/{itemId}` | Saved items |

An item's `visibility` is GROUP, SELECTED_GROUPS or UNIVERSITY.

Items carry `pricePerDay`, `deposit` (0 for none) and `purchasePrice` (or null). A listing that was taken down has the status REMOVED and a `removalReason`. Borrowings carry `pricePerDay` and `deposit`, fixed when the request is sent, `totalPrice`, and `payment` (null until paid). Amounts are whole taka.

## Borrowing
| Method and path | Purpose |
| --- | --- |
| POST `/items/{id}/requests` | Ask to borrow |
| GET `/borrowings/incoming`, `/borrowings/outgoing` | Lists, by `group` (ACTIVE, PAST) |
| GET `/borrowings/{id}` | One borrowing with its history |
| POST `/borrowings/{id}/approve`, `/reject`, `/cancel` | Decide |
| POST `/borrowings/{id}/handover`, `/accept-handover`*, `/confirm-handover`*, `/confirm-receipt`* | Plan and confirm the handover |
| POST `/borrowings/{id}/request-return`, `/confirm-return`, `/dispute` | Return, or raise a concern |
| GET, POST `/borrowings/{id}/condition-reports`; POST `/borrowings/{id}/condition-reports/{reportId}/images`* | Condition |
| GET, POST `/borrowings/{id}/messages`* | The conversation, oldest first. POST takes `text` |
| POST `/borrowings/{id}/reviews` | Review |

`borrowerIdentity` on a borrowing has the borrower's name, student ID, department and year. The server fills it only for the owner while a loan is approved or running, and for moderators during a dispute. Otherwise it is null.

## Payments
| Method and path | Purpose |
| --- | --- |
| POST `/borrowings/{id}/pay`* | `method` (BKASH, NAGAD, CARD). Answers `{ redirectUrl }`, the provider's page to open, or null when the payment is already complete, as in the simulation |
| GET `/payments/summary`* | `earned`, `held`, `balance`, `spent`, `saved`, `deposits` (own deposits on hold) |
| GET `/payments`* | History, one line per payment, refund, held amount, earning, returned deposit, compensation or withdrawal |
| POST `/payments/withdrawals`* | Withdraws the balance, with `method` (BKASH, NAGAD, BANK) |

`payment` has `method`, `status` (HELD, RELEASED, REFUNDED), `amount` (the rent), `deposit`, `depositKept` (what the owner got of it), `paidAt` and `settledAt`. The server also needs a webhook for the provider's confirmation, which the frontend doesn't call.

## Notifications and reports
| Method and path | Purpose |
| --- | --- |
| GET `/notifications` (`unread`), `/notifications/unread-count`* | Read |
| PATCH `/notifications/{id}/read`, `/notifications/read-all` | Mark as read |
| POST `/reports`, GET `/reports/mine`* | Report, and follow own reports |

## Moderators and administrators
| Method and path | Role |
| --- | --- |
| GET `/admin/reports`; GET, PATCH `/admin/reports/{id}`* | Both |
| GET `/admin/disputes`*, POST `/admin/disputes/{id}/resolve` | Both. `outcome`, `note`, and `keepDeposit` for the outcome RETURNED |
| GET `/admin/queue`* | Both. How many reports, disputes, club requests, student IDs and admin requests wait for this person |
| POST `/admin/items/{id}/take-down`*, `/admin/items/{id}/restore`* | Both. Taking down needs a `reason` |
| GET `/admin/items`* | Administrator. All listings, by `q` and `status` |
| GET `/admin/requests`*, PATCH `/admin/requests/{id}`* | Administrator. `status` APPROVED or REJECTED, with a `reason` for a rejection |
| GET `/admin/membership-requests`*, PATCH `/admin/membership-requests/{id}`* | Both |
| GET `/admin/statistics`, `/admin/users`, `/admin/audit-logs`* | Administrator |
| PATCH `/admin/users/{id}/status`, `/admin/users/{id}/role`* | Administrator |
| GET `/admin/student-ids`*, PATCH `/admin/student-ids/{userId}`* | Administrator. `status` VERIFIED or REJECTED, with a `reason` for a rejection. Deletes the photo |
| GET, POST `/admin/areas`; PATCH `/admin/areas/{id}` | Administrator |
| PUT `/admin/areas/{id}/neighbors`*, POST `/admin/areas/{id}/merge`* | Administrator |
| GET, POST `/admin/categories`*, PATCH `/admin/categories/{id}`* | Administrator |
