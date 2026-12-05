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
