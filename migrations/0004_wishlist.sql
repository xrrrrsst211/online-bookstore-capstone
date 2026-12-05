CREATE TABLE wishlist_items (
 customer_id INTEGER NOT NULL CHECK(typeof(customer_id)='integer' AND customer_id>0) REFERENCES customers(id) ON DELETE CASCADE ON UPDATE RESTRICT,
 book_id INTEGER NOT NULL CHECK(typeof(book_id)='integer' AND book_id>0) REFERENCES books(id) ON DELETE CASCADE ON UPDATE RESTRICT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP CHECK(typeof(created_at)='text' AND length(created_at)=19),
 PRIMARY KEY(customer_id,book_id)
);
CREATE INDEX idx_wishlist_items_book_id ON wishlist_items(book_id);
