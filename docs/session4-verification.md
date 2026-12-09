# Session 4 verification | 2026-12-09

**Repository:** [Online Bookstore](https://github.com/xrrrrsst211/online-bookstore-capstone)
**Tested source:** `11d9b874cc9c4b105ed3d9d3f1bc86b1550231f7`, public `main` on December 9. Node 22.23.5; Wrangler 4.50.0; fresh synthetic D1 fixtures. No product code, specs, migrations, raw evidence, or remote resources changed. Proposed documentation and two existing local CI checks only.

## Current verification

| Check | Observed result | Reproduction / scope |
|---|---|---|
| Locked install, binding types, TypeScript and React build | Successful | `npm ci`, `npm run generate-types`, `npm run typecheck`, `npm run build` |
| Unit / React UI | 47/47 and 18/18 passed | Existing Vitest projects; UI uses mocked HTTP, not a full browser |
| Worker + D1 integration | 8/8 existing tests passed | Actual Worker and static bundle on local Miniflare; `tests/integration/starter.test.ts` |
| Orders / stock / replay / API errors | 5→4 on first 201, replay 200 with the same receipt, 409 for conflict and insufficient stock, invalid input nonmutating | Actual HTTP, D1 SQL assertions and local fixture |
| Concurrency | 20/20: one 201, one 409, stock 0, exactly one order, item and event per fixture | Actual concurrent HTTP; SQL checks on separate one-unit fixtures |
| FTS5 synchronization | Insert, update and delete: 3/3 | Actual Worker search and local SQL |
| Negative controls | A/B detected the seeded integrity failures | `node tests/concurrency/negative-control.mjs`; disposable local data |
| Events and recovery | 9/9 | `node scripts/test-events.mjs`: local D1 and mocked transport; separate local Queue reached Processed after real HTTP purchase |
| Semantic / RAG | 10/10 | `node scripts/test-semantic.mjs`: real local D1, fake Vectorize, generation and limiter |
| Wishlist | 8/8 plus separate live local HTTP add, duplicate rejection, isolation and removal | `node scripts/test-wishlist.mjs`; current stock read from D1 |
| Read-only guard | Local 403 `WRITES_DISABLED`; all stock and order/item/event snapshots unchanged | Local read-only fixture; not a remote SQL comparison |
| Search | 7 fixed cases, LIKE/FTS5, 5 repeats after each first observation | [Search evaluation](search-evaluation.md#session-4-search-evaluation--2026-12-09) |

The default Wrangler launcher failed in this environment with `uv_interface_addresses`. Its purchase runner also hit a proxy message on JSON stdout. The original runner failures are not reported as passes. The integration cases were rerun unchanged against a local Miniflare Worker, and equivalent purchase/concurrency/SQL checks were executed separately using Miniflare and the real bundled Worker. No application or dependency change was needed. The transfer archive contains the sanitized transcripts and add-on scripts.

## Previously recorded or still pending

- [December 5 Session 3 report](session3-events-results.md#final-session-3-verification---2026-12-05): deployed search/RAG, remote 403/429, Cloudflare Cron/Queue/DLQ and duplicate delivery, local browser purchase/Wishlist. Keep its dates and environments.
- Public browser on December 9: homepage, D1 status, 12-book catalog and FTS5 for `SQL` observed. [Deployment report](deployment-report.md)
- No new live AI calls requested by the student. No new semantic median, ranked IDs, public 429 result, or AI demo with a fresh response is claimed.
- A new full localhost browser run, instructor acceptance, current deployment-version/restore-point record, Session 4 PR/CI and the final tag remain open.
