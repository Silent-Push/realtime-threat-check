// Environment configuration, validated once at startup (a bad .env stops the app here)

const APP_PORT = 3003;                 // dashboard + API + live events (the only published port)
const INGEST_PORT = 8080;              // Vector -> app, Docker internal network only
const VECTOR_METRICS = process.env.VECTOR_METRICS || "http://vector:9598/metrics"; // Prometheus exporter, internal only
const DASHBOARD_PASSWORD = process.env.DASHBOARD_PASSWORD;
const SESSION_COOKIE = "sp_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12h
const MAX_LIMIT = 100;
// days of history kept in SQLite, 0 = keep forever
const RETENTION_DAYS = Math.max(0, parseInt(process.env.HISTORY_RETENTION_DAYS ?? "90", 10) || 0);
const PURGE_EVERY_MS = 24 * 60 * 60 * 1000; // daily

if (!DASHBOARD_PASSWORD || DASHBOARD_PASSWORD.length < 12) {
    console.error("DASHBOARD_PASSWORD must be set in .env (at least 12 characters)");
    process.exit(1);
}

module.exports = {
    APP_PORT,
    INGEST_PORT,
    VECTOR_METRICS,
    DASHBOARD_PASSWORD,
    SESSION_COOKIE,
    SESSION_TTL_MS,
    MAX_LIMIT,
    RETENTION_DAYS,
    PURGE_EVERY_MS,
};
