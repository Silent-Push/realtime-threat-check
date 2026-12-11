CREATE TABLE IF NOT EXISTS history(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp VARCHAR(100) NOT NULL,
    infra_id VARCHAR(100) NOT NULL,
    rbl_hit VARCHAR(200),
    event TEXT NOT NULL,
    type VARCHAR(100),
    created_at INTEGER -- unix epoch (seconds), used by the retention purge
);
CREATE INDEX IF NOT EXISTS history_created_at ON history(created_at);