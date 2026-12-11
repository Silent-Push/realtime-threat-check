# pinned on purpose: check the upgrade guides before bumping (https://vector.dev/releases/)
FROM timberio/vector:0.63.0-debian AS vector
LABEL authors="jorgeley@silentpush.com"

# LuaRocks release tag (https://github.com/luarocks/luarocks/tags)
ARG LUAROCKS_VERSION=v3.13.0
# one layer: build tools are installed, used and purged in the same step, so they never
# end up in the image (smaller image, fewer packages to patch for CVEs)
# ca-certificates stays (HTTPS sinks need it), lua5.4 stays (test_dns_lookup.lua)
# TODO pin luaresolver to a version (it is only published on the luarocks /dev server)
ARG BUILD_DEPS="make gcc libc6-dev liblua5.4-dev git unzip curl"
RUN apt-get update \
 && apt-get install -y --no-install-recommends lua5.4 ca-certificates ${BUILD_DEPS} \
 && git clone --depth 1 --branch ${LUAROCKS_VERSION} https://github.com/luarocks/luarocks.git /tmp/luarocks \
 && cd /tmp/luarocks \
 && ./configure --lua-version=5.4 \
 && make install \
 && luarocks install luasocket \
 && luarocks install --server=https://luarocks.org/dev luaresolver \
 && apt-get purge -y --auto-remove ${BUILD_DEPS} \
 && rm -rf /var/lib/apt/lists/* /tmp/luarocks

COPY etc/vector/ /etc/vector
COPY ./test_dns_lookup.lua .
#COPY network_traffic_logs/ ./network_traffic_logs
RUN useradd vector --system \
 && mkdir -p /var/lib/vector/hits \
 && chown -R vector:nogroup /var/lib/vector/ /etc/vector
#RUN chown -R vector:nogroup ./network_traffic_logs
USER vector
