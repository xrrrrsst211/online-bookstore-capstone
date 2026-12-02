# Implementation Plan: Catalog and Keyword Search

**Branch**: existing feature/lab1-catalog-search | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Status**: DRAFT FOR HUMAN APPROVAL. Documentation only; no implementation authorized.

## Summary
Design exactly six normalized common tables, a read-only Worker API over local D1, and a real React
catalog/search/detail journey. Use parameterized literal-substring LIKE and explicit ASCII case folding.
Do not implement surrounding-whitespace normalization, FTS or purchases. [Research](research.md),
[data model](data-model.md), [API contract](contracts/api.md) and [tasks](tasks.md) define the proposal.

## Technical Context
- Language/version: existing TypeScript 5.9.3, React/React DOM 19.1.1, TSX browser components.
- Primary dependencies: existing Wrangler 4.50.0, esbuild 0.25.12, Vitest 3.2.4, jsdom 26.1.0 and Testing Library.
- Storage: local D1 binding DB only; ASSETS serves same-origin static files. No added remote service.
- Testing: pure helper unit tests, mocked-fetch component tests, isolated local Worker HTTP/SQL tests,
manual browser/network comparison to direct D1 queries. All proposed feature tests Not run.
- Target: existing Windows development host, course Node 22 engine, Worker runtime and modern browser.
- Project type: existing single-repository web application; preserve starter separation of runtime types.
- Performance goal: max 10 search results; deterministic order, no latency claim without measurements.
- Scale: small synthetic course fixture; at least 12 search matches to test cap; no load SLA/pagination.
- Constraints: human approval before code/migrations, synthetic data, local-only operations, default write guard.
- Known prerequisite: prior Lab 0 record reports Node 26 versus required 22, Spec Kit 1.4.2 versus README
candidate 1.4.4, and HTTP Worker startup failure. Recheck/resolve with approval before implementation;
these are historical recorded limitations, not claims of current runtime failure or blockers to drafting.

## Constitution Check
Pre-design and post-design document review: proposed design aligns with all five principles in
[constitution](../../.specify/memory/constitution.md). Integrity: six tables/constraints/3NF defined;
spec-first: draft-only tasks; safe SQL: binds and escaping; full-stack proof: AC mapping; safety: local synthetic.
**Human ratification and implementation approval gates remain CLOSED.** No waiver inferred from drafting.
No technical governance exception proposed. Runtime checks are prerequisites, not completed checks.

## Project Structure
Documentation: spec.md, plan.md, research.md, data-model.md, contracts/api.md, quickstart.md,
tasks.md and checklists/requirements.md. User explicitly requested 001 and 004 paths; retain course
002/003 numbering for later explicit workflows rather than renumbering them after the 004 draft.
Current Spec Kit feature pointer stays on 001; branch is unchanged.

Planned implementation paths (not created here):
- migrations/0001_initial.sql; sql/seed.sql — approved six-table foundation and synthetic seed.
- src/services/catalog.ts; src/services/search.ts; src/routes/catalog.ts; src/routes/search.ts; src/index.ts.
- client/types.ts; client/api.ts; client/App.tsx; client/components/BookCatalog.tsx, BookCard.tsx,
KeywordSearch.tsx, BookDetail.tsx; reuse StatusMessage.tsx.
- tests/unit/search.test.ts; tests/integration/schema.test.ts, catalog.test.ts, search.test.ts;
tests/ui/catalog.test.tsx, search.test.tsx, detail.test.tsx; tests/fixtures/catalog.sql;
scripts/test-integration.mjs for isolated fixture provisioning only after approval.
Use the existing stack and scripts; do not introduce another backend, ORM, agent or paid service.

## Phase 0: Decisions and risks
See research.md. The installed Spec Kit templates were resolved through its PowerShell resolver;
no reinitialization or template edits. Ordinary prepared D1 statements suffice. Contains-LIKE may scan;
record real query plans rather than promising a B-tree speedup. Case-insensitivity is ASCII-scoped to
course English data; full Unicode folding is excluded pending a separate requirement.

## Phase 1: Design and data flow
1. Browser loads categories and books through typed same-origin fetch helpers; Worker reads D1.
2. List/detail JOIN categories; server maps snake_case rows to the contract's camelCase fields.
3. Route /api/books/search before /api/books/:id; preserve /api/health, JSON 404 and write guard.
4. Validate q and bind an escaped pattern, not a concatenated SQL statement. Do not trim q in API or UI.
5. BookCatalog/BookCard show category and D1 price/stock; selecting a book fetches current detail.
6. KeywordSearch submits exactly entered text, locks submit/input while pending and encodes q safely.
Abort requests on unmount and ignore obsolete catalog/detail responses when navigation changes.
7. Display loading via role=status/aria-live, errors via alert with retry, empty results separately;
never silently substitute fixture books. Search is not Array.filter over loaded catalog.

## Verification and traceability strategy
- US1: AC-UI-01 plus catalog/category contract checks; compare API and browser values with D1 JOIN.
- US2: AC-SEARCH-01..05 and AC-UI-02; title-only/author-only/both fixtures, mixed ASCII case,
12 matches -> first ten IDs, unmatched -> books:[], absent/empty -> 400; %, _, backslash and quote probes.
- US3: AC-UI-03; direct detail IDs, invalid/missing ID handling, loading/error/empty/detail/retry states.
- Shared: all six-table PK/FK/UNIQUE/CHECK/null constraints, JOIN, zero-inclusive GROUP BY,
EXPLAIN QUERY PLAN and foreign_key_check described in data-model.md.
- Pure tests establish helper behavior; real HTTP+SQL fixture assertions establish backend behavior;
manual browser checks establish rendered/network consistency. Never substitute one layer for another.
- Test cases are written before their implementation, observed failing for the expected missing behavior,
then rerun. No acceptance result is claimed in this planning turn.

## CHG-001 boundary
No trim or whitespace collapse anywhere in Session 1. After baseline approval/implementation, manually
observe padded query behavior and record it as an observation, not a passed AC-SEARCH-06. Then propose
and approve FR-SEARCH-06/AC-SEARCH-06 in docs/changes.md before code/test changes. If already normalized,
record the unexpected prior behavior and its provenance rather than silently blessing it.

## Complexity Tracking
No proposed exception; raw D1 SQL, existing React components and current tests are sufficient.
Six-table relational foundation is required course work, not an excuse to implement later purchases.
