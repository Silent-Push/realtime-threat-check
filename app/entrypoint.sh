#!/bin/sh
set -e
# db/ is bind-mounted from the host: make it writable for "node", then drop root
if [ "$(id -u)" = "0" ]; then
  chown -R node:node /src/db
  exec setpriv --reuid=node --regid=node --init-groups node Server.cjs
fi
exec node Server.cjs
