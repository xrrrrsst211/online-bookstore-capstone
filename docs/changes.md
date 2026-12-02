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
