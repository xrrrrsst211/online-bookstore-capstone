
export type Book = {
  id: number;
  title: string;
  author: string;
  priceCents: number;
  stock: number;
  description?: string;
  categoryId?: number;
  category?: string;
};

export type Category = {
  id: number;
  name: string;
};

export type SearchMode = 'like' | 'fts' | 'semantic';

export type Purchase = {
  customerId: number;
  bookId: number;
  qty: number;
  requestKey: string;
};

export type Receipt = {
  orderId: number;
  customerId: number;
  bookId: number;
  qty: number;
  unitPriceCents: number;
  totalCents: number;
  requestKey: string;
  createdAt: string;
};

export type RankedBook = Book & {
  score: number;
};

export type Health = {
  status: 'ok';
  d1: 1;
};
