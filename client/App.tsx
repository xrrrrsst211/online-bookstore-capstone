import {Wishlist} from './components/Wishlist';
import {Recommendations} from './components/Recommendations';

import {
  useEffect,
  useState,
  useRef
} from 'react';

import type {
  Book,
  Receipt,
  SearchMode
} from './types';

import {
  getHealth,
  getBooks,
  searchBooks,
  getBook
} from './api';

import {
  StatusMessage
} from './components/StatusMessage';

import {
  BookCatalog
} from './components/BookCatalog';

import {
  KeywordSearch
} from './components/KeywordSearch';

import {
  BookDetail
} from './components/BookDetail';

import {
  OrderReceipt
} from './components/OrderReceipt';

export default function App() {

  const [health, setHealth] =
    useState<'loading' | 'ok' | 'error'>(
      'loading'
    );

  const [books, setBooks] =
    useState<Book[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [detail, setDetail] =
    useState<Book | null>(null);

  const [detailState, setDetailState] =
    useState('');

  const [locked, setLocked] =
    useState(false);

  const [receipt, setReceipt] =
    useState<{
      data: Receipt;
      title: string;
    } | null>(null);

  const [refreshError, setRefreshError] =
    useState('');

  const searchAbort = useRef<AbortController | null>(null);
  const seq = useRef(0);
  const detailSeq = useRef(0);
  const lockRef = useRef(false);

  const activeSearch = useRef<{
    q?: string;
    mode: SearchMode;
  }>({
    mode: 'like'
  });

  function changeLock(value: boolean) {
    lockRef.current = value;
    setLocked(value);
  }

  async function load(
    q?: string,
    mode: SearchMode = 'like'
  ) {

    if (lockRef.current) return;

    searchAbort.current?.abort();
    searchAbort.current=new AbortController();
    activeSearch.current = { q, mode };

    const n = ++seq.current;

    ++detailSeq.current;

    setDetail(null);
    setDetailState('');
    setLoading(true);
    setError('');
    setRefreshError('');

    try {

      const data = await (
        q === undefined
          ? getBooks()
          : searchBooks(q, searchAbort.current?.signal, mode)
      );

      if (!Array.isArray(data.books)) {
        throw new Error(
          'Invalid catalog response'
        );
      }

      if (n === seq.current) {
        setBooks(data.books);
      }

    } catch (e) {

      if (n === seq.current) {
        setError(
          e instanceof Error
            ? e.message
            : 'Catalog unavailable'
        );
      }

    } finally {

      if (n === seq.current) {
        setLoading(false);
      }
    }
  }

  async function show(id: number) {

    if (lockRef.current) return;

    const n = ++detailSeq.current;

    setDetail(null);
    setDetailState('Loading details...');

    try {

      const book = await getBook(id);

      if (n === detailSeq.current) {
        setDetail(book);
        setDetailState('');
      }

    } catch {

      if (n === detailSeq.current) {
        setDetailState(
          'Could not load book details.'
        );
      }
    }
  }

  async function refreshInventory(
    bookId: number
  ) {

    const { q, mode } =
      activeSearch.current;

    try {

      const [catalog, currentBook] =
        await Promise.all([
          q === undefined
            ? getBooks()
            : searchBooks(q, undefined, mode),
          getBook(bookId)
        ]);

      if (!Array.isArray(catalog.books)) {
        throw new Error(
          'Invalid catalog response'
        );
      }

      setBooks(catalog.books);

      setDetail(previous =>
        previous?.id === bookId
          ? currentBook
          : previous
      );

      setRefreshError('');

    } catch (e) {

      setRefreshError(
        'Inventory refresh failed. ' +
        'Reload the catalog before purchasing again.'
      );

      throw e;
    }
  }

  async function handleReceipt(
    result: Receipt
  ) {

    setReceipt({
      data: result,
      title: detail?.title ??
        `Book #${result.bookId}`
    });

    await refreshInventory(result.bookId);
  }

  useEffect(() => {

    const controller = new AbortController();

    getHealth(controller.signal)
      .then(() => {
        if (!controller.signal.aborted) {
          setHealth('ok');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHealth('error');
        }
      });

    void load();

    return () => {
      controller.abort();
      searchAbort.current?.abort();
      ++seq.current;
      ++detailSeq.current;
    };

  }, []);

  return (
    <>

      <header>
        <div className="container">

          <p className="eyebrow">
            Database Theory &amp; Application | 2026
          </p>

          <h1>Online Bookstore</h1>

          <p>
            Catalog, full-text search and purchase |
            Lab 2
          </p>

        </div>
      </header>

      <main className="container">

        <section>

          <StatusMessage error={health === 'error'}>

            {health === 'loading'
              ? 'Checking Worker and D1...'
              : health === 'ok'
                ? 'Worker and D1 connected (SELECT 1).'
                : 'Worker or D1 unavailable. Check the local terminal and retry.'}

          </StatusMessage>

          <KeywordSearch
            disabled={locked || loading}
            onSearch={(q, mode) =>
              void load(q, mode)
            }
            onReset={() => void load()}
          />

        </section>

        {refreshError && (
          <StatusMessage error>
            {refreshError}
          </StatusMessage>
        )}

        {detailState && (
          <StatusMessage
            error={
              detailState.startsWith('Could not')
            }
          >
            {detailState}
          </StatusMessage>
        )}

        {detail && !refreshError && (
          <BookDetail
            book={detail}
            locked={locked}
            onLock={changeLock}
            onReceipt={handleReceipt}
            onRefresh={() =>
              refreshInventory(detail.id)
            }
            onClose={() => {
              if (lockRef.current) return;

              ++detailSeq.current;
              setDetail(null);
            }}
          />
        )}

        {receipt && (
          <OrderReceipt
            receipt={receipt.data}
            title={receipt.title}
          />
        )}

        <Wishlist key={'wishlist-'+(receipt?.data.orderId ?? 0)} selected={detail} disabled={locked} onDetail={id=>void show(id)}/>
        <Recommendations key={receipt?.data.orderId ?? 0} disabled={locked} onDetail={id => void show(id)} />
        <h2>Book Catalog</h2>

        {locked && (
          <p role="status">
            Finish the current purchase before
            selecting another book.
          </p>
        )}

        {loading ? (
          <StatusMessage>
            Loading books...
          </StatusMessage>
        ) : error ? (
          <StatusMessage error>
            {error}
          </StatusMessage>
        ) : (
          <div
            className={
              locked ? 'catalog-locked' : ''
            }
          >
            <BookCatalog
              books={books}
              onDetail={id => void show(id)}
            />
          </div>
        )}

      </main>

      <footer className="container">
        Synthetic data only |
        D1 is the source of truth
      </footer>

    </>
  );
}
