import {readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {build} from 'esbuild';
import {Miniflare} from 'miniflare';
const script=(await build({entryPoints:['src/index.ts'],bundle:true,write:false,format:'esm',platform:'browser'})).outputFiles[0].text;
const mf=new Miniflare({host:'127.0.0.1',modules:true,script,compatibilityDate:'2025-11-15',bindings:{WRITES_ENABLED:'true',WISHLIST_LOCAL_DEMO:'true'},
d1Databases:{DB:'00000000-0000-0000-0000-000000000003'},d1Persist:'.wrangler/session4-purchase/v3/d1',
queueProducers:{ORDER_QUEUE:'session4-run'},queueConsumers:{'session4-run':{maxBatchSize:1,maxBatchTimeout:1,maxRetries:3}}});
try {
const base=String(await mf.ready);const db=await mf.getD1Database('DB'); const sql=(s,...p)=>db.prepare(s).bind(...p);
assert.equal((await sql('SELECT COUNT(*) AS n FROM books').first()).n,12);
const api=async (p,init)=>{const res=await fetch(new URL(p,base),{...init,signal:AbortSignal.timeout(10000)});return {status:res.status,body:res.status===204?null:await res.json()};};
const post=(p,obj)=>api(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
const cases=JSON.parse(await readFile('../s4-work/search-cases.json','utf8'));const output={timeUTC:new Date().toISOString(),runs:[]};
for(const [kind,q,relevant] of cases) for(const mode of ['like','fts']){
 const params=new URLSearchParams({q,mode}).toString();const trials=[];
 for(let i=0;i<6;i++){const t=performance.now();const res=await api('/api/books/search?'+params);assert.equal(res.status,200);trials.push({ms:+(performance.now()-t).toFixed(2),ids:res.body.books.map(b=>b.id)});}
 const ids=trials[0].ids;
 assert.ok(trials.every(x=>JSON.stringify(x.ids)===JSON.stringify(ids)),q+' ordering changed');
 const warm=trials.slice(1).map(x=>x.ms);const precision=[3,5,10].map(k=>relevant.length===0?null:ids.slice(0,k).filter(id=>relevant.includes(id)).length/k);
 output.runs.push({kind,q,relevant,mode,ids,first:trials[0].ms,warm,median:[...warm].sort((a,b)=>a-b)[2],precision});
}
for(const mode of ['like','fts']) { const how=output.runs.filter(r=>r.mode===mode);assert.deepEqual(how[2].ids,how[3].ids);assert.deepEqual(how[2].ids,how[4].ids);assert.deepEqual(how[6].ids,[]); }
assert.equal((await api('/api/books/search?q=%20%20')).status,400);
await writeFile('../s4-work/logs/search-benchmark.json',JSON.stringify(output,null,2)+'\n');
console.log('Search: 7 fixed queries, 2 modes, 1 first + 5 repeat runs; ordered IDs stable; case/whitespace and no match verified');

const bookPath='/api/books/1';const p={customerId:1,bookId:1,qty:1,requestKey:randomUUID()};
const totals=()=>sql('SELECT (SELECT COUNT(*) FROM orders) orders,(SELECT COUNT(*) FROM order_items) items,(SELECT COUNT(*) FROM order_events) events').first();
const stock=async()=> (await api(bookPath)).body.stock;
const before=await stock(); assert.equal(before,5);
const ok=await post('/api/orders',p);assert.equal(ok.status,201);assert.equal(await stock(),4);assert.deepEqual(await totals(),{orders:1,items:1,events:1});
const replay=await post('/api/orders',p);assert.equal(replay.status,200);assert.deepEqual(replay.body,ok.body);assert.equal(await stock(),4);
const conflict=await post('/api/orders',{...p,qty:2});assert.equal(conflict.status,409);assert.equal(conflict.body.error.code,'IDEMPOTENCY_CONFLICT');
const tooMany=await post('/api/orders',{...p,qty:5,requestKey:randomUUID()});assert.equal(tooMany.status,409);assert.equal(tooMany.body.error.code,'INSUFFICIENT_STOCK');
for(const change of [{customerId:999999},{bookId:999999},{qty:0}]) assert.ok([400,404].includes((await post('/api/orders',{...p,requestKey:randomUUID(),...change})).status));
assert.equal(await stock(),4);assert.deepEqual(await totals(),{orders:1,items:1,events:1});
const code=await api('/api/orders/'+ok.body.orderId+'/status',{headers:{'X-Request-Key':'wrong'}});
const missing=await api('/api/orders/99999/status',{headers:{'X-Request-Key':'wrong'}});
assert.equal(code.status,404);assert.deepEqual(code,missing);
let s; for(let j=0;j<20;j++){s=await api('/api/orders/'+ok.body.orderId+'/status',{headers:{'X-Request-Key':p.requestKey}});if(s.body.status==='processed')break;await sleep(150);}
assert.equal(s.body.status,'processed');
assert.deepEqual(await sql('SELECT SUM(qty_sold) AS n FROM sales_daily WHERE book_id=1').first(),{n:1});
console.log('Purchase 5→4; receipt replay 200 unchanged; conflict & insufficient 409; invalid IDs/quantity nonmutating; read status 404/processed; daily sales=1');
const wishlist='/api/customers/1/wishlist';assert.equal((await post(wishlist,{bookId:1})).status,201);assert.equal((await post(wishlist,{bookId:1})).status,409);
const list=(await api(wishlist)).body.items;assert.deepEqual(list.map(b=>[b.bookId,b.stock]),[[1,4]]);
assert.deepEqual((await api('/api/customers/2/wishlist')).body.items,[]);assert.equal((await api(wishlist+'/1',{method:'DELETE'})).status,204);assert.deepEqual((await api(wishlist)).body.items,[]);
console.log('Wishlist HTTP add 201, duplicate 409, current D1 stock, customer isolation and removal 204');
const trials=[];
for(let i=1;i<=20;i++){
 const book=3000+i;
 await sql("INSERT INTO books(id,category_id,title,author,description,price_cents,stock) VALUES(?,1,'Session 4 race fixture','Synthetic','',100,1)",book).run();
 const purchase=customerId=>post('/api/orders',{customerId,bookId:book,qty:1,requestKey:randomUUID()});
 const response=await Promise.all([purchase(1),purchase(2)]);const statuses=response.map(x=>x.status);assert.deepEqual([...statuses].sort(),[201,409]);
 const rejected=response.find(x=>x.status===409);assert.equal(rejected.body.error.code,'INSUFFICIENT_STOCK');
 const row=await sql('SELECT b.stock,(SELECT COUNT(*) FROM order_items i WHERE i.book_id=b.id) items,(SELECT COUNT(DISTINCT i.order_id) FROM order_items i WHERE i.book_id=b.id) orders,(SELECT COUNT(*) FROM order_events e JOIN order_items i ON i.order_id=e.order_id WHERE i.book_id=b.id) events FROM books b WHERE b.id=?',book).first();
 assert.deepEqual(row,{stock:0,items:1,orders:1,events:1});trials.push({trial:i,statuses,...row});
}
assert.deepEqual(await totals(),{orders:21,items:21,events:21});
assert.deepEqual((await sql('PRAGMA foreign_key_check').all()).results,[]);
await writeFile('../s4-work/logs/concurrency-trials.json',JSON.stringify(trials,null,2)+'\n');
console.log('20/20 concurrency trials: one 201 and one 409, stock 0, one order/item/event per book; final totals 21 each; FK check empty');
await sql("INSERT INTO books(id,category_id,title,author,description,price_cents,stock) VALUES(4001,1,'ftstestalpha','synthetic','',100,0)").run();
const fts=async q=>(await api('/api/books/search?'+new URLSearchParams({mode:'fts',q}))).body.books.map(b=>b.id);
assert.deepEqual(await fts('ftstestalpha'),[4001]);
await sql("UPDATE books SET title='ftstestbeta' WHERE id=4001").run();assert.deepEqual(await fts('ftstestalpha'),[]);assert.deepEqual(await fts('ftstestbeta'),[4001]);
await sql('DELETE FROM books WHERE id=4001').run();assert.deepEqual(await fts('ftstestbeta'),[]);
console.log('FTS5 INSERT/UPDATE/DELETE synchronization: 3/3');
}finally{await mf.dispose();}
