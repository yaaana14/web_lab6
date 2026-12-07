CREATE TABLE links (
  code         VARCHAR(32) PRIMARY KEY,
  original_url TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  clicks       INTEGER     NOT NULL DEFAULT 0,
  CONSTRAINT links_code_format CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),
  CONSTRAINT links_clicks_nonneg CHECK (clicks >= 0)
);

CREATE INDEX links_created_at_idx ON links (created_at DESC);