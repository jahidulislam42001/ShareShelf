# Business rules

The frontend gives early feedback on these rules. The server has to enforce all of them.

## Privacy
- People share a department or club, never an address. The interface asks for no home address or live location.
- Email and phone are never part of a public profile. Only administrators see an email.
- A public profile says whether the student is verified, with the department and year. It never shows the ID number.
- The owner sees the borrower's name, student ID, department and year from approval until the loan ends. Moderators see them only during a dispute. The borrower agrees to this when signing up.
- Only administrators see the photo of an ID card. It is kept in private storage and deleted once they decide.
- Handover places are places on campus. Only the two people involved see the plan.
- Verification and reset tokens are sent by email and never returned by the API.

## Accounts
- Students sign up with a university email, a student ID number that nobody else uses, a department and a year. They confirm that they are current students and at least 18.
- A student sends a photo of their ID card. An administrator compares it with the account and verifies it, or declines it with a reason. After a decline the student can send a new photo.
- The name can't be changed while the ID is being checked or once it is verified.
- Someone without a confirmed email and a verified student ID can’t list items or send borrowing requests.
- A suspended account loses its session at once, and its listings are hidden until it is active again.
- Anyone can ask for an admin account, with any email address, a position and a reason. They confirm the email, and an existing administrator approves or declines. No account exists before that, and the answer goes out by email.
- The first administrator has to be created on the server.
- An admin without a student ID can look around, but can't list, borrow, save items or join groups.
- The admin side of the login page refuses accounts that aren't administrators. Moderators are students and log in as students.

## Departments and clubs
- A group is a department or a club of the university. In the API they are called communities. Joining is open, or approved by a moderator.
- A member has one main group, at first their department, and any number of additional ones.

## Listings
- Visibility is one of: one group, chosen groups, everyone at the university.
- Visitors see only items shared with the whole university.
- A moderator of the group or an administrator can take a listing down, with a reason that the owner sees. The owner can't change or relist it. Loans that already started go on. Putting it back leaves it paused.
- Up to 6 photos, JPEG, PNG or WebP, 5 MB each.

## Prices
- The owner sets a price per day, a whole number of taka from 1 to 100,000. The price of a new one is optional and only shown to compare.
- The owner can ask for a refundable deposit, from 0 to 50,000 taka, and never more than the price of a new one when that is given.
- The total is the price per day times the number of days, counting the first and the last day.
- A request keeps the price and deposit it was sent with, even if the owner changes the listing later.
- Money saved is the price of a new one minus what was paid, for items the borrower received and that have that price.

## Payments
- The borrower pays the full total and the deposit through the site after the owner approves. The handover can't be planned before that.
- The site holds the money for the whole loan. The rent is released to the owner's balance, and the deposit goes back to the borrower, when the owner confirms the return.
- When a moderator closes a dispute as returned, they decide how much of the deposit goes to the owner for damage or loss. The borrower gets the rest back.
- A cancelled loan is refunded in full, with the deposit, whoever cancels it, also when a moderator cancels it after a dispute.
- Owners withdraw their whole balance to bKash, Nagad or a bank account.
- There is no site fee.
- Card, wallet and bank details are entered only on the payment provider's own page. The site never receives or stores them.
- The server trusts only the provider's own confirmation, never the browser, and handles each confirmation once.

## Borrowing

| From | Step | Who | To |
| --- | --- | --- | --- |
| – | Request | Borrower | PENDING |
| PENDING | Approve / Decline | Owner | APPROVED / REJECTED |
| APPROVED | Pay | Borrower | APPROVED, with a payment on hold |
| APPROVED, once paid | Suggest a handover | Either | HANDOVER_PENDING |
| HANDOVER_PENDING | Accept the plan | The other person | HANDOVER_PENDING |
| HANDOVER_PENDING | Confirm handing over | Owner | HANDOVER_PENDING |
| HANDOVER_PENDING | Confirm receiving | Borrower | BORROWED |
| BORROWED | Ask to return | Borrower | RETURN_REQUESTED |
| RETURN_REQUESTED | Confirm the return | Owner | RETURNED |
| PENDING, APPROVED, HANDOVER_PENDING | Cancel, until the owner hands the item over | Either (a pending request: borrower) | CANCELLED |
| HANDOVER_PENDING, BORROWED, RETURN_REQUESTED | Raise a concern | Either | DISPUTED |
| DISPUTED | Resolve | Moderator or administrator | RETURNED, BORROWED or CANCELLED |

- Dates include both ends. Approved dates can never overlap another approved borrowing or a closed period. The server must check this inside a transaction, on request and again on approval.
- A request that is still unanswered or unpaid after its first day ends by itself, so its dates open again.
- An overdue item stays blocked until its return is confirmed.
- Condition reports are append-only.
- The borrower and the owner can write to each other from the request until the loan ends. Moderators read the conversation only during a dispute. One unread notification per conversation is enough.
- Each person can review the other once, after the return.

## Moderation
- Moderators act only in their assigned departments and clubs. Administrators act everywhere.
- Nobody decides on a report about themselves, on their own report, or on a dispute they are part of.
- Reports, disputes and club requests in a group without a moderator go to the administrators.
- Every decision on a report needs a note and stays in its history.
