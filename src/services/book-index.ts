import {embedding,bounded,validId,type AIEnv} from './semantic';
export interface IndexWriter {
 describe():Promise<{dimensions:number;metric:string}>;
 upsert(vectors:{id:string;values:number[]}[]):Promise<{mutationId:string}>;
 deleteByIds(ids:string[]):Promise<{mutationId:string}>;
 getByIds(ids:string[]):Promise<{id:string;values:number[]|Float32Array|Float64Array}[]>;
}
// Operator-only library; not exposed through a public HTTP route. Inject mocks locally.
export async function indexBook(env:AIEnv,index:IndexWriter,id:number,sleep=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms))){
 if(!validId(String(id)))throw new Error('Invalid book ID');
 const config=await bounded(index.describe());if(config.dimensions!==384||config.metric!=='cosine')throw new Error('Incompatible index');
 const book=await env.DB.prepare('SELECT title,author,description FROM books WHERE id=?').bind(id).first<{title:string;author:string;description:string}>();
 const values=book?await embedding(env,[book.title,book.author,book.description].join('\n').slice(0,500)):null;
 const mutation=values?await bounded(index.upsert([{id:String(id),values}])):await bounded(index.deleteByIds([String(id)]));
 for(let attempt=0;attempt<10;attempt++){
  const found=await bounded(index.getByIds([String(id)]));
  if(values?found.some(v=>v.id===String(id)&&v.values.length===384&&values.every((x,i)=>Math.abs(x-v.values[i])<1e-6)):!found.some(v=>v.id===String(id)))return mutation;
  if(attempt<9)await sleep(1000);
 }
 throw new Error('Index visibility not confirmed; retry verification before serving');
}
