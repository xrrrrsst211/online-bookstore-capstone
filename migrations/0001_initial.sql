CREATE TABLE categories (id INTEGER PRIMARY KEY CHECK(id>0), name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(name) BETWEEN 1 AND 100));
CREATE TABLE books (id INTEGER PRIMARY KEY CHECK(id>0), category_id INTEGER NOT NULL REFERENCES categories(id), title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 300), author TEXT NOT NULL CHECK(length(author) BETWEEN 1 AND 200), description TEXT NOT NULL DEFAULT '', price_cents INTEGER NOT NULL CHECK(typeof(price_cents)='integer' AND price_cents>=0), stock INTEGER NOT NULL DEFAULT 0 CHECK(typeof(stock)='integer' AND stock>=0));
CREATE TABLE customers (id INTEGER PRIMARY KEY CHECK(id>0), demo_identifier TEXT NOT NULL UNIQUE CHECK(length(demo_identifier) BETWEEN 1 AND 100));
CREATE TABLE orders (id INTEGER PRIMARY KEY CHECK(id>0), customer_id INTEGER NOT NULL REFERENCES customers(id), request_key TEXT NOT NULL UNIQUE CHECK(length(request_key) BETWEEN 1 AND 200), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE order_items (order_id INTEGER NOT NULL REFERENCES orders(id), book_id INTEGER NOT NULL REFERENCES books(id), quantity INTEGER NOT NULL CHECK(typeof(quantity)='integer' AND quantity>0), unit_price_cents INTEGER NOT NULL CHECK(typeof(unit_price_cents)='integer' AND unit_price_cents>=0), PRIMARY KEY(order_id,book_id));
CREATE TABLE order_events (id INTEGER PRIMARY KEY CHECK(id>0), order_id INTEGER NOT NULL REFERENCES orders(id), event_type TEXT NOT NULL CHECK(event_type='order.created'), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, published_at TEXT, processed_at TEXT, UNIQUE(order_id,event_type));
CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_order_items_book ON order_items(book_id);
