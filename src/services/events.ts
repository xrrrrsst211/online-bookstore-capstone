export type EventMessage = {eventId:number};
export type EventEnv = {DB:D1Database; ORDER_QUEUE?: {send(body:EventMessage):Promise<void>}};
export function validEvent(body:unknown):body is EventMessage {
  return typeof body==='object' && body!==null && 'eventId' in body &&
    Number.isSafeInteger(body.eventId) && Number(body.eventId)>0;
}
export async function publishEvent(env:EventEnv,eventId:number):Promise<boolean> {
  if(!env.ORDER_QUEUE) return false; // No remote fallback; outbox remains recoverable.
  const event=await env.DB.prepare("SELECT id FROM order_events WHERE id=? AND event_type='order.created' AND published_at IS NULL").bind(eventId).first();
  if(!event) return false;
  await env.ORDER_QUEUE.send({eventId});
  await env.DB.prepare('UPDATE order_events SET published_at=CURRENT_TIMESTAMP WHERE id=? AND published_at IS NULL').bind(eventId).run();
  return true;
}
export async function publishOrder(env:EventEnv,requestKey:string):Promise<void> {
  try {
    if(!env.ORDER_QUEUE) return;
    const event=await env.DB.prepare("SELECT e.id FROM order_events e JOIN orders o ON o.id=e.order_id WHERE o.request_key=? AND e.event_type='order.created'").bind(requestKey).first<{id:number}>();
    if(event) await publishEvent(env,event.id);
  } catch { console.error('Outbox publication deferred for scheduled recovery.'); }
}
export async function drainOutbox(env:EventEnv):Promise<void> {
  if(!env.ORDER_QUEUE) return;
  const {results}=await env.DB.prepare('SELECT id FROM order_events WHERE published_at IS NULL ORDER BY id LIMIT 100').all<{id:number}>();
  for(const event of results) {
    try { await publishEvent(env,event.id); }
    catch { console.error('Outbox send deferred.'); }
  }
}
export async function consumeEvent(db:D1Database,body:unknown):Promise<void> {
  if(!validEvent(body)) throw new Error('Invalid event message');
  const id=body.eventId;
  const event=await db.prepare("SELECT e.id FROM order_events e WHERE e.id=? AND e.event_type='order.created' AND EXISTS (SELECT 1 FROM order_items i WHERE i.order_id=e.order_id)").bind(id).first();
  if(!event) throw new Error('Unknown or incomplete event');
  try {
    await db.batch([
      db.prepare('INSERT INTO processed_events(event_id) VALUES (?)').bind(id),
      db.prepare(`INSERT INTO sales_daily(day,book_id,qty_sold)
        SELECT date(o.created_at), i.book_id, i.quantity FROM order_events e
        JOIN orders o ON o.id=e.order_id JOIN order_items i ON i.order_id=o.id WHERE e.id=?
        ON CONFLICT(day,book_id) DO UPDATE SET qty_sold=qty_sold+excluded.qty_sold`).bind(id),
      db.prepare('UPDATE order_events SET processed_at=CURRENT_TIMESTAMP WHERE id=? AND processed_at IS NULL').bind(id)
    ]);
  } catch(error) {
    const done=await db.prepare('SELECT event_id FROM processed_events WHERE event_id=?').bind(id).first();
    if(!done) throw error;
  }
}
export async function consumeBatch(batch:MessageBatch<unknown>,env:EventEnv):Promise<void> {
  for(const message of batch.messages) {
    try { await consumeEvent(env.DB,message.body); message.ack(); }
    catch { console.error('Event not processed; retry or configured dead-letter delivery required.'); message.retry(); }
  }
}
