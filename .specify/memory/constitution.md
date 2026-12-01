<!-- Sync Impact Report: placeholder scaffold -> 0.1.0-draft (first governance proposal).
Added: five project principles, safety constraints, approval workflow and governance.
Removed: example placeholder text only. Templates/commands unchanged.
TODO: human ratification date; remove this review comment before an approved commit. -->
# Online Bookstore Constitution

Status: DRAFT FOR HUMAN APPROVAL. Preparing this document does not authorize implementation.

## Core Principles

### I. Relational integrity and normalization
D1 MUST be authoritative for books, money, inventory and orders. The common model MUST contain
categories, books, customers, orders, order_items and order_events in 3NF. PK, FK, composite keys,
UNIQUE, NOT NULL and CHECK constraints MUST enforce row-level invariants. Derived display values
MUST NOT replace database facts. Historical order-item prices are purchase-time facts.

### II. Approved specifications before implementation
Every feature MUST have measurable ACs, a reviewed model/contract and dependency-ordered tasks.
The student MUST approve the constitution, specification, plan and implementation tasks before code
or migration work. A draft is not approval. Behavior changes MUST use a reviewed CHG entry and
regression tests; surrounding search whitespace normalization is reserved for CHG-001.

### III. Safe SQL and atomic state changes
All request values MUST be bound parameters; literal LIKE metacharacters MUST be escaped separately.
Future purchases MUST use atomic D1 batches, nonnegative stock and request-key uniqueness, and
create the order/item/outbox consistently. Zero affected rows alone MUST NOT be treated as rollback.
No purchase, FTS, Queue or Wishlist implementation is authorized by Session 1 planning.

### IV. Full-stack consistency and demonstrable verification
React MUST load catalog/search/detail from Worker APIs backed by D1, not hard-coded production data
or browser-side search. Loading, empty, error and detail states MUST be visible and accessible.
Each AC MUST map to automated tests and appropriate SQL/API/browser evidence. Mocks prove component
behavior only. Unexecuted checks MUST say Not run; no invented passes, screenshots or performance.

### V. Local safety, provenance and minimal dependencies
Use synthetic customers/books and simulated purchases only. Use the existing single main agent and
selected repository. Retain DB as the only D1/service resource and ASSETS for static UI in this phase.
Every SQL command MUST target local D1. Do not deploy, commit, push, change remote resources, expose
secrets, or modify unrelated projects. Prefer the existing React/Worker/D1/Vitest toolchain over new
services or dependencies. Preserve student files and source evidence.

## Scope and Safety Constraints
Session 1 designs the six-table foundation and read-only catalog/search/detail. Later features need
separate approval. Default WRITES_ENABLED remains false; future mutation routes MUST enforce it.
Money MUST use integer cents. Foreign keys remain enabled; constraint tests use isolated fixtures,
never a shared database reset. Source/test artifacts are distinct from generated bundles and evidence.

## Development Workflow and Quality Gates
Read project rules and actual Git status first. Specify -> clarify -> plan -> tasks -> human approval
-> implement -> run local unit/UI/integration/SQL checks -> compare with ACs -> review actual evidence.
Approval must identify accepted paths/task IDs and unresolved exclusions. Do not silently promote a
proposal to approved. Record prompts and decisions in docs/ai-prompt-log.md. Wiki is derivative;
student-owned raw evidence is not rewritten. Stop dependent work when a runtime gate fails.

## Governance
This draft proposes project governance consistent with AGENTS.md and the course plan, not a replacement
for higher-priority safety rules. Student ratification is pending; instructor acceptance is additionally
needed for narrowed Wishlist scope. Amendments require rationale, impacted ACs/tasks, human approval,
and actual regression results when code changes. Use major versions for incompatible principles,
minor for added governance, patch for clarification; 0.1.0-draft is the first proposal, not ratified 1.0.
Review compliance at planning and implementation handoff; exceptions need explicit approval.

**Version**: 0.1.0-draft | **Ratified**: TODO(RATIFICATION_DATE): pending human approval | **Last Amended**: 2026-12-01
