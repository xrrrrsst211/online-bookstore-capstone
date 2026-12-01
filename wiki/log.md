# Wiki log
Append date, action (ingest/query/lint), source path, commit, pages changed, and outstanding questions. No executed student evidence yet.

## 2026-12-01 — Ingest and design cross-links
- Authority: student explicitly requested local setup verification, a design-only Wishlist proposal, setup evidence and Wiki updates.
- Sources: [setup record](../evidence/setup/2026-12-01-lab0-verification.md), [proposal](../docs/proposal.md), [prompt log](../docs/ai-prompt-log.md); source page [[sources/lab0-2026-12-01]].
- Revision: `6d4a984154c507fbf17441232e2253c5b53ffbd8` plus local uncommitted changes, observation 2026-12-01.
- Curated pages updated: index, design-decisions, test-results-and-lessons, this log, source page. Historical template statements above describe the previous unpopulated state. No wiki/raw files were changed.
- Open issues: toolchain version alignment, student ID, instructor acceptance of Wishlist scope, approved constitution/spec/tasks, live browser/Obsidian proof. See setup record for any runtime failures.

### Lint and verification follow-up
Local D1 SELECT 1 succeeded. Additional local HTTP integration failed before tests because the Worker did not become healthy within the startup window. Documentation link scan returned `DOCUMENT_LINK_ERRORS=[]`; `git diff --check` returned 0 (line-ending conversion warnings only). Integration temporary directory was absent after the runner finished. These checks do not prove browser rendering or Wishlist acceptance.
