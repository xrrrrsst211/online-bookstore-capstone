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

## 2026-12-02 subsequent verification update
The earlier same-key retry Not run row is historical. Student now reports browser LIKE and FTS search, receipt/inventory refresh, sold-out state, offline purchase and successful retry verified. These are student-reported results, not agent-observed screenshots. Actual sanitized capture files are still missing.
Automated tests/ui/purchase.test.tsx: 5/5 PASS under Node 22, covering insufficient-stock refresh callback, distinct idempotency conflict, offline retry, simulated committed-but-lost response and sold-out state. Mocks do not establish browser/D1 end-to-end results. Browser stale-stock 409/refetch, key conflict and committed-but-lost response remain unverified; do not relabel them PASS from component tests.
See [remediation](session2-remediation.md). Student should attach sanitized captures with date/tested revision and SQL proof, excluding request keys.

## Session 4 | 2026-12-09

Current source/CI baseline is `11d9b87`; the public deployment version was not independently established.

| Target | Action | Actual | Evidence / status |
|---|---|---|---|
| Public browser | Open catalog | Worker/D1 connected and 12 books shown | Observed 2026-12-09 02:09 UTC |
| Public browser | FTS5: SQL | One card: Learning SQL Step by Step | Observed 2026-12-09 02:09 UTC |
| Local Worker HTTP + D1 | Open detail, buy, replay, verify status | Book 1 stock 5→4, 201 receipt, 200 same receipt, Processed, sales 1 | Verified via API/SQL; not a browser rerun |
| Local Worker HTTP + D1 | Wishlist add, duplicate, other customer, remove | 201 / 409 / separate empty list / 204 | Verified via API/SQL |
| React automated | Loading, errors, stale responses, receipt/search/Wishlist | 18/18 jsdom tests | Component verification; HTTP mocked |
| Local full browser | Today’s student browser walk through receipt, inventory refresh and Wishlist | No new capture here | Not run; [prior dated evidence](session3-events-results.md#final-session-3-verification---2026-12-05) |
| Public AI + write guard | Semantic, grounded recommendation, 403 and 429 | Results recorded December 5 | Historical; not replayed on December 9 |

The cloud browser could not access this task's private loopback listener. Do not attach request keys, accounts, or developer console secrets when capturing student browser proof.

## Student browser verification - 2026-12-09

Environment: local Wrangler, port 8788.
Database state: .wrangler/session4-defense.

- Purchase of Database Fundamentals: PASS.
- Order ID: 1, Customer ID: 2.
- Quantity: 1, total: $25.00.
- Inventory decreased from 5 to 4.
- Order status: Processed.
- Event ID 1 published at 07:12:32 UTC.
- Event processed at 07:12:34 UTC.
- processed_events contains one record.
- sales_daily contains qty_sold = 1 for book ID 1.
- Wishlist: React in Practice successfully saved for Customer 1.
- Missing local AI dependencies: graceful unavailable message displayed.
- Actual remote Semantic Search and RAG evidence retained from December 5.
- No new remote AI invocations authorized for Session 4.

Student verified actual browser and SQL results.
