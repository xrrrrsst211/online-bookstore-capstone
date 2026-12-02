
import { expect, it } from 'vitest';
import type { Book, Category } from '../../client/types';

const base = process.env.TEST_BASE_URL;

if (!base) {
  throw new Error('Run isolated integration tests.');
}

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${base}${path}`);
  expect(r.status).toBe(200);
  return await r.json() as T;
}

it('executes SELECT 1 through the real local Worker and D1', async () => {
  const r = await fetch(`${base}/api/health`);

  expect(r.status).toBe(200);

  expect(await r.json()).toEqual({
    status: 'ok',
    d1: 1
  });
});

it('serves real static assets and JSON API 404', async () => {
  const page = await fetch(`${base}/`);

  expect(page.status).toBe(200);
  expect(await page.text()).toContain('id="root"');

  const asset = await fetch(`${base}/assets/app.js`);
  expect(asset.status).toBe(200);

  const missing = await fetch(`${base}/api/does-not-exist`);

  expect(missing.status).toBe(404);
  expect(await missing.json()).toMatchObject({
    error: { code: 'NOT_FOUND' }
  });
});

it('rejects writes by default', async () => {
  const r = await fetch(`${base}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({customerId:1,bookId:1,qty:1,requestKey:'disabled-write-probe'})
  });

  expect(r.status).toBe(403);

  expect(await r.json()).toMatchObject({
    error: { code: 'WRITES_DISABLED' }
  });
});

it('serves catalog, details and SQL keyword search', async () => {
  const catalog = await get<{ books: Book[] }>(
    '/api/books'
  );

  expect(catalog.books.length).toBeGreaterThan(0);

  const categories = await get<{ categories: Category[] }>(
    '/api/categories'
  );

  expect(categories.categories.length).toBeGreaterThan(0);

  const book = await get<Book>('/api/books/1');

  expect(book.id).toBe(1);

  const a = await get<{ books: Book[] }>(
    '/api/books/search?q=database'
  );

  expect(a.books.length).toBeGreaterThan(0);
  expect(a.books.length).toBeLessThanOrEqual(10);

  expect(
    await get('/api/books/search?q=DATABASE')
  ).toEqual(a);

  expect(
    await get('/api/books/search?q=unknownxyz')
  ).toEqual({ books: [] });

  expect(
    await get('/api/books/search?q=%25')
  ).toEqual({ books: [] });

  expect(
    (await fetch(`${base}/api/books/search?q=`)).status
  ).toBe(400);

  expect(
    (await fetch(`${base}/api/books/99999`)).status
  ).toBe(404);
});

it('serves FTS5 search results', async () => {
  const data = await get<{ books: Book[] }>(
    '/api/books/search?q=database&mode=fts'
  );

  expect(data.books.length).toBeGreaterThan(0);
  expect(data.books.length).toBeLessThanOrEqual(10);

  expect(
    data.books.some(b => b.id === 1)
  ).toBe(true);
});

it('returns empty FTS5 results for unknown terms', async () => {
  const data = await get(
    '/api/books/search?q=unknownxyz&mode=fts'
  );

  expect(data).toEqual({ books: [] });
});

it('rejects invalid search modes', async () => {
  const r = await fetch(
    `${base}/api/books/search?q=database&mode=wrong`
  );

  expect(r.status).toBe(400);

  expect(await r.json()).toMatchObject({
    error: { code: 'INVALID_INPUT' }
  });
});

it('handles punctuation safely in FTS5', async () => {
  const data = await get(
    '/api/books/search?q=%21%21%21&mode=fts'
  );

  expect(data).toEqual({ books: [] });
});
