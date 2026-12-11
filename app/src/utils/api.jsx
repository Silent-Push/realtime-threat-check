// API Client - endpoints

import Logger from "./logger.jsx";

// same origin as the dashboard: Express serves both, the session cookie is sent automatically
export const EXPRESS_API = '/api/';
const enc = encodeURIComponent;

export const getPagination = async () => {
    let endpoint = `${EXPRESS_API}history/count`;
    Logger.debug(`endpoint ${endpoint}`);
    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
    });
    if (!response.ok) {
        Logger.warn(`Express API returned ${response.status}`);
    }
    return await response.json();
}

export const getEvents = async (order = 'timestamp desc', offset = 0, limit = 20) => {
    let endpoint = `${EXPRESS_API}history/${enc(order)}/${offset}/${limit}`;
    Logger.debug(`endpoint ${endpoint}`);
    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
    });
    if (!response.ok) {
        Logger.warn(`Express API returned ${response.status}`);
    }
    return await response.json();
}

export const getSearchPagination = async (event) => {
    let endpoint = `${EXPRESS_API}history/search/count/${enc(event)}`;
    Logger.debug(`endpoint ${endpoint}`);
    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
    });
    if (!response.ok) {
        Logger.warn(`Express API returned ${response.status}`);
    }
    const count = await response.json();
    return count.count;
}

export const searchEvent = async (event, order = 'timestamp desc', offset = 0, limit = 20) => {
    let endpoint = `${EXPRESS_API}history/search/${enc(event)}/${enc(order)}/${offset}/${limit}`;
    Logger.debug(`endpoint ${endpoint}`);
    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
    });
    if (!response.ok) {
        Logger.warn(`Express API returned ${response.status}`);
    }
    return await response.json();
}