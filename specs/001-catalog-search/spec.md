# Feature Specification: Catalog and Keyword Search

**Feature directory**: specs/001-catalog-search
**Feature Branch**: existing feature/lab1-catalog-search (not created or changed by this task)
**Created**: 2026-12-01
**Status**: Draft for human approval; implementation and all acceptance tests Not run.
**Input**: Session 1 request recorded in ../../docs/ai-prompt-log.md.

## User Scenarios & Testing

### User Story 1 - Browse catalog and categories (Priority: P1)
As a student, I want to browse available books and their categories so I can choose relevant titles.
**Why this priority**: A real catalog is the smallest useful bookstore slice.
**Independent Test**: With a known synthetic catalog, open the page and compare every displayed book
ID, title, category, current price and stock with the stored records.
**Acceptance Scenarios**:
1. Given populated categories/books, when I open the catalog, then stored books and categories appear.
2. Given an empty catalog or unavailable service, when I load it, then I see an empty or error state,
not fabricated books. A loading state appears while the request is pending.

### User Story 2 - Search title or author (Priority: P2)
As a student, I want a case-insensitive literal keyword search so I can find a book by title or author.
**Why this priority**: Search makes a larger catalog usable.
**Independent Test**: Submit known terms against an isolated fixture and compare ordered IDs with
independent database assertions, without depending on catalog filtering in the browser.
**Acceptance Scenarios**:
1. Given books matching database in title only, author only and both, when I search database or DATABASE,
then the same ordered set of distinct books appears, capped at ten.
2. Given an unmatched term, when I search, then zero results and an explicit empty state appear.
3. Given an absent or zero-length query, when submitted to the service, then HTTP 400 is returned.
4. Given literal %, _ or backslash in a keyword, then only literal occurrences match, not wildcard expansion.

### User Story 3 - Inspect book details (Priority: P3)
As a student, I want to open a book's details so I can inspect its description, category, price and stock.
**Why this priority**: Detail supports an informed choice without implementing checkout.
**Independent Test**: Open a known book ID directly; verify its fields, missing-book state and request failure state.
**Acceptance Scenarios**:
1. Given a known book, when selected, then current stored details appear.
2. Given a missing book, then a not-found message appears; errors never masquerade as empty success.

### Edge Cases
Missing q and q= are empty; reject both. Accept one q value only, at most 100 decoded Unicode code
points; reject repeated q, oversized input and NUL with 400. ASCII English case-insensitive matching
is the baseline; accent folding and full Unicode case equivalence are not promised. Literal wildcards,
quotes and SQL-looking input remain data. Results matching both fields occur once, ordered by book ID.
Malformed/nonpositive/unsafe-integer book IDs return 400; valid absent IDs return 404.

## Requirements

### Functional Requirements
- FR-CAT-01: Return all books in the small synthetic catalog and all categories in deterministic ID order.
- FR-CAT-02: Return current detail for a selected book or a clear not-found outcome.
- FR-SEARCH-01: Match a literal substring in title OR author, using ASCII case-insensitive comparison.
- FR-SEARCH-02: Return at most ten distinct books, ascending by book ID; no match is an empty array in the books envelope.
- FR-SEARCH-03: Empty/missing or invalid q returns HTTP 400; the input rules above apply.
- FR-SEARCH-04: Treat %, _ and backslash literally; injection-like input cannot change query structure.
- FR-UI-01: Load catalog/categories, search and details from actual backend records; show current price/stock.
- FR-UI-02: Provide keyboard-accessible labeled controls, loading/empty/error/detail states and retry; stale responses must not overwrite newer selections.
- FR-DATA-01: Design the six common entities with enforceable keys, relationships, nonnegative integer money/stock and positive quantities; explain 3NF and historical prices.
- FR-VERIFY-01: Plan JOIN, GROUP BY, EXPLAIN QUERY PLAN, constraint checks and automated tests; distinguish planned assertions from observed results.

### Key Entities
Category classifies books; Book has catalog identity and current price/stock; Customer is synthetic;
Order belongs to a customer; OrderItem relates orders/books and stores quantity/purchase-time price;
OrderEvent is a unique per-order event record with publication/processing timestamps.

## Success Criteria

### Measurable Outcomes
| AC | Required outcome | Planned proof |
|---|---|---|
| AC-SEARCH-01 | database returns matching title/author books | US2 API and direct SQL fixture IDs |
| AC-SEARCH-02 | DATABASE returns the same results | identical ordered IDs for both queries |
| AC-SEARCH-03 | unmatched query returns an empty list | HTTP 200 with books:[] and UI empty state |
| AC-SEARCH-04 | no more than 10 results | 12 matching fixture rows yield first 10 IDs |
| AC-SEARCH-05 | empty query returns HTTP 400 | missing q and q= assertions |
| AC-UI-01 | catalog loads real D1 books through API | browser/API/SQL ID and field comparison |
| AC-UI-02 | search submits to Worker; result IDs match direct SQL | network request plus ordered-ID comparison |
| AC-UI-03 | details, empty/error/loading states are visible | component tests plus live browser check |

Additional named checks cover literal wildcards/injection, categories, malformed/missing IDs, schema
constraints and query plans. These support the FRs without renumbering the course ACs. All Not run.

## Assumptions
- Local D1 and synthetic English fixture data only; small bounded course catalog, no pagination/filtering requirement.
- Exactly one category per book; an empty category is allowed. Titles/authors need not be unique.
- Search uses the decoded q unchanged: no trim, whitespace collapse or whitespace-only rejection is
added in Session 1. Surrounding-whitespace semantics/normalization and AC-SEARCH-06 are reserved for
later CHG-001; do not copy the course sample's trim call or claim normalization tests pass.
- Purchase behavior, FTS5, events delivery, AI, public authentication, deployment and Wishlist code are excluded.
- Technical API details and database design are in plan.md, contracts/api.md and data-model.md.
- Approval of these drafts is outstanding. See plan.md for runtime/toolchain verification prerequisites.

## CHG-001 - Search Query Normalization

### FR-SEARCH-06

The search API must remove surrounding whitespace
from the keyword before validation and SQL search.

### AC-SEARCH-06

- Searching for "  database  " returns the same
  results as searching for "database".
- A whitespace-only query returns HTTP 400.
