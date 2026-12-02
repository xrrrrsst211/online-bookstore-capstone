# Catalog/Search API contract
Status: Draft; Not implemented. Local synthetic data only.

## Response shapes
Book: {id,categoryId,categoryName,title,author,description,priceCents,stock}; IDs and cents/stock are
JSON integers within the data-model constraints; text is escaped by React, never rendered as raw HTML.
Category: {id,name}. No request_key/customer/order details exposed by these public read-only routes.

| Route | Success | Error / ordering |
|---|---|---|
| GET /api/categories | 200 {categories:Category[]} | ascending id; empty [] |
| GET /api/books | 200 {books:Book[]} | all fixture books, ascending id; empty [] |
| GET /api/books/:id | 200 {book:Book} | malformed/nonpositive/unsafe ID 400 INVALID_INPUT; absent 404 BOOK_NOT_FOUND |
| GET /api/books/search?q=... | 200 {books:Book[]} | ascending id, max 10, unmatched books:[]; invalid q 400 INVALID_INPUT |

Unexpected D1 failures: 500 INTERNAL_ERROR; preserve standard {error:{code,message}} envelope,
never SQL, stack or secret detail. Unknown API routes remain JSON 404 NOT_FOUND. Wrong methods on
these read routes do not execute SQL and follow existing router/write-guard behavior, not HTML fallback.
Preserve default WRITES_ENABLED=false and existing health route. No mutating feature endpoints added.

## Search algorithm contract
Decode URL query once with URLSearchParams. Require exactly one q, nonzero length, at most 100
Unicode code points and no U+0000. Do not trim, collapse spaces or add whitespace-only rejection.
ASCII letter case is ignored; no locale/accent/Unicode-equivalence guarantee. Parameter binding alone
does not make LIKE wildcard input literal: replace each backslash with two backslashes, then each
percent and underscore with backslash-prefixed versions. Wrap the escaped value with % on both ends.
Bind this same pattern twice; fixed ORDER BY and LIMIT are not user interpolations.

```sql
SELECT b.id,b.category_id,c.name AS category_name,b.title,b.author,
       b.description,b.price_cents,b.stock
FROM books b JOIN categories c ON c.id=b.category_id
WHERE lower(b.title) LIKE lower(?) ESCAPE '\'
   OR lower(b.author) LIKE lower(?) ESCAPE '\'
ORDER BY b.id ASC LIMIT 10;
```

Example bound patterns (notation is actual characters, not JavaScript string literals): database ->
%database%; 100% -> %100\%%; a_b -> %a\_b%; backslash is doubled. A quote remains inside the bound
value, never SQL source. OR does not duplicate a book matching both title and author. Category join
is many-to-one and cannot multiply book rows. No category filter or pagination is added implicitly.

Catalog/detail use the same projection and JOIN, ordered by b.id for list, WHERE b.id=? for detail.
Category list projects id/name ordered by id. Response envelopes are shared by UI helpers/tests.

## Approved Session 2 compatibility supersession — 2026-12-02
The student approved all six decisions in docs/session2-decisions.md on 2026-12-02. For retained catalog/purchase behavior these decisions supersede conflicting planning-era text above; historical draft text does not govern current implementation.
- Detail response is Book directly; category label is category; lists use {books}/{categories}.
- Existing migrations/0001_initial.sql remains authoritative for applied schema bounds/index names; no migration rewrite. Category/demo identifier max 100, title max 300, author max 200; description has no added length cap. Existing integer/nonnegative money/stock and positive quantity constraints remain; draft 32-bit upper bounds and additional type/timestamp/FK checks were not applied.
- Purchase IDs/qty are positive JSON safe integers. API request keys are 1–200 UTF-16 units, no surrounding whitespace/NUL; UUID-only rule superseded. Same key/payload replays receipt (200); changed payload conflicts (409).
- LIKE trims surrounding whitespace, rejects empty/whitespace-only query, caps at 100 UTF-16 units, escapes !/%/_ using !. It remains default substring search. FTS mode uses literal Unicode letter/number tokens joined with AND; punctuation-only gives empty results; bm25 then ID, max 10.
- Post-rollback diagnostic reads do not enforce atomicity. Replenishment between failure and diagnosis can yield generic 500; this limitation is accepted.
See docs/session2-convergence.md for verification scope. No new approval is claimed for Session 3 or Wishlist.
