import {createContext, useEffect, useRef, useState} from "react";
import Logger from "./utils/logger.jsx";

export const WebsocketContext = createContext([false, null, () => {}]);

export const WebsocketProvider = ({children}) => {
    const [isReady, setIsReady] = useState(false);
    const [val, setVal] = useState(null);

    const ws = useRef(null);

    useEffect(() => {
        // same host/port as the dashboard, the session cookie authenticates the upgrade
        const protocol = window.location.protocol === "https:" ? "wss" : "ws";
        const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);

        socket.onopen = () => {
            Logger.debug("Websocket context opened");
            setIsReady(true);
        }
        socket.onclose = () => {
            Logger.debug("Websocket context closed");
            setIsReady(false);
        }
        socket.onmessage = (event) => {
            Logger.debug(`Websocket context new event ${event}`);
            setVal(event.data);
        }
        socket.onerror = (event) => {
            Logger.error(`Websocket context error: ${event}`);
        }

        ws.current = socket;

        return () => {
            socket.close();
        }
    }, []);

    const ret = [isReady, val, ws.current?.send.bind(ws.current)];

    return (
        <WebsocketContext.Provider value={ret}>
            {children}
        </WebsocketContext.Provider>
    );
}