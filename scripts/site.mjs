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
if (SITE_URL) {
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
await fs.writeFile(resolve(OUT, 'llms.txt'), `# bx24 — иконки Битрикс24

> ${visible} иконок Битрикс24 как коллекция Iconify \`bx24\` (версия ${version}). Имя: \`i-bx24-<набор>-<имя>\` в Nuxt, Nuxt UI и b24-ui; \`bx24:<набор>-<имя>\` в @iconify/vue, @iconify/react и <iconify-icon>.

## Подключение

- npm: \`@bxshefby/icons-json\` (коллекция Iconify JSON и поиск \`createSearch\`), \`@bxshefby/icons-svg\` (файлы SVG), \`@bxshefby/icons-migrate\` (переход с \`@bitrix24/b24icons-vue\`)
- Nuxt: \`icon: { customCollections: [icons] }\` из \`@bxshefby/icons-json\`; b24-ui (\`@bxshefby/b24ui-nuxt\` 2.17+) — строки в пропах, коллекция подключена модулем
- Vue / React: \`addCollection(icons)\` из \`@iconify/vue\` / \`@iconify/react\`
- Переход со старой библиотеки: \`npx @bxshefby/icons-migrate src\` (отчёт), затем \`--write\`; README: https://github.com/bx-shef/b24-icons#readme

## Поиск иконки

- Каталог: ${base}/ ; все иконки списком: ${base}/icons/ ; для AI-агентов: ${base}/ai
- Страница иконки: ${base}/icons/<набор>-<имя> (SVG, варианты, примеры кода)
- MCP (поиск по-русски, по-английски и по старому имени компонента): https://b24-ui.bx-shef.by/mcp/ — инструменты \`b24-ui-search-icons\`, \`b24-ui-get-icon\`

## Данные

- Коллекция Iconify JSON: ${base}/data/icons.json
- Поисковый индекс (группы, ключевые слова ru/en, старые имена): ${base}/data/search.json
- Файл одной иконки: ${base}/svg/<набор>-<имя>.svg
- Исходники и лицензия MIT: https://github.com/bx-shef/b24-icons
`)

console.log(`✓ site-dist${SITE_URL ? ` (${SITE_URL})` : ''}`)
