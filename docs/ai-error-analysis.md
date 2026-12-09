# AI/error analysis | Session 4

## Recorded regression: Granite output parsing

The project log records a mismatch between the Granite response shape and the RAG parser. The correction in [acd681e](https://github.com/xrrrrsst211/online-bookstore-capstone/commit/acd681e) accepts the choices-message content response. It does not trust invented IDs or model-supplied prices and stock. The current local suite passed the Granite choices regression plus the D1 hydration and fabricated-ID cases (AC-RAG-01/02). [December 5 verification](session3-events-results.md#final-session-3-verification---2026-12-05) records real deployed retrieval and generation after correction. No new inference was run for this analysis.

## Labeled instructor-seeded SQL fault exercise (Wishlist analogue)

Question: which books did customer 1 save? Using a category ID as a customer ID can produce a believable but incorrect answer. It omits the customer–book junction and fails AC-EXT-01.

```sql
-- Incorrect for Wishlist: selects a category, not a customer's saved books.
SELECT b.id FROM books b WHERE b.category_id = ? ORDER BY b.id;

-- Correct: bind the customer ID and follow the junction relationship.
SELECT b.id
FROM wishlist_items AS w
JOIN books AS b ON b.id = w.book_id
WHERE w.customer_id = ?
ORDER BY b.id;
```

In the isolated test, customer 1 saved books 1 and 5; customer 2 saved book 2. The incorrect original-seed category result was `[1,2,3,9,10,12]`. The correct JOIN returned `[1,5]`. A membership assertion over exact IDs detects both extra books and omitted books. The current implementation already uses a parameterized JOIN in [wishlist.ts](../src/routes/wishlist.ts). This exercise is not a claim that an AI made this particular mistake on the project.
