// App main view

import {Link, Outlet, useLocation} from "react-router-dom";
import logo from "./assets/logo_small.svg";

function App() {
    const location = useLocation();

    return <>
        <div className="App">
            <div className="header">
                <h1>Realtime ThreatCheck</h1>
                <img className="logo" src={logo}/>
            </div>
            <div className="menu">
                <Link to="/overview">
                    <button className={location.pathname === "/overview" ? "selected" : ""}>Overview</button>
                </Link>
                <Link to="/history">
                    <button className={location.pathname.startsWith("/history") ? "selected" : ""}>History</button>
                </Link>
                <Link to="/pipeline">
                    <button className={location.pathname === "/pipeline" ? "selected" : ""}>Pipeline</button>
                </Link>
            </div>
            <Outlet/>
            <div className="footer">
                Silent Push Inc. ©2026 <a href="https://www.silentpush.com/privacy-policy/">Privacy Policy</a>
            </div>
        </div>
    </>;
}

export default App;