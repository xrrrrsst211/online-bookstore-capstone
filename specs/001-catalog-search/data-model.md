# Data Model: Six-table Bookstore Foundation

Status: DRAFT FOR HUMAN APPROVAL, 2026-12-01. Design only; no migration written or executed.
Exactly six common tables below. [Wishlist](../004-individual-extension/data-model.md) is a later seventh table;
FTS5, processed_events and sales_daily are later-lab additions, not initial schema.

## ERD and cardinality

```mermaid
erDiagram
    CATEGORIES ||--o{ BOOKS : classifies
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    BOOKS ||--o{ ORDER_ITEMS : purchased_as
    ORDERS ||--o{ ORDER_EVENTS : emits
    CATEGORIES {
        INTEGER id PK
        TEXT name UK
    }
    BOOKS {
        INTEGER id PK
        INTEGER category_id FK
        TEXT title
        TEXT author
        TEXT description
        INTEGER price_cents
        INTEGER stock
    }
    CUSTOMERS {
        INTEGER id PK
        TEXT demo_identifier UK
    }
    ORDERS {
        INTEGER id PK
        INTEGER customer_id FK
        TEXT request_key UK
        TEXT created_at
    }
    ORDER_ITEMS {
        INTEGER order_id PK,FK
        INTEGER book_id PK,FK
        INTEGER quantity
        INTEGER unit_price_cents
    }
    ORDER_EVENTS {
        INTEGER id PK
        INTEGER order_id FK
        TEXT event_type
        TEXT created_at
        TEXT published_at
        TEXT processed_at
    }
```

- Category 1:N Books; category can have zero books; each book has exactly one category.
- Customer 1:N Orders; customer can have zero orders; each order has exactly one customer.
- Order 1:N OrderItems; Book 1:N OrderItems: order_items resolves orders–books M:N.
- A successful checkout must have at least one item; the common Lab 2 journey purchases one book type.
The schema permits multiple items and cannot enforce a parent's minimum child count with an FK.
Lab 2 atomic service/tests enforce the successful-order invariant; Session 1 does not implement checkout.
- Order 1:N OrderEvents, zero events structurally permitted; one order.created event per successful
purchase is a future atomic-service invariant. UNIQUE(order_id,event_type) enforces at most one of each type.

## Canonical field definitions
All fields are NOT NULL except order_events.published_at and order_events.processed_at.
All IDs are positive INTEGER PRIMARY KEY (SQLite rowid alias), CHECK(id > 0). FKs are INTEGER,
CHECK(typeof(field)='integer' AND field > 0). Use application safe-integer validation at API boundaries.
Every money/quantity/stock field below has typeof(field)='integer' plus its stated range check: INTEGER
affinity alone is not sufficient to reject fractional storage. Numeric strings losslessly coerced to integers
by SQLite are not claimed to be rejected; API JSON numeric types are validated independently.
All text fields below use CHECK(typeof(field)='text') and the specified length constraint.
Lengths are SQLite length() Unicode code points; API validation must use the same notion, not UTF-16 units.

### categories
- categories.id: positive INTEGER PK.
- categories.name: TEXT, length 1..80, UNIQUE COLLATE NOCASE (ASCII-equivalent names rejected).

### books
- books.id: positive INTEGER PK.
- books.category_id: positive INTEGER FK -> categories.id.
- books.title: TEXT, length 1..200; deliberately not UNIQUE.
- books.author: TEXT, length 1..120; a single display string, not a multivalued author-ID list.
- books.description: TEXT, length 0..4000, default empty string.
- books.price_cents: INTEGER, range 0..2147483647, no floating-point money.
- books.stock: INTEGER, range 0..2147483647, default 0; CHECK prevents negative stock.

### customers
- customers.id: positive INTEGER PK.
- customers.demo_identifier: TEXT, length 1..80, UNIQUE COLLATE BINARY; synthetic identifiers only, no email/PII.

### orders
- orders.id: positive INTEGER PK.
- orders.customer_id: positive INTEGER FK -> customers.id.
- orders.request_key: TEXT, length 36, UNIQUE COLLATE BINARY. Lab 2 validates UUID syntax;
length/uniqueness alone do not prove unpredictability. Never put live request keys in logs/evidence.
- orders.created_at: TEXT, length 19, default CURRENT_TIMESTAMP; UTC YYYY-MM-DD HH:MM:SS.

### order_items
- order_items.order_id: positive INTEGER FK -> orders.id; part of composite PRIMARY KEY(order_id,book_id).
- order_items.book_id: positive INTEGER FK -> books.id; other part of that PK; explicit NOT NULL on both.
- order_items.quantity: INTEGER, range 1..2147483647.
- order_items.unit_price_cents: INTEGER, range 0..2147483647; immutable purchase-time snapshot, no default from browser.

### order_events
- order_events.id: positive INTEGER PK.
- order_events.order_id: positive INTEGER FK -> orders.id.
- order_events.event_type: TEXT, CHECK(event_type='order.created'); extend only by approved later migration/spec.
- order_events.created_at: TEXT, length 19, default CURRENT_TIMESTAMP (UTC).
- order_events.published_at: nullable TEXT, default NULL; if non-NULL, typeof='text' and length=19.
- order_events.processed_at: nullable TEXT, default NULL; if non-NULL, typeof='text' and length=19.
- Composite UNIQUE(order_id,event_type); not two independent UNIQUE columns.

Timestamp length checks are not calendar validators. Server-generated UTC timestamps plus later service
validation enforce actual format. No processed_at >= published_at constraint: delivery/marking races can
allow processing before producer marking. Session 1 only designs these lifecycle fields; Lab 2/3 owns transitions.

## Referential actions and indexes
All six-table FKs: ON DELETE RESTRICT, ON UPDATE RESTRICT. Preserve order history; no public deletion API.
All FKs remain enabled; verify PRAGMA foreign_keys and PRAGMA foreign_key_check locally after migration.
Proposed named indexes:
- idx_books_category_id on books(category_id): category JOIN/filter and FK-parent checks.
- idx_orders_customer_id on orders(customer_id): customer order lookup.
- idx_order_items_book_id on order_items(book_id): reverse lookup/FK check; composite PK already covers order_id prefix.
- UNIQUE(order_id,event_type) already covers order_events.order_id; do not duplicate it.
- UNIQUE category name, demo identifier and request key have backing unique indexes; integer PK uses rowid lookup.
- No title/author B-tree performance claim for leading-wildcard contains search. Record real EXPLAIN QUERY PLAN;
FTS is a separate Lab 2 decision, not a hidden optimization in this plan.

## 3NF rationale and functional dependencies
categories.id -> name (name is an alternate key); customers.id -> demo_identifier (alternate key).
books.id -> category_id,title,author,description,price_cents,stock; category name is not repeated in books.
orders.id -> customer_id,request_key,created_at; request_key is an alternate key; customer attributes are not copied.
(order_id,book_id) -> quantity,unit_price_cents in order_items: no partial dependency on either key component.
unit_price_cents depends on the purchase occurrence, not just current books.price_cents; later price changes
must not rewrite old receipts. Line totals and order totals are computed, not redundant stored columns.
order_events.id and (order_id,event_type) determine event timestamps. No order/customer/catalog details duplicated.
All facts are atomic under the chosen single author-display-string scope; normalized multi-author identities
would be a separately approved extension. No nonkey-to-nonkey transitive dependencies are introduced.

## Planned SQL demonstrations (not executed)
Bind all user values. Diagnostic SQL below is a design sketch, not a migration or a claim of results.

```sql
SELECT b.id,b.title,c.name AS category_name
FROM books b JOIN categories c ON c.id=b.category_id ORDER BY b.id;
SELECT c.id,c.name,COUNT(b.id) AS book_count
FROM categories c LEFT JOIN books b ON b.category_id=c.id
GROUP BY c.id,c.name ORDER BY c.id;
EXPLAIN QUERY PLAN SELECT b.id FROM books b WHERE b.category_id=?;
EXPLAIN QUERY PLAN SELECT b.id FROM books b
WHERE lower(b.title) LIKE lower(?) ESCAPE '\'
   OR lower(b.author) LIKE lower(?) ESCAPE '\'
ORDER BY b.id LIMIT 10;
PRAGMA foreign_keys;
PRAGMA foreign_key_check;
```

Compare GROUP BY counts to known fixture counts including a zero-book category. Explain actual SCAN/SEARCH
steps and temporary sorting without assuming an index must be chosen on a tiny fixture.

## Planned constraint test matrix
Use an isolated local database and unique fixture IDs, never overwrite existing working state.
- Insert valid parent/child rows in FK order; verify counts and joins.
- Reject duplicate PK in each entity, duplicate category name (ASCII case variant), demo_identifier,
request_key, duplicate order_items pair and duplicate order_events pair.
- Reject NULL required fields, absent FK parents, deleting/updating a referenced parent, nonpositive IDs,
negative/fractional prices or stock, zero/negative/fractional quantity, invalid event type and text length boundaries.
- Verify nullable lifecycle timestamps accept NULL, non-null invalid types/lengths fail.
- On each rejected statement assert unchanged row counts/values; run foreign_key_check with zero violations expected.
- Change a fixture book's current price and verify existing order_items.unit_price_cents stays unchanged.
These expected results are Not run. Transactional purchase/concurrency proof belongs to Lab 2, not these row checks.

## Approved Session 2 compatibility supersession — 2026-12-02
The student approved all six decisions in docs/session2-decisions.md on 2026-12-02. For retained catalog/purchase behavior these decisions supersede conflicting planning-era text above; historical draft text does not govern current implementation.
- Detail response is Book directly; category label is category; lists use {books}/{categories}.
- Existing migrations/0001_initial.sql remains authoritative for applied schema bounds/index names; no migration rewrite. Category/demo identifier max 100, title max 300, author max 200; description has no added length cap. Existing integer/nonnegative money/stock and positive quantity constraints remain; draft 32-bit upper bounds and additional type/timestamp/FK checks were not applied.
- Purchase IDs/qty are positive JSON safe integers. API request keys are 1–200 UTF-16 units, no surrounding whitespace/NUL; UUID-only rule superseded. Same key/payload replays receipt (200); changed payload conflicts (409).
- LIKE trims surrounding whitespace, rejects empty/whitespace-only query, caps at 100 UTF-16 units, escapes !/%/_ using !. It remains default substring search. FTS mode uses literal Unicode letter/number tokens joined with AND; punctuation-only gives empty results; bm25 then ID, max 10.
- Post-rollback diagnostic reads do not enforce atomicity. Replenishment between failure and diagnosis can yield generic 500; this limitation is accepted.
See docs/session2-convergence.md for verification scope. No new approval is claimed for Session 3 or Wishlist.
