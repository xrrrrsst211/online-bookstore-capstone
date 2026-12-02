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
