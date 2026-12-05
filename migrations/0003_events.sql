CREATE TABLE processed_events (
  event_id INTEGER PRIMARY KEY REFERENCES order_events(id) CHECK(typeof(event_id)='integer' AND event_id>0),
  processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE sales_daily (
  day TEXT NOT NULL CHECK(length(day)=10),
  book_id INTEGER NOT NULL REFERENCES books(id) CHECK(typeof(book_id)='integer' AND book_id>0),
  qty_sold INTEGER NOT NULL CHECK(typeof(qty_sold)='integer' AND qty_sold>=0),
  PRIMARY KEY(day,book_id)
);
CREATE INDEX idx_order_events_unpublished ON order_events(id) WHERE published_at IS NULL;
