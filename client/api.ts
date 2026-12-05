
import type {
  Book,
  Category,
  Health,
  Purchase,
  Receipt,
  RankedBook,
  SearchMode
} from './types';

export type ErrorCode =
  'FORBIDDEN' |
  'WISHLIST_ITEM_EXISTS' |
  'INVALID_INPUT' |
  'WRITES_DISABLED' |
  'CUSTOMER_NOT_FOUND' |
  'BOOK_NOT_FOUND' |
  'INSUFFICIENT_STOCK' |
  'IDEMPOTENCY_CONFLICT' |
  'RATE_LIMITED' |
  'DEPENDENCY_UNAVAILABLE' |
  'INTERNAL_ERROR' |
  'NOT_IMPLEMENTED' |
  'NOT_FOUND' |
  'METHOD_NOT_ALLOWED' |
  'UNKNOWN';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function json<T>(
  path: string,
  init?: RequestInit
): Promise<T> {

  const r = await fetch(path, init);

  if (!r.ok) {

    const body = await r.json()
      .catch(() => null) as {
        error?: {
          code?: ErrorCode;
          message?: string;
        };
      } | null;

    throw new ApiError(
      r.status,
      body?.error?.code ?? 'UNKNOWN',
      body?.error?.message ?? `HTTP ${r.status}`
    );
  }

  return await r.json() as T;
}

export async function getHealth(
  signal?: AbortSignal
): Promise<Health> {

  const h = await json<Health>(
    '/api/health',
    { signal }
  );

  if (h?.status !== 'ok' || h.d1 !== 1) {
    throw new Error('Invalid health response');
  }

  return h;
}

export const getCategories = () =>
  json<{ categories: Category[] }>(
    '/api/categories'
  );

export const getBooks = () =>
  json<{ books: Book[] }>(
    '/api/books'
  );

export const getBook = (id: number) =>
  json<Book>(`/api/books/${id}`);

export const searchBooks = (
  q: string,
  signal?: AbortSignal,
  mode: SearchMode = 'like'
) =>
  json<{ books: Book[] }>(
    mode === 'semantic' ? `/api/books/semantic?q=${encodeURIComponent(q)}` : `/api/books/search?q=${encodeURIComponent(q)}&mode=${mode}`,
    { signal }
  );

export async function purchase(
  body: Purchase
): Promise<Receipt> {

  const result = await json<Receipt>(
    '/api/orders',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  if (
    !result ||
    !Number.isSafeInteger(result.orderId) ||
    result.orderId <= 0 ||
    result.customerId !== body.customerId ||
    result.bookId !== body.bookId ||
    result.qty !== body.qty ||
    result.requestKey !== body.requestKey ||
    !Number.isSafeInteger(result.unitPriceCents) ||
    result.unitPriceCents < 0 ||
    !Number.isSafeInteger(result.totalCents) ||
    result.totalCents !==
      result.unitPriceCents * result.qty ||
    typeof result.createdAt !== 'string'
  ) {
    throw new Error('Invalid purchase receipt');
  }

  return result;
}

export const getOrderStatus = (
  id: number,
  key: string
) =>
  json<{ status: 'pending' | 'processed' }>(
    `/api/orders/${id}/status`,
    {
      headers: {
        'X-Request-Key': key
      }
    }
  );

export const semanticSearch = (
  q: string,
  signal?: AbortSignal
) =>
  json<{ books: RankedBook[] }>(
    `/api/books/semantic?q=${encodeURIComponent(q)}`,
    { signal }
  );

export const recommend = (
  question: string,
  signal?: AbortSignal
) =>
  json<{ answer: string; books: Book[] }>(
    '/api/recommendations',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ question }),
      signal
    }
  );

export type WishlistItem={bookId:number;title:string;author:string;priceCents:number;stock:number;createdAt:string};
export const getWishlist=(customerId:number,signal?:AbortSignal)=>json<{items:WishlistItem[]}>('/api/customers/'+customerId+'/wishlist',{signal});
export const saveWishlist=(customerId:number,bookId:number)=>json<WishlistItem>('/api/customers/'+customerId+'/wishlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bookId})});
export async function removeWishlist(customerId:number,bookId:number){
 const r=await fetch('/api/customers/'+customerId+'/wishlist/'+bookId,{method:'DELETE'});
 if(!r.ok){const b=await r.json().catch(()=>null) as {error?:{message?:string}}|null;throw new Error(b?.error?.message??'Could not remove book.');}
}
