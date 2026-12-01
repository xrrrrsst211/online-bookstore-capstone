# Design decisions
Record each approved decision with date, requirement/AC, alternatives, rationale, spec path, commit and evidence. Distinguish course guidance from verified decisions. No student decisions recorded yet.

## 2026-12-01 — Book Wishlist proposal (not implementation approval)
The student selected Book Wishlist. Proposed `wishlist_items(customer_id, book_id, created_at)` resolves customers–books M:N with composite PK and two FKs. Current book details remain in books and are joined on read; saving does not reserve stock. See [proposal](../docs/proposal.md), AC-EXT-01/02/03. Reduced scope excludes price alerts; instructor acceptance and detailed spec/task approval remain outstanding.

Local setup keeps DB as the only D1/service resource; ASSETS is retained solely for static React delivery. No AI, Queue, Vectorize or DO bindings were added. Node and Spec Kit version mismatches are observations, not approved changes to course requirements. See [[sources/lab0-2026-12-01]].

Source revision: HEAD `6d4a984154c507fbf17441232e2253c5b53ffbd8` plus uncommitted working-tree changes; these proposals are not contained in that commit.
