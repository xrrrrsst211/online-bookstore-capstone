import {apiError} from '../http';
export async function orderStatus(request:Request,db:D1Database,rawId:string):Promise<Response> {
  const missing=()=>apiError(404,'NOT_FOUND','Order not found.');
  const id=Number(rawId),key=request.headers.get('X-Request-Key');
  if(!/^[1-9][0-9]*$/.test(rawId)||!Number.isSafeInteger(id)||!key||key.length>200) return missing();
  const row=await db.prepare(`SELECT e.processed_at FROM orders o JOIN order_events e ON e.order_id=o.id
    WHERE o.id=? AND o.request_key=? AND e.event_type='order.created'`).bind(id,key).first<{processed_at:string|null}>();
  if(!row) return missing();
  return Response.json({status:row.processed_at?'processed':'pending'},{headers:{'Cache-Control':'no-store'}});
}
