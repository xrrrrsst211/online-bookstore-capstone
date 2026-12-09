# Changes

| CHG ID | Date | Original requirement | Observed issue | Proposed change / AC | Approval | Commit / regression evidence |
|---|---|---|---|---|---|---|

CHG-001: planned trim exercise; document Case A or Case B only after actual observation.

## CHG-001 - Search Query Normalization

Date: 2026-12-01
Status: Approved and implemented

### Requirement
Remove surrounding whitespace from search queries.

### FR-SEARCH-06
The search API must normalize the keyword before validation.

### AC-SEARCH-06
- A padded keyword returns the same results as the normal keyword.
- A whitespace-only query returns HTTP 400.

### Implementation
Added trim() to the search query in src/index.ts.

### Verification
Manual HTTP requests using curl.
## CHG-002 - Session 2 Database and Purchase Extension

Date: 2026-12-02
Status: Approved and implemented; verification partially complete.

Approved specification:
specs/002-purchase/spec.md

Implementation:
- Added FTS5 migration and synchronization triggers.
- Preserved existing LIKE search.
- Added atomic purchase processing.
- Implemented inventory protection and idempotency.
- Added transactional outbox insertion.
- Extended React search and purchase interfaces.
- Added server-generated purchase receipts.

Verification:
- Unit tests: 11/11 PASS.
- Integration tests: 8/8 PASS.
- UI tests: 2/2 PASS.
- FTS5 triggers: 3/3 PASS.
- Concurrency trials: 20/20 PASS.
- Negative controls A/B: expected faults detected.
- Browser purchase and sold-out protection: PASS.

Student approval: 2026-12-02.
Final commit and pull request: Pending.

## 2026-12-02 authorized remediation addendum
Student authorized Session 2 implementation/tests/docs/local runs. Added targeted route/UI regressions and SQL nonmutation proof; completed post-rollback customer diagnostic and sanitized static logging; moved unsafe test implementation under tests/concurrency with wrapper compatibility; CI includes purchase and negative controls. 0001 migration unchanged. No new feature or schema behavior approved implicitly.
Current results: [remediation](session2-remediation.md). Compatibility/governance decisions remain [proposed](session2-decisions.md), not a completed CHG approval.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.

## Session 4 review | 2026-12-09

CHG-001 was rechecked. For both LIKE and FTS5, `database`, `DATABASE`, and `  database  ` returned the same ordered IDs within each mode. A whitespace-only query returned HTTP 400. The requirement and its existing implementation are unchanged. See [search evaluation](search-evaluation.md#session-4-search-evaluation--2026-12-09).

This package proposes documentation, wiki and CI coverage updates only. No new feature change or instructor feedback is recorded.
