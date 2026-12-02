
import type {
  Book,
  Receipt
} from '../types';

import { PurchaseForm } from './PurchaseForm';

type Props = {
  book: Book;
  onClose: () => void;
  locked: boolean;
  onLock: (locked: boolean) => void;
  onReceipt: (receipt: Receipt) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function BookDetail({
  book,
  onClose,
  locked,
  onLock,
  onReceipt,
  onRefresh
}: Props) {

  return (
    <section aria-label="Book details">

      <h2>{book.title}</h2>

      <p>
        {book.author} | {book.category}
      </p>

      <p>{book.description}</p>

      <p>
        ${(book.priceCents / 100).toFixed(2)}
        {' | Stock: '}
        <strong>{book.stock}</strong>
      </p>

      <PurchaseForm
        key={book.id}
        book={book}
        onLock={onLock}
        onReceipt={onReceipt}
        onRefresh={onRefresh}
      />

      <button
        type="button"
        disabled={locked}
        onClick={onClose}
      >
        Close details
      </button>

    </section>
  );
}
