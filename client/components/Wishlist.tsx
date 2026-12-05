import {useEffect,useRef,useState} from 'react';
import {getWishlist,saveWishlist,removeWishlist,type WishlistItem} from '../api';
import type {Book} from '../types';
export function Wishlist({selected,disabled,onDetail}:{selected:Book|null;disabled:boolean;onDetail:(id:number)=>void}){
 const [customer,setCustomer]=useState(1),[items,setItems]=useState<WishlistItem[]>([]),[loading,setLoading]=useState(false),[pending,setPending]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const seq=useRef(0),abort=useRef<AbortController|null>(null),busy=useRef(false);
 async function load(cid:number){abort.current?.abort();const c=new AbortController();abort.current=c;const n=++seq.current;setLoading(true);setError('');setItems([]);
 try{const data=await getWishlist(cid,c.signal);if(!Array.isArray(data.items))throw new Error('Wishlist unavailable.');if(n===seq.current&&!c.signal.aborted)setItems(data.items);}catch(e){if(n===seq.current&&!c.signal.aborted)setError(e instanceof Error?e.message:'Wishlist unavailable');}finally{if(n===seq.current)setLoading(false);}}
 useEffect(()=>{setNotice('');void load(customer);return()=>{abort.current?.abort();++seq.current;};},[customer]);
 async function mutate(bookId:number,remove:boolean){if(disabled||busy.current)return;busy.current=true;setPending(true);setError('');setNotice('');const n=seq.current;
 try{if(remove)await removeWishlist(customer,bookId);else await saveWishlist(customer,bookId);if(n===seq.current){setNotice(remove?'Book removed.':'Book saved.');await load(customer);}}
 catch(e){if(n===seq.current)setError(e instanceof Error?e.message:'Wishlist update failed.');}finally{busy.current=false;setPending(false);}}
 return <section aria-label="Wishlist"><h2>Wishlist — local synthetic demo</h2><label htmlFor="wishlist-customer">Wishlist customer</label><select id="wishlist-customer" value={customer} disabled={disabled||pending} onChange={e=>setCustomer(Number(e.target.value))}><option value="1">Customer 1</option><option value="2">Customer 2</option></select>
 <button disabled={disabled||pending||loading} onClick={()=>void load(customer)}>Reload wishlist</button>
 {selected&&<button disabled={disabled||pending} onClick={()=>void mutate(selected.id,false)}>Save selected book to wishlist</button>}
 {loading&&<p role="status">Loading wishlist...</p>}{pending&&<p role="status">Updating wishlist...</p>}{error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {!loading&&!error&&items.length===0&&<p>No saved books.</p>}
 {items.map(item=><article key={item.bookId}><h3>{item.title}</h3><p>{item.author}</p><p>$ {(item.priceCents/100).toFixed(2)} — Stock: {item.stock}</p><button disabled={disabled||pending} onClick={()=>onDetail(item.bookId)}>Wishlist details</button><button disabled={disabled||pending} onClick={()=>void mutate(item.bookId,true)}>Remove {item.title}</button></article>)}</section>;
}
