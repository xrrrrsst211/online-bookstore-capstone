import type {Book} from '../types';
import {BookCard} from './BookCard';
export function BookCatalog({books,onDetail}:{books:Book[];onDetail:(id:number)=>void}) {
 return <><p>{books.length} books found</p>{books.length===0?<p role="status">No books found</p>:<div className="modules">{books.map(book=><BookCard key={book.id} book={book} onDetail={onDetail}/>)}</div>}</>;
}
