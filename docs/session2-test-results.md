# Session 2 - Test Results

Date: 2026-12-02
Environment: Local Worker and isolated D1.
Integration and purchase runtime: Node.js 22.

## Automated verification

| Test | Result |
|---|---|
| Typecheck | PASS |
| Build | PASS |
| Unit tests | 11/11 PASS |
| UI tests | 2/2 PASS |
| Integration tests | 8/8 PASS |
| Purchase tests | PASS |
| FTS5 synchronization | 3/3 PASS |
| Concurrency | 20/20 PASS |
| Database invariants | PASS |
| Negative controls | PASS |

## Concurrency experiments

| Experiment | Trials | Overselling | Partial writes | Correct |
|---|---:|---:|---:|---:|
| A - Unsafe without CHECK | 20 | 20 | 0 | 0 |
| B - Unsafe with CHECK | 20 | 0 | 20 | 0 |
| C - Atomic purchase | 20 | 0 | 0 | 20 |

Experiments A and B used a forced read barrier
in an isolated negative-control environment.
Experiment C tested the actual application.

## Database verification

The isolated purchase test reported:
- Orders: 21
- Order items: 21
- Outbox events: 21
- Negative stock records: 0

## Conclusion

A CHECK constraint prevents negative inventory but
does not guarantee atomicity across multiple statements.
Atomic purchase processing preserved database invariants
in all 20 concurrency trials.

## Reproduction

npm run typecheck
npm run build
npm run test:unit
npm run test:ui
npx --yes --package=node@22 node scripts/test-integration.mjs
npx --yes --package=node@22 node scripts/test-purchase.mjs
npx --yes --package=node@22 node scripts/test-negative-control.mjs

## Limitations

These are local test results, not production verification.
Raw evidence consists of student-captured screenshots
and actual terminal output.

## 2026-12-02 remediation rerun (supersedes counts above)
[Actual results and reproduction](session2-remediation.md): Node 22.23.5; typecheck/build PASS; unit 47/47; UI 7/7; integration 8/8 plus SQL writes-disabled nonmutation; purchase validation/error matrix PASS; triggers 3/3; concurrency 20/20; invariants PASS; negative A overselling 20/20 and B partial writes 20/20. All local. Base d1cebee plus uncommitted remediation, not HEAD-only proof.
The new automated observations are agent-executed, not student screenshots. Existing student raw files unchanged. UI failure simulations are mocked transport, hosted CI Not run. Negative-control implementation is tests/concurrency/negative-control.mjs; old scripts entry point retained as wrapper.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.
