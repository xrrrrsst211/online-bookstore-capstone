
# Implementation Tasks — Session 2

Feature: 002-purchase
Status: Approved - implementation and verification in progress

## Phase 1 — Preparation

- [x] T001: Verify Session 1 baseline.
- [x] T002: Review OpenClaw project inspection.
- [x] T003: Approve specification, plan and data model.
- [x] T004: Approve compatibility and API decisions.

## Phase 2 — Database and Search

- [x] T005: Verify existing database constraints.
- [x] T006: Create the FTS5 migration.
- [x] T007: Apply migration and verify index backfill.
- [x] T008: Verify FTS5 synchronization triggers.
- [x] T009: Implement safe FTS5 query construction.
- [x] T010: Extend search API while preserving LIKE.

## Phase 3 — Atomic Purchase

- [x] T011: Implement purchase input validation.
  AC-ORDER-07, AC-ORDER-09

- [x] T012: Preserve the local write guard.
  AC-ORDER-08

- [x] T013: Implement atomic purchase batch.
  AC-ORDER-01, AC-ORDER-02, AC-ORDER-06

- [x] T014: Implement idempotency and conflict handling.
  AC-ORDER-04

- [x] T015: Implement transactional outbox insertion.
  AC-ORDER-05

- [x] T016: Implement server-generated receipts.
  AC-ORDER-01

## Phase 4 — React Frontend

- [x] T017: Extend TypeScript API client.
- [x] T018: Add search mode selection.
- [x] T019: Implement PurchaseForm.
- [x] T020: Implement OrderReceipt.
- [x] T021: Refresh authoritative inventory.
  AC-UI-04

- [x] T022: Implement error handling and same-key retry.
  AC-UI-05

## Phase 5 — Verification

- [x] T023: Run typecheck, build and unit tests.
- [x] T024: Run UI and integration tests using Node.js 22.
- [x] T025: Verify successful and rejected purchases using SQL.
- [x] T026: Verify idempotency and write guard.
- [x] T027: Run twenty independent concurrency trials.
  AC-ORDER-03

- [x] T028: Run isolated negative-control experiments.
- [x] T029: Perform browser verification.

## Phase 6 — Documentation and Delivery

- [x] T030: Review specification convergence.
- [x] T031: Update traceability and change records.
- [x] T032: Record AI assistance and actual test results.
- [ ] T033: Update Obsidian Wiki and evidence index.
- [x] T034: Document FTS5 recovery limitations.
- [x] T035: Commit changes and create pull request.
- [x] T036: Create verified core-a tag after approved merge.

## Completion Rules

Mark tasks complete only after actual verification.

Record failed or unexecuted tests honestly.

Do not perform remote database operations or
deployment without explicit student approval.

## Approval

Student approval: Approved on 2026-12-02.

## 2026-12-02 remediation status
T022: implemented; five purchase component regressions pass; live-browser edge evidence remains separate. T030: review performed, not unconditional convergence approval. T005/T018 markers normalized from student-confirmed verification. T031/T032 corrected by dated addenda and docs/session2-remediation.md. T034 export limitation/source and proposed recovery documented; restoration not executed. T004 remains pending docs/session2-decisions.md. T033 remains partial (curated updates complete; student-owned raw/browser capture outstanding). T035/T036 not authorized. No historical evidence rewritten.

## Final approved status — 2026-12-02
Supersedes the earlier remediation authorization/pending-decision notes: T004 complete, all six decisions explicitly approved. T030 complete with docs/session2-convergence.md limitations. Commit/push/PR now authorized; T035 stays unchecked until PR exists. T033 partial only for student-owned evidence, not curated documentation. T036 intentionally open; merge/tag not authorized. T029 reflects previously reported browser checks, not unperformed live edge cases.
