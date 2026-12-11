// Two websocket servers with different trust levels, kept apart on purpose:
//  - live:   browser <- app, shares the dashboard port, session checked on upgrade
//  - ingest: Vector -> app, port 8080 on the Docker network only, never published

const {WebSocketServer, WebSocket} = require("ws");
const {INGEST_PORT} = require("./config.cjs");
const {hasValidSession} = require("./session.cjs");
const {insertHit} = require("./db.cjs");

// Live events websocket (browser). The browser only listens, so incoming frames are capped very low
const live = new WebSocketServer({noServer: true, maxPayload: 4 * 1024});

const broadcast = (row) => {
    const payload = JSON.stringify(row);
    live.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) client.send(payload);
    });
};

// attach /ws to the dashboard's HTTP server
const attachLive = (server) => {
    server.on("upgrade", (req, socket, head) => {
        if (req.url !== "/ws" || !hasValidSession(req)) {
            socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
            socket.destroy();
            return;
        }
        live.handleUpgrade(req, socket, head, ws => live.emit("connection", ws, req));
    });
};

// Ingest websocket (Vector -> app): store every hit, then push it to the browsers
const startIngest = () => {
    // maxPayload: one hit is a few KB, 1 MB caps memory use per frame (ws default is 100 MB)
    const ingest = new WebSocketServer({host: "0.0.0.0", port: INGEST_PORT, maxPayload: 1024 * 1024});
    ingest.on("connection", socket => {
        console.debug("new Vector ingest connection");
        socket.on("message", data => {
            let json_message;
            try {
                json_message = JSON.parse(data);
            } catch (e) {
                console.warn(`ingest: dropped invalid JSON (${e.message})`);
                return;
            }
            const msg = json_message?.message;
            if (!msg) return;
            const row = {
                timestamp: msg.timestamp,
                infra_id: msg.infra_id ?? "NO-ID",
                rbl_hit: JSON.stringify(msg.threatcheck),
                event: JSON.stringify(msg.original_message),
                type: msg.ip ? "ip" : "domain"
            };
            try {
                row.id = insertHit.run(row).lastInsertRowid;
            } catch (e) {
                console.error(`SQlite3 insert error ${e}`);
                return; // don't broadcast what wasn't stored
            }
            broadcast(row);
        });
    });
    return ingest;
};

module.exports = {attachLive, startIngest};
