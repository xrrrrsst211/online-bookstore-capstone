# Session 2 — single approval batch
Date: 2026-12-02. APPROVED by the student on 2026-12-02 (explicit approval of all six proposals). T004 complete.

1. Preserve catalog API compatibility: detail returns Book directly, category field is category, lists retain {books}/{categories}; revise stale 001 contracts rather than breaking clients.
2. Preserve applied 0001 schema exactly, including existing text limits/integer constraints; supersede conflicting draft 001 bounds, UUID-only request keys and index names. No migration rewrite.
3. Approve current purchase validation: positive JSON safe-integer IDs/qty; requestKey 1–200 UTF-16 units, no surrounding whitespace/NUL; UI generates UUID but API does not require it; same-key replay 200, changed payload 409.
4. Approve search semantics: trim then maximum 100 UTF-16 units (not draft Unicode-code-point count); default LIKE literal !/%/_ escaping; optional FTS literal Unicode letter/number tokens joined by AND, punctuation-only empty result, bm25 then ID, limit 10. LIKE remains substring fallback.
5. Ratify constitution with actual approval date and reconcile planning-era commit prohibition with future explicit delivery authorization. Correct 002 plan Draft header against its recorded approval footer; do not backdate new approval.
6. Accept documented post-rollback diagnostic limitation: replenishment between failure and diagnostic read can yield 500. Constraints/batch ensure safety; static server log exposes no SQL/key/customer data.

All six decisions approved on 2026-12-02. Student separately authorized final documentation, commit and push of feature/002-purchase and PR preparation into main. Merge, core-a tag, deployment and remote database operations remain prohibited.
