// Dashboard view

import LogsIngested from "./metrics/LogsIngested.jsx";
import IndicatorsExtracted from "./metrics/IndicatorsExtracted.jsx";
import Hits from "./metrics/Hits.jsx";
import Events from "./Events.jsx";

const Dashboard = () => {
    return <>
        {/*Metrics Panel*/}
        <div className="metrics-grid">
            <LogsIngested/>
            <IndicatorsExtracted/>
            <Hits/>
        </div>
        {/*Last 20 events*/}
        <Events/>
    </>
}

export default Dashboard