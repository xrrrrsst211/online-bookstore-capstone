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