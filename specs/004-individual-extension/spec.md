# Feature Specification: Book Wishlist

**Feature directory**: specs/004-individual-extension (explicitly requested course ID)
**Feature Branch**: feature/003-advanced
**Created**: 2026-12-01
**Status**: Student-approved for local implementation, 2026-12-05; instructor topic acceptance remains unverified.
**Input**: Session 1 request and [student proposal](../../docs/proposal.md).

## User Scenarios & Testing

### User Story 1 - Save and revisit books (Priority: P1)
As a student browsing the bookstore, I want to save and remove books in my wishlist so that I can
return later and find titles I am considering without buying them.
**Why this priority**: Persistent saved choices are the core extension value.
**Independent Test**: Select synthetic customer A, save two books, reload and verify exactly those books;
select B and verify only B's saved choices. Removal must not affect another customer.
**Acceptance Scenarios**:
1. Given A/B and X/Y, save X/Y for A and X for B; each newly saved pair appears once for its customer after reload.
2. Given those pairs, remove A/X; A retains only Y, B still has X; repeat deletion safely, then remove final A item and show empty state.
3. Given A/X already exists, duplicate save is rejected without changing timestamp/count. Missing customer/book cannot create an orphan link.

### Edge Cases
Duplicate pair; missing parent; malformed ID; empty list; network errors; stale response after customer
switch; writes disabled. No price/stock reservation. Do not infer real-user authorization from a customer ID.

## Requirements

### Functional Requirements
- FR-EXT-01: Persist a unique customer–book saved relationship with server-created timestamp; not browser-only state.
- FR-EXT-02: List only the selected synthetic customer's saved books, displaying current catalog facts; deterministic newest-first then book-ID order.
- FR-EXT-03: Remove only the selected pair; repeated removal of an absent pair is safe for an existing customer.
- FR-EXT-04: Reject duplicates and missing parents without changing stored state; present actionable errors.
- FR-EXT-05: Visible save/remove/list controls, loading/empty/error/retry states and state refetch after success/reload.
- FR-EXT-06: Future mutations obey the existing writes-disabled guard; local synthetic demo only.

### Key Entities
WishlistItem associates exactly one Customer and one Book and records when that relationship was created.
It is distinct from an order, purchase, reservation or price-history record. [ERD/model](data-model.md).

## Success Criteria

### Measurable Outcomes
- **AC-EXT-01**: Given A/B and X/Y, saving X/Y for A and X for B yields exactly X/Y for A and X for B after reload; displayed IDs and current price/stock match stored catalog facts.
- **AC-EXT-02**: Removing A/X leaves only A/Y and preserves B/X. Repeated removal changes zero rows; removing A/Y yields an empty-state view after reload.
- **AC-EXT-03**: Duplicate A/X leaves one row and its original created_at; nonexistent customer/book inserts zero rows; direct duplicate/FK-invalid inserts are rejected in isolated local constraint tests.

Two normal automated flows plus one boundary suite are required later, supported by UI and direct SQL checks.
No test or SQL result is claimed now. HTTP outcomes are specified in plan.md, not presumed implemented.

## Assumptions
Book Wishlist without price alerts is the student's choice; instructor acceptance of this narrower course
extension remains pending. Parent common schema and core-a must exist before implementation. Synthetic
customer selection is not authentication; public/private-user access design is outside this local demo.
Price history/alerts, multiple/shared named lists, payments, reservations, public deployment and all
extension code are excluded. Human approval of feature/plan/tasks is required separately from 001.

## Finalized implementation decision — 2026-12-05
Student approved existing Wishlist proposal and local implementation. Earlier closed/draft gates are historical. Preserve AC-EXT-01/02/03 and API contracts above. Add 0004_wishlist.sql after existing 0003; never edit prior migrations. Use existing D1/React/Vitest, no new dependencies. Implement detailed tasks in tasks.md before verification.
Access boundary: synthetic local demo only, explicit WISHLIST_LOCAL_DEMO=true binding AND loopback URL; otherwise 403 FORBIDDEN for all Wishlist reads/writes. Never treat customerId as authentication. Mutations first retain WRITES_ENABLED guard, reject cross-origin browser mutations; lists use no-store. Public dev/demo configs disable Wishlist entirely. Public per-user authentication is not designed or claimed. Loopback is not an isolation boundary against local machine users; only synthetic data permitted.
UI uses a customer selector (synthetic IDs 1/2), save from selected book detail, persisted Wishlist panel with remove/detail, reload/retry, pending and stale/abort guards. SQL scopes every read/delete by customer; duplicate insert uses ON CONFLICT(customer_id,book_id) DO NOTHING + RETURNING to return 409 without timestamp reset.
Course compatibility: section 4.2 requires entity/relation, migration, API, visible UI, two normal plus one boundary automated test; these are retained. Course sample topic also includes Price Alert/history. Narrower Book Wishlist requires instructor topic approval, not established by student approval. No price-alert implementation or instructor acceptance is fabricated; retain this assessment blocker separately from local implementation.
