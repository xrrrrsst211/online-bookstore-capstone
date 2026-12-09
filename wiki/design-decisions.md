# Design decisions
Record each approved decision with date, requirement/AC, alternatives, rationale, spec path, commit and evidence. Distinguish course guidance from verified decisions. Earlier proposal notes are retained as historical records.

## 2026-12-01 — Book Wishlist proposal (not implementation approval)
The student selected Book Wishlist. Proposed `wishlist_items(customer_id, book_id, created_at)` resolves customers–books M:N with composite PK and two FKs. Current book details remain in books and are joined on read; saving does not reserve stock. See [proposal](../docs/proposal.md), AC-EXT-01/02/03. Reduced scope excludes price alerts; instructor acceptance and detailed spec/task approval remain outstanding.

Local setup keeps DB as the only D1/service resource; ASSETS is retained solely for static React delivery. No AI, Queue, Vectorize or DO bindings were added. Node and Spec Kit version mismatches are observations, not approved changes to course requirements. See [[sources/lab0-2026-12-01]].

Source revision: HEAD `6d4a984154c507fbf17441232e2253c5b53ffbd8` plus uncommitted working-tree changes; these proposals are not contained in that commit.

## 2026-12-02 Session 2 remediation
Authorized: preserve 0001, keep unsafe experiments in tests/concurrency, add CI verification, complete post-rollback customer diagnosis with safe static logging. D1 batches/CHECK enforce correctness; diagnostic reads only classify errors. Replenishment between failure and diagnosis may yield 500. FTS is derived, not backup; [recovery clarification](../specs/002-purchase/data-model.md). Proposed contract/governance choices are [pending student approval](../docs/session2-decisions.md), not ratified decisions. Source revision: d1cebee plus uncommitted remediation; [actual output summary](../docs/session2-remediation.md).

## Finalization approval — 2026-12-02
Student explicitly approved all six decisions; compatibility approval is no longer pending. Constitution ratified 1.0.0; plan status Approved; T004 complete. Earlier pending/prohibited-delivery notes are historical. Commit/push and PR preparation into main are now authorized, but merge/tag/deploy/remote DB remain prohibited. Existing Node 22 results reused; no implementation changes in finalization. [Final convergence review](../docs/session2-convergence.md) records live-browser/raw-evidence limitations and remaining delivery gates.

## Current decisions | 2026-12-09

At `11d9b87`, Wishlist has a composite key and reads current fields through a D1 JOIN (AC-EXT-01–03). It does not reserve inventory. D1 is authoritative; FTS5/Vectorize are derived search indexes. Older proposal and no-remote-setup statements describe earlier milestones. [Migration](../migrations/0004_wishlist.sql) · [Verification](../docs/session4-verification.md)
