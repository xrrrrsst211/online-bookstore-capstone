# Session 3 first block — actual verification
Date: 2026-12-05. Project D:/Labs/online-bookstore-capstone; branch feature/003-advanced.
Baseline HEAD c0294dbdd5898e74e894a29f94d99fee12a122e0 plus uncommitted changes. Existing main agent only.
All four 003 planning documents/defaults approved by student on 2026-12-05. Execution limited to events/status; no semantic/RAG/Wishlist or external resources.

## Implementation / AC mapping
- 0003_events.sql: additive processed_events inbox, sales_daily projection and unpublished-event partial index. 0001/0002 unchanged.
- src/services/events.ts: stable event ID publication after commit, mark only after send, bounded scheduled recovery, atomic inbox/projection/status batch; duplicate lookup after rollback, ack/retry handling. AC-EVT-01–04.
- src/routes/orders.ts and src/index.ts: waitUntil publication after successful purchase; publication failure never cancels committed receipt; scheduled/queue entry points.
- src/routes/order-status.ts: bound order ID/request-key lookup, no-store, identical missing/wrong-key/missing-order 404. AC-EVT-05.
- client/components/OrderEventStatus.tsx and OrderReceipt.tsx: manual status refresh through existing client/api.ts getOrderStatus, header-only key, loading/pending/processed/unavailable/stale-response protection. Order-status portion AC-UI-06.
- wrangler.events.local.json: separate isolated local DB/Queue config, five-minute schedule, max_retries 3 and dedicated DLQ name. Original wrangler.jsonc unchanged. No remote provisioning and no AI binding.

## Actual checks (Node v22.23.5)
- Three-project typecheck PASS; build PASS (193.4 kb bundle).
- Unit 47/47 PASS; UI 10/10 PASS (57 total). Three new status UI cases: pending/processed header flow, denied/unavailable retry, stale receipt response.
- scripts/test-events.mjs: 9/9 PASS. Real isolated Miniflare D1, mocked Queue transport; calls actual Worker fetch/scheduled/queue handlers. Stable post-commit send, unauthorized status, concurrent duplicates, schema constraints, publication failure/empty drain, forced batch rollback/retry, send-before-mark crash, invalid-message retry and purchase replay verified.
- First event run failed due to comparison including variable D1 timing metadata. Test corrected to compare result rows; only event suite rerun, 9/9 PASS. No production fix was needed for this assertion.
- Existing integration 8/8 PASS and writes-disabled SQL snapshots unchanged.
- Existing purchase matrix PASS; FTS triggers 3/3; concurrency 20/20; invariants PASS (21 orders/items/events, zero negative stock).
- Negative controls A/B PASS: 20/20 expected overselling / partial-write detections.
Tests ran on disposable local databases. No existing student evidence or wiki/raw changed.

## Boundaries / remaining gates
No failing local checks. Actual Cloudflare Queue delivery, platform retry exhaustion/DLQ and deployed cron remain Not run; retry/ack contract tested with mocks. Standalone local config browser journey also Not run. Student browser/SQL captures remain pending. Original default config has no Queue binding: purchases still succeed and leave pending events; use the separate local config for event demonstrations. Public write flag does not disable processing of previously committed events. No remote fallback.
Remote resources/account/spending require separate authorization. AI/Wishlist implementations intentionally absent. No commit/push/deploy.

## Manual verification (Node 22 active)
From repository root, verify node --version reports v22.x, then:

    npm run typecheck
    npm run build
    node node_modules/vitest/vitest.mjs run --config vitest.config.ts --maxWorkers=1 --no-file-parallelism
    node scripts/test-events.mjs
    node scripts/test-integration.mjs
    node scripts/test-purchase.mjs
    node tests/concurrency/negative-control.mjs

Optional isolated local browser demonstration (not yet executed):

    node node_modules/wrangler/bin/wrangler.js d1 migrations apply DB --local --config wrangler.events.local.json --persist-to .wrangler/events-local
    node node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config wrangler.events.local.json --persist-to .wrangler/events-local --file sql/seed.sql
    node node_modules/wrangler/bin/wrangler.js dev --local --config wrangler.events.local.json --persist-to .wrangler/events-local --port 8787 --test-scheduled

Open http://127.0.0.1:8787, buy a synthetic book and use Refresh order status. Preserve the receipt key privately; never put it in the URL/evidence. The app sends X-Request-Key. Do not run deploy/remote commands with this local-only config.

## Final preservation checks
Git diff --check PASS (line-ending advisory only); no changes to 0001/0002 or original wrangler.jsonc. Hashes match start of this task: 0001 SHA256 92E163F8FCF85A86C9CE4B2466E794FE1C33C5A1DBDA438BCCDAE9C85121C711; 0002 SHA256 754496A15B7EB0A043D368CB2AFED7774AD715E36EE1C91311894C854EE78E10. core-a tag object unchanged aae01d1b9d06a5fc62d15511c5dd565d39f433a2, target commit 7f0a2bbf0642152e9ca81748ebb2053af12040be. No leftover .integration directories. Installed Wrangler help confirms --local, --persist-to, --port and --test-scheduled; scheduled test path is /__scheduled. This validates flags, not browser delivery or platform DLQ behavior.

## Second-block semantic/RAG verification — 2026-12-05
Selected repository: D:/Labs/online-bookstore-capstone; branch feature/003-advanced. Starting/current HEAD fb0fb9061bbccacefbe783ba67f0468a7baf83b0 (first block was already committed by the time this request started). This block is uncommitted. No agents or external inference calls; external documentation reads only.

### Changes and behavior
- src/services/semantic.ts: Workers AI 384-dimensional mean-pooling embeddings; Vectorize topK 10/cosine >=0.5; canonical IDs/dedup/ranking and maximum 5 D1-hydrated cards. Input validation, bounded 4096-byte JSON body, 15-second dependency waits, shared limiter before AI, sanitized errors/no-store. Platform request.cf plus CF-Connecting-IP required; no local/forwarded-header bypass.
- src/services/book-index.ts and scripts/index-books.mjs: operator-only upsert/delete by authoritative D1 existence, index dimension/metric validation and bounded visibility checks (10 attempts). Embeds bounded title/author/description; identical mean pooling for queries/index. Default CLI dry-run does not import any adapter. Explicit execution requires reviewed adapter exports env/index/target and --local-mocks or separately authorized --authorized-remote. No public indexing endpoint, credentials or automatic remote fallback.
- src/index.ts: actual semantic/recommendation routes, preserves other handlers/write guard.
- client/types.ts, client/api.ts, client/App.tsx, client/components/KeywordSearch.tsx, client/components/Recommendations.tsx: semantic mode and RAG UI with loading/empty/error/cards, detail navigation, abort/stale protection; purchase lock retained. Recommendation cards reset after purchase receipt to avoid retained stale inventory.
- scripts/test-semantic.mjs and tests/ui/semantic.test.tsx: real isolated Miniflare D1 plus mocked external services; jsdom UI uses actual client API helper and mocked fetch.
- Four 003 documents, docs/traceability.md and docs/ai-prompt-log.md updated; no historical raw evidence rewritten.

### Actual checks (Node v22.23.5)
- Worker/client/test typechecks: PASS. Client build: PASS (195.2 KB).
- Vitest: 47 unit + 14 UI = 61/61 PASS, 7 files. Four new UI tests cover semantic API/detail, RAG cards/lock/loading, empty/unavailable, abort/late response/unmount.
- scripts/test-semantic.mjs: 9/9 scenario groups PASS. Includes invalid/repeated/NUL/oversized inputs, stale/noncanonical vectors, duplicate/rank/cutoff handling, missing bindings/untrusted identity, shared limiter rejection with zero AI, upstream/dimension/limiter errors, malformed model safe no-match, empty retrieval skips generation, fabricated IDs discarded, post-generation changed price/stock, index upsert/delete/config/visibility timeout.
- scripts/test-events.mjs: 9/9 PASS (real local D1, mocked Queue).
- scripts/test-integration.mjs: 8/8 PASS; disabled-write SQL snapshot unchanged.
- scripts/test-purchase.mjs and tests/concurrency/negative-control.mjs: PASS (exit 0); purchase/invariants, FTS triggers and concurrency/expected negative controls retained.
- scripts/index-books.mjs 1 2: PASS dry-run, no adapter import/inference.
- git diff --check: PASS. No migration modifications; core-a object aae01d1b9d06a5fc62d15511c5dd565d39f433a2 still targets 7f0a2bbf0642152e9ca81748ebb2053af12040be.
- After aligning malformed model output with approved safe no-match behavior, reran only Worker typecheck + targeted semantic suite: PASS. Unaffected regression suites were not repeated. No failed test run in this block.

### Official documentation checks and limitations
Read official docs on 2026-12-05 (not an account/inference check):
- https://developers.cloudflare.com/workers-ai/models/bge-small-en-v1.5/index.md lists @cf/baai/bge-small-en-v1.5, 384 dimensions, maximum 512 input tokens; mean is default pooling. Account availability and multilingual relevance NOT verified; 500 UTF-16 units is not a tokenizer guarantee.
- https://developers.cloudflare.com/workers-ai/llms.txt does NOT list the exact approved @cf/meta/llama-3.1-8b-instruct candidate; its page returned 404. The listed fp8 variant at https://developers.cloudflare.com/workers-ai/models/llama-3.1-8b-instruct-fp8/index.md is marked deprecated 2026-11-20. Do NOT substitute it silently. Before real RAG setup, student must approve an available replacement and verify its messages/response_format JSON contract against current model schema. Current code retains approved candidate; mocks do not prove it deployable.
- https://developers.cloudflare.com/vectorize/reference/client-api/ confirms query(topK,returnMetadata), upsert/deleteByIds/getByIds/describe and asynchronous mutations. Local visibility tests are fakes, not proof of real index freshness. getByIds visibility does not establish query-ranking convergence; operator must also test semantic query after updates/deletes.
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/index.md requires Wrangler >=4.36 (installed 4.50), ratelimits name/namespace_id/simple limit+period. Native counters are APPROXIMATE and PER LOCATION, not strict global 10/minute. Student must approve that interpretation or separately approve a strict coordinator design before public use. Local mock denial proves zero AI on denial, not real 11th-request enforcement.
- Dependency timeout ends the HTTP wait, not underlying inference/cost. Shared IP identity can limit NAT users together; identity/header behavior needs real deployment verification. D1 hydration is current at read time, not a guarantee against later purchase changes.
- No actual account/models/index, deployment, paid inference, remote D1/Queues, browser screenshots or student raw evidence verified. Local default config lacks AI/vector/limiter bindings and intentionally returns 503. Wishlist not implemented.

### Exact real-resource prerequisites (NOT executed)
1. Obtain separate account/resource/spend approval; resolve generation model and approximate-vs-strict limiter decisions above. Confirm entitlement/quotas and approve bounded inference budget.
2. Use isolated dev and demo D1 databases paired with separate Vectorize V2 indexes: e.g. bookstore-dev-semantic and bookstore-demo-semantic, dimensions 384, metric cosine. Preserve existing D1/Queue bindings and migrations; no cross-environment vector IDs. No new migration for AI.
3. After approval only, index creation commands are: wrangler vectorize create bookstore-dev-semantic --dimensions=384 --metric=cosine (and corresponding demo name). Merge bindings into the appropriate environment configuration: ai: {binding:"AI"}; vectorize: [{binding:"VECTORIZE",index_name:"bookstore-dev-semantic"}]; ratelimits: [{name:"AI_LIMITER",namespace_id:"<unused positive integer for this account/environment>",simple:{limit:10,period:60}}]. Namespace ID must be a numeric string, not the placeholder. This native binding option is conditional on accepting approximate per-location limits. Regenerate Wrangler types and recheck actual binding compatibility before deploy.
4. Provide a reviewed operator adapter exporting target, env (paired DB and AI), index (matching Vectorize binding). Run index-books only after explicit authorization; it does NOT provision or implement credential-bearing remote clients. Dry-run: node scripts/index-books.mjs 1 2. Execution interface: node scripts/index-books.mjs 1 2 --execute --adapter <reviewed-adapter.mjs> --authorized-remote. Do not import an unreviewed adapter. Enumerate IDs from matching D1; rerun changed IDs for upsert and deleted IDs for delete. Partial indexing is retryable by stable ID. Observe mutation/visibility and verify a real query; do not assume immediate consistency. Keep operator tooling off the public Worker.
5. Verify real embedding dimensions/nonzero finite vectors and selected generation schema; verify limiter identity/denials (no inference on denied calls), empty/dependency handling, changed-price grounding, index update/delete, relevance cutoff, browser UI and sanitized student evidence. These remain T017/T018, not completed by local tests.

Local reproduction from repository under Node 22: node scripts/test-semantic.mjs; node node_modules/vitest/vitest.mjs run --config vitest.config.ts --maxWorkers=1 --no-file-parallelism. Existing first-block commands above reproduce other checks. No secrets or raw evidence added.

## Final Session 3 verification - 2026-12-05

Implementation baseline: acd681e.

- Typecheck/build: PASS.
- Unit: 47/47; UI: 18/18; integration: 8/8.
- Local events: 9/9; semantic/RAG/security/index: 9/9.
- Wishlist: 8/8 local D1 scenarios.
- Real Cloudflare Cron and Queue processing verified.
- Event 1 published at 15:10:39 UTC, processed at 15:10:45 UTC.
- Duplicate JSON delivery did not increase sales_daily.
- Unknown JSON and malformed Text messages reached DLQ.
- Both remote D1 databases migrated through 0004.
- Both Vectorize indexes contain 12 verified vectors.
- Remote semantic search and grounded RAG verified.
- Public purchase guard returned 403 WRITES_DISABLED.
- Rate-limit observation: 11 successful requests followed by 429.
- Local Wishlist add, duplicate rejection, customer separation and removal verified in browser.
- Local purchase receipt and Processed status verified.
- Remote event recovery used a synthetic SQL-created order, not a public purchase.
- Granite response-format incompatibility corrected in acd681e.

Public demo:
https://bookstore-demo.dambajaav.workers.dev

Limitations: public writes and Wishlist are intentionally disabled.
Rate limiting is approximate, not a strict global counter.
Instructor extension acceptance remains to be recorded.
Final Lab 4/5 documentation audit remains pending.

