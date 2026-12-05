# Book Wishlist Data Model and ERD
Status: Student-approved model, 2026-12-05. This is a later seventh table,
not part of the six-table initial migration. Parent definitions: [common model](../001-catalog-search/data-model.md).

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

## Canonical fields and constraints
- wishlist_items.customer_id: INTEGER NOT NULL, CHECK(typeof(customer_id)='integer' AND customer_id>0), FK customers(id).
- wishlist_items.book_id: INTEGER NOT NULL, CHECK(typeof(book_id)='integer' AND book_id>0), FK books(id).
- wishlist_items.created_at: TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP; CHECK(typeof(created_at)='text' AND length(created_at)=19), server UTC YYYY-MM-DD HH:MM:SS. Length is not calendar validity; server owns value.
- PRIMARY KEY(customer_id,book_id), explicit NOT NULL on both; no surrogate key or duplicate UNIQUE needed.
- Both FKs ON DELETE CASCADE, ON UPDATE RESTRICT. A parent delete removes wishlist links only; common
order-history FKs still RESTRICT deleting parents referenced by orders/items. Approve this distinction.
- Proposed idx_wishlist_items_book_id(book_id) for reverse FK lookup; composite PK covers customer-first lookups.

Customer 1:N WishlistItems; Book 1:N WishlistItems; each parent may have zero, each item has exactly
one of each. Resolves customers–books M:N. (customer_id,book_id) -> created_at is a full-key dependency;
no title/author/price/stock/customer name is stored here. 3NF; join current catalog facts on read.

## Proposed SQL (design only)
```sql
SELECT b.id,b.title,b.author,b.price_cents,b.stock,wi.created_at
FROM wishlist_items wi JOIN books b ON b.id=wi.book_id
WHERE wi.customer_id=? ORDER BY wi.created_at DESC,wi.book_id ASC;
INSERT INTO wishlist_items(customer_id,book_id) VALUES (?,?);
DELETE FROM wishlist_items WHERE customer_id=? AND book_id=?;
```

Bind all IDs. Do not replace duplicate rows (would silently reset timestamp); return conflict.
Future tests check PK/FKs/null/type/range/timestamp lengths, correct per-customer JOIN and delete scope,
no stock changes, duplicate timestamp preservation, cascades in isolated fixtures, and foreign_key_check.
Expected results Not run. Migration must follow FTS5 using the actual approved migration sequence.

## Finalized implementation decision — 2026-12-05
Student approved existing Wishlist proposal and local implementation. Earlier closed/draft gates are historical. Preserve AC-EXT-01/02/03 and API contracts above. Add 0004_wishlist.sql after existing 0003; never edit prior migrations. Use existing D1/React/Vitest, no new dependencies. Implement detailed tasks in tasks.md before verification.
Access boundary: synthetic local demo only, explicit WISHLIST_LOCAL_DEMO=true binding AND loopback URL; otherwise 403 FORBIDDEN for all Wishlist reads/writes. Never treat customerId as authentication. Mutations first retain WRITES_ENABLED guard, reject cross-origin browser mutations; lists use no-store. Public dev/demo configs disable Wishlist entirely. Public per-user authentication is not designed or claimed. Loopback is not an isolation boundary against local machine users; only synthetic data permitted.
UI uses a customer selector (synthetic IDs 1/2), save from selected book detail, persisted Wishlist panel with remove/detail, reload/retry, pending and stale/abort guards. SQL scopes every read/delete by customer; duplicate insert uses ON CONFLICT(customer_id,book_id) DO NOTHING + RETURNING to return 409 without timestamp reset.
Course compatibility: section 4.2 requires entity/relation, migration, API, visible UI, two normal plus one boundary automated test; these are retained. Course sample topic also includes Price Alert/history. Narrower Book Wishlist requires instructor topic approval, not established by student approval. No price-alert implementation or instructor acceptance is fabricated; retain this assessment blocker separately from local implementation.
