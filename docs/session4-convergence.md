# Session 4 convergence and wiki audit | 2026-12-09

**Method:** compared source `11d9b87` with specs 001–004, migrations, Worker routes, React and executed evidence. This is explicit spec/code/test comparison, not a claim that an OpenClaw skill was run. The [traceability matrix](traceability.md#session-4-traceability--2026-12-09) has all 36 ACs. The proposed files do not alter requirements, SQL migrations, shipped code or archived evidence.

| Finding | Status / treatment |
|---|---|
| AC-SEARCH-06 / CHG-001 | Normal, case and padded forms matched within each mode; whitespace-only 400. No change needed. |
| AC-ORDER-01–09 | Local HTTP and SQL matched in tested paths. 20/20 independent races and local 403 nonmutation passed. Public 403 is dated December 5, not a new remote SQL comparison. |
| AC-EVT-01–05 | Local tests matched. Real remote Queue/Cron/DLQ and duplicate delivery were recorded on December 5, not repeated as Session 4 writes. |
| AC-SEM/AC-RAG/AC-SEC | Fresh local fake-adapter cases and historical real evidence exist. Same-set Vectorize benchmark and new remote 429 not run. Respect the approved no-new-AI scope. |
| AC-EXT-01–03 | Implemented at 0004 and verified locally. Instructor acceptance is still unrecorded. |
| AC-UI-03/04/05/06/07 | Fresh component/HTTP and dated browser coverage are separate. Capture the remaining student localhost walkthrough before final handoff. |
| CI scope | Main run #18 passed for the Session 3 commit. Proposed CI extension runs the existing local event and Wishlist scripts. Verify a fresh PR run before citing a final green result. |
| Public release identity | Read-only smoke passed; exact deployed build and D1 bookmark not captured. Final PR, current CI and `final` tag were not present for this draft. |

## Wiki lint and proposed corrections

- Mark setup and Session 2 statements as historical, especially the Wishlist proposal wording and local-only assertions.
- Link each current claim to the tested source SHA and [fresh verification](session4-verification.md) or dated [remote result](session3-events-results.md#final-session-3-verification---2026-12-05).
- Make D1 the source of truth for persisted price/stock and explain that FTS5 and Vectorize are derived indexes.
- Keep full browser/Obsidian use, instructor acceptance, final deployment identity, and no-new-AI limitations visible. No real request key or credential is included.
- Checked internal Markdown and Obsidian link targets in the proposed curated pages. Apply these wiki edits only after student review; no `wiki/raw/` or historical raw evidence is modified.
