import {expect, it} from 'vitest';
const base = process.env.TEST_BASE_URL;
if (!base) throw new Error('Run npm run test:integration (isolated local Worker).');
it('executes SELECT 1 through the real local Worker and D1', async () => {
  const r = await fetch(`${base}/api/health`);
  expect(r.status).toBe(200); expect(await r.json()).toEqual({status:'ok',d1:1});
});
it('serves real static assets and JSON API 404', async () => {
  const page = await fetch(`${base}/`); expect(page.status).toBe(200); expect(await page.text()).toContain('id="root"');
  expect((await fetch(`${base}/assets/app.js`)).status).toBe(200);
  const missing = await fetch(`${base}/api/does-not-exist`);
  expect(missing.status).toBe(404); expect(await missing.json()).toMatchObject({error:{code:'NOT_FOUND'}});
});
it('rejects writes by default without business tables', async () => {
  const r = await fetch(`${base}/api/orders`, {method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  expect(r.status).toBe(403); expect(await r.json()).toMatchObject({error:{code:'WRITES_DISABLED'}});
});
it('serves catalog, details and SQL keyword search', async () => {
  const get = async (p:string) => {const r=await fetch(`${base}${p}`);expect(r.status).toBe(200);return r.json();};
  const catalog=await get('/api/books'); expect(catalog.books.length).toBeGreaterThan(0);
  expect((await get('/api/categories')).categories.length).toBeGreaterThan(0);
  expect((await get('/api/books/1')).id).toBe(1);
  const a=await get('/api/books/search?q=database');expect(a.books.length).toBeGreaterThan(0);expect(a.books.length).toBeLessThanOrEqual(10);
  expect(await get('/api/books/search?q=DATABASE')).toEqual(a);
  expect(await get('/api/books/search?q=unknownxyz')).toEqual({books:[]});
  expect(await get('/api/books/search?q=%25')).toEqual({books:[]});
  expect((await fetch(`${base}/api/books/search?q=`)).status).toBe(400);
  expect((await fetch(`${base}/api/books/99999`)).status).toBe(404);
});
