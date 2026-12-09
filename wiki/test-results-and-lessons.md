# Test results and lessons
Record actual commands, environment, result, evidence path, AC, commit and learning. **Not run** until verified. Keep negative controls clearly labeled.

## 2026-12-01 — Lab 0 local verification
See [[sources/lab0-2026-12-01]] and the [actual setup record](../evidence/setup/2026-12-01-lab0-verification.md) for command results and limitations. Baseline tests do not verify Wishlist AC-EXT-01/02/03: those remain **Not run**, design only. jsdom with mocked fetch is not live browser/D1 proof. Local D1 SELECT 1 demonstrates connectivity, not a business schema.

Lessons: JSONC accepted by Wrangler can still fail the starter runner’s strict JSON.parse; generated binding declarations can be stale even when TypeScript passes; successful checks on Node 26 do not establish Node 22 reproducibility.

Final requested checks: typecheck/build passed, unit 1/1 passed, UI single-worker retry 2/2 passed, local D1 returned ok=1. Default UI attempt was cancelled after stalled startup; extra HTTP integration failed its Worker health startup check. Exact commands/output: [local checks](../evidence/setup/2026-12-01-local-checks.txt). No Wishlist AC is marked passed.


## Session 1 - Verification Results

Date: 2026-12-01

- TypeScript typecheck: Passed.
- React build: Passed.
- Unit tests: 1/1 passed.
- UI tests: 2/2 passed.
- Local D1 migration: Passed.
- Database seed: 12 books loaded successfully.
- Catalog API: Working.
- React catalog: Displays actual D1 records.
- Keyword search: Returns matching database records.
- Empty search results: Verified.
- Browser Network: Verified JSON API response.
- CHG-001: Whitespace normalization implemented.

## Known Limitations

The automated integration test runner failed during
database seeding with ERR_INVALID_STATE.

SQL seed statements were successfully executed
individually using PowerShell.

Node.js 26 differs from the required Node.js 22.
Spec Kit 1.4.2 differs from the recommended version.

OpenClaw reached its AI usage limit during Session 1.
Implementation was continued with ChatGPT assistance.

Telegram connectivity was configured successfully.
Project selection was verified through the Dashboard.

No remote deployment was performed.
## 2026-12-02 - Session 2 test results

- Typecheck and build: PASS.
- Unit tests: 11/11 PASS.
- Integration tests: 8/8 PASS.
- UI tests: 2/2 PASS.
- FTS5 synchronization: 3/3 PASS.
- Atomic purchase concurrency: 20/20 PASS.
- Negative control A: overselling in 20/20 trials.
- Negative control B: partial writes in 20/20 trials.
- Actual application: no overselling or partial writes in 20 trials.

Lesson: CHECK constraints protect inventory but do not
replace atomic transactions.

Source: [Session 2 test results](../docs/session2-test-results.md).

Limitations: local verification only; full UI retry
verification and search benchmarking remain unconfirmed.

## 2026-12-02 remediation update
Supersedes earlier current-status counts/retry uncertainty only; historical records remain intact. Node 22.23.5: unit 47/47, UI 7/7, integration 8/8, purchase/SQL invariants PASS, FTS triggers 3/3, concurrency 20/20, negative A/B faults detected 20/20 each. [Source and commands](../docs/session2-remediation.md), AC-ORDER-01–09 / AC-UI-04–05, base d1cebee plus uncommitted remediation. UI mocked failure tests are not live-browser proof. Student reports offline retry verified; sanitized browser capture and live conflict/committed-response-loss demonstration remain missing. Search benchmarking belongs to later sessions.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](../docs/session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.

## Session 4 evidence | 2026-12-09

Node 22 source baseline `11d9b87`. Local: 47 unit, 18 component UI, 8 Worker/D1 integration, 20 concurrency, 9 event, 10 mocked semantic/RAG, and 8 Wishlist groups passed. Remote public GET smoke is dated Dec 9. Real Queue/RAG and 403/429 come from the Dec 5 report. See [scope and limitations](../docs/session4-verification.md) and [search evidence](../docs/search-evaluation.md). No fresh live inference or local full-browser capture is claimed.
