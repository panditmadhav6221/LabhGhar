CREATE TABLE IF NOT EXISTS govt_updates (
    id SERIAL PRIMARY KEY,
    type VARCHAR(20) NOT NULL,
    title TEXT NOT NULL,
    title_hi TEXT,
    description TEXT,
    description_hi TEXT,
    link TEXT,
    source VARCHAR(50),
    icon VARCHAR(50) DEFAULT 'document',
    color VARCHAR(20) DEFAULT '#000080',
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(title, source, type)
);

CREATE INDEX IF NOT EXISTS idx_govt_updates_type ON govt_updates(type);
CREATE INDEX IF NOT EXISTS idx_govt_updates_source ON govt_updates(source);
CREATE INDEX IF NOT EXISTS idx_govt_updates_date ON govt_updates(date DESC);
