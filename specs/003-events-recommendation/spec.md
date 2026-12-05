# Feature Specification — Session 3

Feature: 003-events-recommendation
Branch: feature/003-advanced
Date: 2026-12-05
Project: Online Bookstore
Status: Approved on 2026-12-05

## Objective

Extend the verified Core A bookstore with asynchronous order
processing, semantic search, grounded AI recommendations,
and an individual Book Wishlist extension.

Preserve all Session 1 and Session 2 functionality.

## Functional Requirements

- FR-01: Publish committed outbox events to Cloudflare Queues.
- FR-02: Use stable event identifiers.
- FR-03: Implement an idempotent Queue consumer.
- FR-04: Maintain daily sales aggregates in D1.
- FR-05: Recover unpublished events using a scheduled drain.
- FR-06: Provide protected order processing status.
- FR-07: Generate book embeddings using Workers AI.
- FR-08: Store and search embeddings using Vectorize.
- FR-09: Hydrate vector search results from authoritative D1 data.
- FR-10: Generate grounded book recommendations.
- FR-11: Prevent recommendations of nonexistent books.
- FR-12: Extend React with order status, semantic search and recommendations.
- FR-13: Implement the approved Book Wishlist extension.
- FR-14: Validate inputs and enforce rate limits.
- FR-15: Preserve existing purchase integrity and write guards.

## Acceptance Criteria

### AC-EVT-01
Committed order events are eventually published using stable event IDs.

### AC-EVT-02
Duplicate event delivery changes sales aggregates only once.

### AC-EVT-03
Publication and consumption failures can be retried without losing events.

### AC-EVT-04
Scheduled processing recovers unpublished events.
An empty drain changes nothing.

### AC-EVT-05
Order status requires the matching request key.
Missing or incorrect keys return the same 404 as a missing order.

### AC-SEM-01
Natural-language queries return ranked existing D1 books.

### AC-SEM-02
Missing or stale vector references are filtered.
Prices and stock are retrieved from D1.

## Additional Acceptance Requirements

- AC-RAG-01: Recommended IDs exist among verified retrieved D1 records; reject unknown/model-invented IDs.
- AC-RAG-02: Display current D1 prices/stock, never model-generated values; test a changed price.
- AC-RAG-03: No relevant verified books produces explicit no-match response, without generation.
- AC-UI-06: Order status and ranked semantic results render from actual APIs.
- AC-UI-07: RAG cards match D1 and open catalog detail; unavailable dependencies are explicit.
- AC-SEC-01: Semantic/recommendation endpoints are rate-limited (or Access-protected) on deployed targets; excess requests return 429 RATE_LIMITED without calling Workers AI.

Implement React loading, empty, error and success states.

The individual extension follows specs/004-individual-extension
after separate approval.

## Constraints

- Preserve migrations 0001_initial.sql and 0002_fts.sql.
- Preserve the core-a tag.
- D1 remains the authoritative source of truth.
- Use synthetic educational data only.
- Use the existing OpenClaw main agent.
- Never expose request keys or credentials in evidence.
- Remote resource creation requires student approval.
- No production deployment during this session.
- Never fabricate test results.

## Verification

Run unit, UI, integration and Session 2 regression tests.

Verify duplicate event processing, failure recovery,
semantic search, grounded recommendations, security,
wishlist constraints and actual browser behavior.

Record actual results in evidence, traceability and Wiki.

## Approval

Approved by the student on 2026-12-05.

## Proposed clarification batch — 2026-12-05
Approved defaults on 2026-12-05; implementation limited to first events/status block. AC-EVT-02 includes processed state AND sales_daily exactly once, equal to committed order_items after all events are processed. Queue delivery remains at-least-once. AC-EVT-05 uses X-Request-Key header, never query string; scope keys to the matching order.
FR-13 is a separately gated dependency: 004 Wishlist remains draft, not implicitly approved by 003. Do not implement it until its own spec/plan/tasks are approved.
Proposed API: GET /api/orders/:id/status -> {status:'pending'|'processed'}; GET /api/books/semantic?q=... -> {books:[Book plus score]}; POST /api/recommendations {question} -> {answer,books:Book[]}. Standard error envelopes; validation 400, dependency unavailable 503, rate-limit 429, unexpected error sanitized 500. Unmatched retrieval returns 200 with empty books and explicit no-match answer.
Queries/questions: trim, 1–500 UTF-16 units, no NUL; reject repeated q. Top-k 10, maximum 5 result cards, proposed cosine cutoff 0.5 subject to separately approved calibration (no quality claim). Rehydrate selected IDs after generation before display. Reject noncanonical positive safe-integer vector IDs; deduplicate while preserving ranking.
Proposed protection: server-side per-client 10 requests/minute shared across AI endpoints; run before either embedding or generation. Fail closed if limiter unavailable; no public inference without proven protection. No trusted forwarded-client header from arbitrary clients. Mock limiter for deterministic local tests; actual deployed identity/binding verification requires separate approval.
First events/status block authorized on 2026-12-05; AI/Wishlist/remote resources/deployment not authorized. Verification recorded separately.

## Execution authorization — 2026-12-05
Student approved these documents and all defaults. Only additive events migration, outbox/scheduled recovery, consumer/projection, protected status and React status with local tests are authorized now. No semantic/RAG/Wishlist/remote resources/spending/deployment/commit/push. Original defaults remain approved for future separately authorized blocks.

## First-block execution status — 2026-12-05
Earlier Not run statements describe planning time; current events/status results are in ../../docs/session3-events-results.md. Events migration, publisher/recovery, consumer and status implemented and locally verified; AI/Wishlist/remote/browser evidence remain outside completed verification.

## Second-block authorization and execution — 2026-12-05
Student accepted the first block and authorized semantic search, grounded recommendations, UI/security/index tooling and local mocked verification. This supersedes the earlier first-block-only execution restriction, not the original ACs. No migration changes, Wishlist, remote resources/inference, deployment, commits or pushes in this block.
Local implementation and actual results: [verification](../../docs/session3-events-results.md#second-block-semanticrag-verification--2026-12-05). Model availability and strict/global limiter semantics remain unresolved remote compatibility gates; do not infer production readiness from mocks. Existing generation candidate retained, not silently replaced. Model prose is validated but not displayed; safe static explanation plus authoritative D1 cards prevents invented numerical claims.
