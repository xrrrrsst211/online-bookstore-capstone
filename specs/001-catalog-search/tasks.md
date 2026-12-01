# Tasks: Catalog and Keyword Search

Status: DRAFT FOR HUMAN APPROVAL, 2026-12-01. Every task is unstarted; no code or migration authorized.
Input: [spec](spec.md), [plan](plan.md), [data model](data-model.md), [contract](contracts/api.md).
Tests explicitly requested. Paths below are future targets, not files created by this drafting task.

## Phase 1: Setup and approval gates
- [ ] T001 Record explicit human ratification of .specify/memory/constitution.md and approval of specs/001-catalog-search/{spec,plan,data-model,tasks}.md in docs/reviews.md; do not proceed without it.
- [ ] T002 Recheck Node/Spec Kit alignment and resolve local Worker startup with approval; record actual findings in docs/reviews.md using README.md and evidence/setup/2026-12-01-lab0-verification.md as historical context, not current proof.

## Phase 2: Foundational (blocks all stories)
- [ ] T003 Design isolated positive/negative schema tests in tests/integration/schema.test.ts for every constraint in data-model.md; establish expected missing-schema failure before adding migration.
- [ ] T004 Define categories in migrations/0001_initial.sql, implementing data-model.md categories.id and categories.name constraints.
- [ ] T005 Define books and idx_books_category_id in migrations/0001_initial.sql, implementing data-model.md books.id, books.category_id, books.title, books.author, books.description, books.price_cents and books.stock constraints.
- [ ] T006 Define customers in migrations/0001_initial.sql, implementing data-model.md customers.id and customers.demo_identifier constraints.
- [ ] T007 Define orders and idx_orders_customer_id in migrations/0001_initial.sql, implementing data-model.md orders.id, orders.customer_id, orders.request_key and orders.created_at constraints.
- [ ] T008 Define order_items and idx_order_items_book_id in migrations/0001_initial.sql, implementing data-model.md order_items.order_id, order_items.book_id, order_items.quantity and order_items.unit_price_cents constraints and composite PK.
- [ ] T009 Define order_events in migrations/0001_initial.sql, implementing data-model.md order_events.id, order_events.order_id, order_events.event_type, order_events.created_at, order_events.published_at and order_events.processed_at constraints and composite UNIQUE.
- [ ] T010 Prepare synthetic demo seed in sql/seed.sql and isolated tests/fixtures/catalog.sql with empty category, title-only/author-only/both matches, 12 matches, literal %, _, backslash, quotes and zero-stock book; preserve existing data and do not print order request keys.
- [ ] T011 Extend scripts/test-integration.mjs to apply approved migration/fixture only to its fresh local D1 state; enforce local-only bindings and default writes-disabled; execute T003 constraint matrix and foreign_key_check, record real failures/results in docs/reviews.md.
- [ ] T012 Establish contract types/mappers in client/types.ts and client/api.ts and preserve src/http.ts error envelope; mapping must follow data-model.md field constraints and contracts/api.md; do not add trimming.

## Phase 3: User Story 1 — Catalog/categories (P1, MVP)
Goal: real stored catalog and categories; independent proof is API/browser/SQL field agreement (AC-UI-01).
- [ ] T013 [P] [US1] Add list/categories/JOIN/empty/error contract tests in tests/integration/catalog.test.ts; observe failures for missing behavior.
- [ ] T014 [P] [US1] Add loading/catalog/empty/error/retry component tests in tests/ui/catalog.test.tsx; explicitly label mocked fetch coverage.
- [ ] T015 [US1] Implement prepared list/categories JOIN queries and row mapping in src/services/catalog.ts and src/routes/catalog.ts, following data-model.md books/category definitions and contracts/api.md; wire src/index.ts without changing health/write guard.
- [ ] T016 [US1] Implement BookCatalog.tsx and BookCard.tsx under client/components/ with typed fetch helpers in client/api.ts and orchestration in client/App.tsx; visible categories, current price/stock, accessible status and stale-response protection; rerun T013/T014.

## Phase 4: User Story 2 — Literal keyword search (P2)
Goal: AC-SEARCH-01..05 and AC-UI-02; independent proof is ordered HTTP IDs versus direct SQL fixture expectations.
- [ ] T017 [P] [US2] Add escaping/input tests in tests/unit/search.test.ts for ASCII case, backslash-before-wildcard escaping, literal %, _, quotes, absent/empty/duplicate/oversized/NUL q; no trim/normalization AC.
- [ ] T018 [P] [US2] Add real HTTP/SQL tests in tests/integration/search.test.ts for all five search ACs, 12-match cap, title-only/author-only/both deduplication and injection-looking text; observe intended missing-feature failures.
- [ ] T019 [P] [US2] Add exact submitted-q, pending lock, empty/error and returned-ID rendering tests in tests/ui/search.test.tsx for AC-UI-02/03; do not expect surrounding-whitespace equivalence.
- [ ] T020 [US2] Implement validation/escaping and bound LIKE query in src/services/search.ts per contracts/api.md using data-model.md books.title/books.author; immutable ORDER BY/LIMIT, no SQL interpolation, no trim.
- [ ] T021 [US2] Implement src/routes/search.ts and wire exact route before dynamic book ID in src/index.ts; update client/api.ts helpers without normalization; rerun T017/T018.
- [ ] T022 [US2] Implement client/components/KeywordSearch.tsx and integrate in client/App.tsx with submit lock, cancellation/obsolete-response handling and real API results; rerun T019 and verify AC-UI-02 against local D1.

## Phase 5: User Story 3 — Book detail (P3)
Goal: known/missing detail and loading/error states (AC-UI-03); direct-ID retrieval independent of search.
- [ ] T023 [P] [US3] Extend tests/integration/catalog.test.ts with known-book detail, invalid/absent ID and error-envelope cases; compare JOIN fields with fixture records.
- [ ] T024 [P] [US3] Add tests/ui/detail.test.tsx for detail/loading/not-found/error/retry and stale-selection handling; observe missing behavior before implementation.
- [ ] T025 [US3] Add prepared detail lookup in src/services/catalog.ts and src/routes/catalog.ts with data-model.md books.id validation and contracts/api.md; map current fields, not cached browser values.
- [ ] T026 [US3] Add client/components/BookDetail.tsx, detail helper in client/api.ts and selection in client/App.tsx; retain BookCard navigation and rerun T023/T024.

## Phase 6: Cross-cutting verification and review
- [ ] T027 Execute JOIN, zero-inclusive GROUP BY and EXPLAIN QUERY PLAN comparisons from data-model.md on isolated fixtures; document real output and index rationale in docs/reviews.md; no assumed index use.
- [ ] T028 Run generate-types/typecheck/build/unit/UI/integration and quickstart.md browser/network checks; record actual per-AC results and failures in docs/traceability.md and docs/browser-test-report.md, never promote mocks to live proof.
- [ ] T029 Compare all FRs/ACs and constraints to implementation; review draft/approved status in specs/001-catalog-search/checklists/requirements.md and docs/reviews.md; stop on unmet gates, no deploy/commit/push.
- [ ] T030 Only after baseline review, observe padded query behavior and propose CHG-001 in docs/changes.md with rationale and future FR-SEARCH-06/AC-SEARCH-06; obtain separate approval before adding normalization or its regression tests.

## Dependencies & Execution Order
T001 -> T002 -> T003 -> T004..T009 (serial edits to one migration) -> T010 -> T011 -> T012.
US1: T013/T014 -> T015 -> T016. US2: T017/T018/T019 -> T020 -> T021 -> T022.
US3: T023/T024 -> T025 -> T026. T027/T028 follow all stories; T029 follows verification; T030 is a later change proposal only.
US2/US3 backend tests can run on the foundation independently, but recommended single-writer delivery
is US1 -> US2 -> US3 to avoid src/index.ts, client/api.ts and client/App.tsx conflicts. Do not parallelize
shared-file edits. Gates apply to every branch of this graph.

## Parallel Examples
After foundation: US1 T013 and T014 touch different test files; US2 T017/T018/T019 are independent tests;
US3 T023/T024 are separate backend/UI tests after US1. No parallel implementation on shared files.

## Implementation Strategy
MVP is foundation + US1. Validate locally, then add US2 and US3 as separately testable increments.
No remote release or automatic commit step. Total: 30 tasks; setup/foundation 12, US1 4, US2 6, US3 4,
final review/change-proposal 4. Every checkbox remains unchecked; documentation checks do not complete tasks.
