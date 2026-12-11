// shamelessly copied from https://medium.com/@venky90103/building-a-custom-logger-in-react-simplifying-debugging-for-every-environment-7affde660f9f

const LOG_LEVELS = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

const ENVIRONMENTS = {
    development: ["debug", "info", "warn", "error"],
    staging: ["info", "warn", "error"],
    production: ["warn", "error"],
};

let currentEnv = "production";
try {
    currentEnv = import.meta?.env?.VITE_REACT_APP_ENV || "development";
}catch (TypeError){
    currentEnv = process?.env?.VITE_REACT_APP_ENV || "development";
}
const allowedLevels = ENVIRONMENTS[currentEnv] || ["warn", "error"];

const Logger = {
        debug: (message, ...args
        ) => {
            if (allowedLevels.includes("debug")) {
                console.debug(`[DEBUG]: ${message}`, ...args
                )
                ;
            }
        }
        ,
        info: (message, ...args
        ) => {
            if (allowedLevels.includes("info")) {
                console.info(`[INFO]: ${message}`, ...args
                )
                ;
            }
        }
        ,
        warn: (message, ...args
        ) => {
            if (allowedLevels.includes("warn")) {
                console.warn(`[WARN]: ${message}`, ...args
                )
                ;
            }
        }
        ,
        error: (message, ...args
        ) => {
            if (allowedLevels.includes("error")) {
                console.error(`[ERROR]: ${message}`, ...args
                )
                ;
            }
        }
        ,
    }
;

export default Logger;