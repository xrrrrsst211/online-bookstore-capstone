import {useEffect,useState,useRef} from 'react';
import {getHealth,getBooks,searchBooks,getBook} from './api';
import type {Book} from './types';
import {StatusMessage} from './components/StatusMessage';
import {BookCatalog} from './components/BookCatalog';
import {KeywordSearch} from './components/KeywordSearch';
import {BookDetail} from './components/BookDetail';
export default function App(){
 const [health,setHealth]=useState<'loading'|'ok'|'error'>('loading');
 const [books,setBooks]=useState<Book[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
 const [detail,setDetail]=useState<Book|null>(null); const [detailState,setDetailState]=useState('');
 const seq=useRef(0); const detailSeq=useRef(0);
 async function load(q?:string){const n=++seq.current; ++detailSeq.current;setDetail(null);setDetailState('');setLoading(true);setError('');try{const data=await(q===undefined?getBooks():searchBooks(q));if(!Array.isArray(data.books))throw new Error('Invalid catalog response');if(n===seq.current)setBooks(data.books);}catch(e){if(n===seq.current)setError(e instanceof Error?e.message:'Catalog unavailable');}finally{if(n===seq.current)setLoading(false);}}
 async function show(id:number){const n=++detailSeq.current;setDetail(null);setDetailState('Loading details…');try{const b=await getBook(id);if(n===detailSeq.current){setDetail(b);setDetailState('');}}catch{if(n===detailSeq.current)setDetailState('Could not load book details.');}}
 useEffect(()=>{const c=new AbortController();getHealth(c.signal).then(()=>{if(!c.signal.aborted)setHealth('ok');}).catch(()=>{if(!c.signal.aborted)setHealth('error');});void load();return()=>{c.abort();++seq.current;++detailSeq.current;};},[]);
 return <><header><div className="container"><p className="eyebrow">Database Theory &amp; Application · 2026</p><h1>Online Bookstore</h1><p>Catalog and keyword search · Lab 1</p></div></header><main className="container"><section><StatusMessage error={health==='error'}>{health==='loading'?'Checking Worker and D1…':health==='ok'?'Worker and D1 connected (SELECT 1).':'Worker or D1 unavailable. Check the local terminal and retry.'}</StatusMessage><KeywordSearch onSearch={q=>void load(q)} onReset={()=>void load()}/></section>{detailState&&<StatusMessage error={detailState.startsWith('Could not')}>{detailState}</StatusMessage>}{detail&&<BookDetail book={detail} onClose={()=>{++detailSeq.current;setDetail(null);}}/>}<h2>Book Catalog</h2>{loading?<StatusMessage>Loading books…</StatusMessage>:error?<StatusMessage error>{error}</StatusMessage>:<BookCatalog books={books} onDetail={id=>void show(id)}/>}</main><footer className="container">Synthetic data only · D1 is the source of truth</footer></>;
}
