
# Implementation Tasks — Session 2

Feature: 002-purchase
Status: Pending approval

## Phase 1 — Preparation

- [ ] T001: Verify Session 1 baseline.
- [ ] T002: Review OpenClaw project inspection.
- [ ] T003: Approve specification, plan and data model.
- [ ] T004: Approve compatibility and API decisions.

## Phase 2 — Database and Search

- [ ] T005: Verify existing database constraints.
- [ ] T006: Create the FTS5 migration.
- [ ] T007: Apply migration and verify index backfill.
- [ ] T008: Verify FTS5 synchronization triggers.
- [ ] T009: Implement safe FTS5 query construction.
- [ ] T010: Extend search API while preserving LIKE.

## Phase 3 — Atomic Purchase

- [ ] T011: Implement purchase input validation.
  AC-ORDER-07, AC-ORDER-09

- [ ] T012: Preserve the local write guard.
  AC-ORDER-08

- [ ] T013: Implement atomic purchase batch.
  AC-ORDER-01, AC-ORDER-02, AC-ORDER-06

- [ ] T014: Implement idempotency and conflict handling.
  AC-ORDER-04

- [ ] T015: Implement transactional outbox insertion.
  AC-ORDER-05

- [ ] T016: Implement server-generated receipts.
  AC-ORDER-01

## Phase 4 — React Frontend

- [ ] T017: Extend TypeScript API client.
- [ ] T018: Add search mode selection.
- [ ] T019: Implement PurchaseForm.
- [ ] T020: Implement OrderReceipt.
- [ ] T021: Refresh authoritative inventory.
  AC-UI-04

- [ ] T022: Implement error handling and same-key retry.
  AC-UI-05

## Phase 5 — Verification

- [ ] T023: Run typecheck, build and unit tests.
- [ ] T024: Run UI and integration tests using Node.js 22.
- [ ] T025: Verify successful and rejected purchases using SQL.
- [ ] T026: Verify idempotency and write guard.
- [ ] T027: Run twenty independent concurrency trials.
  AC-ORDER-03

- [ ] T028: Run isolated negative-control experiments.
- [ ] T029: Perform browser verification.

## Phase 6 — Documentation and Delivery

- [ ] T030: Review specification convergence.
- [ ] T031: Update traceability and change records.
- [ ] T032: Record AI assistance and actual test results.
- [ ] T033: Update Obsidian Wiki and evidence index.
- [ ] T034: Document FTS5 recovery limitations.
- [ ] T035: Commit changes and create pull request.
- [ ] T036: Create verified core-a tag after approved merge.

## Completion Rules

Mark tasks complete only after actual verification.

Record failed or unexecuted tests honestly.

Do not perform remote database operations or
deployment without explicit student approval.

## Approval

Student approval: Approved on 2026-12-02.
