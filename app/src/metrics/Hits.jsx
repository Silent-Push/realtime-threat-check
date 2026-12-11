import {useRef, useState} from "react";
import getVectorMetrics from "../utils/vector.jsx";
import {useEffect} from "react";
import Logger from "../utils/logger.jsx";

const Hits = () => {
    const [hits, setHits] = useState(0);
    const [pollingWait, setPollingWait] = useState(2000);
    const prevHitsRef = useRef(0);
    let [pollIntervalIds, setPollIntervalIds] = useState([]);
    let executed = Date.now();

    const pollHitsMetrics = async () => {
        const metrics = await getVectorMetrics();
        // events leaving the threat check = hits found (6_hits lags behind because of its disk buffer)
        const value = metrics?.["5_threat_check"]?.sent ?? 0;
        const unchanged = value === prevHitsRef.current;
        prevHitsRef.current = value;
        setHits(value);
        if (unchanged) {
            setPollingWait(c => {
                if (c < 32000) {
                    Logger.debug(`increasing Hits polling wait ${c * 2}`);
                    return c * 2;
                } else {
                    Logger.debug(`Hits polling wait limit ${c}`);
                    return c;
                }
            });
        } else {
            Logger.debug("resetting Hits polling wait");
            setPollingWait(2000);
        }
        Logger.debug(`Hits polling executed after ${Date.now() - executed}ms`)
        executed = Date.now();
    }

    useEffect(() => {
        pollIntervalIds.push(setInterval(pollHitsMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, []);

    useEffect(() => {
        pollIntervalIds.map((id) => {
            Logger.debug(`Hits clearing poll ID ${id}`);
            clearInterval(id);
        });
        setPollIntervalIds([]);
        pollIntervalIds.push(setInterval(pollHitsMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, [pollingWait]);

    useEffect(() => {
        prevHitsRef.current = hits;
        setPollingWait(2000);
        Logger.debug(`Hits previous: ${prevHitsRef.current}, current: ${hits} (${pollingWait})`);
    }, [hits]);

    return (
        <div className={hits ? "metric-card metric-card-important" : "metric-card"} id="blocksCard"
             title="Malicious indicators automatically blocked by integrated firewall">
            <div className="metric-label">Threats Found</div>
            <div className="metric-value" id="threatsBlocked">{hits}</div>
        </div>
    );
}

export default Hits;

