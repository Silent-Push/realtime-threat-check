// Expandable row event card view

const EventCard = (props) => {

    const rbl_hit = JSON.parse(props.event?.rbl_hit || '{"hit": ""}');

    return <ul className={props?.event?.id === props.display ? "base selected" : "base unselected"}>
        <li>
            <div>
                <label>ID</label>{props?.event?.id}
                <label>Time</label>{props?.event?.timestamp}
                <label>Infra</label>{props?.event?.infra_id}
                <label>RBL Hit</label>{rbl_hit.hit}
            </div>
            <div>
                <label>Original log</label>{props?.event?.event}
            </div>
        </li>
    </ul>
}

export default EventCard;