// Entry point: wires the pieces in ./server together and starts listening.
// config.cjs is loaded first (via the requires below) and exits on a bad .env
const http = require("node:http");
const path = require("node:path");
const express = require("express");
const {APP_PORT, INGEST_PORT} = require("./server/config.cjs");
const {startRetention} = require("./server/db.cjs");
const {auth} = require("./server/session.cjs");
const {attachLive, startIngest} = require("./server/websocket.cjs");
const api = require("./server/api.cjs");
const metrics = require("./server/metrics.cjs");

startRetention();
startIngest();

// Express JS: dashboard + API, everything behind auth
const app = express();
app.disable("x-powered-by");
app.use(auth);
app.use(express.json({limit: "10kb"}));
app.use("/api", api);
app.use("/api", metrics);

// React app (vite build output) + SPA fallback for client-side routes
const DIST = path.join(__dirname, "dist");
app.use(express.static(DIST));
app.get("/{*splat}", (req, res) => res.sendFile(path.join(DIST, "index.html")));

// Start the server
const server = http.createServer(app);
attachLive(server);
server.listen(APP_PORT, "0.0.0.0", () => {
    console.log(`Dashboard on port ${APP_PORT}, Vector ingest on ${INGEST_PORT} (internal)`);
});
