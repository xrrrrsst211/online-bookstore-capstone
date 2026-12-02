
export function buildFtsQuery(input: string): string {
  const tokens = input.trim().match(/[\p{L}\p{N}]+/gu) ?? [];

  return tokens
    .map(token => `"${token}"`)
    .join(" AND ");
}

export async function searchFts(
  db: D1Database,
  input: string
) {
  const query = buildFtsQuery(input);

  if (!query) {
    return [];
  }

  const { results } = await db.prepare(`
    SELECT
      b.id,
      b.title,
      b.author,
      b.description,
      b.price_cents AS priceCents,
      b.stock,
      b.category_id AS categoryId,
      c.name AS category
    FROM books_fts
    JOIN books b ON b.id = books_fts.rowid
    JOIN categories c ON c.id = b.category_id
    WHERE books_fts MATCH ?
    ORDER BY bm25(books_fts), b.id
    LIMIT 10
  `).bind(query).all();

  return results;
}
