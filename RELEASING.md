# Выпуск в npm

Пакеты `@bxshefby/icons-json`, `@bxshefby/icons-svg` и `@bxshefby/icons-migrate` выходят вместе,
с одной версией. Схема — как в bx-shef/b24-js-sdk.

## Как идёт выпуск

1. Push в `main` ничего не публикует. `release-please.yml` держит открытым PR
   `chore(main): release X.Y.Z`: версия и журнал собираются из заголовков смерженных PR
   (conventional commits: `feat` поднимает минорную версию, `fix` — патч; до 1.0 `feat!` тоже минорную).
2. **Человек делает одно: сливает этот PR** (squash, как любой другой). Перед слиянием нужно
   дождаться обязательных проверок `ci` и `title`, см. [Проверки на PR выпуска](#проверки-на-pr-выпуска).
   После слияния release-please ставит тег `vX.Y.Z` и GitHub Release, затем запускает
   `npm-publish.yml` на теге.
3. `npm-publish.yml`:
   - job `build` (без OIDC-токена) сверяет версии с тегом, собирает, тестирует и упаковывает
     три tarball (`pnpm pack`);
   - job `publish` (окружение `npm-release`, OIDC) проверяет sha256 и публикует их с provenance.
     Уже опубликованное пропускается, поэтому упавший запуск можно перезапустить.

Выпуск не поднимают коммиты, которые меняют только сайт и его проверки: `exclude-paths` в
`release-please-config.json` — `site`, `deploy`, `.github`, `admin`, `AGENTS.md`, `RELEASING.md`, `scripts/site.mjs`,
`scripts/site-check.mjs`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`. Lockfile общий с сайтом: любое обновление
зависимостей сайта или аудит (`tar` 8, #84) иначе выпускали бы пакеты без изменений — так вышел PR 0.6.0 (#77),
пакеты которого побайтно равны 0.5.0. Инструменты сборки (`@iconify/tools`, SVGO) записаны в корневом
`package.json`, он не исключён: их обновление выпуск поднимает. Коммит со смешанными файлами считается целиком.

Версии с дефисом (`0.2.0-rc.1`) публикуются с dist-tag `next`, обычные — с `latest`.

Ручной запуск: Actions → NPM publish → Run workflow → выбрать **тег** `vX.Y.Z` (с ветки не публикует:
job `build` пропускается, а `publish` ждёт его и тоже пропускается).

## Проверки на PR выпуска

На `main` действует ruleset `Protect main`: PR, 0 одобрений, обязательные проверки `ci` и `title`,
слияние только squash, ветка должна быть обновлена до `main` (strict). У владельца (роль admin)
есть bypass.

**С приложением выпуска (#97).** Если заданы переменная `RELEASE_APP_CLIENT_ID` и секрет `RELEASE_APP_PRIVATE_KEY`,
release-please работает от GitHub App: PR выпуска открывает приложение, его `pull_request`-проверки запускаются сами,
ruleset их засчитывает — одобрять ничего не нужно. Если ветка отстала (strict), *Update branch* тоже запускает проверки сами.
Настройка — в таблице «Настройки владельца» ниже.

**Без приложения** (как было до #97) PR выпуска создаёт release-please от имени `GITHUB_TOKEN`. Запуски его проверок GitHub удерживает
в состоянии `action_required`: job не создаются, check run нет, ruleset ждёт `ci` и `title`, и PR
остаётся `blocked` («Required status check is expected»). Так это выглядит на release PR в
bx-shef/b24-js-sdk (#55), разобрано в bx-shef/b24-ui (`.github/contributing/releasing.md`,
«Approving the release PR's CI»). Проверено на выпуске 0.1.0 (PR #32, 2026-11-28): так и было —
`ci`, `title`, `site-image`, `dependency-review` стояли в `action_required`, одно нажатие владельца
*Approve and run* их запустило, bypass не понадобился.

1. Открыть PR выпуска → вкладка Checks / Actions: если запуск ждёт подтверждения, подтвердить его
   (*Approve and run*) и дождаться зелёных `ci` и `title`.
2. Если после слияния любого другого PR в `main` кнопка слияния заблокирована — ветка отстала
   (strict): нажать *Update branch*, подтвердить новый запуск, дождаться проверок.
3. `release-please.yml` (job `ci-release-pr`, как в bx-shef/b24-ui, #86) сам запускает `ci` на ветке PR выпуска
   через `workflow_dispatch`: результат проверок виден сразу. Но такой запуск к PR не привязан, ruleset его
   не засчитывает (проверено на 0.6.0, #97) — шаг 1 нужен. С приложением выпуска этот job не запускается.
4. Запасной путь для владельца: bypass в ruleset (*Merge without waiting for requirements to be
   met*). Использовать только когда проверки заведомо не могут появиться.

## Сторож выпуска

`release-watchdog.yml` (раз в день, как в bx-shef/b24-ui, #86) открывает issue «chore: выпуск ждёт», если PR выпуска
открыт дольше 14 дней (2 дней при открытом issue с меткой `severity:crash`) или тег выпуска есть, а версии
`@bxshefby/icons-json` в npm нет. Повторная находка — комментарий в том же issue. Скрипты —
`.github/scripts/watchdog-*.sh`, тест — `test/watchdog.test.mjs`. Ручной запуск с `max_open_days=0` проверяет путь отчёта.

## Настройки владельца (один раз)

| Где | Что |
| --- | --- |
| npmjs.com | Имён ещё нет в реестре, а Trusted Publisher настраивается только у существующего пакета. Для каждого из трёх пакетов один раз опубликовать заглушку (команды ниже). |
| npmjs.com → пакет → Settings → Trusted Publisher → GitHub Actions | Для **каждого** из трёх пакетов: Organization or user `bx-shef`, Repository `b24-icons`, Workflow filename `npm-publish.yml`, Environment name `npm-release`, **Allow npm publish — отметить**. |
| npmjs.com → пакет → Publishing access | *Require two-factor authentication and disallow tokens* — доверенной публикации не мешает. |
| GitHub → Settings → Environments | Создать `npm-release`; *Deployment branches and tags* → Selected: `main` и теги `v*`; без Required reviewers. |
| GitHub → Settings → Actions → General → Workflow permissions | *Allow GitHub Actions to create and approve pull requests* (иначе release-please не откроет PR). |
| GitHub → Settings → Secrets and variables → Actions → Variables | `NPM_RELEASE` = `true` — выключатель всей схемы. |
| github.com/organizations/bx-shef/settings/apps → New GitHub App | Приложение выпуска (#97), например `bx-shef-release`: Webhook — выключить; Repository permissions: **Contents — Read and write**, **Pull requests — Read and write**, **Issues — Read and write** (метки `autorelease:*`), остальное No access; *Only on this account*. Сгенерировать private key (.pem). Install App → Only select repositories → `b24-icons`. |
| GitHub → Settings → Secrets and variables → Actions | Variable `RELEASE_APP_CLIENT_ID` = Client ID приложения; Secret `RELEASE_APP_PRIVATE_KEY` = содержимое .pem. Без них всё работает через `GITHUB_TOKEN` и одобрение проверок кликом. Проверка: Actions → Release Please → Run workflow; PR выпуска (если есть изменения) — от `bx-shef-release[bot]`, проверки без *Approve and run*. |
| GitHub → Settings → Advanced Security | *Private vulnerability reporting* — Enable (на него ведёт `SECURITY.md`). |
| GitHub → Settings → Advanced Security | *Dependabot alerts* и *Dependabot security updates* — Enable; *Secret scanning* и *Push protection* — Enable; *Code scanning* → *Default setup* (CodeQL). |
| GitHub → Settings → Rules → Rulesets | `Protect main` на default-ветку: запрет удаления и force-push, PR с 0 одобрений, только squash, обязательные проверки `ci` и `title` со strict, bypass для роли Repository admin. |

Заглушки (из любой папки, под своим аккаунтом npm):

```bash
for p in icons-json icons-svg icons-migrate; do
  d=$(mktemp -d) && cd "$d" &&
  printf '{"name":"@bxshefby/%s","version":"0.0.0-reserve","description":"reserved, see https://github.com/bx-shef/b24-icons","license":"MIT"}\n' "$p" > package.json &&
  npm publish --access public --tag reserve &&
  npm deprecate "@bxshefby/$p@0.0.0-reserve" "placeholder, use a real version" && cd -
done
```

Старый пакет — пометить устаревшим:

```bash
npm deprecate @bxshefby/icons-vue "Use @bxshefby/icons-json (Iconify collection bx24): https://github.com/bx-shef/b24-icons"
```

## Первый выпуск — 0.1.0 (2026-11-28)

Как прошёл, чтобы следующий раз не наступить на то же:

1. **Версия.** Для самого первого выпуска release-please предложил `1.0.0` и не учёл
   `bump-minor-pre-major`. Исправлено настройкой `"initial-version": "0.1.0"` (PR #33); дальше версии
   растут как обычно (до 1.0 `feat` — минорная).
2. **Заглушки в npm.** После `npm publish` пакет виден в реестре только через несколько минут, поэтому
   `npm deprecate` сразу после публикации отвечает 404 — повторить позже. При входе через браузер
   (2FA) у пакетов дополнительно появилась версия `0.0.0-stage` — ни на что не влияет.
3. **Trusted Publisher.** Первая публикация упала на `npm publish`: `404 … you do not have permission`,
   хотя provenance уже был подписан. Причина — настройки Trusted Publisher пакета не совпадали с
   запуском (проверить: `bx-shef` / `b24-icons` / `npm-publish.yml` / `npm-release`, отмечено
   *Allow npm publish*). После правки — *Re-run failed jobs* у запуска «NPM publish»: сборка не
   повторяется, публикуется тот же tarball, опубликованное пропускается.
4. Итог: `@bxshefby/icons-json`, `@bxshefby/icons-svg`, `@bxshefby/icons-migrate` 0.1.0 с provenance,
   dist-tag `latest`.
