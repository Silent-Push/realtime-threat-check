// The Events Table view

import {useEffect, useContext, useState} from "react";
import Logger from "./utils/logger.jsx";
import {WebsocketContext} from "./Websocket.jsx";
import {getEvents} from "./utils/api.jsx";
import EventsList from "./EventsList.jsx";

const Events = () => {

    const [ready, message, send] = useContext(WebsocketContext);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        getEvents().then(_events => setEvents(_events));
    }, []);

    useEffect(() => {
        Logger.debug(`new websocket ready, val, send ${ready}, ${message}, ${send}`);
        if (ready) {
            const event = JSON.parse(message);
            setEvents([event, ...events.slice(0, 19)]);
        }
    }, [message]);

    return <>
        <div className="pipeline-section">
            <div className="section-title">Last 20 Events</div>
            <EventsList events={events} />
        </div>
    </>;
}

export default Events;