// SQLite: connection, schema + migration, prepared statements, retention purge
const path = require("node:path");
const fs = require("node:fs");
const Database = require("better-sqlite3");
const {RETENTION_DAYS, PURGE_EVERY_MS} = require("./config.cjs");

const DB_DIR = path.join(__dirname, "..", "db");

// Database (schema created here, no sqlite3 CLI needed)
const db = new Database(path.join(DB_DIR, "threatcheck.sqlite3"));
db.pragma("journal_mode = WAL");
// migration: databases created before the retention feature have no created_at column.
// Must run before db.sql, whose CREATE INDEX needs the column
const columns = db.prepare("PRAGMA table_info(history)").all().map(c => c.name);
if (columns.length && !columns.includes("created_at")) {
    db.exec("ALTER TABLE history ADD COLUMN created_at INTEGER");
    // old rows get "now": they're purged one retention period after this upgrade
    db.exec("UPDATE history SET created_at = unixepoch() WHERE created_at IS NULL");
    console.log("db migration: added history.created_at");
}
db.exec(fs.readFileSync(path.join(DB_DIR, "db.sql"), "utf8"));

const insertHit = db.prepare(
    "INSERT INTO history (timestamp, infra_id, rbl_hit, event, type, created_at) " +
    "VALUES (:timestamp, :infra_id, :rbl_hit, :event, :type, unixepoch())"
);

// Retention: delete hits older than HISTORY_RETENTION_DAYS, at startup and once a day
const purgeOld = db.prepare("DELETE FROM history WHERE created_at < unixepoch() - :seconds");
const purgeHistory = () => {
    const {changes} = purgeOld.run({seconds: RETENTION_DAYS * 86400});
    if (changes) console.log(`retention: deleted ${changes} hits older than ${RETENTION_DAYS} days`);
};
const startRetention = () => {
    if (RETENTION_DAYS <= 0) return;
    purgeHistory();
    setInterval(purgeHistory, PURGE_EVERY_MS).unref(); // unref: never keeps the process alive
};

module.exports = {db, insertHit, startRetention};
