import {useState} from 'react';
export function KeywordSearch({onSearch,onReset}:{onSearch:(q:string)=>void;onReset:()=>void}) {
 const [q,setQ]=useState('');
 return <form onSubmit={e=>{e.preventDefault();onSearch(q);}}><label htmlFor="keyword">Search by title or author</label><div className="search"><input id="keyword" value={q} onChange={e=>setQ(e.target.value)} placeholder="database"/><button type="submit">Search</button><button type="button" onClick={()=>{setQ('');onReset();}}>All books</button></div></form>;
}
