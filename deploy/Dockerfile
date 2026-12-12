FROM nginxinc/nginx-unprivileged:1.31.7-alpine3.24
COPY default.conf /etc/nginx/conf.d/default.conf
COPY --chown=101:101 index.html /var/www/game/index.html
USER root
RUN gzip -9 -k /var/www/game/index.html
USER 101
