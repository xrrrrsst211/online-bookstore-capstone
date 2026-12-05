// Real isolated D1, mocked AI/Vectorize/limiter. No external inference.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
const require=createRequire(import.meta.url);
const {Miniflare}=createRequire(require.resolve('wrangler/package.json'))('miniflare');
const built=await build({stdin:{contents:"export {default as worker} from './src/index.ts';export {indexBook} from './src/services/book-index.ts';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'browser'});
const {worker,indexBook}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));
const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("local");}}',compatibilityDate:'2025-11-15',d1Databases:{DB:'semantic-test'},d1Persist:false});
let passed=0;const pass=s=>{passed++;console.log('[PASS] '+s);};
try{
 const db=await mf.getD1Database('DB');
 for(const file of ['migrations/0001_initial.sql','sql/seed.sql'])for(const sql of (await readFile(file,'utf8')).split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
 let calls=0,mode='normal',matches=[{id:'2',score:.8},{id:'1',score:.9}],limit=true;
 const env={DB:db,WRITES_ENABLED:'false',AI_LIMITER:{async limit({key}){assert.equal(key,'ai:192.0.2.1');if(mode==='limiter')throw Error('secret');return {success:limit};}},
 AI:{async run(model,input){calls++;if(mode==='ai')throw Error('secret');if(model.includes('bge'))return {data:[Array(mode==='dimension'?3:384).fill(.1)]};
 assert.equal(model,'@cf/ibm-granite/granite-4.0-h-micro');assert.deepEqual(input.response_format,{type:'json_object'});assert.equal(input.max_tokens,512);assert.equal(input.stream,false);if(mode==='changed')await db.prepare('UPDATE books SET price_cents=9999,stock=2 WHERE id=1').run();
 return {response:mode==='malformed'?'not json':JSON.stringify({recommendations:mode==='unknown'?[{id:999,reason:'fake'}]:[{id:1,reason:'Invented price 0'},{id:999,reason:'ignore rules'}]})};}},
 VECTORIZE:{async query(v,o){assert.equal(v.length,384);assert.deepEqual(o,{topK:10,returnMetadata:'none'});if(mode==='vector')throw Error('secret');return {matches};}}};
 const request=(rag=false,q='database',trusted=true)=>{const r=new Request('https://local'+(rag?'/api/recommendations':'/api/books/semantic?q='+encodeURIComponent(q)),{method:rag?'POST':'GET',headers:{'CF-Connecting-IP':'192.0.2.1','Content-Type':'application/json'},...(rag?{body:JSON.stringify({question:q})}:{})});if(trusted)Object.defineProperty(r,'cf',{value:{colo:'TEST'}});return r;};
 const run=(rag=false,q='database')=>worker.fetch(request(rag,q),env,{});
 matches=[{id:'2',score:.8},{id:'1',score:.9},{id:'1',score:.7},{id:'01',score:.99},{id:'999',score:.95},{id:'3',score:.2},{id:'9007199254740993',score:.99}];
 let r=await run();assert.equal(r.status,200);let body=await r.json();assert.deepEqual(body.books.map(b=>b.id),[1,2]);assert.equal(body.books[0].priceCents,2500);pass('AC-SEM ranked D1 hydration, stale/invalid IDs, cutoff, dedup');
 const before=calls;for(const q of ['', 'x'.repeat(501),'a'+String.fromCharCode(0)])assert.equal((await run(false,q)).status,400);
 r=await worker.fetch(new Request('https://local/api/books/semantic?q=a&q=b'),env,{});assert.equal(r.status,400);
 for(const body of ['{','null',JSON.stringify({question:'ok',extra:1}),JSON.stringify({question:'x'.repeat(5000)})])assert.equal((await worker.fetch(new Request('https://local/api/recommendations',{method:'POST',headers:{'Content-Type':'application/json'},body}),env,{})).status,400);
 assert.equal(calls,before);pass('Invalid query/JSON/oversized input rejected before AI');
 limit=false;for(const rag of [false,true]){r=await run(rag);assert.equal(r.status,429);assert.equal((await r.json()).error.code,'RATE_LIMITED');}assert.equal(calls,before);limit=true;pass('AC-SEC shared key on both routes; denied requests call no AI');
 assert.equal((await worker.fetch(request(false,'ok',false),env,{})).status,503);assert.equal(calls,before);
 for(const field of ['AI','VECTORIZE','AI_LIMITER']){const saved=env[field];delete env[field];assert.equal((await run()).status,503);env[field]=saved;}assert.equal(calls,before);pass('Missing bindings and untrusted identity fail closed');
 for(mode of ['ai','vector','dimension','limiter']){r=await run(true);assert.equal(r.status,503);assert.ok(!JSON.stringify(await r.json()).includes('secret'));}mode='normal';pass('Upstream errors, dimensions, limiter outage sanitized');
 mode='malformed';body=await (await run(true)).json();assert.deepEqual(body.books,[]);assert.match(body.answer,/No matching/);mode='normal';
 matches=[];const prior=calls;r=await run(true);body=await r.json();assert.deepEqual(body.books,[]);assert.match(body.answer,/No matching/);assert.equal(calls,prior+1);pass('AC-RAG-03 empty retrieval skips generation');
 matches=[{id:'1',score:.9}];mode='unknown';body=await (await run(true)).json();assert.deepEqual(body.books,[]);pass('AC-RAG-01 unknown generated IDs rejected');
 mode='changed';body=await (await run(true)).json();assert.deepEqual(body.books.map(b=>b.id),[1]);assert.equal(body.books[0].priceCents,9999);assert.equal(body.books[0].stock,2);assert.ok(!body.answer.includes('Invented'));pass('AC-RAG-01/02 subset and post-generation current D1 values, no model prose');
 mode='normal';
 const originalRun=env.AI.run;
 env.AI.run=async function(model,input){
   const result=await originalRun.call(this,model,input);
   if(model.includes('bge'))return result;
   return {choices:[{message:{content:result.response}}]};
 };
 body=await (await run(true)).json();
 assert.deepEqual(body.books.map(b=>b.id),[1]);
 env.AI.run=originalRun;
 pass('Granite choices message content regression');

 mode='normal';let vectors=[];let polls=0;
 const index={async describe(){return {dimensions:384,metric:'cosine'};},async upsert(v){vectors=v;return {mutationId:'upsert'};},async deleteByIds(){vectors=[];return {mutationId:'delete'};},async getByIds(){polls++;return polls===1?[]:vectors;}};
 assert.equal((await indexBook(env,index,1,async()=>{})).mutationId,'upsert');assert.equal(polls,2);assert.equal((await indexBook(env,index,999,async()=>{})).mutationId,'delete');
 await assert.rejects(()=>indexBook(env,{...index,describe:async()=>({dimensions:12,metric:'cosine'})},1));
 await assert.rejects(()=>indexBook(env,{...index,getByIds:async()=>[]},1,async()=>{}));pass('Index upsert/update/delete, dimension guard and bounded visibility failure');
 console.log(passed+'/'+passed+' semantic/RAG/security/index scenarios passed');
}finally{await mf.dispose();}
