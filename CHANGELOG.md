# Changelog

## [0.7.3](https://github.com/bx-shef/b24-icons/compare/v0.7.2...v0.7.3) (2026-12-30)


### Зависимости

* **site:** обновить tar и node-forge для аудита CI ([#172](https://github.com/bx-shef/b24-icons/issues/172)) ([5a45a47](https://github.com/bx-shef/b24-icons/commit/5a45a47a820c9339bcf71769b281f769ffeaf234))

## [0.7.2](https://github.com/bx-shef/b24-icons/compare/v0.7.1...v0.7.2) (2026-12-23)


### Исправления

* **deps:** обновить цепочку css-select и domutils для SVGO ([#162](https://github.com/bx-shef/b24-icons/issues/162)) ([8a21e0c](https://github.com/bx-shef/b24-icons/commit/8a21e0c1723e2990b37ab3e124a93dc645ac421c))
* **icons:** нормализовать размер social-github ([#161](https://github.com/bx-shef/b24-icons/issues/161)) ([60d9878](https://github.com/bx-shef/b24-icons/commit/60d9878e0195b9203ede9110ec035e081bfefa23))


### Производительность

* **deploy:** сжатие заранее (gzip -9 + gzip_static) — CSS 49 → 37 КБ, sitemap 127 → 9 КБ ([#109](https://github.com/bx-shef/b24-icons/issues/109)) ([9a47460](https://github.com/bx-shef/b24-icons/commit/9a47460903eff425b7c5e571fa7b7392610dbd42))


### Зависимости

* bump @bxshefby/b24ui-nuxt from 2.22.0 to 2.23.0 ([#144](https://github.com/bx-shef/b24-icons/issues/144)) ([f205806](https://github.com/bx-shef/b24-icons/commit/f2058068361dd9ad00ec45f5907b7a0596a79c55))
* bump @bxshefby/b24ui-nuxt from 2.23.0 to 2.23.1 ([#149](https://github.com/bx-shef/b24-icons/issues/149)) ([d693434](https://github.com/bx-shef/b24-icons/commit/d693434f26431463b79967d9f4e29d473b7c5d29))
* bump the npm-minor-patch group across 1 directory with 2 updates ([#160](https://github.com/bx-shef/b24-icons/issues/160)) ([da5e630](https://github.com/bx-shef/b24-icons/commit/da5e63079d2feaa107a6608cbf2bf279870d1e4e))
* bump the npm-minor-patch group across 1 directory with 7 updates ([#139](https://github.com/bx-shef/b24-icons/issues/139)) ([f21a842](https://github.com/bx-shef/b24-icons/commit/f21a84274d345b270273fe4283125dffb3d0c2ec))

## [0.7.1](https://github.com/bx-shef/b24-icons/compare/v0.7.0...v0.7.1) (2026-12-09)


### Новое

* **site-check:** сверка каналов — поиск, llms, SVG и MCP b24-ui; скрытые иконки названы в llms.txt ([#118](https://github.com/bx-shef/b24-icons/issues/118)) ([fd6310f](https://github.com/bx-shef/b24-icons/commit/fd6310f9811c90475ddfec25505568f06dccee30))
* **site:** b24-ui 2.21.1, Open Graph страниц, навык миграции через npx skills ([#116](https://github.com/bx-shef/b24-icons/issues/116)) ([d81536b](https://github.com/bx-shef/b24-icons/commit/d81536bef4fec9249a7efd60e35c2e635f15fe62))
* **site:** значки сайта, JSON-LD и /version.json ([#121](https://github.com/bx-shef/b24-icons/issues/121)) ([f3052b3](https://github.com/bx-shef/b24-icons/commit/f3052b32ae411e5ccb855b01e69674dfdcab8897))


### Исправления

* **deps:** minimatch 11.0.12 — алерт Dependabot [#5](https://github.com/bx-shef/b24-icons/issues/5) ([#119](https://github.com/bx-shef/b24-icons/issues/119)) ([a74cc7c](https://github.com/bx-shef/b24-icons/commit/a74cc7c550a0fad4e8af2b8ca8498fa991a22468))
* **keywords:** «строку выше/ниже», «колонка слева/справа» для вставки строк и столбцов ([#123](https://github.com/bx-shef/b24-icons/issues/123)) ([064060a](https://github.com/bx-shef/b24-icons/commit/064060addc84c250746803d0441dc2baa6cdd2ff))
* **packages:** LICENSE и NOTICE в npm-пакетах, атрибуция в NOTICE — GitHub узнаёт MIT ([#129](https://github.com/bx-shef/b24-icons/issues/129)) ([f951173](https://github.com/bx-shef/b24-icons/commit/f9511739dca6a429c4194b44ead38519dddee2c8))


### Документация

* /version.json в README, тип заголовка PR и номер выпуска ([#128](https://github.com/bx-shef/b24-icons/issues/128)) ([87f5220](https://github.com/bx-shef/b24-icons/commit/87f522074279de1b60b9b919294ab525855661d5))
* карта проекта docs/project-map.md и её проверка ([#120](https://github.com/bx-shef/b24-icons/issues/120)) ([05fd982](https://github.com/bx-shef/b24-icons/commit/05fd982762936cf96872fbaa8bd2c3d80ba012cc))

## [0.7.0](https://github.com/bx-shef/b24-icons/compare/v0.6.0...v0.7.0) (2026-12-04)


### Новое

* **icons:** H2–H4, вставка строк и столбцов, строки, графики area и pie, календарь «год» ([#92](https://github.com/bx-shef/b24-icons/issues/92)) ([#107](https://github.com/bx-shef/b24-icons/issues/107)) ([2663f3f](https://github.com/bx-shef/b24-icons/commit/2663f3f13685238fef18f4c2bc18ac33719a4ad9))


### Исправления

* **site-check:** ссылки сверяются целиком, а не подстрокой (CodeQL) ([#105](https://github.com/bx-shef/b24-icons/issues/105)) ([cabe9a1](https://github.com/bx-shef/b24-icons/commit/cabe9a18feb1d25f9478f9c2d443264b1786ffa8))


### Документация

* README — установка @nuxt/icon и Vue, правила использования, версия коллекции в MCP ([#99](https://github.com/bx-shef/b24-icons/issues/99)) ([#100](https://github.com/bx-shef/b24-icons/issues/100)) ([c8f484f](https://github.com/bx-shef/b24-icons/commit/c8f484ffc970ac15f5024b842040906d684a06ea))

## [0.6.0](https://github.com/bx-shef/b24-icons/compare/v0.5.0...v0.6.0) (2026-12-03)


### Новое

* **migrate:** карта иконок шаблонов Nuxt UI → bx24 и раздел навыка ([#92](https://github.com/bx-shef/b24-icons/issues/92)) ([#93](https://github.com/bx-shef/b24-icons/issues/93)) ([0cd7c3f](https://github.com/bx-shef/b24-icons/commit/0cd7c3f60a6673d5ea9d30c9f79de0570aa12663))
* **site:** каталог на собственном B24 UI 2.18, поиск выше на телефоне, «Для AI» — три пути ([#76](https://github.com/bx-shef/b24-icons/issues/76)) ([e9b3d17](https://github.com/bx-shef/b24-icons/commit/e9b3d171022913d0fe31466cbbb18caaab8b2497))
* **site:** шапка и главная по контракту сайтов семейства, llms-full.txt и Markdown страниц ([#72](https://github.com/bx-shef/b24-icons/issues/72)) ([#78](https://github.com/bx-shef/b24-icons/issues/78)) ([fbe4b3d](https://github.com/bx-shef/b24-icons/commit/fbe4b3d5013a4d87ec608d103255605815f420cb))


### Исправления

* **deps:** tar 8.0.5 вместо 7.x (17 уязвимостей high), pnpm audit в CI ([#83](https://github.com/bx-shef/b24-icons/issues/83)) ([#84](https://github.com/bx-shef/b24-icons/issues/84)) ([70bff77](https://github.com/bx-shef/b24-icons/commit/70bff774ce8a1a99eab478d4378523ebf27a3c39))
* **site:** адрес сайта без схемы и в --url проверки профиля ([#72](https://github.com/bx-shef/b24-icons/issues/72)) ([#80](https://github.com/bx-shef/b24-icons/issues/80)) ([228cc3a](https://github.com/bx-shef/b24-icons/commit/228cc3ae6f4c2d0aa700d8617f2a4bb580c90a31))


### Производительность

* **site:** сетка каталога — в DOM только видимые строки, SVG файлами по мере показа ([#95](https://github.com/bx-shef/b24-icons/issues/95)) ([#96](https://github.com/bx-shef/b24-icons/issues/96)) ([30a36f9](https://github.com/bx-shef/b24-icons/commit/30a36f99b3d14c9ad3687a6510f80e73d10be902))


### Документация

* унифицировать паспорт публичного репозитория ([#82](https://github.com/bx-shef/b24-icons/issues/82)) ([1beb77d](https://github.com/bx-shef/b24-icons/commit/1beb77dabc47a476e6818101f260c18414be5f7e))

## [0.5.0](https://github.com/bx-shef/b24-icons/compare/v0.4.2...v0.5.0) (2026-12-01)


### Новое

* **catalog:** темы проверены владельцем ([#5](https://github.com/bx-shef/b24-icons/issues/5)) ([#74](https://github.com/bx-shef/b24-icons/issues/74)) ([4f57af4](https://github.com/bx-shef/b24-icons/commit/4f57af4b711ff991705641b4cb293af6c81ad190))

## [0.4.2](https://github.com/bx-shef/b24-icons/compare/v0.4.1...v0.4.2) (2026-11-30)


### Исправления

* editor-paragraph-background-colour → editor-paragraph-background-color (старое имя — алиас) ([#70](https://github.com/bx-shef/b24-icons/issues/70)) ([ea811d4](https://github.com/bx-shef/b24-icons/commit/ea811d49f5a37b472571e2a1707eaf00a2e9832b))
* outline-size-w-l → outline-dimensions (старое имя — алиас) ([#68](https://github.com/bx-shef/b24-icons/issues/68)) ([d0df7c6](https://github.com/bx-shef/b24-icons/commit/d0df7c62ba4a48ff4c6c43da6ee85ea23d4cb5d5))
* social-cloud-sifre → social-cloud-password (старое имя — алиас); тёмная тема панели иконки ([#66](https://github.com/bx-shef/b24-icons/issues/66)) ([a21206a](https://github.com/bx-shef/b24-icons/commit/a21206abd48aeb19d6725138c1f733f32e354572))
* набор button — убрать суффиксы -black/-dark у 55 иконок (старые имена — алиасы) ([#69](https://github.com/bx-shef/b24-icons/issues/69)) ([593fe48](https://github.com/bx-shef/b24-icons/commit/593fe48ed6f2155766e2dede54b004b447849c7e))
* скрыть иллюстрации specialized (кроме spinner); признак hidden действительно попадает в icons.json ([#71](https://github.com/bx-shef/b24-icons/issues/71)) ([c67f4e6](https://github.com/bx-shef/b24-icons/commit/c67f4e64b11b8ea5201952503366fdfaabc0fd4a))

## [0.4.1](https://github.com/bx-shef/b24-icons/compare/v0.4.0...v0.4.1) (2026-11-29)


### Документация

* **migrate:** CSP — img-src без data: оставляет строковые иконки пустыми; совет из перевода b24-js-sdk ([#63](https://github.com/bx-shef/b24-icons/issues/63)) ([7c35275](https://github.com/bx-shef/b24-icons/commit/7c35275b1d6b75e91e155adc6df5e019c2a413bf))

## [0.4.0](https://github.com/bx-shef/b24-icons/compare/v0.3.0...v0.4.0) (2026-11-29)


### Новое

* **migrate:** b24-ui 2.17.0 принимает строковые иконки — снять запрет и пометки «выйдет» ([#62](https://github.com/bx-shef/b24-icons/issues/62)) ([0b4fcf3](https://github.com/bx-shef/b24-icons/commit/0b4fcf37c91aed89b61fb48ba54f56f42a2d68ce))
* **site:** страница «Для AI» — MCP b24-ui, переход со старой библиотеки, рецепты, данные ([#57](https://github.com/bx-shef/b24-icons/issues/57)) ([214b016](https://github.com/bx-shef/b24-icons/commit/214b01633bbd1705b2b73be712ca91b2a3d57b1d))


### Документация

* **agents:** отчёт соседа может быть в его issue; новый запрос — отдельным issue ([#59](https://github.com/bx-shef/b24-icons/issues/59)) ([42ca5f3](https://github.com/bx-shef/b24-icons/commit/42ca5f3dc3993374568456c2c725604348b9d8fb))

## [0.3.0](https://github.com/bx-shef/b24-icons/compare/v0.2.0...v0.3.0) (2026-11-29)


### Новое

* **site:** UX каталога — «назад» закрывает панель, настройки на телефоне под кнопкой, CLS и доступность ([#55](https://github.com/bx-shef/b24-icons/issues/55)) ([e2afa53](https://github.com/bx-shef/b24-icons/commit/e2afa53a0f7281f613e72f62c87f9381b502330c))
* **site:** версия коллекции и честные примеры для b24-ui; тест безопасности SVG ([#54](https://github.com/bx-shef/b24-icons/issues/54)) ([220d428](https://github.com/bx-shef/b24-icons/commit/220d428553974e2a9ef5c5d7a7e1d8b906f4d94e))
* **site:** каталог без JS для поисковиков и агентов — счётчики, /icons/, llms.txt, один canonical ([#52](https://github.com/bx-shef/b24-icons/issues/52)) ([b256782](https://github.com/bx-shef/b24-icons/commit/b256782efe0315fa439539f0e861bf4e1d7e4d74))


### Исправления

* **search:** ходовые иконки выше — прибавка за число вариантов; «удалить» первым у корзины ([#56](https://github.com/bx-shef/b24-icons/issues/56)) ([4cb640b](https://github.com/bx-shef/b24-icons/commit/4cb640b40d44a7e60f7421700412fc4085f47f76))

## [0.2.0](https://github.com/bx-shef/b24-icons/compare/v0.1.1...v0.2.0) (2026-11-29)


### Новое

* **site:** страницы иконок, выбор нескольких и ZIP ([#44](https://github.com/bx-shef/b24-icons/issues/44)) ([d5412ef](https://github.com/bx-shef/b24-icons/commit/d5412eff8aec9e2e32dbb482c2c0b2a9802d4b78))


### Исправления

* **deps:** readdir-glob 4 через overrides, minimatch 11 (GHSA-g3hv-75wg-m249) ([#50](https://github.com/bx-shef/b24-icons/issues/50)) ([8f09cf5](https://github.com/bx-shef/b24-icons/commit/8f09cf571d3171165c9db2b6703bbe284fc46c3b))
* **migrate:** README на русском, переход по шагам и MCP; codemod и навык проверены на практике ([#43](https://github.com/bx-shef/b24-icons/issues/43)) ([6a2ef2f](https://github.com/bx-shef/b24-icons/commit/6a2ef2f69c9796c64bd78d9264146741ef3ed849))
* **migrate:** проверять --component и экранировать все метасимволы RegExp (CodeQL) ([#49](https://github.com/bx-shef/b24-icons/issues/49)) ([a669cea](https://github.com/bx-shef/b24-icons/commit/a669cea9d27e707962bc11d8ca1b44d1fa26e477))


### Зависимости

* @iconify/tools 5 — без extract-zip, кавычки атрибутов нормализуются при сборке ([#40](https://github.com/bx-shef/b24-icons/issues/40)) ([373bf11](https://github.com/bx-shef/b24-icons/commit/373bf11ff14b02faeab97e670a6f1072ef21fc42))


### Документация

* **agents:** связь с соседними репозиториями только через issue, маркеры запроса и отчёта ([#51](https://github.com/bx-shef/b24-icons/issues/51)) ([8842e83](https://github.com/bx-shef/b24-icons/commit/8842e832a2d8e68bf4e9eaa1cd8087593ca30f79))

## [0.1.1](https://github.com/bx-shef/b24-icons/compare/v0.1.0...v0.1.1) (2026-11-28)


### Исправления

* **build:** анимированные иконки вращаются вокруг центра; ссылка на лицензию MIT ([#39](https://github.com/bx-shef/b24-icons/issues/39)) ([8f892f5](https://github.com/bx-shef/b24-icons/commit/8f892f519ab6fa3587cd3c4846e3e6ad41ee9a2a))
* **site:** тема, валидные SVG, страница 404 и ресурсы bx-shef — по отчёту браузерной проверки ([#38](https://github.com/bx-shef/b24-icons/issues/38)) ([e865e3a](https://github.com/bx-shef/b24-icons/commit/e865e3adf7179dbb39b09852dfed7aaf010474f9))


### Документация

* **license:** заменить правообладателя на ООО БэИксШефБай, сохранить Bitrix24, подвал с источником ([#35](https://github.com/bx-shef/b24-icons/issues/35)) ([dd3777b](https://github.com/bx-shef/b24-icons/commit/dd3777bcda745ceab4f1e681bf75516a6ae05dfa))
* **releasing:** как прошёл первый выпуск 0.1.0 ([#37](https://github.com/bx-shef/b24-icons/issues/37)) ([e483864](https://github.com/bx-shef/b24-icons/commit/e483864e1d64e5079d694bb4c5619f689475d8b6))

## 0.1.0 (2026-11-28)


### Новое

* **catalog:** черновая раскладка иконок по 31 теме ([#12](https://github.com/bx-shef/b24-icons/issues/12)) ([1b76e97](https://github.com/bx-shef/b24-icons/commit/1b76e978a97da04786e1ea805d92f3bd7bbe5e57))
* **search:** ключевые слова ru/en, индекс search.json и searchIcons() для каталога и MCP b24-ui ([#21](https://github.com/bx-shef/b24-icons/issues/21)) ([db63bc3](https://github.com/bx-shef/b24-icons/commit/db63bc321eebf3646fca159c881a7fee57e30f23))
* **site:** каталог v2 на b24-ui — группы вариантов, поиск searchIcons, копирование в один клик ([#22](https://github.com/bx-shef/b24-icons/issues/22)) ([e7dab70](https://github.com/bx-shef/b24-icons/commit/e7dab70a52ec7c991c7a9082846f8087c640baac))
* **site:** публичный каталог иконок на GitHub Pages ([#14](https://github.com/bx-shef/b24-icons/issues/14)) ([847947c](https://github.com/bx-shef/b24-icons/commit/847947c8402742661f6c0fa4a11a73180606b24d))
* **site:** Яндекс Метрика с баннером cookie и адрес из секрета DOCS_SITE_URL, как в b24-js-sdk ([#24](https://github.com/bx-shef/b24-icons/issues/24)) ([418a090](https://github.com/bx-shef/b24-icons/commit/418a0902bf3611c263ae93eef69a8b96cdf206ad))
* коллекция иконок bx24 — сборка, админка тем и codemod перехода ([#10](https://github.com/bx-shef/b24-icons/issues/10)) ([8436d70](https://github.com/bx-shef/b24-icons/commit/8436d70a85a1e868518ee2b5a7855f3998acf88f))


### Исправления

* **deploy:** install-server.sh — порт проверенного скрипта b24-ui (маркеры блоков, проверки DNS и прокси) ([#27](https://github.com/bx-shef/b24-icons/issues/27)) ([c4995d0](https://github.com/bx-shef/b24-icons/commit/c4995d0d58d95d99836ec061a61c16ae4e501456))
* **deploy:** проверка DNS принимает адрес соседних сайтов прокси (входящий адрес сервера ≠ исходящий) ([#28](https://github.com/bx-shef/b24-icons/issues/28)) ([e3739a3](https://github.com/bx-shef/b24-icons/commit/e3739a348f6e12d1953bef4a89267ff1fcd8744d))


### Документация

* **contributing:** промпты проверки каталога через браузер ([#31](https://github.com/bx-shef/b24-icons/issues/31)) ([8b006f2](https://github.com/bx-shef/b24-icons/commit/8b006f294baf9101896b76893e01be3469c12337))
* **releasing:** сверить RELEASING.md с workflow и ruleset main ([#30](https://github.com/bx-shef/b24-icons/issues/30)) ([07fe75d](https://github.com/bx-shef/b24-icons/commit/07fe75d2518dcd2ec31f6b23be3884add8e2a40a))
