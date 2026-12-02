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
