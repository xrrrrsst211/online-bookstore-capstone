import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import {expect,it,vi} from 'vitest';
import {OrderEventStatus} from '../../client/components/OrderEventStatus';
it('loads pending and processed from API using a header, not URL',async()=>{
 const fetchMock=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({status:'pending'}))).mockResolvedValueOnce(new Response(JSON.stringify({status:'processed'})));
 vi.stubGlobal('fetch',fetchMock);render(<OrderEventStatus orderId={1} requestKey="test-only"/>);
 fireEvent.click(screen.getByRole('button'));expect(await screen.findByText('Pending')).toBeInTheDocument();
 expect(fetchMock).toHaveBeenCalledWith('/api/orders/1/status',{headers:{'X-Request-Key':'test-only'}});
 fireEvent.click(screen.getByRole('button'));expect(await screen.findByText('Processed')).toBeInTheDocument();
});
it('shows unavailable and permits manual retry on denied status',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({error:{code:'NOT_FOUND',message:'Order not found.'}}),{status:404})));
 render(<OrderEventStatus orderId={1} requestKey="wrong"/>);fireEvent.click(screen.getByRole('button'));
 expect(await screen.findByText('Order status unavailable. Retry.')).toBeInTheDocument();expect(screen.getByRole('button')).toBeEnabled();
});
it('ignores stale status after changing receipt',async()=>{
 let resolve!:(r:Response)=>void;vi.stubGlobal('fetch',vi.fn().mockReturnValue(new Promise<Response>(r=>{resolve=r;})));
 const view=render(<OrderEventStatus orderId={1} requestKey="first"/>);fireEvent.click(screen.getByRole('button'));
 expect(screen.getByText('Loading order status...')).toBeInTheDocument();expect(screen.getByRole('button')).toBeDisabled();
 view.rerender(<OrderEventStatus orderId={2} requestKey="second"/>);resolve(new Response(JSON.stringify({status:'processed'})));
 await waitFor(()=>expect(screen.getByText('Not checked')).toBeInTheDocument());expect(screen.queryByText('Processed')).not.toBeInTheDocument();
});
