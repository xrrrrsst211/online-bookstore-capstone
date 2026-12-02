
import { apiError } from "../http";

export type PurchaseInput = {
  customerId: number;
  bookId: number;
  qty: number;
  requestKey: string;
};

type StoredOrder = {
  orderId: number;
  customerId: number;
  bookId: number;
  qty: number;
  unitPriceCents: number;
  requestKey: string;
  createdAt: string;
};

async function findOrder(
  db: D1Database,
  requestKey: string
): Promise<StoredOrder | null> {
  return db.prepare(`
    SELECT
      o.id AS orderId,
      o.customer_id AS customerId,
      o.request_key AS requestKey,
      o.created_at AS createdAt,
      i.book_id AS bookId,
      i.quantity AS qty,
      i.unit_price_cents AS unitPriceCents
    FROM orders o
    JOIN order_items i ON i.order_id = o.id
    WHERE o.request_key = ?
  `).bind(requestKey).first<StoredOrder>();
}

function receipt(
  order: StoredOrder,
  status: number
): Response {
  return Response.json({
    orderId: order.orderId,
    customerId: order.customerId,
    bookId: order.bookId,
    qty: order.qty,
    unitPriceCents: order.unitPriceCents,
    totalCents: order.qty * order.unitPriceCents,
    requestKey: order.requestKey,
    createdAt: order.createdAt
  }, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

function replay(
  order: StoredOrder,
  input: PurchaseInput
): Response {
  const samePayload =
    order.customerId === input.customerId &&
    order.bookId === input.bookId &&
    order.qty === input.qty;

  if (!samePayload) {
    return apiError(
      409,
      "IDEMPOTENCY_CONFLICT",
      "Request key belongs to another purchase."
    );
  }

  return receipt(order, 200);
}

export async function createPurchase(
  db: D1Database,
  input: PurchaseInput
): Promise<Response> {

  const {
    customerId,
    bookId,
    qty,
    requestKey
  } = input;

  const existing = await findOrder(db, requestKey);

  if (existing) {
    return replay(existing, input);
  }

  const customer = await db.prepare(`
    SELECT id FROM customers WHERE id = ?
  `).bind(customerId).first();

  if (!customer) {
    return apiError(
      404,
      "CUSTOMER_NOT_FOUND",
      "Customer not found."
    );
  }

  const book = await db.prepare(`
    SELECT id, stock FROM books WHERE id = ?
  `).bind(bookId).first<{
    id: number;
    stock: number;
  }>();

  if (!book) {
    return apiError(
      404,
      "BOOK_NOT_FOUND",
      "Book not found."
    );
  }

  try {
    await db.batch([

      db.prepare(`
        INSERT INTO orders (
          customer_id,
          request_key
        )
        VALUES (?, ?)
      `).bind(customerId, requestKey),

      db.prepare(`
        UPDATE books
        SET stock = stock - ?
        WHERE id = ?
      `).bind(qty, bookId),

      db.prepare(`
        INSERT INTO order_items (
          order_id,
          book_id,
          quantity,
          unit_price_cents
        )
        SELECT
          o.id,
          b.id,
          ?,
          b.price_cents
        FROM orders o
        JOIN books b ON b.id = ?
        WHERE o.request_key = ?
      `).bind(qty, bookId, requestKey),

      db.prepare(`
        INSERT INTO order_events (
          order_id,
          event_type
        )
        SELECT id, 'order.created'
        FROM orders
        WHERE request_key = ?
      `).bind(requestKey)

    ]);

  } catch {

    const committed = await findOrder(
      db,
      requestKey
    );

    if (committed) {
      return replay(committed, input);
    }

    const currentBook = await db.prepare(`
      SELECT stock FROM books WHERE id = ?
    `).bind(bookId).first<{
      stock: number;
    }>();

    if (!currentBook) {
      return apiError(
        404,
        "BOOK_NOT_FOUND",
        "Book not found."
      );
    }

    const currentCustomer = await db.prepare('SELECT id FROM customers WHERE id = ?').bind(customerId).first();
    if (!currentCustomer) {
      return apiError(404, 'CUSTOMER_NOT_FOUND', 'Customer not found.');
    }

    if (currentBook.stock < qty) {
      return apiError(
        409,
        "INSUFFICIENT_STOCK",
        "Not enough copies in stock."
      );
    }

    // Log no SQL, customer data or request keys.
    console.error('Purchase batch failed; post-rollback diagnosis inconclusive.');
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Purchase could not be completed."
    );
  }

  const order = await findOrder(db, requestKey);

  if (!order) {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Order receipt could not be retrieved."
    );
  }

  return receipt(order, 201);
}
