import {createBrowserRouter, Navigate} from "react-router-dom";
import App from "./App.jsx";
import Dashboard from "./Dashboard.jsx";
import Pipeline from "./Pipeline.jsx";


const router = createBrowserRouter([
    {
        element: <App/>,
        children: [
            {
                path: "/",  // landing page: go straight to the live overview
                element: <Navigate to="/overview" replace />
            },
            {
                path: "pipeline",
                element: <Pipeline />
            },
            {
                path: "overview",
                element: <Dashboard />
            },
            {  //lazy loaded component
                path: "history/:search?",
                lazy: () => import("./History.jsx")
            },
        ],
    },
]);

export default router;