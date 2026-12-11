// Vector pipeline metrics: Vector's Prometheus exporter (Docker network only) parsed into
// {component_id: {kind, type, received, sent}}, served as GET /api/metrics

const express = require("express");
const {VECTOR_METRICS} = require("./config.cjs");

const router = express.Router();

const METRIC_LINE = /^vector_component_(received|sent)_events_total\{([^}]*)\}\s+(\S+)/;
const parseVectorMetrics = (text) => {
    const components = {};
    for (const line of text.split("\n")) {
        const match = METRIC_LINE.exec(line);
        if (!match) continue;
        const [, direction, rawLabels, value] = match;
        const labels = Object.fromEntries(
            [...rawLabels.matchAll(/(\w+)="([^"]*)"/g)].map(([, key, val]) => [key, val])
        );
        const id = labels.component_id;
        if (!id) continue;
        components[id] ??= {kind: labels.component_kind, type: labels.component_type, received: 0, sent: 0};
        components[id][direction] += Number(value) || 0; // sum across outputs
    }
    return components;
};

router.get("/metrics", async (req, res) => {
    try {
        const response = await fetch(VECTOR_METRICS);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        res.json(parseVectorMetrics(await response.text()));
    } catch (e) {
        console.error(`Vector metrics error ${e}`);
        res.status(502).json({error: "Vector metrics unreachable"});
    }
});

module.exports = router;
