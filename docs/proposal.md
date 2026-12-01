# Project proposal — Lab 0: Book Wishlist

Status: Design-only draft, 2026-12-01. Topic selected by student; detailed design and instructor acceptance pending. No implementation authorized.

- Student ID: Not supplied; student to complete (not inferred from GitHub username).
- GitHub: https://github.com/xrrrrsst211/online-bookstore-capstone (from local origin configuration; remote access not verified).
- Selected repository: `D:/Labs/online-bookstore-capstone`.
- Problem/users: Students browsing books need to remember titles for later without placing an order. Use synthetic demo customers only.
- Extension: **Book Wishlist**, a persistent customer–book many-to-many relationship, not a browser-only list. This narrows the course example “Wishlist & Price Alert”; instructor approval of the reduced scope is still required.

## User story
As a student browsing the bookstore, I want to save and remove books in my wishlist so that I can return later and find titles I am considering without buying them.

## Three measurable acceptance criteria (proposed; all Not run)
- **AC-EXT-01 — Save and retrieve:** Given customers A/B and books X/Y, save X and Y for A and X for B. Each new POST returns 201; GET for A returns exactly X/Y and GET for B returns exactly X. After reload, React shows those same IDs, titles, current prices and stocks from the API/D1 JOIN, not local storage.
- **AC-EXT-02 — Remove:** Given A has X/Y and B has X, deleting A/X returns 204. A lists only Y after reload; B still lists X. Repeating deletion returns 204 and changes zero rows. Removing the final entry renders an empty state.
- **AC-EXT-03 — Reject invalid links:** Repeating POST A/X returns 409 `WISHLIST_ITEM_EXISTS` and leaves exactly one A/X row with its original created_at. A nonexistent customer or book returns 404 with the corresponding code and inserts zero rows. Direct duplicate/FK-violating inserts must fail in an isolated local test.

## Proposed relational design and ERD
One customer has zero or more wishlist items; one book appears in zero or more wishlist items. Each item references exactly one of each. Assuming future approved parent IDs are INTEGER:

```sql
-- Design sketch only: NOT a migration; NOT executed.
CREATE TABLE wishlist_items (
  customer_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, book_id),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);
```

```mermaid
erDiagram
    CUSTOMERS ||--o{ WISHLIST_ITEMS : saves
    BOOKS ||--o{ WISHLIST_ITEMS : appears_in
    CUSTOMERS {
        INTEGER id PK
    }
    BOOKS {
        INTEGER id PK
    }
    WISHLIST_ITEMS {
        INTEGER customer_id PK,FK
        INTEGER book_id PK,FK
        TEXT created_at
    }
```

The composite PK prevents duplicate pairs; explicit NOT NULL avoids SQLite composite-key null ambiguity. created_at is a server-generated UTC timestamp for the relationship, functionally dependent on the full key. No duplicated title, price, stock or customer attributes: 3NF. Cascades remove obsolete saved links only, never orders; confirm parent deletion policy before approval. The PK supports per-customer lookup; consider a book_id index during approved planning for reverse FK lookups.

## Proposed API, SQL and React interaction
- `GET /api/customers/:customerId/wishlist` → 200 `{items:[{bookId,title,author,priceCents,stock,createdAt}]}`; existing empty wishlist returns `[]`; missing customer → 404 `CUSTOMER_NOT_FOUND`.
- `POST /api/customers/:customerId/wishlist` body `{bookId}` → 201 saved item; duplicate → 409 `WISHLIST_ITEM_EXISTS`; missing parent → 404 `CUSTOMER_NOT_FOUND` / `BOOK_NOT_FOUND`.
- `DELETE /api/customers/:customerId/wishlist/:bookId` → 204 even when the pair is absent, provided customer exists; missing customer → 404.
- Validate positive integer IDs (400 `INVALID_INPUT`); every mutation first checks `WRITES_ENABLED === "true"`, otherwise 403 `WRITES_DISABLED`, no D1 mutation. Use `{error:{code,message}}`; unexpected failures → 500 `INTERNAL_ERROR`, no SQL details.
- Local synthetic demo customer selection is not authentication. Do not expose customer-scoped endpoints publicly without an approved authorization design; guessed IDs must not become access control for real accounts.

```sql
-- Proposed parameterized listing; bind the selected demo customer ID.
SELECT b.id AS book_id, b.title, b.author, b.price_cents, b.stock, wi.created_at
FROM wishlist_items wi JOIN books b ON b.id = wi.book_id
WHERE wi.customer_id = ?
ORDER BY wi.created_at DESC, wi.book_id ASC;
-- Proposed mutations (bind all IDs):
INSERT INTO wishlist_items (customer_id, book_id) VALUES (?, ?);
DELETE FROM wishlist_items WHERE customer_id = ? AND book_id = ?;
```

React: demo-customer selector, “Save to wishlist” on book detail/card, Wishlist panel with Remove and book-detail links. Disable pending controls; refetch after confirmed mutation and on customer change/reload. Show loading, empty, success, duplicate, writes-disabled and retryable error states accessibly. Abort/ignore stale responses when switching customers. Never claim success from a failed request or use cached browser prices as authoritative.

## Scope, verification and approval
Out of scope: price alerts/history, notifications, shared/multiple named lists, payments, reservations, stock mutations, real users/authentication, deployment, and all Wishlist implementation in Lab 0. Existing React/Worker/D1 tooling is sufficient; no new library or paid service is proposed.

Future tests: two normal automated flows (AC-EXT-01/02), one boundary suite (AC-EXT-03), plus write-guard, malformed-ID and cross-customer isolation assertions; compare API/React IDs to direct local D1 queries. All Wishlist tests are **Not run** because the feature is design-only.

Actual setup results are recorded separately in the [Lab 0 verification report](../evidence/setup/2026-12-01-lab0-verification.md). Before implementation: obtain instructor topic acceptance, approve constitution/spec/plan/tasks and parent schema, verify core-a, then create the extension migration after FTS5 in the actual migration sequence. No numbered feature directory is fabricated here.
