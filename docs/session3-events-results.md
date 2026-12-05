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
