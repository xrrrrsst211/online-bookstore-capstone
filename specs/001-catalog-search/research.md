# Design decisions — not runtime experiments
Status: Draft, 2026-12-01. Sources: ../../docs/course-plan.md sections 4, 5, 7 and 9;
../../README.md; ../../docs/proposal.md; initialized Spec Kit commands. No new web/library installation.

- Decision: reuse existing D1/Worker/React/Vitest stack. Rationale: already supplied and adequate.
Alternatives: ORM/new search service rejected as unnecessary for explicit SQL assessment.
- Decision: lower(title/author) LIKE lower(bound pattern) with ESCAPE backslash. Rationale: explicit
ASCII case-insensitive literal contains behavior; escape backslash first, then percent/underscore.
Alternatives: equality/prefix search do not meet contains semantics; FTS5 belongs to Lab 2.
- Decision: ascending book ID, fixed LIMIT 10. Rationale: deterministic tests, no relevance ranking promise.
- Decision: raw decoded q length 1..100 code points, one parameter, reject NUL. Rationale: bounded input;
no trim or whitespace-only special handling, so CHG-001 remains a real later exercise.
- Decision: six tables with RESTRICT FKs; integer cents and explicit storage-class checks. Rationale:
protect relational history and avoid assuming SQLite INTEGER affinity alone rejects fractional values.
- Decision: use existing local integration runner with fresh fixture provisioning after approval.
Rationale: no destructive reset or accidental .dev.vars/remote binding adoption.
- Decision: indexes for FK equality paths, not speculative substring acceleration. Verify actual plans.
- Outstanding approval prerequisites: constitution/spec/task ratification, runtime/version alignment and
instructor acceptance of narrowed Book Wishlist scope. No invented research or benchmark results.
