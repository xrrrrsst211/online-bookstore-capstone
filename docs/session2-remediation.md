# Session 2 remediation — 2026-12-02
Project: D:/Labs/online-bookstore-capstone; feature/002-purchase; existing main agent.
Revision: d1cebeeede516598cd889f77a8e1ee649fb913ab PLUS uncommitted remediation, not represented by HEAD alone.
Authority: student local implementation/test/documentation request on 2026-12-02.

## Actual local execution
Node v22.23.5, cached executable. Initial npx version lookup timed out at 60 seconds; cache was inspected and executable version verified before tests. No Node 26 tests.
- Typecheck: three tsconfig projects PASS, exit 0.
- Build: PASS, 192.5 kb ignored bundle.
- Unit: 47/47 PASS. UI: 7/7 PASS (54 combined, 5 files; single worker).
- Integration: 8/8 PASS; valid writes-disabled POST 403; direct SQL stock/order/item/event snapshots unchanged.
- Purchase: PASS; 27 invalid inputs, malformed JSON and method 405; SQL unchanged. Replay/conflict/unknown IDs/insufficient stock pass.
- FTS5 triggers: 3/3 PASS.
- Concurrency: 20/20 PASS. Each stock 0, one order/item/event. Total orders/items/events 21/21/21; negative stock 0.
- Negative A: overselling 20/20. Negative B: partial writes 20/20 and overselling 0. Expected faults, not application failures.

Observed output excerpts (agent transcription, not student-owned raw capture):

disabled writes: [PASS] Disabled writes: SQL snapshots unchanged (all stock, orders, items, events)
purchase: [PASS] Validation/error matrix: 27 invalid inputs, malformed JSON, method 405; SQL unchanged
PURCHASE TESTS: PASS
FTS5 TRIGGERS: 3/3 PASS
CONCURRENCY: 20/20 PASS
DATABASE INVARIANTS: PASS
NEGATIVE CONTROLS A/B: PASS (expected faults detected)

## Reproduction
Use Node 22 for each repository binary: node node_modules/typescript/bin/tsc -p tsconfig.json (also client/tsconfig.json and tests/tsconfig.json); node node_modules/esbuild/bin/esbuild client/main.tsx --bundle --jsx=automatic --minify --outfile=public/assets/app.js; node node_modules/vitest/vitest.mjs run --config vitest.config.ts --maxWorkers=1 --no-file-parallelism; node scripts/test-integration.mjs; node scripts/test-purchase.mjs; node tests/concurrency/negative-control.mjs.

## Boundaries and remaining work
UI regressions use real PurchaseForm/API client with mocked fetch: stock conflict/refetch callback, distinct key conflict, offline retry, simulated committed-but-lost response with identical key/payload and one simulated order/decrement, sold-out disablement. This is not live browser/D1 end-to-end failure proof.
Student reported browser LIKE/FTS, receipt/refresh, sold-out and offline retry on 2026-12-02. Sanitized captures are absent from evidence/browser. Live browser stale-stock, key conflict and committed-response-loss checks remain unverified. No fabricated capture paths. Existing terminal evidence and wiki/raw preserved.
CI now includes purchase/negative controls; hosted execution Not run.
[Approval batch](session2-decisions.md) pending. T004 open; T033 partial pending student raw/browser evidence; T035/T036 prohibited this turn. Student must supply sanitized browser/SQL snapshots and raw Wiki material with date/revision, approve decisions, review diff, then separately authorize commit/PR/merge/tag.

## Final static verification
Git diff --check: PASS (line-ending advisories only). Scanned 41 relative Markdown links in specs/002-purchase, docs and wiki: zero missing file targets (anchors/external URLs not validated). No .integration temporary directories remained. 0001_initial.sql SHA256 unchanged: 3BC1F21ACAF41FD9E98D1933D57FE0B734600AB19276CD84A80B69C139DA492D. No diff under wiki/raw.

## Changed files in this remediation
- src/services/purchase.ts
- tests/unit/orders.test.ts (new)
- tests/ui/purchase.test.tsx (new)
- tests/integration/starter.test.ts
- tests/concurrency/negative-control.mjs (new, moved implementation)
- scripts/test-integration.mjs
- scripts/test-purchase.mjs
- scripts/test-negative-control.mjs (compatibility wrapper)
- .github/workflows/ci.yml
- specs/002-purchase/data-model.md, plan.md, tasks.md
- docs/session2-remediation.md, docs/session2-decisions.md (new)
- docs/traceability.md, browser-test-report.md, session2-test-results.md, search-evaluation.md, changes.md, ai-prompt-log.md
- wiki/index.md, log.md, design-decisions.md, test-results-and-lessons.md
- evidence/tests/README.md, evidence/browser/README.md
- README.md
The two untracked evidence/tests/session2-*.txt files predate this remediation and were not authored or changed here. tasks.md also had pre-existing student changes, preserved.

Verdict: local automated implementation ready for student review; unconditional PR/convergence sign-off awaits approval batch and submission evidence. T004/T033/T035/T036 remain open. No commit/push/merge/tag/deployment/remote DB operation.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.
