import {act,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {expect,it,vi} from 'vitest';
import App from '../../client/App';
import {Recommendations} from '../../client/components/Recommendations';
const book={id:1,title:'Verified catalog book',author:'Author',priceCents:1234,stock:2};
const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status});
it('semantic mode calls actual API helper and opens D1 book detail',async()=>{
 const mock=vi.fn(async(path:string)=>path==='/api/health'?response({status:'ok',d1:1}):path==='/api/books/1'?response(book):response({books:path.includes('semantic')?[{...book,score:.9}]:[]}));vi.stubGlobal('fetch',mock);render(<App/>);
 await screen.findByText('Worker and D1 connected (SELECT 1).');await waitFor(()=>expect(screen.getByRole('button',{name:'Search'})).not.toBeDisabled());
 fireEvent.change(screen.getByLabelText('Search mode'),{target:{value:'semantic'}});fireEvent.change(screen.getByLabelText('Search by title or author'),{target:{value:'database'}});fireEvent.click(screen.getByRole('button',{name:'Search'}));
 await screen.findByText(book.title);expect(mock).toHaveBeenCalledWith('/api/books/semantic?q=database',expect.objectContaining({signal:expect.any(AbortSignal)}));
 fireEvent.click(screen.getByRole('button',{name:'View details'}));await waitFor(()=>expect(mock).toHaveBeenCalledWith('/api/books/1',undefined));
});
it('RAG loading, authoritative cards, detail navigation and purchase lock',async()=>{
 let resolve!:(r:Response)=>void;vi.stubGlobal('fetch',vi.fn(()=>new Promise<Response>(r=>resolve=r)));const detail=vi.fn();const view=render(<Recommendations disabled={false} onDetail={detail}/>);
 fireEvent.change(screen.getByLabelText('What would you like to read?'),{target:{value:'database'}});fireEvent.click(screen.getByText('Recommend books'));expect(screen.getByText('Finding recommendations...')).toBeInTheDocument();
 await act(async()=>resolve(response({answer:'AI suggestions',books:[book]})));expect(screen.getByText('$12.34')).toBeInTheDocument();fireEvent.click(screen.getByText('View details'));expect(detail).toHaveBeenCalledWith(1);
 view.rerender(<Recommendations disabled onDetail={detail}/>);fireEvent.click(screen.getByText('View details'));expect(detail).toHaveBeenCalledTimes(1);
});
it('RAG empty and unavailable responses remain explicit',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(response({answer:'No matching catalog books found.',books:[]})).mockResolvedValueOnce(response({error:{code:'DEPENDENCY_UNAVAILABLE',message:'AI unavailable'}},503)));
 render(<Recommendations disabled={false} onDetail={()=>{}}/>);fireEvent.change(screen.getByLabelText('What would you like to read?'),{target:{value:'nothing'}});fireEvent.click(screen.getByText('Recommend books'));await screen.findByText('No matching catalog books found.');fireEvent.click(screen.getByText('Recommend books'));expect(await screen.findByRole('alert')).toHaveTextContent('AI unavailable');
});
it('RAG replacement aborts old request and ignores late old responses; unmount aborts',async()=>{
 const pending:{resolve:(r:Response)=>void;signal:AbortSignal}[]=[];vi.stubGlobal('fetch',vi.fn((_p:string,init:RequestInit)=>new Promise<Response>(resolve=>pending.push({resolve,signal:init.signal as AbortSignal}))));
 const view=render(<Recommendations disabled={false} onDetail={()=>{}}/>);fireEvent.change(screen.getByLabelText('What would you like to read?'),{target:{value:'first'}});fireEvent.click(screen.getByText('Recommend books'));fireEvent.click(screen.getByText('Recommend books'));expect(pending[0].signal.aborted).toBe(true);
 await act(async()=>pending[1].resolve(response({answer:'new result',books:[]})));await act(async()=>pending[0].resolve(response({answer:'stale result',books:[book]})));expect(screen.queryByText('stale result')).not.toBeInTheDocument();expect(screen.getByText('new result')).toBeInTheDocument();view.unmount();expect(pending[1].signal.aborted).toBe(true);
});
