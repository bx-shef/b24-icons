# Карта проекта b24-icons

> Последняя сверка: 2026-12-30 · коллекция 0.7.2 · [версия B24 UI для сайта](../site/package.json)

Каноническая карта репозитория: цели, готовность, устройство, состояние. План работ и история решений — issue
[#2](https://github.com/bx-shef/b24-icons/issues/2); правила для агентов — [`AGENTS.md`](../AGENTS.md); межпроектные цели
семейства — репозиторий [bx-shef/ecosystem](https://github.com/bx-shef/ecosystem) (`GOALS.md`, `ROADMAP.md`).
Карта обновляется в том же PR, что меняет описанное в ней; `test/project-map.test.mjs` сверяет пути, команды и версию.

## 1. Что это

Иконки Битрикс24 как коллекция [Iconify](https://iconify.design) `bx24` — один источник (`icons/`) для b24-ui,
b24-js-sdk и любых проектов. Имя в Nuxt и b24-ui — `i-bx24-<набор>-<имя>`, в Vue, React и HTML — `bx24:<набор>-<имя>`.

**Цели** (подтверждены владельцем 09.12.2026):

1. **Коллекция для b24-ui и сторонних проектов** — стабильные имена, точные SVG, поиск по-русски, по-английски,
   по назначению и по старым именам; пакеты в npm с provenance.
2. **Выпуск 1.0 после перевода шаблонов b24-ui** на `bx24` ([bx-shef/b24-ui#246](https://github.com/bx-shef/b24-ui/issues/246)):
   переименования, если понадобятся, — до 1.0, после неё имена не меняются.
3. **Каталог — справочник для людей и агентов**: https://b24-icons.bx-shef.by. Профиль продукта — каталог данных,
   не документационный сайт: свой MCP, `llms-full.txt` и Markdown страниц не обязательны ради единообразия с соседями;
   обязательны качество каталога, согласованность данных, удобный поиск, доступность, скорость и верная работа с AI
   (MCP иконок — в b24-ui).

**Готово, когда** (каждый пункт — с проверкой):

| Критерий | Проверка | Состояние |
|---|---|---|
| Пакеты выходят из CI с provenance | `npm-publish.yml`, [`RELEASING.md`](../RELEASING.md) | ✅ [0.7.2](https://github.com/bx-shef/b24-icons/releases/tag/v0.7.2) |
| SVG пакета = коллекция, имена по правилам | `test/collection.test.mjs`, `test/svg-safety.test.mjs` | ✅ |
| Поиск ru/en/назначение/старые имена | `test/search.test.mjs`; `site-check` (каждая видимая иконка находится) | ✅ |
| Каталог, поиск, `llms.txt`, SVG и MCP b24-ui отдают одну коллекцию | `scripts/site-check.mjs`, ночью с `--mcp` (#118) | ✅ |
| Карта Nuxt UI → `bx24` для 11 шаблонов, без подстановок «похожих» | `data/nuxt-ui-map.json`, `test/collection.test.mjs` | ✅ 189 записей карты, 11 демо проверены |
| Переход со старой библиотеки: codemod и навык | `test/migrate.test.mjs`, практический прогон (`AGENTS.md`) | ✅ |
| Каталог доступен (WCAG AA), быстрый, без регрессий виртуализации | Lighthouse, axe, контракт сайтов b24-ui | ✅ замеры #99; визуальный аудит [#112](https://github.com/bx-shef/b24-icons/issues/112) закрыт после исправлений (#124, #126) и приёмки владельцем 10.12 |
| Шаблоны b24-ui на `bx24` → выпуск 1.0 | [bx-shef/b24-ui#246](https://github.com/bx-shef/b24-ui/issues/246) | 11 демо отображают bx24; открыта продуктовая приёмка шаблонов, выпуск требует разрешения владельца |

Независимая приёмка [#111](https://github.com/bx-shef/b24-icons/issues/111) завершена без P0/P1. Два замечания P2 по панели исправлены и проверены на проде. [Приёмка панели](https://github.com/bx-shef/b24-icons/issues/143).

На 11.12 прод отдаёт 0.7.1, ревизия 23a3660 совпала с main. UI и Landing закрепили icons-json 0.7.1, SDK и остальные десять шаблонов — 0.7.0. Имена и SVG этих версий совпадают. Перед 1.0 нужны результаты проверки вложенных состояний иконок в [b24-ui#226](https://github.com/bx-shef/b24-ui/issues/226), разбор найденных расхождений в [#2](https://github.com/bx-shef/b24-icons/issues/2) и разрешение владельца.

Сверка npm, продакшена, MCP, 11 шаблонов и навыка — [отчёт и снимки 10.12](acceptance/2026-12-10/README.md).

## 2. Основная функция и её проверка

Найти иконку и подключить её по имени.

- Человек: каталог → поиск → карточка → имя `i-bx24-…` или SVG. Страница иконки — `/icons/<имя>`.
- Агент: MCP b24-ui `b24-ui-search-icons` и `b24-ui-get-icon`, либо `llms.txt` и `/data/search.json`.
- Код: `createSearch` из `@bxshefby/icons-json/search` — один поиск для каталога и MCP (`packages/icons-json/search.mjs`).

Сценарий проверки без чтения кода:

```bash
pnpm install && pnpm build && pnpm test
docker build -f deploy/Dockerfile --build-arg SITE_URL=https://b24-icons.bx-shef.by -t b24-icons-site .
docker run -d --name site -p 8080:8080 b24-icons-site
pnpm site:check --url http://127.0.0.1:8080 --origin https://b24-icons.bx-shef.by
```

Так же проверяет образ CI (`site-image.yml`). `site:check` выводит «icons: профиль выполнен»; по проду — `pnpm site:check --url https://b24-icons.bx-shef.by --mcp https://b24-ui.bx-shef.by/mcp`.

## 3. Команды

Из `package.json`: `pnpm build` (сборка коллекции и пакетов), `pnpm test` (тесты, после сборки), `pnpm check`
(только исходники), `pnpm admin` (редактор тем и ключевых слов, http://127.0.0.1:4224), `pnpm site` (каталог в
`site-dist/`), `pnpm site:check` (профиль Icons). Уровень ревью PR — `bash tools/review-tier.sh --action`.

## 4. Структура

| Путь | Что |
|---|---|
| `icons/<набор>/<имя>.svg` | исходники, 15 наборов; правила цвета — `scripts/lib/config.mjs` |
| `data/catalog.json` | темы и скрытые иконки (`hidden`) |
| `data/keywords.json` | ключевые слова ru/en по группам |
| `data/legacy-map.json`, `data/renames.json` | старая библиотека → `bx24` |
| `data/nuxt-ui-map.json` | иконки шаблонов Nuxt UI → `bx24` (`exact` / `close` / `none`) |
| `scripts/build.mjs` | сборка: очистка SVG, `currentColor`, SVGO, экспорт в `packages/*` |
| `packages/icons-json` | `@bxshefby/icons-json`: коллекция и поиск |
| `packages/icons-svg` | `@bxshefby/icons-svg`: файлы SVG |
| `packages/icons-migrate` | `@bxshefby/icons-migrate`: codemod и навык `bx24-icons-migration` |
| `site/`, `scripts/site.mjs` | каталог на b24-ui (Nuxt, статическая генерация) |
| `scripts/site-check.mjs` | проверка сайта по профилю Icons |
| `deploy/` | образ сайта, nginx, установка на сервер |
| `tools/review-tier.*` | уровни ревью PR |

Скрытые иконки (10 `specialized-*`) — осознанное исключение: есть в пакете, `/svg/` и MCP `get-icon` (`hidden: true`)
для старых имён, но не в поиске, `llms.txt`, sitemap и каталоге.

## 5. Окружение

Node 22 (CI и образ; `engines` — ≥ 20), pnpm из `packageManager` (`corepack`). Секретов для сборки и тестов не нужно.
Для образа — `DOCS_SITE_URL` (или переменная `SITE_URL`) и `YANDEX_METRIKA_ID` в настройках репозитория.

## 6. Выкладка и ревизия стенда

- Слияние в `main` → `site-image.yml` собирает образ `ghcr.io/bx-shef/b24-icons-site:latest` и `:sha-<коммит>` →
  Watchtower на сервере bx-shef подтягивает его за несколько минут. Подробно — [`deploy/README.md`](../deploy/README.md).
- Что на стенде: `curl -s https://b24-icons.bx-shef.by/version.json` → `{"collection":"0.7.1","revision":"<коммит main>"}`
  (пишет `scripts/site.mjs`, коммит передаёт `site-image.yml`; `site-check` сверяет `collection` с данными каталога).
  Запасные пути: поле `version` в `/data/search.json`, тег `sha-…` образа в ghcr (Packages → b24-icons-site).
- npm: release-please открывает PR выпуска по коммитам `feat`/`fix`; слияние PR выпуска публикует пакеты
  (`npm-publish.yml`). **Выпуск и публикация — только по разрешению владельца.** Правки только сайта и проверок
  не должны попадать в выпуск (`exclude-paths` в `release-please-config.json`). Тип заголовка PR задаёт номер:
  0.7.1 ([#117](https://github.com/bx-shef/b24-icons/pull/117)) сначала предлагался как 0.8.0 из-за `feat` в PR сайта,
  номер исправлен `Release-As` (#128). PR выпуска отстал от `main` — *Update branch*: проверки идут без *Approve and run*.

При сборке Docker-образа файлы HTML, CSS, JS, JSON, SVG, TXT, MD и XML больше 1 КиБ получают gzip-варианты. Проверка сайта сверяет сжатие основного CSS и двух JSON коллекции, а при заданном адресе сайта — также sitemap. [PR #109](https://github.com/bx-shef/b24-icons/pull/109).

## 7. Процесс

- Задачи — issue; план и решения — #2. PR — conventional commits, описание по-русски; уровень ревью по путям
  (`AGENTS.md`, «Ревью PR»), агент мержит squash после CI и ревью; слияние выкатывает сайт.
- Соседи (b24-ui, b24-js-sdk) — только через issue с маркерами `bx-shef:request` / `bx-shef:done` (`AGENTS.md`).
- Dependabot проверяет npm каждый день, включая выходные (00:15 UTC). Новая версия B24 UI получает отдельный PR без трёхдневной задержки. Перед слиянием проверяем CI и сборку образа сайта (`site-image / image`); после выкладки — справочник и мобильную панель на проде. Приёмка B24 UI 2.23.0 и панели записана в [#143](https://github.com/bx-shef/b24-icons/issues/143).
- Отчёты координации семейства — bx-shef/ecosystem.

## 8. Открытые решения и проблемы

| Что | Где | Чьё |
|---|---|---|
| Проверка сценариев шаблонов перед решением о 1.0 | [bx-shef/b24-ui#226](https://github.com/bx-shef/b24-ui/issues/226) | b24-ui |

## 9. Связи

| С кем | Что берёт | Где |
|---|---|---|
| [b24-ui](https://github.com/bx-shef/b24-ui) | коллекция `@bxshefby/icons-json` по умолчанию, строковые иконки в пропах (с 2.17.0), MCP иконок | `B24Icon`, `docs/server/utils/bx24Icons.ts` |
| [b24-js-sdk](https://github.com/bx-shef/b24-js-sdk) | документация на `bx24` | сайт b24-js-sdk |
| Шаблоны b24-ui (11) | карта Nuxt UI → `bx24` | `data/nuxt-ui-map.json`, навык миграции |
| Сайт каталога | компоненты и оформление b24-ui | `site/package.json` |
