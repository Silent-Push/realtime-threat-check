// History API: /api/history*

const express = require("express");
const {MAX_LIMIT} = require("./config.cjs");
const {db} = require("./db.cjs");

const router = express.Router();

// ORDER BY can't be a bound parameter: whitelist only.
// id follows insertion order, which is chronological (timestamps are not ISO strings)
const ORDERS = {
    "timestamp desc": "id DESC",
    "timestamp asc": "id ASC",
};
const paging = (params) => ({
    order: ORDERS[params.order] || ORDERS["timestamp desc"],
    offset: Math.max(0, parseInt(params.offset, 10) || 0),
    limit: Math.min(MAX_LIMIT, Math.max(1, parseInt(params.limit, 10) || 20)),
});

router.get("/history/count", (req, res) => {
    const stmt = db.prepare("SELECT COUNT(id) AS count FROM history");
    res.json(stmt.get());
});
router.get("/history/search/count{/:event}", (req, res) => {
    const stmt = db.prepare(
        "SELECT COUNT(id) AS count FROM history " +
        "WHERE event LIKE '%' || :event || '%' "
    );
    res.json(stmt.get({event: req.params.event ?? ""}));
});
router.get("/history/search{/:event}{/:order}{/:offset}{/:limit}", (req, res) => {
    const {order, offset, limit} = paging(req.params);
    const stmt = db.prepare(
        "SELECT * FROM history " +
        "WHERE event LIKE '%' || :event || '%' " +
        `ORDER BY ${order} LIMIT :limit OFFSET :offset`
    );
    res.json(stmt.all({event: req.params.event ?? "", offset, limit}));
});
router.get("/history{/:order}{/:offset}{/:limit}", (req, res) => {
    const {order, offset, limit} = paging(req.params);
    const stmt = db.prepare(`SELECT * FROM history ORDER BY ${order} LIMIT :limit OFFSET :offset`);
    res.json(stmt.all({offset, limit}));
});

module.exports = router;
