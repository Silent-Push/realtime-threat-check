# Realtime Threat Check

The Silent Push Observability with Threat Check

## Architecture
```
[USER-INFRA] --logs--> [VECTOR.DEV] <--dns-lookup--> [SILENT-PUSH-RBL]
                          \
                           \---> [Websocket] ---> [SQLite] <--- [Dashboard]
```
The observability pipeline can be extended, new infra can be added and new storages too.

## Requirements
- Docker: https://docs.docker.com/engine/install/binaries/

## Stack
- vector.dev: the observability pipeline
- Node JS
  - vite
  - Express JS: the dashboard app
  - Websocket server: to receive logs events from vector.dev
- SQLite3: the database to store threat check hits

## Installation
All commands below are executed in a terminal
1. Clone this repo and cd into it:
```shell
git clone http://github.com/Silent-Push/realtime-threat-check
cd realtime-threat-check
```
2. Configure environment variables
   1. Copy .env.sample:
    ```shell
    cp .env.sample .env
    ```
   2. Open the new .env file and modify it, add your threat check key and a dashboard password, then save it:
    ```ini
      # .env
      THREATCHECK_KEY=YOUR-THREAT-CHECK-KEY
      # password for the dashboard login, at least 12 characters
      DASHBOARD_PASSWORD=CHOOSE-A-LONG-PASSWORD
      # where the dashboard listens, use the server IP if access from your network needed
      BIND_ADDR=127.0.0.1
      # optional: DNS servers for the RBL lookups, comma separated (empty = the host's DNS)
      RBL_RESOLVERS=
      # optional: days of hit history kept in the dashboard (0 = keep forever, default 90)
      HISTORY_RETENTION_DAYS=90
      # optional: true = print every RBL lookup in `docker logs vector` (noisy)
      DEBUG_LUA=false
    ```
3. Run the containers
```shell
docker compose up -d
```
4. Check if containers are running:
```shell
docker ps
docker logs vector -f
```

## How to use it
After started the containers, you should have vector.dev running with a React app.

### Drop your logs
Inside the directory `vector/network_traffic_logs` you can drop any log file, they will immediately feed the pipeline.
Per example, let's say you have a log called `some_traffic.log` you want to check:
```shell
cp /logs/some_traffic.log vector/network_traffic_logs/
```
The log file format doesn't really matter, as long as it's text and not binary.

If you have [tshark](https://tshark.dev/setup/install/) installed, you can watch your own traffic and stream it directly into vector, per example:
```shell
tshark -li en0 -T fields -e ip.src -e tcp.srcport -e ip.dst -e tcp.dstport -e dns.qry.name -e dns.resp.name -e http.host -f "not arp and not ip multicast and not broadcast and not port 22 and not stp" -Y '!(dns.qry.name contains "threatcheck.silentpush.com")' -q >> vector/network_traffic_logs/some_traffic.log &
```
make sure `en0` is the correct network interface.

### Watch the pipeline
You can use the `docker exec -it vector vector top` command to see vector.dev picking up the logs and doing the work. Type `Q` to exit.

More importantly, you can open the App which will show you the detections in realtime: http://localhost:3003/.
Log in with any username and the `DASHBOARD_PASSWORD` from your `.env` (the session lasts 12h, restarting the app logs you out).

### Access the dashboard from another machine
By default the dashboard only listens on `127.0.0.1`, so it is reachable only from the machine running the containers.
To open it from your laptop, pick one of these:

1. **SSH tunnel (recommended)**: nothing changes on the server and the traffic is encrypted:
    ```shell
    ssh -N -L 3003:127.0.0.1:3003 <user>@<server-ip>
    ```
    then open http://localhost:3003/ on your laptop.
2. **Listen on the network**: set the server's LAN address in `.env` and recreate the container:
    ```ini
      BIND_ADDR=<server-ip>   # or 0.0.0.0 for all interfaces
    ```
    ```shell
    docker compose up -d
    ```
    then open `http://<server-ip>:3003/`. There is no TLS: the password travels in clear text on your network,
    so only do this on a trusted network, or put a reverse proxy with TLS (nginx, Caddy, Traefik) in front of it.

Only port 3003 is published. Vector's API and metrics, and the internal websocket, stay on the Docker network.

### Vector state
Vector remembers how far it has read each log in the `vector_data` Docker volume,
so rebuilds and restarts continue where they stopped.

Every hit is stored in the dashboard's SQLite database. If you also want plain daily files of the hits, enable the optional
template `vector/templates/sinks/6_hits.yaml` (see the comments inside it); the files are kept in the same volume:
```shell
docker exec vector ls /var/lib/vector/hits
docker cp vector:/var/lib/vector/hits ./hits
```
**Careful:** `docker compose down -v` deletes that volume, then every log is read and checked again from the beginning,
and every hit found again is stored again (duplicates in History).

### History retention
The dashboard keeps hits for `HISTORY_RETENTION_DAYS` (default 90, `0` = keep forever). Older hits are deleted when the
app starts and then once a day, you'll see it in the logs:
```shell
docker logs App | grep retention
```
Hits stored before this feature existed count from the day you upgraded.

## How to extend it
We have some templates for **sources** (data to be collected) and **sinks** (data to be stored) inside `vector/templates`, you can
copy them to the appropriate directory and change it accordingly, per example, let's say you want to store the hits in a Elastic instance:
1. Copy the template:
```shell
cp vector/templates/sinks/elasticsearch.yaml vector/etc/vector/sinks/
```
2. Open the copied `elasticsearch.yaml` and modify it, especially the endpoint
3. Open the .env file, uncomment and change the following environment variables:
   1. ELASTICSEARCH_USERNAME
   2. ELASTICSEARCH_PASSWORD
   3. VECTOR_DANGEROUSLY_ALLOW_ENV_VAR_INTERPOLATION=true: templates read their settings as `${VAR}`,
      which Vector only replaces with this set. Vector pastes those values into its config as raw text,
      so keep `.env` private (the core pipeline doesn't need it, that's why it is off by default)
4. Rebuild Vector (the pipeline files are copied into its image):
```shell
docker compose up -d --build vector
```

## Support
Don't hesitate to contact me at [integrations@silentpush.com](integrations@silentpush.com) if you need any help