import {useRef, useState} from "react";
import getVectorMetrics from "../utils/vector.jsx";
import {useEffect} from "react";
import Logger from "../utils/logger.jsx";

const LogsIngested = () => {
    const [logsIngested, setLogsIngested] = useState(0);
    const [pollingWait, setPollingWait] = useState(2000);
    const prevLogsRef = useRef(0);
    let [pollIntervalIds, setPollIntervalIds] = useState([]);
    let executed = Date.now();

    const pollLogsIngestedMetrics = async () => {
        const metrics = await getVectorMetrics();
        const value = metrics?.["0_network_traffic_log"]?.sent ?? 0;
        const unchanged = value === prevLogsRef.current;
        prevLogsRef.current = value;
        setLogsIngested(value);
        if (unchanged) {
            setPollingWait(c => {
                if (c < 32000) {
                    Logger.debug(`increasing Logs polling wait ${c * 2}`);
                    return c * 2;
                } else {
                    Logger.debug(`Logs polling wait limit ${c}`);
                    return c;
                }
            });
        } else {
            Logger.debug("resetting Logs polling wait");
            setPollingWait(2000);
        }
        Logger.debug(`Logs polling executed after ${Date.now() - executed}ms`)
        executed = Date.now();
    }

    useEffect(() => {
        pollIntervalIds.push(setInterval(pollLogsIngestedMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, []);

    useEffect(() => {
        pollIntervalIds.map((id) => {
            Logger.debug(`clearing Logs poll ID ${id}`);
            clearInterval(id);
        });
        setPollIntervalIds([]);
        pollIntervalIds.push(setInterval(pollLogsIngestedMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, [pollingWait]);

    useEffect(() => {
        prevLogsRef.current = logsIngested;
        setPollingWait(2000);
        Logger.debug(`Logs previous: ${prevLogsRef.current}, current: ${logsIngested} (${pollingWait})`);
    }, [logsIngested]);

    return (
        <div className="metric-card" id="logsCard" title="Raw network logs ingested from syslog source">
            <div className="metric-label">Logs Ingested</div>
            <div className="metric-value" id="logsIngested">{logsIngested}</div>
            {/*<div className="metric-details" id="logsDetails">Syslog entries processed</div>*/}
        </div>
    );
}

export default LogsIngested;

