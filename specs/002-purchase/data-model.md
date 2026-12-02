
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
