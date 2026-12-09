# Evidence index | Session 4

Tested source: `11d9b874cc9c4b105ed3d9d3f1bc86b1550231f7`. The dated Lab 4 summaries below are in the repo draft. Unmodified logs and JSON from the new isolated checks are supplied separately in the Session 4 handoff archive under `evidence/`; do not present them as student-captured screenshots.

| Item | Repository record | Fresh trace / exact provenance |
|---|---|---|
| Node 22 install, types, typecheck/build, 47 unit / 18 UI | [Session 4 verification](session4-verification.md) | `fresh-check-summary.txt` |
| 8 integration cases on local Miniflare | [Integration assertions](../tests/integration/starter.test.ts) | `integration-miniflare.log` |
| Purchase, Queue status and stock, 20 concurrent races, FTS triggers | [Session 4 verification](session4-verification.md) | `worker-release-check.log`, `concurrency-trials.json` |
| Nonmutation guard, ordered SQL/API IDs, 10-result cap, seeded SQL | [Traceability](traceability.md#session-4-traceability--2026-12-09) | `edge-checks.log` |
| Queue retries, RAG grounding, Wishlist, negative controls | [Session 4 verification](session4-verification.md) | `events.log`, `semantic.log`, `wishlist.log`, `negative.log` |
| Search labels, IDs, timings, plans | [Search evaluation](search-evaluation.md#session-4-search-evaluation--2026-12-09) | `search-cases.json`, `search-benchmark.json`, `search-query-plans.json` |
| Public site/asset/API smoke on Dec 9 | [Deployment report](deployment-report.md) | `public-read-only-smoke.json` |
| CI at source baseline | [Successful run #18](https://github.com/xrrrrsst211/online-bookstore-capstone/actions/runs/47538518860) | GitHub, Dec 5, `11d9b87`; no final PR run yet |
| Real Cloudflare Queue/RAG/403/429 and prior local browser | [December 5 report](session3-events-results.md#final-session-3-verification---2026-12-05) | Historical evidence; no new AI, 403 replay, or 429 burst |
| Local UI and pending submission evidence | [Browser report](browser-test-report.md#session-4--2026-12-09) | Add genuine sanitized screenshots, bookmark, deployment version, new PR CI, submitted SHA and tag only after verification |
