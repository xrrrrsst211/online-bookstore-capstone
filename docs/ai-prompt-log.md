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
