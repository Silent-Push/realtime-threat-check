// Vector pipeline metrics, served by Express from Vector's Prometheus exporter
import Logger from "./logger.jsx";

const VECTOR_METRICS_API = '/api/metrics';

// returns {component_id: {kind, type, received, sent}} or undefined on error
async function getVectorMetrics() {
    Logger.debug("polling metrics...");
    try {
        const response = await fetch(VECTOR_METRICS_API);
        if (!response.ok) {
            Logger.warn(`Vector metrics returned ${response.status}`);
            return;
        }
        return await response.json();
    } catch (err) {
        Logger.error(err);
    }
}

export default getVectorMetrics;
