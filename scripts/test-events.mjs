// Local Miniflare D1; mocked Queue transport. No account or remote service.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
const require=createRequire(import.meta.url);
const {Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const built=await build({stdin:{contents:"export {default as worker} from './src/index.ts'; export * from './src/services/events.ts';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser'});
const {worker,publishEvent,consumeEvent,consumeBatch}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));
const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("local");}}',compatibilityDate:'2025-11-15',d1Databases:{DB:'events-test'},d1Persist:false});
let passed=0;
const pass=label=>{passed++;console.log('[PASS] '+label);};
try {
 const db=await mf.getD1Database('DB');
 for(const file of ['migrations/0001_initial.sql','migrations/0003_events.sql','sql/seed.sql']) {
  const source=await readFile(file,'utf8');
  for(const sql of source.split(';').map(x=>x.trim()).filter(Boolean)) await db.prepare(sql).run();
 }
 const sent=[];const waits=[];
 const env={DB:db,WRITES_ENABLED:'true',ORDER_QUEUE:{async send(body){sent.push(body);}}};
 const ctx={waitUntil(p){waits.push(p);}};
 const requestKey='synthetic-event-test';
 const purchase=()=>worker.fetch(new Request('http://local/api/orders',{method:'POST',body:JSON.stringify({customerId:1,bookId:1,qty:1,requestKey})}),env,ctx);
 const first=await purchase();assert.equal(first.status,201);const receipt=await first.json();await Promise.all(waits);
 assert.equal(sent.length,1);const id=sent[0].eventId;
 assert.deepEqual(Object.keys(sent[0]),['eventId']);
 assert.ok((await db.prepare('SELECT published_at FROM order_events WHERE id=?').bind(id).first()).published_at);
 pass('AC-EVT-01: committed purchase publishes stable event ID and marks after send');
 const status=key=>worker.fetch(new Request('http://local/api/orders/'+receipt.orderId+'/status',{headers:key?{'X-Request-Key':key}:{}}),env,ctx);
 assert.deepEqual(await (await status(requestKey)).json(),{status:'pending'});
 const unauthorized=[];for(const key of [undefined,'incorrect']){const r=await status(key);assert.equal(r.status,404);assert.equal(r.headers.get('Cache-Control'),'no-store');unauthorized.push(await r.json());}
 const absent=await worker.fetch(new Request('http://local/api/orders/99999/status',{headers:{'X-Request-Key':requestKey}}),env,ctx);
 assert.equal(absent.status,404);assert.deepEqual(unauthorized[0],await absent.json());assert.deepEqual(unauthorized[0],unauthorized[1]);
 const other=await worker.fetch(new Request('http://local/api/orders/'+receipt.orderId+'/status?requestKey='+requestKey),env,ctx);assert.equal(other.status,404);
 pass('AC-EVT-05: missing/wrong/query-string keys indistinguishable from absent order');
 await Promise.all([consumeEvent(db,{eventId:id}),consumeEvent(db,{eventId:id})]);
 let sales=await db.prepare('SELECT qty_sold FROM sales_daily').all();assert.equal(sales.results[0].qty_sold,1);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM processed_events').first()).n,1);
 assert.deepEqual(await (await status(requestKey)).json(),{status:'processed'});
 pass('AC-EVT-02: concurrent duplicate delivery commits inbox/projection once; status processed');
 await assert.rejects(()=>db.prepare("INSERT INTO sales_daily VALUES ('2026-12-05',1,-1)").run());
 await assert.rejects(()=>db.prepare('INSERT INTO processed_events(event_id) VALUES (99999)').run());
 pass('Additive migration rejects negative projection and missing event FK');
 // Second purchase with transport failure: order must still succeed.
 env.ORDER_QUEUE.send=async()=>{throw new Error('simulated send outage');};
 const second=await worker.fetch(new Request('http://local/api/orders',{method:'POST',body:JSON.stringify({customerId:1,bookId:1,qty:2,requestKey:'synthetic-event-second'})}),env,ctx);
 assert.equal(second.status,201);await Promise.all(waits);
 const event2=await db.prepare('SELECT id,published_at FROM order_events WHERE id<>?').bind(id).first();assert.equal(event2.published_at,null);
 env.ORDER_QUEUE.send=async body=>{sent.push(body);};
 await worker.scheduled({},env);assert.equal(sent.length,2);assert.equal(sent[1].eventId,event2.id);
 const before=JSON.stringify((await db.prepare('SELECT * FROM order_events ORDER BY id').all()).results);await worker.scheduled({},env);assert.equal(sent.length,2);assert.equal(JSON.stringify((await db.prepare('SELECT * FROM order_events ORDER BY id').all()).results),before);
 pass('AC-EVT-03/04: publish outage preserves receipt; scheduled recovery and empty drain');
 // Inject failure after inbox insert. Entire batch must roll back.
 await db.prepare("CREATE TRIGGER fail_projection BEFORE INSERT ON sales_daily BEGIN SELECT RAISE(ABORT,'test rollback'); END").run();
 await assert.rejects(()=>consumeEvent(db,{eventId:event2.id}));
 assert.equal(await db.prepare('SELECT event_id FROM processed_events WHERE event_id=?').bind(event2.id).first(),null);
 assert.equal((await db.prepare('SELECT processed_at FROM order_events WHERE id=?').bind(event2.id).first()).processed_at,null);
 assert.equal((await db.prepare('SELECT qty_sold FROM sales_daily').first()).qty_sold,1);
 await db.prepare('DROP TRIGGER fail_projection').run();await consumeEvent(db,{eventId:event2.id});await consumeEvent(db,{eventId:event2.id});
 assert.equal((await db.prepare('SELECT qty_sold FROM sales_daily').first()).qty_sold,3);
 assert.equal((await db.prepare('SELECT SUM(quantity) AS n FROM order_items').first()).n,3);
 pass('AC-EVT-02/03: forced failure rolls back inbox, aggregate and status; retry reconciles sales');
 // Simulate send succeeding but published_at write failing.
 await db.prepare('UPDATE order_events SET published_at=NULL WHERE id=?').bind(id).run();
 const brokenDb={prepare(sql){if(sql.startsWith('UPDATE order_events SET published_at')) throw new Error('mark outage');return db.prepare(sql);}};
 await assert.rejects(()=>publishEvent({...env,DB:brokenDb},id));
 await worker.scheduled({},env);assert.equal(sent.filter(x=>x.eventId===id).length,3);
 await consumeEvent(db,{eventId:id});assert.equal((await db.prepare('SELECT qty_sold FROM sales_daily').first()).qty_sold,3);
 pass('AC-EVT-01/03: send-before-mark crash republishes same ID; duplicate effect harmless');
 let ack=0,retry=0;const msg=body=>({body,ack(){ack++;},retry(){retry++;}});
 await worker.queue({messages:[msg({eventId:id}),msg({eventId:99999}),msg({eventId:'bad'})]},env);
 assert.equal(ack,1);assert.equal(retry,2);
 pass('Queue acknowledges committed duplicate; invalid/unknown messages request retry (DLQ configured separately)');
 const replay=await purchase();assert.equal(replay.status,200);await Promise.all(waits);assert.deepEqual(await replay.json(),receipt);
 assert.equal((await db.prepare('SELECT stock FROM books WHERE id=1').first()).stock,2);
 pass('Session 2 same-key replay remains one decrement');
 console.log('EVENT TESTS: '+passed+'/'+passed+' PASS; real local D1, mocked transport; remote Queue/DLQ Not run.');
} finally {await mf.dispose();}
