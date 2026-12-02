
# Data Model — Session 2

## 1. Existing Relational Model

The application uses six existing relational tables.

### categories

- id: Primary key
- name: Category name

### books

- id: Primary key
- category_id: Foreign key to categories
- title: Book title
- author: Book author
- description: Book description
- price_cents: Non-negative integer price
- stock: Non-negative integer inventory

### customers

- id: Primary key
- demo_identifier: Unique synthetic identifier

### orders

- id: Primary key
- customer_id: Foreign key to customers
- request_key: Unique idempotency key
- created_at: Creation timestamp

### order_items

- order_id: Foreign key to orders
- book_id: Foreign key to books
- quantity: Positive integer
- unit_price_cents: Purchase-time price

Composite primary key: order_id, book_id.

### order_events

- id: Primary key
- order_id: Foreign key to orders
- event_type: order.created
- created_at: Creation timestamp
- published_at: Nullable timestamp
- processed_at: Nullable timestamp

Unique constraint: order_id, event_type.

## 2. Relationships

- Category to Book: one-to-many
- Customer to Order: one-to-many
- Order to OrderItem: one-to-many
- Book to OrderItem: one-to-many
- Order to OrderEvent: one-to-many

The order_items table represents the many-to-many
relationship between orders and books.

Session 2 restricts each purchase to one book type.

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    CATEGORIES ||--o{ BOOKS : classifies
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    BOOKS ||--o{ ORDER_ITEMS : purchased_as
    ORDERS ||--o{ ORDER_EVENTS : emits
```

## 4. FTS5 Virtual Table

New virtual table: books_fts.

Indexed columns:

- title
- author

External content table: books
Content row identifier: id

Synchronization triggers:

- books_fts_ai
- books_fts_ad
- books_fts_au

The virtual table is a derived search index,
not an independent source of business data.

## 5. Data Integrity

The existing database enforces:

- Non-negative integer stock
- Non-negative integer prices
- Positive integer quantities
- Unique request keys
- Referential integrity
- Unique order event types per order

The existing request_key column permits
lengths between 1 and 200 characters.

API validation must follow the approved contract.

## 6. Atomic Transaction

A successful purchase performs four operations:

1. Insert the order.
2. Decrease book inventory.
3. Insert the order item with purchase-time price.
4. Insert the order.created event.

The operations execute in one D1 batch.

If any statement fails, all changes are rolled back.

## 7. Idempotency

A request key identifies a purchase attempt.

The same key and same payload return the original receipt.

The same key and a different payload return a conflict.

Inventory is not decreased again for an idempotent replay.

## 8. Price Preservation

Prices are stored as integer cents.

The purchase-time price is copied into
order_items.unit_price_cents.

Historical receipts must not depend on
future changes to the current book price.

## 9. Transactional Outbox

A successful purchase creates one order.created event
in the same transaction as the order.

The published_at and processed_at fields remain NULL
until later event processing.

Event consumers are outside the scope of Session 2.

## 10. Normalization

The relational schema separates categories, books,
customers, orders, order items and events.

This reduces duplication and update anomalies.

FTS5 is a derived index and does not replace
the normalized relational schema.

## 11. Migration Policy

Do not modify the applied 0001_initial.sql migration.

Introduce FTS5 through 0002_fts.sql.

Any additional schema changes require
an approved change specification.

## 2026-12-02 remediation — FTS5 recovery clarification
Cloudflare documents that export is unsupported for virtual tables, including databases containing them. Therefore wrangler d1 export is not a full-database backup solution after 0002_fts.sql.
Source checked 2026-12-02: https://developers.cloudflare.com/d1/best-practices/import-export-data/#known-limitations
Proposed later remote-demo strategy: student-authorized D1 Time Travel restore point before remote changes; no remote operation is performed or claimed here. Alternative drop-export-recreate workflow must first be approved and rehearsed on a disposable copy: preserve authoritative relational tables, manage FTS-dependent triggers, remove derived virtual table, export, restore relational data, recreate FTS table/triggers and backfill. Do not blindly reapply an already-recorded migration. That workaround and Time Travel restoration are Not run in this Session 2 remediation.
For an existing intact books_fts table, rebuild with INSERT INTO books_fts(books_fts) VALUES ('rebuild'); then verify MATCH results and all three triggers. Rebuild cannot recover lost books/orders and is not a backup. No change to 0001_initial.sql.

## Approved Session 2 compatibility supersession — 2026-12-02
The student approved all six decisions in docs/session2-decisions.md on 2026-12-02. For retained catalog/purchase behavior these decisions supersede conflicting planning-era text above; historical draft text does not govern current implementation.
- Detail response is Book directly; category label is category; lists use {books}/{categories}.
- Existing migrations/0001_initial.sql remains authoritative for applied schema bounds/index names; no migration rewrite. Category/demo identifier max 100, title max 300, author max 200; description has no added length cap. Existing integer/nonnegative money/stock and positive quantity constraints remain; draft 32-bit upper bounds and additional type/timestamp/FK checks were not applied.
- Purchase IDs/qty are positive JSON safe integers. API request keys are 1–200 UTF-16 units, no surrounding whitespace/NUL; UUID-only rule superseded. Same key/payload replays receipt (200); changed payload conflicts (409).
- LIKE trims surrounding whitespace, rejects empty/whitespace-only query, caps at 100 UTF-16 units, escapes !/%/_ using !. It remains default substring search. FTS mode uses literal Unicode letter/number tokens joined with AND; punctuation-only gives empty results; bm25 then ID, max 10.
- Post-rollback diagnostic reads do not enforce atomicity. Replenishment between failure and diagnosis can yield generic 500; this limitation is accepted.
See docs/session2-convergence.md for verification scope. No new approval is claimed for Session 3 or Wishlist.
