import {apiError,writesAllowed} from '../http';
export interface WishlistEnv {DB:D1Database;WRITES_ENABLED?:string;WISHLIST_LOCAL_DEMO?:string}
const id=(v:string)=>/^[1-9][0-9]*$/.test(v)&&Number.isSafeInteger(Number(v));
const select='SELECT b.id AS bookId,b.title,b.author,b.price_cents AS priceCents,b.stock,w.created_at AS createdAt FROM wishlist_items w JOIN books b ON b.id=w.book_id WHERE w.customer_id=?';
export async function wishlist(request:Request,env:WishlistEnv,customer:string,book?:string):Promise<Response>{
 const mutation=request.method!=='GET';
 if(mutation&&!writesAllowed(env.WRITES_ENABLED))return apiError(403,'WRITES_DISABLED','Writes are disabled.');
 const url=new URL(request.url);
 if(env.WISHLIST_LOCAL_DEMO!=='true'||!['localhost','127.0.0.1','[::1]'].includes(url.hostname))return apiError(403,'FORBIDDEN','Wishlist is restricted to the local synthetic demo.');
 if(mutation&&((request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)||request.headers.get('Sec-Fetch-Site')==='cross-site'))return apiError(403,'FORBIDDEN','Cross-origin mutation rejected.');
 if(!id(customer)||(book!==undefined&&!id(book)))return apiError(400,'INVALID_INPUT','Invalid ID.');
 if((book===undefined&&!['GET','POST'].includes(request.method))||(book!==undefined&&request.method!=='DELETE'))return apiError(405,'METHOD_NOT_ALLOWED','Unsupported Wishlist method.');
 const cid=Number(customer);
 let bid=book===undefined?undefined:Number(book);
 if(request.method==='POST'){
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return apiError(400,'INVALID_INPUT','Expected JSON bookId.');
  const reader=request.body?.getReader();if(!reader)return apiError(400,'INVALID_INPUT','Expected bookId.');
  try{let text='';let bytes=0;const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>256){await reader.cancel();return apiError(400,'INVALID_INPUT','Body too large.');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();const body=JSON.parse(text);if(!body||Object.keys(body).length!==1||!Number.isSafeInteger(body.bookId)||body.bookId<1)return apiError(400,'INVALID_INPUT','Expected a positive integer bookId.');bid=body.bookId;}catch{return apiError(400,'INVALID_INPUT','Invalid JSON.');}finally{reader.releaseLock();}
 }
 if(!await env.DB.prepare('SELECT id FROM customers WHERE id=?').bind(cid).first())return apiError(404,'CUSTOMER_NOT_FOUND','Customer not found.');
 const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 if(request.method==='GET'){const {results}=await env.DB.prepare(select+' ORDER BY w.created_at DESC,w.book_id ASC').bind(cid).all();return json({items:results});}
 if(request.method==='DELETE'){await env.DB.prepare('DELETE FROM wishlist_items WHERE customer_id=? AND book_id=?').bind(cid,bid!).run();return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});}
 if(!await env.DB.prepare('SELECT id FROM books WHERE id=?').bind(bid!).first())return apiError(404,'BOOK_NOT_FOUND','Book not found.');
 const inserted=await env.DB.prepare('INSERT INTO wishlist_items(customer_id,book_id) VALUES (?,?) ON CONFLICT(customer_id,book_id) DO NOTHING RETURNING book_id').bind(cid,bid!).first();
 if(!inserted)return apiError(409,'WISHLIST_ITEM_EXISTS','This book is already saved.');
 return json(await env.DB.prepare(select+' AND w.book_id=?').bind(cid,bid!).first(),201);
}
