// The database Events history

import {useEffect, useState} from "react";
import Logger from "./utils/logger.jsx";
import {getEvents, getPagination, getSearchPagination, searchEvent} from "./utils/api.jsx";
import EventsList from "./EventsList.jsx";
import {range} from "./utils/utils.jsx";
import {useParams} from "react-router-dom";

export const Component = () => {

    const [offset, setOffset] = useState(0);
    const [limit, setLimit] = useState(20);
    const [events, setEvents] = useState([]);
    const [totalRows, setTotalRows] = useState(0);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(0);
    const [ellipsedPages, setEllipsedPages] = useState([]);
    const [searchValue, setSearchValue] = useState(null);
    const {search} = useParams();

    useEffect(() => {
        if (search) setSearchValue(search);
    }, []);

    useEffect(() => {
        if (searchValue) {
            const timeOutId = setTimeout(
                () => {
                    getSearchPagination(searchValue, ...[, 0, 20])
                        .then(pagination => setTotalRows(pagination));
                    searchEvent(searchValue, ...[, 0, 20])
                        .then(_events => setEvents(_events));
                    setOffset(0);
                    setLimit(20);
                    setPage(1);
                },
                500
            );
            return () => clearTimeout(timeOutId);
        }else {
            getPagination()
                .then(pagination => setTotalRows(pagination.count));
            getEvents(...[, offset, limit])
                .then(_events => setEvents(_events));
        }
    }, [searchValue]);

    useEffect(() => {
        if (searchValue)
            searchEvent(searchValue, ...[, offset, limit])
                .then(_events => setEvents(_events));
        else
            getEvents(...[, offset, limit])
                .then(_events => setEvents(_events));
    }, [offset, limit]);

    useEffect(() => setLastPage(Math.ceil(totalRows / 20)), [totalRows]);

    useEffect(() => {
        if (lastPage < 10) {
            Logger.debug(`no ellipsis page ${page}, last page ${lastPage}`);
            setEllipsedPages([]); // no need ellipsis
            return;
        }
        if (page >= lastPage - 3 || page < 5) {  // ellipsis middle pages
            Logger.debug(`ellipsis middle page: ${page}, last: ${lastPage}`);
            const midPage = Math.ceil(lastPage / 2);
            setEllipsedPages([midPage - 1, midPage, midPage + 1]);
            return;
        }
        Logger.debug(`ellipsis current page: ${page}, last: ${lastPage}`);
        setEllipsedPages([page - 1, page, page + 1]);  // ellipsis around current page
    }, [lastPage, offset, limit]);

    const previousPage = () => {
        if (offset < 0) return;
        setOffset(offset - 20);
        setPage(page - 1);
        Logger.debug(`previous offset ${offset}`);
    }

    const nextPage = () => {
        if (offset < 0) return;
        setOffset(offset + 20);
        setPage(page + 1);
        Logger.debug(`next offset ${offset}`);
    }

    const goToPage = (_page = 1, limit = 20) => {
        if (_page < 0) return;
        setPage(_page + 1);
        setOffset(_page * 20);
        setLimit(limit);
        Logger.debug(`change page ${page}, ${offset}, ${limit}`);
    }

    const renderPageButton = (_page) =>
        <button
            style={page === _page ? {backgroundColor: "#414D6F"} : null}
            id={_page}
            onClick={() => goToPage(_page)}
        >
            {_page}
        </button>

    return <>
        <div className="pipeline-section">
            <div className="section-title">
                Events History
                <div>
                    <input type="search" placeholder="&#128269; search history..." className="search"
                           onChange={e => setSearchValue(e?.target.value)} />
                    {/*<button>&#128270;</button>*/}
                </div>
            </div>
            <EventsList events={events}/>
            {/*TODO: page limit toggle*/}
            {totalRows > 20 ?
                <div className="pagination">

                    {/* first/previous page buttons */}
                    {offset > 0 ? <button onClick={() => goToPage(0)}>{'<<'}</button> : null}
                    {offset > 0 ? <button onClick={() => previousPage()}>{'<'}</button> : null}

                    {/* initial pages */}
                    {range(1, page > 2 && page < 5 ? Math.min(lastPage + 1, 5) : Math.min(lastPage + 1, 4)).map((_page) =>
                        renderPageButton(_page)
                    )}
                    {ellipsedPages.length > 0 ? <button>...</button> : null} {/* ellipsis */}

                    {/* middle pages */}
                    {ellipsedPages.map((_page, _) => renderPageButton(_page))}
                    {ellipsedPages.length > 0 ? <button>...</button> : null} {/* ellipsis */}

                    {/* last pages */}
                    {lastPage > 5 ? range(lastPage - (page >= lastPage - 3 ? 3 : 1), lastPage + 1).map((_page) =>
                        renderPageButton(_page)
                    ) : null}

                    {/* next/last page buttons */}
                    {events.length > 0 && page < lastPage ? <button onClick={() => nextPage()}>{'>'}</button> : null}
                    {events.length > 0 && page < lastPage ? <button onClick={() => goToPage(lastPage - 1)}>{'>>'}</button> : null}
                </div>
                : null
            }
        </div>
    </>;
}
