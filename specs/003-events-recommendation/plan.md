# Session 3 implementation plan
Status: Approved on 2026-12-05 | 2026-12-05 | feature/003-advanced
Authority: [spec](spec.md), course plan section 11; existing bookstore-sdd workflow. Existing React/Worker/D1/Queues/Workers AI/Vectorize adapters; no new framework or dependency proposed.

## Sequence and boundaries
1. Obtain approval of these four documents and resource/cost decisions. Verify core-a commit identity before coding (tag exists locally; release acceptance not inferred).
2. Add 0003_events.sql for inbox/projection only; preserve 0001/0002. Keep Wishlist in separately approved 004 and later migration.
3. Publish stable {eventId} only after purchase commits, via background work. Send failure must not turn a committed purchase into failure. Set published_at after successful send; send-before-mark crash permits safe duplicates.
4. Scheduled drain every five minutes, max 100 unpublished events in ID order; failed sends remain pending. No manual drain endpoint proposed. Background consumer/drain process already committed events even if public purchases disabled; write guard remains on public mutations.
5. Consumer validates message and authoritative event/order/items, then one D1 batch inserts processed_events, upserts sales_daily using order creation UTC day, and sets processed_at. No INSERT OR IGNORE inbox shortcut. On failure query inbox: acknowledge only if committed marker exists; otherwise retry. Unknown/malformed permanent messages: sanitized diagnostic and bounded retries (proposed 3) to dedicated dead-letter queue; no silent successful processing. Transient failures also bounded by configured retry/DLQ policy; recovery/replay is student-operated.
6. Status route matches order ID and X-Request-Key with bound SQL, no-store, indistinguishable missing/wrong-key 404. UI manual status refresh (no unbounded polling).
7. Embedding adapter -> vector query -> validated IDs -> D1 hydration -> threshold/rank filtering. Index title/author/description from matching database. Track update/delete/reindex procedure and bounded visibility polling; metadata never supplies money/stock.
8. RAG uses delimited untrusted book context; structured IDs/reasons validated against retrieved set. Missing/malformed/unverified recommendations become safe no-match; dependency failure 503. Rehydrate chosen books from D1 after generation. Render D1 cards; AI reasons labeled, not authoritative price/stock claims.
9. UI loading/empty/error/results/detail navigation; AbortController and stale-response protection for AI requests. Existing purchase/search preserved.

## Proposed external choices (not provisioned)
Embedding: @cf/baai/bge-small-en-v1.5; verify actual dimension 384 before cosine indexes. Generation candidate: @cf/meta/llama-3.1-8b-instruct; availability and structured-output capability unverified. Distinct dev/demo indexes, each paired with its own D1. No remote Queue referencing local-only orders. Queue real integration uses dedicated matching isolated D1 only after approval. Existing bindings merged, not replaced; regenerate types later.
Top-k 10/cutoff 0.5/max 5 cards and 10 requests/minute are proposed defaults, not measured relevance/capacity facts. Server limiter before AI; unavailable limiter fails closed. Remote model invocations may cost money: no resource creation, real-account tests or inference until explicit account/spend authorization. Local fakes default; no implicit remote fallback.

## Verification (Not run)
Node 22 unit/UI/integration plus Session 2 regression. Prove duplicate aggregate once, publication failure/recovery, send-before-mark duplicate, consumer rollback/retry, scheduled empty drain, key-scoped 404, vector ID validation/ranking/stale filtering, no-match, changed price/stock, hallucinated IDs, dependency failure and limiter rejecting before AI. Label mocks versus real services. Opt-in real-account tests and browser evidence are separate gates, not implied by mocks. Retain D1 FTS export limitation/Time Travel plan; no restore/deploy now.

## Delivery
Trace ACs to tests and actual output; student supplies sanitized evidence/raw snapshots. Converge and review before separately authorized commit/PR/deployment. 004 approval and implementation remain separate.

## Execution authorization — 2026-12-05
Student approved these documents and all defaults. Only additive events migration, outbox/scheduled recovery, consumer/projection, protected status and React status with local tests are authorized now. No semantic/RAG/Wishlist/remote resources/spending/deployment/commit/push. Original defaults remain approved for future separately authorized blocks.

## First-block execution status — 2026-12-05
Earlier Not run statements describe planning time; current events/status results are in ../../docs/session3-events-results.md. Events migration, publisher/recovery, consumer and status implemented and locally verified; AI/Wishlist/remote/browser evidence remain outside completed verification.

## Second-block authorization and execution — 2026-12-05
Student accepted the first block and authorized semantic search, grounded recommendations, UI/security/index tooling and local mocked verification. This supersedes the earlier first-block-only execution restriction, not the original ACs. No migration changes, Wishlist, remote resources/inference, deployment, commits or pushes in this block.
Local implementation and actual results: [verification](../../docs/session3-events-results.md#second-block-semanticrag-verification--2026-12-05). Model availability and strict/global limiter semantics remain unresolved remote compatibility gates; do not infer production readiness from mocks. Existing generation candidate retained, not silently replaced. Model prose is validated but not displayed; safe static explanation plus authoritative D1 cards prevents invented numerical claims.
