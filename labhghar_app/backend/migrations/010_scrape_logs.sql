-- 010_scrape_logs.sql
-- Track scraper execution history for monitoring

CREATE TABLE IF NOT EXISTS scrape_logs (
    id BIGSERIAL PRIMARY KEY,
    source TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'success',
    items_count INTEGER DEFAULT 0,
    duration_ms INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scrape_logs_source ON scrape_logs(source);
CREATE INDEX IF NOT EXISTS idx_scrape_logs_created_at ON scrape_logs(created_at DESC);

-- Insert a seed record so the table exists
INSERT INTO scrape_logs (source, status, items_count, duration_ms)
VALUES ('init', 'success', 0, 0)
ON CONFLICT DO NOTHING;
