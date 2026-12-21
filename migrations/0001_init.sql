CREATE TABLE IF NOT EXISTS insight_snapshot (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload TEXT NOT NULL DEFAULT '{}'
);

INSERT OR IGNORE INTO insight_snapshot (id, payload) VALUES (1, '{}');
