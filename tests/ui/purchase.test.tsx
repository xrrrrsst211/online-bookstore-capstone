import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {expect, it, vi} from 'vitest';
import {PurchaseForm} from '../../client/components/PurchaseForm';
import type {Purchase, Receipt} from '../../client/types';
const book={id:1,title:'Test',author:'Author',priceCents:2500,stock:5};
function setup(){const onReceipt=vi.fn().mockResolvedValue(undefined),onRefresh=vi.fn().mockResolvedValue(undefined),onLock=vi.fn(); render(<PurchaseForm book={book} onReceipt={onReceipt} onRefresh={onRefresh} onLock={onLock}/>); return {onReceipt,onRefresh,onLock};}
const errorResponse=(code:string)=>new Response(JSON.stringify({error:{code,message:'Rejected purchase'}}),{status:409});
it('shows insufficient stock and refetches authoritative stock',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(errorResponse('INSUFFICIENT_STOCK')));
 const {onRefresh,onLock}=setup(); fireEvent.click(screen.getByRole('button',{name:'Buy Now'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('INSUFFICIENT_STOCK');
 await waitFor(()=>expect(onRefresh).toHaveBeenCalledTimes(1)); expect(onLock).toHaveBeenLastCalledWith(false);
});
it('shows idempotency conflict distinctly and releases the form',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(errorResponse('IDEMPOTENCY_CONFLICT')));
 const {onRefresh}=setup(); fireEvent.click(screen.getByRole('button',{name:'Buy Now'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('IDEMPOTENCY_CONFLICT');
 expect(onRefresh).not.toHaveBeenCalled(); expect(screen.getByLabelText('Quantity')).toBeEnabled();
});
it.each([false,true])('preserves key/payload on retry; simulated prior commit=%s',async committed=>{
 const requests:Purchase[]=[]; let stored:Receipt|undefined; let orders=0,stock=5;
 const fetchMock=vi.fn().mockImplementation(async (_path:string,init:RequestInit)=>{
  const input=JSON.parse(String(init.body)) as Purchase; requests.push(input);
  if(requests.length===1 && !committed) throw new TypeError('offline');
  if(!stored){orders++;stock-=input.qty;stored={...input,orderId:7,unitPriceCents:2500,totalCents:2500*input.qty,createdAt:'2026-12-02 10:00:00'};}
  if(requests.length===1) throw new TypeError('response lost after commit');
  return new Response(JSON.stringify(stored),{status:committed?200:201});
 });
 vi.stubGlobal('fetch',fetchMock); const {onReceipt,onLock}=setup();
 fireEvent.click(screen.getByRole('button',{name:'Buy Now'}));
 const retry=await screen.findByRole('button',{name:'Retry Purchase'});
 expect(screen.getByLabelText('Quantity')).toBeDisabled(); expect(screen.getByLabelText('Customer')).toBeDisabled();
 expect(onLock).toHaveBeenLastCalledWith(true); fireEvent.click(retry);
 await waitFor(()=>expect(onReceipt).toHaveBeenCalledTimes(1));
 expect(requests).toHaveLength(2); expect(requests[1]).toEqual(requests[0]); expect(orders).toBe(1); expect(stock).toBe(4);
 expect(onReceipt).toHaveBeenCalledWith(stored); expect(onLock).toHaveBeenLastCalledWith(false);
});
it('disables purchases for sold-out books',()=>{
 render(<PurchaseForm book={{...book,stock:0}} onReceipt={async()=>{}} onRefresh={async()=>{}} onLock={()=>{}}/>);
 expect(screen.getByRole('button',{name:'Sold Out'})).toBeDisabled();
});
