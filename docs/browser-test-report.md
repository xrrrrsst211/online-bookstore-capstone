# Browser Test Report

| Date | Local/remote target | AC | Action | API response / D1 proof | Screenshot path | Actual result |
|---|---|---|---|---|---|---|

Never expose request keys, secrets or private browser information.

## Session 2 - Browser Verification

Date: 2026-12-02
Environment: Local Worker and D1 (localhost:8787).

| Test | Expected result | Actual result | Status |
|---|---|---|---|
| FTS5 API search | Relevant books returned | Three database-related books returned | PASS |
| Invalid search mode | INVALID_INPUT error | Correct error returned | PASS |
| Purchase form | Customer and quantity selection | Form displayed correctly | PASS |
| Successful purchase | Order created | HTTP 201 Created | PASS |
| Inventory refresh | Stock decreases after purchase | Stock decreased from 4 to 3 | PASS |
| Purchase receipt | Server-generated order details | Order #4, quantity 1, total $32.00 | PASS |
| Sold out protection | Purchase disabled at stock 0 | Sold Out button disabled | PASS |
| UI same-key retry | No duplicate purchase | Not explicitly verified in browser | Not run |

Evidence: Student-captured browser and terminal screenshots.

All tests were performed locally using synthetic data.
No remote deployment was performed during this verification.
