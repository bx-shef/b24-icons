/**
 * Builds the public catalog (Nuxt app in site/, bx-shef/b24-icons#20) into site-dist/.
 * Run after `pnpm build`: node scripts/site.mjs
 *
 * 1. copies the collection into site/public/data (the page fetches it) and one file per icon
 *    into site/public/svg/<name>.svg (links, MCP previews);
 * 2. `nuxt generate` in site/;
 * 3. copies site/.output/public to site-dist/, adds sitemap.xml and robots.txt when SITE_URL is set.
 */
import fs from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { getIconData, iconToSVG, iconToHTML } from '@iconify/utils'
import { ROOT } from './lib/config.mjs'

const SITE = resolve(ROOT, 'site')
const OUT = resolve(ROOT, 'site-dist')
const JSON_PKG = resolve(ROOT, 'packages/icons-json')
/**
 * Site address from SITE_URL (repository variable SITE_URL or secret DOCS_SITE_URL, as in b24-js-sdk).
 * Lenient: `b24-icons.bx-shef.by`, `https://b24-icons.bx-shef.by/` and the like all work; an address
 * that cannot be parsed is ignored with a warning (no canonical, sitemap, robots) instead of failing the image.
 */
function siteUrl(raw) {
  const value = String(raw || '').trim()
  if (!value) return ''
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol')
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '')
  } catch {
    console.warn('⚠ SITE_URL is not a valid address, building without canonical/sitemap/robots')
    return ''
  }
}
const SITE_URL = siteUrl(process.env.SITE_URL)
// Сборка для публикации (SITE_STRICT=1, задаёт site-image.yml при выкладке) без адреса — ошибка, а не тихий
// сайт без canonical, sitemap и robots (bx-shef/b24-icons#46). Локально и на PR адрес не обязателен.
if (process.env.SITE_STRICT === '1' && !SITE_URL) {
  console.error('✗ SITE_STRICT=1: SITE_URL (переменная SITE_URL или секрет DOCS_SITE_URL) пуст или не разобран')
  process.exit(1)
}

// 1. data
const data = resolve(SITE, 'public/data')
const svgDir = resolve(SITE, 'public/svg')
await fs.rm(data, { recursive: true, force: true })
await fs.rm(svgDir, { recursive: true, force: true })
await fs.mkdir(data, { recursive: true })
await fs.mkdir(svgDir, { recursive: true })
for (const file of ['icons.json', 'search.json', 'metadata.json', 'info.json']) {
  await fs.copyFile(resolve(JSON_PKG, file), resolve(data, file))
}
const icons = JSON.parse(await fs.readFile(resolve(JSON_PKG, 'icons.json'), 'utf8'))
for (const name of Object.keys(icons.icons)) {
  // реальный размер; xmlns iconToHTML добавляет сам — второй делает файл невалидным XML
  const r = iconToSVG(getIconData(icons, name), { height: 'auto' })
  await fs.writeFile(resolve(svgDir, `${name}.svg`), iconToHTML(r.body, r.attributes) + '\n')
}

// 2. nuxt generate
execFileSync('pnpm', ['--dir', SITE, 'exec', 'nuxt', 'generate'], {
  stdio: 'inherit',
  env: { ...process.env, SITE_URL, NUXT_TELEMETRY_DISABLED: '1' }
})

// 3. output
await fs.rm(OUT, { recursive: true, force: true })
await fs.cp(resolve(SITE, '.output/public'), OUT, { recursive: true })
// картинка для соцсетей (og:image, #110) — обложка README
await fs.copyFile(resolve(ROOT, 'docs/og-image.png'), resolve(OUT, 'og-image.png'))
// лицензия и атрибуция рядом с раздаваемыми SVG и данными, а не только ссылкой на GitHub (#114)
for (const file of ['LICENSE', 'NOTICE']) await fs.copyFile(resolve(ROOT, file), resolve(OUT, `${file}.txt`))
// Что выложено: версия коллекции и коммит сборки (SITE_REVISION из site-image.yml), без даты — сборка повторяема (#114)
{
  const collection = JSON.parse(await fs.readFile(resolve(ROOT, 'packages/icons-json/package.json'), 'utf8')).version
  const revision = /^[0-9a-f]{7,40}$/.test(process.env.SITE_REVISION || '') ? process.env.SITE_REVISION : null
  await fs.writeFile(resolve(OUT, 'version.json'), JSON.stringify({ collection, revision }) + '\n')
}
if (SITE_URL) {
  // lastmod не пишем (#110): все страницы собираются разом из одной версии коллекции, дата была бы
  // у всех одинаковой и менялась бы при любой выкладке — поисковикам это не сигнал.
  // главная и страница каждой видимой иконки (/icons/<имя>, bx-shef/b24-icons#20)
  const pages = ['/', '/icons/', '/ai', ...Object.keys(icons.icons).filter(n => !icons.icons[n].hidden).map(n => `/icons/${n}`)]
  const urls = pages.map(p => `<url><loc>${SITE_URL}${p}</loc></url>`).join('\n')
  await fs.writeFile(resolve(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  await fs.writeFile(resolve(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
}
// llms.txt (https://llmstxt.org): коротко для агентов — что это, как подключить, где данные. Тысячи SVG не дублируем.
const version = JSON.parse(await fs.readFile(resolve(JSON_PKG, 'package.json'), 'utf8')).version
const base = SITE_URL || ''
const visible = Object.keys(icons.icons).filter(n => !icons.icons[n].hidden).length
const hiddenCount = Object.keys(icons.icons).length - visible
const llms = `# bx24 — иконки Битрикс24

> ${visible} иконок Битрикс24 как коллекция Iconify \`bx24\` (версия ${version}). Имя: \`i-bx24-<набор>-<имя>\` в Nuxt, Nuxt UI и b24-ui; \`bx24:<набор>-<имя>\` в @iconify/vue, @iconify/react и <iconify-icon>.
${hiddenCount ? `\n${hiddenCount} скрытых иконок есть в пакете и в ${base}/svg/ только для старых имён: в поиске, каталоге и этом файле их нет.\n` : ''}
## Подключение

- npm: \`@bxshefby/icons-json\` (коллекция Iconify JSON и поиск \`createSearch\`), \`@bxshefby/icons-svg\` (файлы SVG), \`@bxshefby/icons-migrate\` (переход с \`@bitrix24/b24icons-vue\`)
- Nuxt: \`icon: { customCollections: [icons] }\` из \`@bxshefby/icons-json\`; b24-ui (\`@bxshefby/b24ui-nuxt\` 2.17+) — строки в пропах, коллекция подключена модулем
- Vue / React: \`addCollection(icons)\` из \`@iconify/vue\` / \`@iconify/react\`
- Переход со старой библиотеки: \`npx @bxshefby/icons-migrate src\` (отчёт), затем \`--write\`; README: https://github.com/bx-shef/b24-icons#readme

## Поиск иконки

- Каталог: ${base}/ ; все иконки списком: ${base}/icons/ ; для AI-агентов: ${base}/ai (Markdown: ${base}/raw/ai.md)
- Полный текст со всеми иконками: ${base}/llms-full.txt
- Создать приложение с AI (b24-ui, JS SDK и иконки вместе): https://b24-ui.bx-shef.by/vibecoding/
- Страница иконки: ${base}/icons/<набор>-<имя> (SVG, варианты, примеры кода)
- MCP (поиск по-русски, по-английски и по старому имени компонента): https://b24-ui.bx-shef.by/mcp/ — инструменты \`b24-ui-search-icons\`, \`b24-ui-get-icon\`

## Данные

- Коллекция Iconify JSON: ${base}/data/icons.json
- Поисковый индекс (группы, ключевые слова ru/en, старые имена): ${base}/data/search.json
- Файл одной иконки: ${base}/svg/<набор>-<имя>.svg
- Исходники и лицензия MIT: https://github.com/bx-shef/b24-icons
`
await fs.writeFile(resolve(OUT, 'llms.txt'), llms)

// llms-full.txt — индекс и все видимые иконки одним текстом: имя, варианты, ключевые слова, старые компоненты
// (контракт сайтов семейства, bx-shef/b24-ui#193). Группы — те же, что у поиска (search.json).
const search = JSON.parse(await fs.readFile(resolve(JSON_PKG, 'search.json'), 'utf8'))
const groupLines = search.groups
  .map((g) => {
    const shown = g.variants.filter(v => icons.icons[v.name] && !icons.icons[v.name].hidden)
    if (!shown.length) return ''
    const [main, ...rest] = shown.map(v => `i-bx24-${v.name}`)
    const parts = [`- \`${main}\``]
    if (rest.length) parts.push(`варианты: ${rest.map(n => `\`${n}\``).join(', ')}`)
    if (g.keywords?.length) parts.push(`ключевые слова: ${g.keywords.join(', ')}`)
    if (g.themes?.length) parts.push(`темы: ${g.themes.join(', ')}`)
    if (g.legacy?.length) parts.push(`было: ${g.legacy.map(l => l.split('/')[1]).filter((v, i, a) => a.indexOf(v) === i).join(', ')}`)
    return parts.join(' — ')
  })
  .filter(Boolean)
await fs.writeFile(resolve(OUT, 'llms-full.txt'), `${llms}
## Все иконки (${groupLines.length} групп)

Группа — один рисунок в разных стилях и размерах. Первое имя — основное; страница: ${base}/icons/<имя без i-bx24->.

${groupLines.join('\n')}
`)

// Markdown страниц для агентов (/raw/…md, как у b24-ui и b24-js-sdk): главная — индекс, «Для AI» — пути и рецепты.
// Текст «Для AI» держать в согласии с site/app/pages/ai.vue.
await fs.mkdir(resolve(OUT, 'raw'), { recursive: true })
await fs.writeFile(resolve(OUT, 'raw/index.md'), llms)
await fs.writeFile(resolve(OUT, 'raw/ai.md'), `# Иконки bx24 для AI-агентов

> ${visible} иконок коллекции \`bx24\` (версия ${version}). Имя — \`i-bx24-<набор>-<имя>\` в Nuxt и b24-ui, \`bx24:<набор>-<имя>\` в Iconify. Имена не придумывайте: ищите через MCP или в каталоге ${base}/.

## Три пути

- Задать вопрос: чат документации b24-ui — https://b24-ui.bx-shef.by/ (кнопка «Спросить AI»)
- Подключить агента: MCP, навыки и llms.txt — разделы ниже
- Создать приложение с AI: https://b24-ui.bx-shef.by/vibecoding/

## MCP

MCP-сервер b24-ui ищет иконки по-русски, по-английски и по старому имени компонента, отдаёт SVG и примеры кода. Своего MCP у каталога нет.

\`\`\`bash
claude mcp add --transport http b24-ui https://b24-ui.bx-shef.by/mcp/
\`\`\`

Инструменты: \`b24-ui-search-icons\`, \`b24-ui-get-icon\`; в ответе \`collectionVersion\`. Другие клиенты: https://b24-ui.bx-shef.by/docs/getting-started/ai/mcp/

## Skills

\`\`\`bash
npx skills add bx-shef/b24-ui
\`\`\`

Навык \`b24-ui-nuxt\` — интерфейс на b24-ui, иконки bx24 через MCP. Навык \`bx24-icons-migration\` — в пакете \`@bxshefby/icons-migrate\`. Подробно: https://b24-ui.bx-shef.by/docs/getting-started/ai/skills/

## llms.txt и данные

- ${base}/llms.txt — справка (индекс); ${base}/llms-full.txt — справка и все иконки
- ${base}/data/search.json — поиск: группы, ключевые слова ru/en, старые имена
- ${base}/data/icons.json — коллекция Iconify JSON
- ${base}/svg/<имя>.svg — файл одной иконки

## Переход со старой библиотеки

\`\`\`bash
npx @bxshefby/icons-migrate src            # отчёт
npx @bxshefby/icons-migrate src --write    # применить
\`\`\`

Для проектов на b24-ui — с \`@bxshefby/b24ui-nuxt\` 2.17.0 и новее. Навык: \`npx skills add bx-shef/b24-icons --skill bx24-icons-migration\` или \`node_modules/@bxshefby/icons-migrate/skills/bx24-icons-migration/SKILL.md\`.

## Справочник

- b24-ui 2.17+: \`<B24Button icon="i-bx24-outline-check-l" />\`, \`<B24Icon name="i-bx24-outline-check-l" />\` — коллекция подключена модулем
- Nuxt, Nuxt UI: \`icon: { customCollections: [bx24] }\` из \`@bxshefby/icons-json\`, \`<UIcon name="i-bx24-outline-check-l" />\`
- Vue / React: \`addCollection(bx24)\` из \`@iconify/vue\` / \`@iconify/react\`, \`<Icon icon="bx24:outline-check-l" />\`
`)

console.log(`✓ site-dist${SITE_URL ? ` (${SITE_URL})` : ''}`)
