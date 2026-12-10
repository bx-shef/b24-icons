# Публичный каталог иконок bx24: статическая страница (site/index.html) + собранная коллекция.
# Контекст сборки — корень репозитория. Сервер — deploy/README.md.

FROM node:22-bookworm-slim AS build
WORKDIR /src
RUN corepack enable
# Адрес сайта попадает в canonical, og, sitemap.xml и robots.txt. Пусто — без них.
ARG SITE_URL=""
# Номер счётчика Яндекс Метрики (публичный: он и так виден в коде страницы). Пусто — ни Метрики,
# ни баннера cookie.
ARG YANDEX_METRIKA_ID=""
# 1 — сборка для выкладки: без разобранного SITE_URL падает (scripts/site.mjs), а не выходит без canonical/sitemap.
ARG SITE_STRICT=""
# Коммит сборки — в /version.json (site-image.yml передаёт github.sha). Пусто — revision: null.
ARG SITE_REVISION=""
ENV SITE_URL=${SITE_URL} \
    SITE_STRICT=${SITE_STRICT} \
    SITE_REVISION=${SITE_REVISION} \
    NUXT_PUBLIC_YANDEX_METRIKA_ID=${YANDEX_METRIKA_ID}
COPY . .
RUN corepack install && pnpm install --frozen-lockfile && pnpm build && pnpm site
# Сжатие заранее для gzip_static в nginx.conf: -9 один раз при сборке вместо уровня 1 на каждый запрос; -n — без даты в .gz.
RUN find site-dist -type f -size +1k \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.json' -o -name '*.svg' \
      -o -name '*.txt' -o -name '*.md' -o -name '*.xml' \) -exec gzip -9 -k -n {} +

FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/site-dist /usr/share/nginx/html
EXPOSE 8080
LABEL org.opencontainers.image.source=https://github.com/bx-shef/b24-icons
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1
