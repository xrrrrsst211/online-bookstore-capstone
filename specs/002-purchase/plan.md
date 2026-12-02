
# Implementation Plan — Session 2

## 1. Project Information

- Feature: 002-purchase
- Branch: feature/002-purchase
- Date: 2026-12-02
- Status: Draft
- Specification: spec.md

## 2. Technical Context

- Frontend: React 19 and TypeScript
- Backend: Cloudflare Workers
- Database: Cloudflare D1 (SQLite)
- Runtime: Node.js 22
- Build: esbuild
- Testing: Vitest
- Version control: Git and GitHub
- Documentation: Markdown and Obsidian

## 3. Baseline Verification

The existing Session 1 application has been verified.

- Typecheck: PASS
- Build: PASS
- Unit tests: 1/1 PASS
- UI tests: 2/2 PASS
- Integration tests: 4/4 PASS
- Local D1: operational
- Existing books: 12
- Existing customers: 2

Node.js 26 caused ERR_INVALID_STATE during
Wrangler test seed loading.

Using Node.js 22.23.5 resolved the observed failure.

## 4. Database Implementation

Create migrations/0002_fts.sql.

The migration will:

- Create an external-content FTS5 virtual table.
- Index book titles and authors.
- Create INSERT, UPDATE and DELETE triggers.
- Rebuild the index using existing book records.

Preserve the existing initial migration.

Verify the stock CHECK constraint, foreign keys,
unique request keys and order event uniqueness.

## 5. Backend Implementation

Extend the existing Worker API.

Implement optional FTS5 search while preserving
the default LIKE search.

Use parameterized SQL and safe FTS query construction.

Implement POST /api/orders using:

- Local write guard
- Input validation
- Idempotency lookup
- Atomic D1 batch
- Structured error responses
- Server-generated receipt

The atomic batch must create the order,
decrease stock, insert the order item and
create an order.created event.

Any failed statement must roll back the batch.

## 6. Frontend Implementation

Extend the existing React application.

Add:

- SQL and Full-Text Search modes
- PurchaseForm component
- OrderReceipt component
- Quantity selection
- Loading and error states
- Inventory refresh
- Same-key retry after uncertain failures

The database remains authoritative for price and stock.

Preserve existing catalog and detail functionality.

## 7. Compatibility and Convergence

The OpenClaw read-only review identified differences
between the Session 1 specification and implementation.

Review these differences before implementation:

- Existing API response shapes
- Existing database length constraints
- Search validation boundaries
- UI loading and error states
- Missing regression tests
- Incomplete traceability documentation

Record approved compatibility decisions.

Do not silently change existing API contracts
or previously applied migrations.

## 8. Testing Strategy

Run:

- TypeScript typecheck
- Application build
- Unit tests
- UI tests
- Integration tests
- FTS5 trigger synchronization tests
- Direct SQL assertions
- Browser verification

Perform twenty independent concurrent purchase trials.

Each trial must verify:

- Initial stock: 1
- One successful purchase
- One rejected purchase
- Final stock: 0
- One order
- One order item
- One order.created event

Perform isolated negative-control experiments:

A. No CHECK and no atomic batch
B. CHECK without atomic batch
C. CHECK with atomic batch

Record actual experimental outcomes.

## 9. FTS5 Recovery

FTS5 is a derived search index.

The authoritative data remains in the books table.

Document and verify applicable D1 backup,
export and restore limitations.

Rebuild the FTS5 index after restoration when required.

## 10. Documentation

Update:

- AI prompt log
- Change records
- Traceability matrix
- Test reports
- Obsidian Wiki
- Evidence index

Do not invent test results or evidence.

## 11. Delivery

Commit the reviewed implementation to
feature/002-purchase.

Create a GitHub pull request.

Create the core-a tag only after the required
verification and approved merge.

## 12. Approval

Student approval: Approved on 2026-12-02.