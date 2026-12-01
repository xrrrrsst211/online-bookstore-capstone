import type {Book} from '../types';
export function BookDetail({book,onClose}:{book:Book;onClose:()=>void}) {
 return <section aria-label="Book details"><h2>{book.title}</h2><p>{book.author} · {book.category}</p><p>{book.description}</p><p>${(book.priceCents/100).toFixed(2)} · Stock: {book.stock}</p><button onClick={onClose}>Close details</button></section>;
}
