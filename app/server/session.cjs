// Sessions + auth: HTTP Basic Auth once, then an HttpOnly session cookie

const crypto = require("node:crypto");
const {DASHBOARD_PASSWORD, SESSION_COOKIE, SESSION_TTL_MS} = require("./config.cjs");

const sessions = new Map(); // token -> expiry timestamp

const createSession = () => {
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, Date.now() + SESSION_TTL_MS);
    return token;
};

const getCookie = (req, name) => {
    const cookie = (req.headers.cookie || "")
        .split(";")
        .map(c => c.trim())
        .find(c => c.startsWith(`${name}=`));
    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
};

const hasValidSession = (req) => {
    const token = getCookie(req, SESSION_COOKIE);
    const expiry = token && sessions.get(token);
    if (!expiry) return false;
    if (expiry < Date.now()) {
        sessions.delete(token);
        return false;
    }
    return true;
};

// constant-time comparison, avoids leaking the password through response timing
const safeEqual = (a, b) => crypto.timingSafeEqual(
    crypto.createHash("sha256").update(a).digest(),
    crypto.createHash("sha256").update(b).digest()
);

// Express middleware: Basic Auth once -> HttpOnly session cookie afterwards
const auth = (req, res, next) => {
    if (hasValidSession(req)) return next();
    const [scheme, encoded] = (req.headers.authorization || "").split(" ");
    if (scheme === "Basic" && encoded) {
        const decoded = Buffer.from(encoded, "base64").toString("utf8");
        const password = decoded.slice(decoded.indexOf(":") + 1);
        if (safeEqual(password, DASHBOARD_PASSWORD)) {
            res.cookie(SESSION_COOKIE, createSession(), {
                httpOnly: true,
                sameSite: "strict",
                maxAge: SESSION_TTL_MS,
            });
            return next();
        }
        console.warn(`failed login from ${req.socket.remoteAddress}`);
    }
    res.set("WWW-Authenticate", 'Basic realm="Realtime Threat Check", charset="UTF-8"');
    return res.status(401).send("Authentication required");
};

module.exports = {auth, hasValidSession};
