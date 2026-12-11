// A single row in the Events table

import EventCard from "./EventCard.jsx";
import {useState} from "react";

const EventsList = (props) => {
    const [display, setDisplay] = useState(0);

    const toggleDisplay = (e) => {
        if (e.id === undefined)
            return;
        if (display === e.id) {
            setDisplay(null);
            return;
        }
        setDisplay(e.id);
    };

    return <>
        <ul>{
            props.events.map(e => {
                if (e == null) return '';
                const rbl_hit = JSON.parse(e.rbl_hit || '{}');
                let enrich = "enrichment/";
                if (e.type === "ip")
                    enrich += `ipv4/${rbl_hit.hit}`;
                else enrich += `domain/${rbl_hit.hit}`;
                return <>
                    <li
                        key={e?.timestamp}
                        onClick={() => toggleDisplay(e)}
                        className={display === e.id ? "base selected" : "base unselected"}
                    >
                        <div>
                            <div className="event">{JSON.parse(e?.event)}</div>
                            <div className="event">{e?.timestamp}</div>
                            <a href={import.meta.env.VITE_SILENTPUSH_BASE_URL + enrich} target="_blank">Enrich</a>
                            <label className="eventArrow">{display === e.id ? '⌄' : '>'}</label>
                        </div>
                    </li>
                    <EventCard event={e} display={display}/>
                </>;
            })
        }</ul>
    </>
}

export default EventsList;