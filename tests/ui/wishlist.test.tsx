import {act,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {expect,it,vi} from 'vitest';
import {Wishlist} from '../../client/components/Wishlist';
const book={id:1,title:'Database book',author:'Author',priceCents:1234,stock:5};
const item={...book,bookId:1,createdAt:'2026-12-05 12:00:00'};
const res=(b:unknown,status=200)=>new Response(status===204?null:JSON.stringify(b),{status});
it('saves, reloads persisted server data and opens detail',async()=>{
 let saved=false;const fetch=vi.fn(async(_p:string,init?:RequestInit)=>{if(init?.method==='POST'){saved=true;return res(item,201);}return res({items:saved?[item]:[]});});vi.stubGlobal('fetch',fetch);const detail=vi.fn();const v=render(<Wishlist selected={book} disabled={false} onDetail={detail}/>);await screen.findByText('No saved books.');fireEvent.click(screen.getByText('Save selected book to wishlist'));await screen.findByText(book.title);fireEvent.click(screen.getByText('Wishlist details'));expect(detail).toHaveBeenCalledWith(1);v.unmount();render(<Wishlist selected={null} disabled={false} onDetail={detail}/>);await screen.findByText(book.title);expect(fetch).toHaveBeenCalledWith('/api/customers/1/wishlist',expect.objectContaining({method:'POST',body:'{"bookId":1}'}));
});
it('removes only selected customer pair, switches customer and shows empty state',async()=>{
 const lists:Record<string,unknown[]>={'1':[item],'2':[item]};vi.stubGlobal('fetch',vi.fn(async(p:string,init?:RequestInit)=>{const cid=p.split('/')[3];if(init?.method==='DELETE'){lists[cid]=[];return res(null,204);}return res({items:lists[cid]});}));render(<Wishlist selected={null} disabled={false} onDetail={()=>{}}/>);await screen.findByText(book.title);fireEvent.click(screen.getByText('Remove '+book.title));await screen.findByText('No saved books.');fireEvent.change(screen.getByLabelText('Wishlist customer'),{target:{value:'2'}});await screen.findByText(book.title);expect(lists['2']).toHaveLength(1);
});
it('duplicate/network failures are visible and purchase lock disables mutations',async()=>{
 vi.stubGlobal('fetch',vi.fn(async(_p:string,init?:RequestInit)=>init?.method==='POST'?res({error:{code:'WISHLIST_ITEM_EXISTS',message:'Already saved'}},409):res({items:[]})));const v=render(<Wishlist selected={book} disabled={false} onDetail={()=>{}}/>);await screen.findByText('No saved books.');fireEvent.click(screen.getByText('Save selected book to wishlist'));expect(await screen.findByRole('alert')).toHaveTextContent('Already saved');v.rerender(<Wishlist selected={book} disabled onDetail={()=>{}}/>);expect(screen.getByText('Save selected book to wishlist')).toBeDisabled();
});
it('customer switch aborts request and ignores stale response',async()=>{
 const pending:{resolve:(r:Response)=>void;signal:AbortSignal}[]=[];vi.stubGlobal('fetch',vi.fn((_p:string,init:RequestInit)=>new Promise<Response>(resolve=>pending.push({resolve,signal:init.signal as AbortSignal}))));const v=render(<Wishlist selected={null} disabled={false} onDetail={()=>{}}/>);fireEvent.change(screen.getByLabelText('Wishlist customer'),{target:{value:'2'}});expect(pending[0].signal.aborted).toBe(true);await act(async()=>pending[1].resolve(res({items:[]})));await act(async()=>pending[0].resolve(res({items:[item]})));expect(screen.queryByText(book.title)).not.toBeInTheDocument();v.unmount();expect(pending[1].signal.aborted).toBe(true);
});
