FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY frontend/ /srv/
RUN release="$(find /srv -type f | sort | xargs sha256sum | sha256sum | cut -c1-16)" && \
    sed -i "s/release-v2/release-$release/" /srv/sw.js
