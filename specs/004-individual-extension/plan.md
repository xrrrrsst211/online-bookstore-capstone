# Draft Plan: Book Wishlist
Status: Student-approved local implementation, 2026-12-05. [Spec](spec.md), [model/ERD](data-model.md).

## Technical context and gates
Reuse existing Worker/D1/React/Vitest, DB local-only and synthetic customers. No additional library/service.
Before any implementation: approve narrowed topic with instructor, ratify constitution, approve this
spec/model/API and detailed task breakdown, verify core-a, and place migration after FTS5. 001 approval
does not authorize 004. Current 001 Spec Kit selection is retained; use explicit directory for later 004 work.

## Proposed API
- GET /api/customers/:customerId/wishlist -> 200 {items:[{bookId,title,author,priceCents,stock,createdAt}]}; existing customer without items returns []; missing customer -> 404 CUSTOMER_NOT_FOUND.
- POST same path with {bookId} -> 201 saved item; duplicate -> 409 WISHLIST_ITEM_EXISTS; missing customer/book -> 404 CUSTOMER_NOT_FOUND / BOOK_NOT_FOUND, no row inserted.
- DELETE /api/customers/:customerId/wishlist/:bookId -> 204 for present/absent pair when customer exists; missing customer -> 404 CUSTOMER_NOT_FOUND.
- Positive safe integer ID validation -> 400 INVALID_INPUT. All mutations first enforce WRITES_ENABLED === "true", otherwise 403 WRITES_DISABLED with no D1 mutation. Standard {error:{code,message}}; unexpected errors -> 500 INTERNAL_ERROR without internals.
- Customer ID is a local synthetic selection, not an authorization credential. Do not expose real-user private lists publicly without a separate approved auth design.

## React interaction
BookCard/detail save action and Wishlist panel with Remove/detail links. Refetch on confirmed mutation,
customer switch and reload; pending lock, abort/ignore stale responses, accessible loading/error/empty/success.
Read price/stock from API hydration, never local-storage truth; saving/removing never changes inventory.

## Verification and future work sequence
1. Obtain the gates above and produce approved detailed tasks; no implementation checklist is marked done.
2. Create isolated fixture/constraint tests for AC-EXT-01..03, then approved post-FTS migration with table/index.
3. Implement prepared JOIN/insert/delete and error/guard routes; assert per-customer row counts directly.
4. Add React interaction and two normal + one boundary automated flow; verify real browser/API/SQL agreement.
5. Test writes disabled, invalid IDs, duplicates, FK failures, unchanged stock and cross-customer isolation;
run regression and record actual results. No deployment/commit/push within current authorization.

## Constitution check and exclusions
Proposed 3NF/key constraints, parameterization, local safety and evidence approach align with draft
constitution. Approval/core-a gates remain CLOSED. Price alerts/history and public accounts excluded.
All runtime/acceptance verification Not run; ERD is an authored diagram, not a tested schema.

## Finalized implementation decision — 2026-12-05
Student approved existing Wishlist proposal and local implementation. Earlier closed/draft gates are historical. Preserve AC-EXT-01/02/03 and API contracts above. Add 0004_wishlist.sql after existing 0003; never edit prior migrations. Use existing D1/React/Vitest, no new dependencies. Implement detailed tasks in tasks.md before verification.
Access boundary: synthetic local demo only, explicit WISHLIST_LOCAL_DEMO=true binding AND loopback URL; otherwise 403 FORBIDDEN for all Wishlist reads/writes. Never treat customerId as authentication. Mutations first retain WRITES_ENABLED guard, reject cross-origin browser mutations; lists use no-store. Public dev/demo configs disable Wishlist entirely. Public per-user authentication is not designed or claimed. Loopback is not an isolation boundary against local machine users; only synthetic data permitted.
UI uses a customer selector (synthetic IDs 1/2), save from selected book detail, persisted Wishlist panel with remove/detail, reload/retry, pending and stale/abort guards. SQL scopes every read/delete by customer; duplicate insert uses ON CONFLICT(customer_id,book_id) DO NOTHING + RETURNING to return 409 without timestamp reset.
Course compatibility: section 4.2 requires entity/relation, migration, API, visible UI, two normal plus one boundary automated test; these are retained. Course sample topic also includes Price Alert/history. Narrower Book Wishlist requires instructor topic approval, not established by student approval. No price-alert implementation or instructor acceptance is fabricated; retain this assessment blocker separately from local implementation.
