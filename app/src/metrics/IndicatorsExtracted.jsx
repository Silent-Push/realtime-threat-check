// Indicators Extracted card

import {useRef, useState} from "react";
import getVectorMetrics from "../utils/vector.jsx";
import {useEffect} from "react";
import Logger from "../utils/logger.jsx";

const IndicatorsExtracted = () => {
    const [indicators, setIndicators] = useState(0);
    const [pollingWait, setPollingWait] = useState(2000);
    const prevIndicatorsRef = useRef(0);
    let [pollIntervalIds, setPollIntervalIds] = useState([]);
    let executed = Date.now();

    const pollIndicatorsExtractedMetrics = async () => {
        const metrics = await getVectorMetrics();
        const value = metrics?.["5_threat_check"]?.received ?? 0;
        const unchanged = value === prevIndicatorsRef.current;
        prevIndicatorsRef.current = value;
        setIndicators(value);
        if (unchanged) {
            setPollingWait(c => {
                if (c < 32000) {
                    Logger.debug(`increasing Indicators polling wait ${c * 2}`);
                    return c * 2;
                } else {
                    Logger.debug(`Indicators polling wait limit ${c}`);
                    return c;
                }
            });
        } else {
            Logger.debug("resetting Indicators polling wait");
            setPollingWait(2000);
        }
        Logger.debug(`Indicators polling executed after ${Date.now() - executed}ms`)
        executed = Date.now();
    }

    useEffect(() => {
        pollIntervalIds.push(setInterval(pollIndicatorsExtractedMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, []);

    useEffect(() => {
        pollIntervalIds.map((id) => {
            Logger.debug(`clearing Indicators poll ID ${id}`);
            clearInterval(id);
        });
        setPollIntervalIds([]);
        pollIntervalIds.push(setInterval(pollIndicatorsExtractedMetrics, pollingWait));
        setPollIntervalIds(pollIntervalIds);
    }, [pollingWait]);

    useEffect(() => {
        prevIndicatorsRef.current = indicators;
        setPollingWait(2000);
        Logger.debug(`Indicators previous: ${prevIndicatorsRef.current}, current: ${indicators} (${pollingWait})`);
    }, [indicators]);

    return (
        <div className="metric-card" id="indicatorsCard"
             title="IPs and domains extracted from logs (may exceed log count due to multiple IOCs per log)">
            <div className="metric-label">Indicators Extracted</div>
            <div className="metric-value" id="indicatorsExtracted">{indicators}</div>
        </div>
    );
}

export default IndicatorsExtracted;

