import type {Book} from '../types';
export function BookCard({book,onDetail}:{book:Book;onDetail:(id:number)=>void}) {
 return <section className="book"><p className="eyebrow">{book.category}</p><h3>{book.title}</h3><p>{book.author}</p><strong>${(book.priceCents/100).toFixed(2)}</strong><p>{book.stock>0?`In stock: ${book.stock}`:'Out of stock'}</p><button onClick={()=>onDetail(book.id)}>View details</button></section>;
}
