
# Feature Specification — Session 2

## FTS5, Atomic Purchase, Inventory and Outbox

- Feature: 002-purchase
- Branch: feature/002-purchase
- Status: Approved
- Date: 2026-12-02
- Project: Online Bookstore

## 1. Objective

Extend the existing Session 1 bookstore with full-text search,
atomic purchase transactions, inventory protection, idempotency
and transactional outbox functionality.

Preserve the existing catalog, book details and SQL keyword search.

## 2. Baseline

The Session 1 application has been verified:

- TypeScript typecheck: PASS
- Build: PASS
- Unit tests: 1/1 PASS
- UI tests: 2/2 PASS
- Integration tests: 4/4 PASS
- Local D1 database: operational
- Catalog: 12 books
- Customers: demo-a and demo-b

Integration tests require Node.js 22.

## 3. Functional Requirements

- FR-01: Add FTS5 search for book titles and authors.
- FR-02: Synchronize the FTS5 index using SQL triggers.
- FR-03: Preserve the existing LIKE search and whitespace handling.
- FR-04: Implement POST /api/orders.
- FR-05: Validate customer ID, book ID, quantity and request key.
- FR-06: Execute purchase operations using an atomic D1 batch.
- FR-07: Prevent negative inventory and incomplete orders.
- FR-08: Prevent duplicate purchases using unique request keys.
- FR-09: Preserve the purchase-time price in order_items.
- FR-10: Create one order.created event for each successful order.
- FR-11: Add a React purchase form and order receipt.
- FR-12: Refresh inventory after successful purchases.
- FR-13: Preserve request keys during uncertain retries.
- FR-14: Return structured API errors.
- FR-15: Allow writes only when WRITES_ENABLED is exactly true.

## 4. Acceptance Criteria

### AC-ORDER-01

Given a book with stock 5, purchasing one copy creates
one order and one order item and reduces stock to 4.

### AC-ORDER-02

Purchasing a book with insufficient inventory returns
HTTP 409 and does not change the database.

### AC-ORDER-03

Two concurrent purchases of the final available copy
produce exactly one successful purchase.

Final stock must be zero.

### AC-ORDER-04

Repeating the same request key and payload returns
the existing receipt without reducing inventory again.

Using the same key with a different payload returns
HTTP 409.

### AC-ORDER-05

Every successful order creates exactly one
order.created outbox event.

### AC-ORDER-06

A rejected purchase leaves no partial orders,
order items or outbox events.

### AC-ORDER-07

Invalid customer IDs, book IDs and quantities
are rejected without database mutations.

### AC-ORDER-08

When WRITES_ENABLED is not exactly true,
purchase requests return HTTP 403.

### AC-ORDER-09

API errors use a consistent structured JSON format.

### AC-UI-04

A successful purchase displays the server-generated
receipt and refreshed inventory.

### AC-UI-05

The purchase interface handles insufficient stock,
idempotency conflicts and uncertain network failures.

## 5. Search Requirements

The existing LIKE search remains available.

FTS5 is introduced as an optional search mode.

The FTS5 index must be populated from existing books
and synchronized after INSERT, UPDATE and DELETE.

Search inputs must be parameterized and validated.

## 6. Database Requirements

Preserve the existing six relational tables:

- categories
- books
- customers
- orders
- order_items
- order_events

Do not modify the already applied initial migration.

Add a new FTS5 migration: 0002_fts.sql.

D1 remains authoritative for prices and inventory.

## 7. Verification Requirements

- TypeScript typecheck and build
- Unit tests
- UI tests
- Integration tests
- Direct SQL verification
- FTS5 synchronization tests
- Twenty independent concurrency trials
- Negative-control experiments
- Browser verification
- Specification convergence review

All results must be based on actual execution.

## 8. Constraints

- Local D1 only.
- Synthetic educational data only.
- No remote database operations.
- No deployment without student approval.
- No new OpenClaw agents.
- Preserve Session 1 functionality.
- Do not fabricate test results or evidence.

## 9. Out of Scope

- Payment processing
- Real customer authentication
- Shopping carts with multiple book types
- Queue consumers
- Sales analytics
- Production deployment

Queue processing and analytics are reserved
for later sessions.

## 10. Approval

Student approval: Approved on 2026-12-02.

## Approved Session 2 compatibility supersession — 2026-12-02
The student approved all six decisions in docs/session2-decisions.md on 2026-12-02. For retained catalog/purchase behavior these decisions supersede conflicting planning-era text above; historical draft text does not govern current implementation.
- Detail response is Book directly; category label is category; lists use {books}/{categories}.
- Existing migrations/0001_initial.sql remains authoritative for applied schema bounds/index names; no migration rewrite. Category/demo identifier max 100, title max 300, author max 200; description has no added length cap. Existing integer/nonnegative money/stock and positive quantity constraints remain; draft 32-bit upper bounds and additional type/timestamp/FK checks were not applied.
- Purchase IDs/qty are positive JSON safe integers. API request keys are 1–200 UTF-16 units, no surrounding whitespace/NUL; UUID-only rule superseded. Same key/payload replays receipt (200); changed payload conflicts (409).
- LIKE trims surrounding whitespace, rejects empty/whitespace-only query, caps at 100 UTF-16 units, escapes !/%/_ using !. It remains default substring search. FTS mode uses literal Unicode letter/number tokens joined with AND; punctuation-only gives empty results; bm25 then ID, max 10.
- Post-rollback diagnostic reads do not enforce atomicity. Replenishment between failure and diagnosis can yield generic 500; this limitation is accepted.
See docs/session2-convergence.md for verification scope. No new approval is claimed for Session 3 or Wishlist.
