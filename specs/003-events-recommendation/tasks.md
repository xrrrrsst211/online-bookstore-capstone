# Session 3 tasks
Status: Approved on 2026-12-05 | 2026-12-05
First events/status block executed locally on 2026-12-05; checked items below are scoped to local verification, not remote service proof.

- [x] T001 Approve 003 spec/plan/data-model/tasks and proposed API/model/threshold/limiter/retry choices; verify core-a identity.
- [ ] T002 Confirm resource/account/cost authorization separately; default to isolated local fake adapters, never remote fallback.
- [x] T003 Add 0003_events.sql inbox/projection/index; constraint/FK tests; preserve 0001/0002 (AC-EVT-02).
- [x] T004 Implement post-commit publisher and stable event IDs; send failure retains purchase success (AC-EVT-01/03).
- [x] T005 Implement bounded scheduled drain and empty-run no-op (AC-EVT-04).
- [x] T006 Implement atomic inbox/projection consumer, duplicate diagnosis and retry/DLQ policy (AC-EVT-02/03).
- [x] T007 Test duplicate/concurrent delivery, aggregate reconciliation, publish failure, send-before-mark crash, consumer rollback/retry, invalid message policy and empty drain.
- [x] T008 Implement key-scoped status API; missing/wrong key identical 404, no key logging/cache (AC-EVT-05).
- [x] T009 Implement status UI with bounded/manual refresh, pending/processed/unavailable states (AC-UI-06).
- [ ] T010 Implement paired-index embedding/query adapter, strict vector IDs, deduplication/ranking/D1 hydration; index update/delete/visibility procedure (AC-SEM-01/02).
- [ ] T011 Implement structured grounded RAG, subset validation, explicit no-match and post-generation D1 refresh (AC-RAG-01/02/03).
- [ ] T012 Implement pre-AI shared limiter/fail-closed dependency handling; prove rejected requests make zero AI calls (AC-SEC-01).
- [ ] T013 Implement semantic/RAG UI, abort/stale guards, D1 cards/detail navigation and dependency states (AC-UI-06/07).
- [ ] T014 Test stale/invalid vector IDs, no-match, unknown RAG IDs, changed D1 price/stock, malformed model output, AI/vector/limiter failure and UI transitions.
- [ ] T015 Separately approve 004 Wishlist spec/plan/tasks before any extension implementation; do not count 003 approval as 004 approval.
- [ ] T016 Run Node 22 typecheck/build/unit/UI/integration and Session 2 purchase/concurrency/negative-control regression; record real output.
- [ ] T017 Only after separate resource/spend approval, verify actual model availability/dimension, isolated Queue/D1 and dev/demo Vectorize visibility; calibrate threshold with approved queries. Label local mocks separately.
- [ ] T018 Student captures sanitized browser/network/SQL evidence; update traceability, AI log and curated Wiki without rewriting raw evidence.
- [ ] T019 Converge spec/code/tests/evidence and review security/recovery limitations; later commit/PR/deployment require separate authorization.

Dependencies: T001 before coding; T003 before T004–T008; T010/T012 before AI endpoints; T008/T010/T011 before UI integration. T016 after implementation. T002 approval gates T017 only; deterministic local work may proceed after T001. Wishlist remains separately gated.

## Execution authorization — 2026-12-05
Student approved these documents and all defaults. Only additive events migration, outbox/scheduled recovery, consumer/projection, protected status and React status with local tests are authorized now. No semantic/RAG/Wishlist/remote resources/spending/deployment/commit/push. Original defaults remain approved for future separately authorized blocks.

## First-block verification — 2026-12-05
T003–T009 complete for local scope. T006/T007 use mocked Queue send/ack/retry with real Miniflare D1; actual platform retry-limit/DLQ delivery remains T017, not claimed verified. T009 covers order-status portion of AC-UI-06, not semantic results. T016 executed for current block (typecheck/build/unit/UI/integration/purchase/concurrency/negative controls); remains open for later authorized blocks. T002 remote approval, T010–T015 AI/Wishlist, T017 remote proof, T018 student evidence and T019 full convergence remain open. See docs/session3-events-results.md.
