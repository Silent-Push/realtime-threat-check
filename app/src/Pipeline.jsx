// the Pipeline view

import {useEffect, useState} from "react";
import getVectorMetrics from "./utils/vector.jsx";

// Vector's own plumbing, not part of the user's pipeline
const INTERNAL = ["vector_logs", "vector_logs_console", "internal_metrics", "prometheus_exporter"];

const Pipeline = () => {
    const [sources, setSources] = useState([]);
    const [sinks, setSinks] = useState([]);

    useEffect(() => {
        getVectorMetrics().then(metrics => {
            const components = Object.entries(metrics ?? {})
                .filter(([id]) => !INTERNAL.includes(id));
            setSources(components.filter(([, c]) => c.kind === "source").map(([id]) => id));
            setSinks(components.filter(([, c]) => c.kind === "sink").map(([id]) => id));
        });
    }, []);

    return <>
        <div className="metrics-grid">
            <div className="metric-card">
                <div className="metric-label">Sources: {sources.length}</div>
                {sources.map(id => <div key={id} className="metric-details">{id}</div>)}
            </div>
            <div className="metric-card">
                <div className="metric-label">Sinks: {sinks.length}</div>
                {sinks.map(id => <div key={id} className="metric-details">{id}</div>)}
            </div>
        </div>
    </>
}

export default Pipeline;
