
import { useState, useRef } from 'react';
import { purchase, ApiError } from '../api';

import type {
  Book,
  Purchase,
  Receipt
} from '../types';

type Props = {
  book: Book;
  onLock: (locked: boolean) => void;
  onReceipt: (receipt: Receipt) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function PurchaseForm({
  book,
  onLock,
  onReceipt,
  onRefresh
}: Props) {

  const [customerId, setCustomerId] =
    useState(1);

  const [qty, setQty] = useState(1);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');

  const [pending, setPending] =
    useState<Purchase | null>(null);

  const busyRef = useRef(false);

  const validQuantity =
    Number.isSafeInteger(qty) &&
    qty > 0 &&
    qty <= book.stock;

  async function submit() {

    if (busyRef.current) return;

    if (!pending && !validQuantity) {
      setError('Select a valid quantity.');
      return;
    }

    const attempt: Purchase = pending ?? {
      customerId,
      bookId: book.id,
      qty,
      requestKey: crypto.randomUUID()
    };

    busyRef.current = true;
    setBusy(true);
    setError('');
    setPending(attempt);
    onLock(true);

    let confirmed: Receipt | null = null;

    try {

      confirmed = await purchase(attempt);

    } catch (e) {

      const definitive =
        e instanceof ApiError &&
        e.status >= 400 &&
        e.status < 500 &&
        e.status !== 408 &&
        e.status !== 429;

      if (definitive) {

        setPending(null);

        setError(
          `${e.code}: ${e.message}`
        );

        if (e.code === 'INSUFFICIENT_STOCK') {
          try {
            await onRefresh();
          } catch {
            setError(
              'INSUFFICIENT_STOCK: Refresh the catalog.'
            );
          }
        }

      } else {

        setError(
          'Purchase outcome is uncertain. ' +
          'Retry using the same request key.'
        );
      }

      if (definitive) {
        onLock(false);
      }

      busyRef.current = false;
      setBusy(false);
      return;
    }

    setPending(null);
    setQty(1);

    try {

      await onReceipt(confirmed);

    } catch {

      setError(
        'Purchase confirmed, but inventory refresh failed. ' +
        'Reload the catalog before another purchase.'
      );

    } finally {

      onLock(false);
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      className="purchase-form"
      aria-label="Purchase form"
      onSubmit={e => {
        e.preventDefault();
        void submit();
      }}
    >

      <h3>Purchase Book</h3>

      <label htmlFor="customer">
        Customer
      </label>

      <select
        id="customer"
        value={customerId}
        disabled={busy || pending !== null}
        onChange={e =>
          setCustomerId(Number(e.target.value))
        }
      >
        <option value={1}>demo-a</option>
        <option value={2}>demo-b</option>
      </select>

      <label htmlFor="quantity">
        Quantity
      </label>

      <input
        id="quantity"
        type="number"
        min={1}
        max={Math.max(1, book.stock)}
        step={1}
        value={qty}
        disabled={busy || pending !== null}
        onChange={e =>
          setQty(Number(e.target.value))
        }
      />

      <p>
        Available stock: {book.stock}
      </p>

      <p>
        Estimated total: {' '}
        <strong>
          ${((pending?.qty ?? qty) *
            book.priceCents / 100).toFixed(2)}
        </strong>
      </p>

      {error && (
        <p role="alert" className="purchase-error">
          {error}
        </p>
      )}

      {pending && (
        <p className="search-hint">
          The original purchase request is preserved
          until its outcome is known.
        </p>
      )}

      <button
        type="submit"
        disabled={
          busy ||
          (!pending && !validQuantity)
        }
      >
        {busy
          ? 'Processing...'
          : pending
            ? 'Retry Purchase'
            : book.stock === 0
              ? 'Sold Out'
              : 'Buy Now'}
      </button>

    </form>
  );
}
