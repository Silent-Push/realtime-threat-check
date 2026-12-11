import Logger from "./utils/logger.jsx";
// import domain from "./assets/domain.svg";
// import ip from "./assets/IP.svg";

const EventCard = (props) => {

    // console.log(`display: ${props.display}`);
    const rbl_hit = JSON.parse(props.event?.rbl_hit || '{"hit": ""}');
    // Logger.debug(`rbl hit: ${rbl_hit}`);

    return <ul className={props?.event?.id === props.display ? "base selected" : "base unselected"}>
        {/*<li><div className="icon">{props?.event?.type == "ip" ? <img src={ip} title="IP address" /> : <img src={domain} title="Internet domain" /> }</div>*/}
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