# Session 3 data model
Status: Approved on 2026-12-05 | 2026-12-05
Preserve six relational tables and books_fts; migrations 0001/0002 unchanged. Proposed 0003_events.sql adds:

## processed_events (inbox)
- event_id INTEGER PRIMARY KEY REFERENCES order_events(id), positive integer CHECK.
- processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UTC.
One marker per event. Insert marker and projection/processed-state effects in the same D1 batch. Marker existence means committed effects, not delivery merely received.

## sales_daily (rebuildable projection)
- day TEXT NOT NULL: UTC order creation date, YYYY-MM-DD.
- book_id INTEGER NOT NULL REFERENCES books(id).
- qty_sold INTEGER NOT NULL CHECK(typeof(qty_sold)='integer' AND qty_sold>=0).
- PRIMARY KEY(day,book_id); positive integer book_id CHECK.
Projection sums order_items.quantity for successfully processed order.created events, not message payload quantities. Once all events processed it equals committed order_items grouped by date(orders.created_at), book_id. Do not compare incomplete asynchronous projection to all orders as if processing were synchronous. No revenue projection proposed.

## Relationships / integrity
order_events 1:0..1 processed_events; books 1:N sales_daily. sales_daily resolves day/book aggregate key, not a new authoritative sale. FK enforcement retained, no cascading history deletion. Proposed partial index idx_order_events_unpublished on order_events(id) WHERE published_at IS NULL; confirm query plan later.
Order/item/outbox insertion remains Session 2 atomic transaction. Consumer transaction: inbox insert -> additive projection UPSERT from bound D1 joins -> event processed timestamp. Duplicate inbox PK rolls back entire batch; post-failure inbox lookup separates duplicate from retryable failure. published_at and processed_at may be populated in either order; no ordering CHECK. No D1 error-string classification.

## Queue / vectors (not relational sources of truth)
Message {eventId: positive safe integer}; validate against existing order.created event and items. Do not include request keys, customer data or authoritative prices in payload. Stable event ID independent of retry.
Vector ID is canonical String(book.id); embedding from title/author/description. Separate dev/demo index provenance. Update/upsert when text changes; delete obsolete vectors and filter stale references at query time. D1 provides current stock/price, including after RAG generation. Vector similarity and metadata are not business facts.

## Wishlist boundary
No wishlist table in 0003. Existing specs/004-individual-extension proposes wishlist_items(customer_id,book_id,created_at) with composite PK/FKs; remains separate approval and later migration.

## Recovery
Inbox/projection changes atomic. Recovery/rebuild of projection must coordinate inbox state; never clear inbox alone or replay additive effects without resetting projection in a reviewed procedure. Outbox retained for retry. FTS remains derived; D1 virtual-table export restriction persists. Remote recovery and destructive rebuild are outside this documentation authorization.
All schema/migration/runtime verification: Not run.

## Execution authorization — 2026-12-05
Student approved these documents and all defaults. Only additive events migration, outbox/scheduled recovery, consumer/projection, protected status and React status with local tests are authorized now. No semantic/RAG/Wishlist/remote resources/spending/deployment/commit/push. Original defaults remain approved for future separately authorized blocks.

## First-block execution status — 2026-12-05
Earlier Not run statements describe planning time; current events/status results are in ../../docs/session3-events-results.md. Events migration, publisher/recovery, consumer and status implemented and locally verified; AI/Wishlist/remote/browser evidence remain outside completed verification.

## Second-block authorization and execution — 2026-12-05
Student accepted the first block and authorized semantic search, grounded recommendations, UI/security/index tooling and local mocked verification. This supersedes the earlier first-block-only execution restriction, not the original ACs. No migration changes, Wishlist, remote resources/inference, deployment, commits or pushes in this block.
Local implementation and actual results: [verification](../../docs/session3-events-results.md#second-block-semanticrag-verification--2026-12-05). Model availability and strict/global limiter semantics remain unresolved remote compatibility gates; do not infer production readiness from mocks. Existing generation candidate retained, not silently replaced. Model prose is validated but not displayed; safe static explanation plus authoritative D1 cards prevents invented numerical claims.
