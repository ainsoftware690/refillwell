CREATE TABLE order_events (
  order_id TEXT NOT NULL REFERENCES store_requests(id),
  revision INTEGER NOT NULL,
  status TEXT NOT NULL,
  assignee TEXT NOT NULL,
  note TEXT NOT NULL,
  actor TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (order_id, revision)
);
CREATE TRIGGER apply_order_event AFTER INSERT ON order_events BEGIN
  UPDATE store_requests SET status=NEW.status WHERE id=NEW.order_id;
END;
CREATE INDEX order_queue_date ON store_requests(kind, created_at DESC, id);
