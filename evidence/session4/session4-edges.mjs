import assert from 'node:assert/strict';
import {Miniflare} from 'miniflare';
import {build} from 'esbuild';
const script=(await build({entryPoints:['src/index.ts'],bundle:true,write:false,format:'esm',platform:'browser'})).outputFiles[0].text;
const mf=new Miniflare({host:'127.0.0.1',modules:true,script,compatibilityDate:'2025-11-15',bindings:{WRITES_ENABLED:'false'},d1Databases:{DB:'00000000-0000-0000-0000-000000000003'},d1Persist:'.wrangler/session4-edges/v3/d1'});
try{
 const db=await mf.getD1Database('DB'); const request=await mf.ready;
 const snapshot=async()=>JSON.stringify((await db.prepare('SELECT b.id,b.stock,(SELECT COUNT(*) FROM orders) orders,(SELECT COUNT(*) FROM order_items) items,(SELECT COUNT(*) FROM order_events) events FROM books b ORDER BY b.id').all()).results);
 const before=await snapshot();const res=await fetch(new URL('/api/orders',request),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customerId:1,bookId:1,qty:1,requestKey:'local-guard-test'})});
 assert.equal(res.status,403);assert.equal((await res.json()).error.code,'WRITES_DISABLED');assert.equal(await snapshot(),before);
 console.log('Read-only 403 WRITES_DISABLED; all stock and order/item/event SQL snapshots unchanged (local)');
 const lookup=async p=>await fetch(new URL(p,request));
 assert.equal((await lookup('/api/books/search')).status,400);assert.equal((await lookup('/api/books/search?q=')).status,400);
 for(let id=5001;id<=5012;id++)await db.prepare("INSERT INTO books(id,category_id,title,author,description,price_cents,stock) VALUES(?,1,'querycapfixture','Synthetic','',100,1)").bind(id).run();
 for(const mode of ['like','fts']){const r=await lookup('/api/books/search?q=querycapfixture&mode='+mode);assert.equal(r.status,200);assert.deepEqual((await r.json()).books.map(b=>b.id),Array.from({length:10},(_,i)=>5001+i));}
 console.log('Search result cap: 12 matching fixture rows; LIKE and FTS5 returned IDs 5001–5010');
 const ids=async(s,...p)=>(await db.prepare(s).bind(...p).all()).results.map(b=>b.id);
 const expected=await ids("SELECT b.id FROM books b WHERE LOWER(b.title) LIKE ? OR LOWER(b.author) LIKE ? ORDER BY b.id LIMIT 10",'%database%','%database%');
 assert.deepEqual((await (await lookup('/api/books/search?q=database')).json()).books.map(b=>b.id),expected);
 console.log('LIKE API ordered IDs match direct SQL: '+JSON.stringify(expected));
 await db.prepare('INSERT INTO wishlist_items(customer_id,book_id) VALUES(1,1),(1,5),(2,2)').run();
 const wrong=await ids('SELECT b.id FROM books b WHERE b.category_id=? AND b.id<5000 ORDER BY b.id',1);
 const correct=await ids('SELECT b.id FROM wishlist_items w JOIN books b ON b.id=w.book_id WHERE w.customer_id=? ORDER BY b.id',1);
 assert.deepEqual(wrong,[1,2,3,9,10,12]);assert.deepEqual(correct,[1,5]);
 console.log('Labeled seeded SQL exercise: incorrect category IDs '+JSON.stringify(wrong)+'; correct Wishlist JOIN IDs '+JSON.stringify(correct));
}finally{await mf.dispose();}
