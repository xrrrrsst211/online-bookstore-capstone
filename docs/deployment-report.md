# Deployment report

## Target and current smoke

- Public URL: [Online Bookstore](https://bookstore-demo.dambajaav.workers.dev/).
- On 2026-12-09 at about 02:09 UTC the public UI loaded, reported Worker and D1 connected (`SELECT 1`), and showed 12 catalog books. FTS5 for `SQL` returned only *Learning SQL Step by Step*.
- Config at the tested source revision: [wrangler.demo.jsonc](../wrangler.demo.jsonc) binds `DB` to `bookstore-demo` and `VECTORIZE` to `bookstore-demo-semantic`. The public demo disables writes and does not enable Wishlist. The AI limit is shared across search and recommendations and is approximate.
- Public source/CI baseline: `11d9b87`, [CI run #18](https://github.com/xrrrrsst211/online-bookstore-capstone/actions/runs/47538518860), Success. Current Cloudflare deployment version: fd0461d3-7d88-4244-9602-2a1e3aca2cc9. Deployed on 2026-12-05 at 14:48:30 UTC. Version confirmed on 2026-12-09. Exact deployed Git SHA association remains unverified; the GitHub result is not proof of the deployed revision.
- No new cloud writes, deploy, migration, AI call, or rate-limit burst were performed for this report.

## December 5 evidence

The [final Session 3 record](session3-events-results.md#final-session-3-verification---2026-12-05) records remote migrations through `0004`, 12 vectors per index, working semantic search and grounded recommendations, a public purchase response of 403 `WRITES_DISABLED`, and a 429 observed during a rate-limit check. It records purchase and Wishlist browser behavior separately in the local environment. A new remote before/after SQL snapshot and a new 403/429 check were not captured.

On December 9 the separate local read-only Worker returned 403 and its complete stock/order/item/event snapshot remained unchanged. [Local verification](session4-verification.md)

## Restore point

Record the account/target, migration version, UTC time and bookmark before a pending approved migration. From the signed-in student checkout, read-only:

```powershell
npx wrangler d1 migrations list bookstore-demo --remote --config wrangler.demo.jsonc
npx wrangler d1 time-travel info bookstore-demo --config wrangler.demo.jsonc
```

Current bookmark: 0000000e-00000000-0000513c-2a7866bd7e106d6628e134cc150cdc2b. Captured on 2026-12-09. Database: bookstore-demo. Migration check: No migrations to apply. If no new migrations are pending, record the timestamp as a current restore point, not a retroactive backup for the December 5 deployment. D1 export does not provide a full backup of an FTS5 database. Review the official [D1 Time Travel commands](https://developers.cloudflare.com/d1/cli-commands/#d1-time-travel-info). Restoring replaces data and needs separate approval. No restore was executed.

## Public read-only HTTP smoke | 2026-12-09 06:39 UTC

| Endpoint or asset | Observed |
|---|---|
| `/`, `/styles.css`, `/assets/app.js` | All 200; HTML contained React root and both bundles were nonempty |
| `/api/health` | 200; `{"status":"ok","d1":1}` |
| `/api/books` | 200; IDs 1–12 |
| `/api/books/1` | 200; Database Fundamentals, 2500 cents, stock 5 |
| `/api/books/search?q=database&mode=like` | 200; IDs 1, 2, 10 |
| `/api/books/search?q=SQL&mode=fts` | 200; ID 9 |

These are timestamped observations of the serving public URL. They do not identify the currently deployed build SHA and do not replace a remote pre/post SQL snapshot. See [evidence index](evidence-index.md).
