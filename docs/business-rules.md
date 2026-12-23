# Business rules

The frontend gives early feedback on these rules. The server has to enforce all of them.

## Privacy
- People share an area, never an address. The interface asks for no home address or live location.
- Email and phone are never part of a public profile. Only administrators see an email.
- Handover places are public places. Only the two people involved see the plan.
- Verification and reset tokens are sent by email and never returned by the API.

## Accounts
- Members confirm that they are at least 18.
- An unconfirmed email can’t list items or send borrowing requests.
- A suspended account loses its session at once.

## Communities
- A community is a residential area or neighbourhood. Joining is open, or approved by a moderator.
- A member has one primary community and any number of additional ones.

## Listings
- Visibility is one of: own community, chosen nearby areas, entire city, chosen communities.
- Visitors see only items shared with the entire city.
- Up to 6 photos, JPEG, PNG or WebP, 5 MB each.

## Borrowing

| From | Step | Who | To |
| --- | --- | --- | --- |
| – | Request | Borrower | PENDING |
| PENDING | Approve / Decline | Owner | APPROVED / REJECTED |
| APPROVED | Suggest a handover | Either | HANDOVER_PENDING |
| HANDOVER_PENDING | Accept the plan | The other person | HANDOVER_PENDING |
| HANDOVER_PENDING | Confirm handing over | Owner | HANDOVER_PENDING |
| HANDOVER_PENDING | Confirm receiving | Borrower | BORROWED |
| BORROWED | Ask to return | Borrower | RETURN_REQUESTED |
| RETURN_REQUESTED | Confirm the return | Owner | RETURNED |
| PENDING, APPROVED, HANDOVER_PENDING | Cancel, until the owner hands the item over | Either (a pending request: borrower) | CANCELLED |
| HANDOVER_PENDING, BORROWED, RETURN_REQUESTED | Raise a concern | Either | DISPUTED |
| DISPUTED | Resolve | Moderator or administrator | RETURNED, BORROWED or CANCELLED |

- Dates include both ends. Approved dates can never overlap another approved borrowing or a closed period. The server must check this inside a transaction, on request and again on approval.
- An overdue item stays blocked until its return is confirmed.
- Condition reports are append-only.
- Each person can review the other once, after the return.

## Moderation
- Moderators act only in their assigned areas. Administrators act everywhere.
- Every decision on a report needs a note and stays in its history.
