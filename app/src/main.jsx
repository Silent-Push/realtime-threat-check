import {Profiler, StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import {WebsocketProvider} from "./Websocket.jsx";
import {RouterProvider} from "react-router-dom";
import router from "./router.jsx";
import Logger from "./utils/logger.jsx";

// const onRender = (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
//   Logger.debug(`
//   ID: ${id}
//   phase: ${phase}
//   actualDuration: ${actualDuration}
//   baseDuration: ${baseDuration}
//   startTime: ${startTime}
//   commitTime: ${commitTime}
//   ===================================
//   `)
// }

createRoot(document.getElementById('root')).render(
    // <Profiler id={"app"} onRender={onRender}>
        <WebsocketProvider>
            <StrictMode>
                <RouterProvider router={router}/>
            </StrictMode>
        </WebsocketProvider>,
    // </Profiler>
)
