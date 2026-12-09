import {readFile} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {build} from 'esbuild';
import {Miniflare} from 'miniflare';
const ro=process.argv.includes('--read-only');
const built=await build({entryPoints:['src/index.ts'],bundle:true,write:false,format:'esm',platform:'browser'});
const port=ro?8789:8788;
const assets={'/':['public/index.html','text/html'],'/styles.css':['public/styles.css','text/css'],'/assets/app.js':['public/assets/app.js','text/javascript']};
const mf=new Miniflare({host:'127.0.0.1',port,modules:true,script:built.outputFiles[0].text,compatibilityDate:'2025-11-15',
  bindings:{WRITES_ENABLED:ro?'false':'true',WISHLIST_LOCAL_DEMO:ro?'false':'true'},
  d1Databases:{DB:'00000000-0000-0000-0000-000000000003'},d1Persist:'.wrangler/session4-verified/v3/d1',
  ...(ro?{}:{queueProducers:{ORDER_QUEUE:'session4-test'},queueConsumers:{'session4-test':{maxBatchSize:1,maxBatchTimeout:1,maxRetries:3}}}),
  serviceBindings:{ASSETS:async req=>{const a=assets[new URL(req.url).pathname];return a?new Response(await readFile(a[0]),{headers:{'content-type':a[1]}}):new Response('Not found',{status:404});}}
});
const db=await mf.getD1Database('DB');
const probe=await db.prepare('SELECT COUNT(*) AS n FROM books').first(); if(probe.n!==12) throw Error('wrong fixture');
console.log('READY',String(await mf.ready),probe);
try {await new Promise(resolve=>{process.once('SIGTERM',resolve);process.once('SIGINT',resolve);});} finally {await mf.dispose();}
