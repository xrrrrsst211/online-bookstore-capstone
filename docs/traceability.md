# Traceability matrix

Add extension ACs according to the approved spec. Do not mark PASS until executed.

| AC | Spec | Migration / SQL | Worker / UI | Test / evidence | Last actual result |
|---|---|---|---|---|---|
| AC-SEARCH-01 | | | | | Not run |
| AC-SEARCH-02 | | | | | Not run |
| AC-SEARCH-03 | | | | | Not run |
| AC-SEARCH-04 | | | | | Not run |
| AC-SEARCH-05 | | | | | Not run |
| AC-SEARCH-06 | | | | | Not run |
| AC-ORDER-01 | | | | | Not run |
| AC-ORDER-02 | | | | | Not run |
| AC-ORDER-03 | | | | | Not run |
| AC-ORDER-04 | | | | | Not run |
| AC-ORDER-05 | | | | | Not run |
| AC-ORDER-06 | | | | | Not run |
| AC-ORDER-07 | | | | | Not run |
| AC-ORDER-08 | | | | | Not run |
| AC-ORDER-09 | | | | | Not run |
| AC-UI-01 | | | | | Not run |
| AC-UI-02 | | | | | Not run |
| AC-UI-03 | | | | | Not run |
| AC-UI-04 | | | | | Not run |
| AC-UI-05 | | | | | Not run |
| AC-UI-06 | | | | | Not run |
| AC-UI-07 | | | | | Not run |
| AC-EVT-01 | | | | | Not run |
| AC-EVT-02 | | | | | Not run |
| AC-EVT-03 | | | | | Not run |
| AC-EVT-04 | | | | | Not run |
| AC-EVT-05 | | | | | Not run |
| AC-SEM-01 | | | | | Not run |
| AC-SEM-02 | | | | | Not run |
| AC-RAG-01 | | | | | Not run |
| AC-RAG-02 | | | | | Not run |
| AC-RAG-03 | | | | | Not run |
| AC-SEC-01 | | | | | Not run |
| AC-EXT-01 | | | | | Not run |
| AC-EXT-02 | | | | | Not run |
| AC-EXT-03 | | | | | Not run |

## Session 2 verification - 2026-12-02

Specification: specs/002-purchase/spec.md

| AC | Implementation | Evidence | Result |
|---|---|---|---|
| AC-ORDER-01 | src/services/purchase.ts | Successful purchase, SQL records and stock decrement | PASS |
| AC-ORDER-02 | src/services/purchase.ts | Concurrency conflict and final inventory | PASS in tested scenario |
| AC-ORDER-03 | scripts/test-purchase.mjs | 20 independent concurrency trials | PASS 20/20 |
| AC-ORDER-04 | src/services/purchase.ts | Same-key replay returned HTTP 200 and existing order | Replay PASS; changed-payload conflict requires confirmation |
| AC-ORDER-05 | order_events | One outbox event per successful order | PASS |
| AC-ORDER-06 | Atomic purchase batch | No partial orders in concurrency trials | PASS in tested scenario |
| AC-ORDER-07 | src/routes/orders.ts | Input validation | Detailed coverage requires confirmation |
| AC-ORDER-08 | src/index.ts | Integration test returned HTTP 403 | PASS |
| AC-ORDER-09 | src/http.ts | Structured API error responses | PASS in observed cases |
| AC-UI-04 | PurchaseForm and OrderReceipt | Browser receipt and refreshed inventory | PASS |
| AC-UI-05 | PurchaseForm | Error handling and retry | Full browser verification not run |

Additional verification:
- FTS5 triggers: 3/3 PASS.
- Unit tests: 11/11 PASS.
- Integration tests: 8/8 PASS.
- UI tests: 2/2 PASS.
- Negative controls A/B: PASS (expected faults detected).

Detailed results: docs/session2-test-results.md.

## Current Session 2 status — remediation 2026-12-02
This dated section supersedes earlier Session 2 status cells; earlier observations remain historical, not current failures. Authority: specs/002-purchase/spec.md; tested revision d1cebee + uncommitted remediation.
- AC-ORDER-01/02/03/04/05/06: PASS locally; src/services/purchase.ts, migrations/0001_initial.sql, scripts/test-purchase.mjs. 20 independent trials and 21/21/21 totals; replay and changed-payload conflict both verified.
- AC-ORDER-07: PASS in targeted matrix; src/routes/orders.ts, tests/unit/orders.test.ts and scripts/test-purchase.mjs; invalid types/ranges/keys/JSON and missing IDs, SQL nonmutation checks.
- AC-ORDER-08: PASS; src/http.ts, tests/unit/http.test.ts, tests/unit/orders.test.ts, tests/integration/starter.test.ts and scripts/test-integration.mjs. Valid disabled POST 403 plus unchanged SQL snapshots.
- AC-ORDER-09: PASS in tested cases; src/http.ts, src/routes/orders.ts, tests/unit/orders.test.ts and purchase script. 400/403/404/405/409 envelopes; sanitized 500 unit-tested, not real D1 fault injection.
- AC-UI-04: student-reported browser PASS, receipt/refresh; sanitized capture missing. client/components/OrderReceipt.tsx and client/App.tsx.
- AC-UI-05: automated component PASS (tests/ui/purchase.test.tsx, real PurchaseForm/API client, mocked transport). Student reports offline retry/sold-out PASS; browser stale-stock/key-conflict/committed-response-loss not verified.
- Search/FTS: src/services/search.ts, migrations/0002_fts.sql, tests/unit/search.test.ts, tests/integration/starter.test.ts, scripts/test-purchase.mjs. Trigger 3/3, integration 8/8; browser LIKE/FTS student-reported. Broader 001 compatibility pending approval, not silently converged.
Actual results/provenance: [remediation report](session2-remediation.md). Existing student logs: [purchase](../evidence/tests/session2-purchase.txt), [negative controls](../evidence/tests/session2-negative-controls.txt) — historical runs, not current working-tree capture.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.

## Session 3 second-block local traceability — 2026-12-05
- AC-SEM-01/02: src/services/semantic.ts, src/services/book-index.ts, scripts/index-books.mjs; scripts/test-semantic.mjs groups 1/9 PASS locally. Real model relevance/index freshness unverified.
- AC-RAG-01/02/03: src/services/semantic.ts; targeted groups 6–8 plus malformed-output assertions PASS, including real local D1 price/stock update after generation. Model text never supplies cards or displayed numerical claims.
- AC-SEC-01: shared AI_LIMITER gate, input validation/no-store/error handling in semantic.ts; groups 2–5 PASS with mock limiter. Actual platform identity, rate enforcement and generation-model compatibility remain blocking real-service verification; native rate limit is approximate/per-location, not strict global.
- AC-UI-06/07 AI portion: client semantic mode/Recommendations; tests/ui/semantic.test.tsx 4/4 PASS with mocked fetch, actual client helpers. First-block status regression still passes. Live browser/student evidence NOT run.
- AC-EVT-01–05: scripts/test-events.mjs 9/9 PASS regression. Session 1/2 integration, purchase and negative controls PASS.
Current full results, exact official-doc findings, setup gates and reproducible commands: [Session 3 verification](session3-events-results.md#second-block-semanticrag-verification--2026-12-05). No screenshot/raw evidence implied by automated assertions. T010–T014/T016 local scope complete; T002/T017/T018/T019 remain open, T015 separately gated Wishlist.

## Session 4 traceability | 2026-12-09

Source revision `11d9b87`. This section supersedes older template/gate status for current verification; it does not erase dated historical records. Worker filenames refer to `src/index.ts`, `src/routes/` and `src/services/`; React names refer to `client/components/`. [Fresh outputs](session4-verification.md) · [December 5 Cloudflare record](session3-events-results.md#final-session-3-verification---2026-12-05) · [Browser scope](browser-test-report.md#session-4--2026-12-09).

| AC | Spec | Migration / data | Worker | React | Actual evidence | Scope / gap |
|---|---|---|---|---|---|---|
| AC-SEARCH-01 | [001](../specs/001-catalog-search/spec.md) | 0001 books/categories | index.ts; search.ts for FTS5 | KeywordSearch | Ordered LIKE IDs match direct SQL: [1,2,10]. | Local match |
| AC-SEARCH-02 | [001](../specs/001-catalog-search/spec.md) | 0001 books/categories | index.ts; search.ts for FTS5 | KeywordSearch | Same ordered IDs for database/DATABASE. | Local match |
| AC-SEARCH-03 | [001](../specs/001-catalog-search/spec.md) | 0001 books + 0002 FTS5 | index.ts; search.ts for FTS5 | KeywordSearch | Empty API result; app.test.tsx empty-state coverage. | Local match |
| AC-SEARCH-04 | [001](../specs/001-catalog-search/spec.md) | 0001 books + 0002 FTS5 | index.ts; search.ts for FTS5 | KeywordSearch | 12 matching fixture rows; each mode returned only 10. | Local match |
| AC-SEARCH-05 | [001](../specs/001-catalog-search/spec.md) | No DB writes | index.ts; search.ts for FTS5 | KeywordSearch | HTTP 400 for absent/empty query. | Local match |
| AC-SEARCH-06 | [001](../specs/001-catalog-search/spec.md) | 0001 books + 0002 FTS5 | index.ts; search.ts for FTS5 | KeywordSearch | CHG-001 padded inputs equivalent; whitespace-only 400. | Local match |
| AC-UI-01 | [001](../specs/001-catalog-search/spec.md) | 0001 books/categories | index.ts catalog/detail | BookCatalog / BookDetail / StatusMessage | Real D1 catalog integration + public browser 12 cards, app.test.tsx. | API/component + public UI |
| AC-UI-02 | [001](../specs/001-catalog-search/spec.md) | 0001 books + 0002 FTS5 | index.ts; search.ts for FTS5 | KeywordSearch | Worker HTTP versus SQL; public browser FTS; app.test.tsx API binding. | API/component + public UI |
| AC-UI-03 | [001](../specs/001-catalog-search/spec.md) | 0001 books/categories | index.ts catalog/detail | BookCatalog / BookDetail / StatusMessage | Detail API and component states; full latest browser exception walkthrough not run. | Partial browser evidence |
| AC-ORDER-01 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Real local 201; stock 5→4; one order/item. | Local match |
| AC-ORDER-02 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Real local 409 INSUFFICIENT_STOCK, same SQL totals/stock. | Local match |
| AC-ORDER-03 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | 20/20 independent one-copy races: one 201, one 409; stock zero. | Local match |
| AC-ORDER-04 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Same payload 200 same receipt; changed qty 409 IDEMPOTENCY_CONFLICT. | Local match |
| AC-ORDER-05 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Purchase and each race create one outbox event. | Local match |
| AC-ORDER-06 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Rejected requests preserve totals; negative controls detect bad seeded behavior. | Local match |
| AC-ORDER-07 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Invalid customer, book and qty verified via HTTP + SQL; orders.test.ts. | Local match |
| AC-ORDER-08 | [002](../specs/002-purchase/spec.md) | No DB writes | index.ts write guard; http.ts | PurchaseForm / OrderReceipt | Local 403 and unchanged SQL snapshot; deployed 403 reported December 5. | Local match; remote historical |
| AC-ORDER-09 | [002](../specs/002-purchase/spec.md) | No DB writes | index.ts write guard; http.ts | PurchaseForm / OrderReceipt | HTTP 403/409 structured errors; http.test.ts and orders.test.ts. | Local match |
| AC-UI-04 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | Actual local HTTP/SQL; purchase.test.tsx; browser receipt recorded Dec 5. | Current API/component; browser historical |
| AC-UI-05 | [002](../specs/002-purchase/spec.md) | 0001 orders/items/books/order_events | orders.ts; purchase.ts | PurchaseForm / OrderReceipt | purchase.test.tsx and 409/replay HTTP; fresh offline/retry browser capture not run. | Component/API verified |
| AC-EVT-01 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales | events.ts; index.ts | OrderEventStatus | test-events.mjs stable ID and mark-after-send; real Cloudflare historical. | Local match; remote historical |
| AC-EVT-02 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales | events.ts; index.ts | OrderEventStatus | test-events.mjs inbox and aggregate once; historical duplicate Cloudflare delivery. | Local match; remote historical |
| AC-EVT-03 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales | events.ts; index.ts | OrderEventStatus | test-events.mjs send and transaction rollback/retry; Dec 5 DLQ report. | Local match; remote historical |
| AC-EVT-04 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales | events.ts; index.ts | OrderEventStatus | test-events.mjs scheduled recovery and empty drain; Dec 5 Cron. | Local match; remote historical |
| AC-EVT-05 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales | order-status.ts | OrderEventStatus | test-events.mjs missing/wrong/query-string key; HTTP same 404 for wrong/absent. | Local match |
| AC-SEM-01 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs ranked hydration; real Dec 5 remote search report. | Fake adapter now; remote historical |
| AC-SEM-02 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs removes stale/noncanonical IDs and hydrates current fields. | Local match with fake adapters |
| AC-RAG-01 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs rejects fabricated IDs; Granite regression; live Dec 5 report. | Local match; remote historical |
| AC-RAG-02 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs updates price after generation and returns current D1 values. | Local match with fake adapters |
| AC-RAG-03 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs no-match skips generation. | Local match with fake adapters |
| AC-UI-06 | [003](../specs/003-events-recommendation/spec.md) | 0001 orders/events + 0003 inbox/sales / 0001 books; Vectorize IDs | order-status.ts / semantic.ts; book-index.ts where applicable | OrderEventStatus / KeywordSearch (semantic) / Recommendations | order-status.test.tsx and semantic.test.tsx; local actual Processed; Dec 5 remote search. | Current component/HTTP; remote historical |
| AC-UI-07 | [003](../specs/003-events-recommendation/spec.md) | 0001 books; Vectorize IDs | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | semantic.test.tsx card navigation and unavailable state; RAG historically remote. | Current component; remote historical |
| AC-SEC-01 | [003](../specs/003-events-recommendation/spec.md) | No DB writes | semantic.ts; book-index.ts where applicable | KeywordSearch (semantic) / Recommendations | test-semantic.mjs denied requests call no AI; Dec 5 remote 429. | Local match with fake limiter; remote historical |
| AC-EXT-01 | [004](../specs/004-individual-extension/spec.md) | 0004 wishlist + 0001 books/customers | wishlist.ts | Wishlist | test-wishlist.mjs customer separation, persistence and current fields; HTTP verified. | Local match; acceptance unconfirmed |
| AC-EXT-02 | [004](../specs/004-individual-extension/spec.md) | 0004 wishlist + 0001 books/customers | wishlist.ts | Wishlist | test-wishlist.mjs scoped and repeated deletion, empty state; HTTP verified. | Local match; acceptance unconfirmed |
| AC-EXT-03 | [004](../specs/004-individual-extension/spec.md) | 0004 wishlist + 0001 books/customers | wishlist.ts | Wishlist | test-wishlist.mjs duplicate 409, timestamp, PK/FK constraints; HTTP verified. | Local match; acceptance unconfirmed |
