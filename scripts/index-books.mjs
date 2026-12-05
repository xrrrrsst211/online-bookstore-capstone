// Operator runner. No credentials, remote clients or resources are constructed here.
// Without --execute, prints an indexing plan and never imports an adapter.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
const args=process.argv.slice(2);
const ids=args.filter(x=>/^[1-9][0-9]*$/.test(x)).map(Number);
if(!ids.length||ids.some(x=>!Number.isSafeInteger(x)))throw new Error('Supply canonical positive book IDs');
if(!args.includes('--execute')){
 console.log(JSON.stringify({dryRun:true,ids,model:'@cf/baai/bge-small-en-v1.5',dimensions:384,metric:'cosine',operation:'D1 book exists: upsert; absent: delete'},null,2));
}else{
 const at=args.indexOf('--adapter');if(at<0||!args[at+1])throw new Error('Explicit operator adapter required');
 if(!args.includes('--local-mocks')&&!args.includes('--authorized-remote'))throw new Error('Require --local-mocks or separately authorized --authorized-remote');
 // Importing an adapter executes code: review it and its paired D1/index first.
 const adapter=await import(pathToFileURL(resolve(args[at+1])).href);
 if(adapter.target!==(args.includes('--local-mocks')?'local-mocks':'remote'))throw new Error('Adapter target mismatch');
 const built=await build({entryPoints:['src/services/book-index.ts'],bundle:true,write:false,format:'esm',platform:'browser'});
 const {indexBook}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));
 for(const id of [...new Set(ids)])console.log(JSON.stringify({id,...await indexBook(adapter.env,adapter.index,id)}));
}
