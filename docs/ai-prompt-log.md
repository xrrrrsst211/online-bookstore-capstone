# Ai Prompt Log

| Date | Selected repo | Prompt (sanitized) | AI proposal | Student decision / approval | Changed files | Actual tests / evidence |
|---|---|---|---|---|---|---|

## 2026-12-01 — Lab 0 preparation and Book Wishlist design

### Student development prompt (verbatim; transport metadata omitted)

```text
Select project: online-bookstore.

Work only inside D:/Labs/online-bookstore-capstone.

Read AGENTS.md, README.md, docs/course-plan.md, docs/lab-checkpoints.md and the project skills.

Complete the remaining Lab 0 preparation tasks:

1. Verify the Spec Kit initialization.
2. Check the Wrangler configuration. Use only the DB binding and local D1.
3. Run typecheck, build, unit tests and UI tests.
4. Verify local D1 connectivity using SELECT 1.
5. Complete docs/proposal.md using Book Wishlist as my individual extension.
6. Design a wishlist_items table with customer_id, book_id, created_at, foreign keys and a composite primary key.
7. Include a user story, three measurable acceptance criteria, proposed API, React interaction and ERD.
8. Update the project Wiki and setup evidence using actual verification results.
9. Record this development prompt in the AI prompt log.

The Wishlist is a design-only proposal. Do not implement it yet.

Preserve existing working files. Do not deploy, perform remote migrations, commit or push changes.

Do not fabricate test results. Report actual completed tasks and remaining problems.
```

### AI response and authorization boundary
- Selected repository: `D:/Labs/online-bookstore-capstone`; baseline HEAD `6d4a984154c507fbf17441232e2253c5b53ffbd8`, with pre-existing local changes.
- Student selected Book Wishlist and authorized local verification, proposal, Wiki, setup evidence and prompt logging. This does not approve implementation or instructor acceptance.
- Proposal: customer–book junction, composite PK/FKs, UTC created_at, three proposed ACs, API, React interaction and ERD in [proposal.md](proposal.md). All extension tests remain Not run.
- Minimal configuration correction: remove trailing comma; retain student resource identity, DB remote:false and default writes:false. Retain ASSETS for the existing React shell (not an additional database/service). Regenerate stale binding declarations using the installed Wrangler rather than hand-editing them.
- Spec Kit initialized at 1.4.2 rather than README candidate 1.4.4; preserve generated files and placeholder constitution pending approval. Node 26 differs from package engine >=22 <23. No toolchain upgrade attempted.
- Actual command results, changed paths and limitations: [setup verification](../evidence/setup/2026-12-01-lab0-verification.md). This newly added agent-generated record is authorized by this prompt; no existing evidence or wiki/raw snapshot is rewritten.
- No Wishlist source, migration or tests implemented; no deployment, remote migration, commit or push.

## 2026-12-01 — Session 1 specifications and planning

### Development prompt (verbatim; transport metadata omitted)
```text
Select project: online-bookstore.

Work only inside D:/Labs/online-bookstore-capstone.

Read AGENTS.md, README.md, docs/course-plan.md, the project skills and initialized Spec Kit instructions.

Prepare all Session 1 specification and planning deliverables:

1. Project constitution.
2. specs/001-catalog-search/spec.md.
3. specs/001-catalog-search/plan.md.
4. specs/001-catalog-search/data-model.md.
5. specs/001-catalog-search/tasks.md.
6. Draft specs/004-individual-extension/ for Book Wishlist, including an ERD.

The common database must contain six tables: categories, books, customers, orders, order_items and order_events.

Include ERD, cardinality, 3NF, primary keys, foreign keys, composite keys, indexes, UNIQUE and CHECK constraints.

Plan a real D1-backed React catalog, categories API, book detail API and parameterized SQL LIKE keyword search by title and author.

Search must be case-insensitive, return at most 10 results, escape literal wildcard characters, return an empty array for unmatched keywords and HTTP 400 for empty queries.

Include AC-SEARCH-01 through AC-SEARCH-05 and AC-UI-01 through AC-UI-03 according to the course plan.

Reserve surrounding whitespace normalization for the later CHG-001 exercise.

Plan SQL JOIN, GROUP BY, EXPLAIN QUERY PLAN, constraint checks and automated tests.

Use local D1 and synthetic data only.

Record this prompt in the AI prompt log.

Prepare the documents and report a concise summary for human approval. Do not implement application code yet. Do not deploy, commit or push.
```

### Agent contribution and pending human decision
- Selected D:/Labs/online-bookstore-capstone; initial Git status clean; existing branch feature/lab1-catalog-search and HEAD 0d2b406343477aecba4b858710f42fd849171946 preserved.
- Read course/project skills and initialized constitution/specify/plan/tasks instructions. Resolved active constitution/spec templates, ran setup-plan and setup-tasks successfully; no extension hooks file present. No reinitialization/template changes.
- Prepared draft constitution 0.1.0-draft, 001 spec/plan/data-model/tasks, supporting research/API/quickstart/checklist, and 004 Wishlist spec/data-model/plan/checklist. Used the two explicitly requested feature directories; .specify/feature.json retains 001 as active. Future 002/003 workflows must explicitly retain course IDs.
- All 30 implementation tasks remain unchecked. All acceptance/runtime tests Not run in this documentation-only task. Human ratification, runtime prerequisite resolution and task approval remain outstanding.
- Proposed ASCII English case-insensitive LIKE, deterministic book-ID order, 100-code-point q cap, literal wildcard escaping and no trim. These are draft decisions for review; CHG-001 normalization is deferred.
- Common model has exactly six tables; Wishlist is a later seventh table, not initial migration content. No application code, migration, seed, tests or deployment config changed. No deploy/commit/push.
- Changed paths: .specify/memory/constitution.md, .specify/feature.json, specs/001-catalog-search/, specs/004-individual-extension/, and this prompt log.

### Actual document verification (2026-12-01)
- Local validation scanned 12 feature Markdown documents: zero broken relative links or detected scaffold placeholders; all eight required course AC IDs present.
- Checked 30 sequential unchecked task IDs and task references to all 25 canonical constrained common-model fields; zero validation errors.
- git diff --check exited 0; only LF-to-CRLF advisory warnings. Protected implementation/config paths had no diff. No application/SQL/UI tests run because this request is documentation-only.
- Final hook check: .specify/extensions.yml absent. Human approval remains pending; document checks do not approve requirements or complete implementation tasks.

## 2026-12-02 - Session 2

AI tools: OpenClaw and ChatGPT.

OpenClaw performed a read-only repository inspection.
ChatGPT assisted with specifications, SQL migration,
TypeScript implementation, React components,
test scripts, troubleshooting and documentation.

The student approved the specification and executed
local commands, browser checks and database tests.

Reported test results are based on observed output.
No remote deployment is claimed.

## 2026-12-02 — final Session 2 remediation
Student authorized local implementation, targeted validation/UI tests, disabled-write SQL verification, FTS recovery documentation, evidence/traceability/Wiki reconciliation, marker normalization, test-only negative-control location and CI coverage. Student prohibited commits/push/merge/tag/deploy/remote DB operations and wiki/raw changes; requested one approval batch for compatibility/governance.
Existing main OpenClaw agent added tests and minimal purchase diagnostics; retained existing React/Worker/D1/Vitest dependencies (no custom framework). Agent executed local Node 22.23.5 checks and recorded actual results in [remediation](session2-remediation.md). Student decisions are [pending](session2-decisions.md). No agents created or student raw evidence rewritten.

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.

## Session 3 second implementation block — 2026-12-05
Student accepted first-block results and authorized AI/Vectorize/RAG/UI/security implementation with local mocks, Node 22 tests, official-doc compatibility checks; prohibited remote resources/inference spending/deploy/Wishlist/commit/push and additional agents. Existing main agent implemented within approved 003, reused installed React/Worker/Vitest/Miniflare/esbuild; no dependencies added. Read current repo first (first block already committed as fb0fb90). Actual tests and unresolved generation-model/native-limiter compatibility are recorded in session3-events-results.md. No model/account availability or student browser evidence fabricated; no raw Wiki edits.
