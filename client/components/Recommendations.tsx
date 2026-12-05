import {useEffect,useRef,useState} from 'react';
import {recommend} from '../api';
import type {Book} from '../types';
import {BookCatalog} from './BookCatalog';
export function Recommendations({disabled,onDetail}:{disabled:boolean;onDetail:(id:number)=>void}){
 const [question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[error,setError]=useState('');
 const [books,setBooks]=useState<Book[]>([]),[loading,setLoading]=useState(false);
 const controller=useRef<AbortController|null>(null),seq=useRef(0);
 useEffect(()=>()=>{controller.current?.abort();++seq.current;},[]);
 async function submit(){
  if(disabled)return;controller.current?.abort();const c=new AbortController();controller.current=c;const n=++seq.current;
  setLoading(true);setError('');setBooks([]);setAnswer('');
  try{const result=await recommend(question,c.signal);if(n===seq.current&&!c.signal.aborted){setBooks(result.books);setAnswer(result.answer);}}
  catch(e){if(n===seq.current&&!c.signal.aborted)setError(e instanceof Error?e.message:'Recommendations unavailable.');}
  finally{if(n===seq.current)setLoading(false);}
 }
 return <section aria-label="AI recommendations"><h2>Catalog recommendations</h2>
 <form onSubmit={e=>{e.preventDefault();void submit();}}><label htmlFor="recommend-question">What would you like to read?</label>
 <input id="recommend-question" value={question} maxLength={500} disabled={disabled} onChange={e=>setQuestion(e.target.value)} required />
 <button disabled={disabled} type="submit">Recommend books</button></form>
 {loading&&<p role="status">Finding recommendations...</p>}{error&&<p role="alert">{error}</p>}{answer&&<p role="status">{answer}</p>}
 <BookCatalog books={books} onDetail={id=>{if(!disabled)onDetail(id);}} /></section>;
}
