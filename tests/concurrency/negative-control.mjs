// Session 2: test-only negative controls on disposable local D1 databases.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const wranglerRequire = createRequire(require.resolve('wrangler/package.json'));
const { Miniflare } = wranglerRequire('miniflare');
const schema = await readFile(new URL('../../migrations/0001_initial.sql', import.meta.url), 'utf8');
const constraint = "CHECK(typeof(stock)='integer' AND stock>=0)";
assert.ok(schema.includes(constraint), 'Expected stock CHECK not found; no database created');
const worker = `
export default { async fetch(request, env) {
  const { mode, bookId } = await request.json();
  const db = mode === 'A' ? env.A : env.B;
  let arrived = 0, release;
  const barrier = new Promise(resolve => { release = resolve; });
  async function unsafePurchase(customerId) {
    const key = mode + '-' + bookId + '-' + customerId;
    const book = await db.prepare('SELECT stock, price_cents FROM books WHERE id=?').bind(bookId).first();
    if (!book || book.stock < 1) throw new Error('Invalid fixture');
    // Force both logical customers to read stock=1 before either writes.
    if (++arrived === 2) release();
    await barrier;
    const order = await db.prepare('INSERT INTO orders(customer_id,request_key) VALUES (?,?) RETURNING id').bind(customerId,key).first();
    try {
      await db.prepare('UPDATE books SET stock=stock-1 WHERE id=?').bind(bookId).run();
    } catch (error) {
      if (mode !== 'B' || !String(error).includes('CHECK constraint failed')) throw error;
      return 409;
    }
    await db.prepare('INSERT INTO order_items(order_id,book_id,quantity,unit_price_cents) VALUES (?,?,1,?)').bind(order.id,bookId,book.price_cents).run();
    await db.prepare("INSERT INTO order_events(order_id,event_type) VALUES (?,'order.created')").bind(order.id).run();
    return 201;
  }
  const statuses = await Promise.all([unsafePurchase(1),unsafePurchase(2)]);
  return Response.json(statuses);
}};`;
const mf = new Miniflare({modules:true,script:worker,compatibilityDate:'2025-01-01',d1Databases:{A:'negative-a',B:'negative-b'},d1Persist:false});
try {
  const summary = [];
  for (const mode of ['A','B']) {
    const db = await mf.getD1Database(mode);
    const ddl = mode === 'A' ? schema.replace(constraint,'') : schema;
    for (const statement of ddl.split(';').map(s=>s.trim()).filter(Boolean)) await db.prepare(statement).run();
    await db.prepare("INSERT INTO categories(id,name) VALUES(1,'Test')").run();
    await db.prepare("INSERT INTO customers(id,demo_identifier) VALUES(1,'test-a'),(2,'test-b')").run();
    const rows = [];
    for(let trial=1;trial<=20;trial++) {
      await db.prepare("INSERT INTO books(id,category_id,title,author,price_cents,stock) VALUES(?,1,?,'Test Author',1500,1)").bind(trial,`Test book ${trial}`).run();
      const response = await mf.dispatchFetch('http://localhost/trial',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,bookId:trial})});
      assert.equal(response.status,200,await response.clone().text());
      const statuses = (await response.json()).sort((a,b)=>a-b);
      const {stock} = await db.prepare('SELECT stock FROM books WHERE id=?').bind(trial).first();
      const {orders,items,events,partial,sold} = await db.prepare(`SELECT COUNT(DISTINCT o.id) AS orders, COUNT(DISTINCT i.order_id) AS items, COUNT(DISTINCT e.id) AS events, SUM(CASE WHEN i.order_id IS NULL OR e.id IS NULL THEN 1 ELSE 0 END) AS partial, COALESCE(SUM(i.quantity),0) AS sold FROM orders o LEFT JOIN order_items i ON i.order_id=o.id LEFT JOIN order_events e ON e.order_id=o.id WHERE o.request_key IN (?,?)`).bind(`${mode}-${trial}-1`,`${mode}-${trial}-2`).first();
      const oversell = stock < 0 || sold > 1;
      const correct = stock===0 && orders===1 && items===1 && events===1 && sold===1 && partial===0 && statuses.join(',')==='201,409';
      rows.push({trial,statuses:statuses.join('/'),stock,orders,items,events,sold,partial,oversell,correct});
    }
    console.log(`\nExperiment ${mode}: unsafe purchase ${mode==='A'?'WITHOUT':'WITH'} CHECK; forced read barrier`);
    console.table(rows);
    const result={experiment:mode,trials:rows.length,overselling:rows.filter(r=>r.oversell).length,partialWrites:rows.filter(r=>r.partial>0).length,correct:rows.filter(r=>r.correct).length};
    summary.push(result);
    if(mode==='A') assert.equal(result.overselling,20,'Negative control did not detect overselling');
    else {assert.equal(result.overselling,0);assert.equal(result.partialWrites,20,'Negative control did not detect partial orders');}
  }
  console.table(summary);
  console.log('NEGATIVE CONTROLS A/B: PASS (expected faults detected)');
  console.log('Experiment C: run scripts/test-purchase.mjs separately against actual application.');
} finally { await mf.dispose(); }
