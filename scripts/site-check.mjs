#!/usr/bin/env node
/**
 * Проверка каталога по профилю Icons (bx-shef/b24-icons#72, уточнение владельца 01.12.2026).
 *
 * Каталог — структурированные данные, не документация: проверяем то, чем пользуются люди и агенты,
 * по-настоящему (разбираем JSON, сверяем имена и версии, ходим по ссылкам), а не наличие одинаковых строк.
 * Браузерную часть (шапка, меню, клавиатура, ширины и темы) проверяет общий контракт сайтов в b24-ui:
 * `test/smoke/site-contract.mjs --site icons`.
 *
 *   node scripts/site-check.mjs --url http://127.0.0.1:8080 [--origin https://b24-icons.bx-shef.by] [--version 0.5.0]
 *
 * --url      где открыт сайт (образ в CI или прод);
 * --origin   адрес в canonical и sitemap; по умолчанию origin из --url; пусто (--origin '') — сборка без SITE_URL;
 * --version  ожидаемая версия коллекции (в CI — из packages/icons-json/package.json); без неё — версии сверяются
 *            между собой: данные, главная, llms.txt.
 * --mcp      адрес MCP b24-ui (ночью по проду): версия коллекции в MCP = версия каталога, SVG выборки совпадает,
 *            скрытые иконки поиск не находит, а get-icon отдаёт с пометкой hidden (#111).
 *
 * Скрытые иконки (data/catalog.json, hidden) — осознанное исключение: они есть в пакете и в /svg/ для старых имён,
 * но не в поиске, llms.txt, llms-full.txt, sitemap и каталоге.
 * Без зависимостей: Node 20+ (fetch). Хоть одна ошибка — код выхода 1.
 */
import { parseArgs } from 'node:util'

const { values: args } = parseArgs({
  options: {
    url: { type: 'string' },
    origin: { type: 'string' },
    version: { type: 'string' },
    mcp: { type: 'string' }
  }
})
if (!args.url) {
  console.error('usage: node scripts/site-check.mjs --url <адрес> [--origin <адрес>] [--version <x.y.z>]')
  process.exit(2)
}
// Как scripts/site.mjs: адрес (секрет сайта) может быть без схемы — b24-icons.bx-shef.by → https://
const withScheme = value => new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`)
const base = withScheme(args.url.trim()).href.replace(/\/+$/, '')
const rawOrigin = (args.origin ?? base).trim()
const origin = rawOrigin ? withScheme(rawOrigin).origin : ''

/** Общие адреса семейства: AI-сценарий и MCP живут в b24-ui, у каталога своих нет. */
const VIBECODING = 'https://b24-ui.bx-shef.by/vibecoding/'
const MCP = 'https://b24-ui.bx-shef.by/mcp/'
/** Иконки, по которым проверяем страницы и файлы: частые задачи интерфейса и файл с цветом. */
const SAMPLE = ['outline-check-l', 'main-search-2', 'outline-trashcan', 'file-type-pdf']
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

const failures = []
/** Текст извне (ответы MCP, заголовки) — в одну строку, без управляющих символов и команд раннера `::`. */
const clean = s => String(s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/::/g, ': :').slice(0, 200)
function check(name, ok, detail = '') {
  console.log(`${ok ? '  ok ' : ' FAIL'}  ${name}${!ok && detail ? `\n        ${clean(detail)}` : ''}`)
  if (!ok) failures.push(name)
  return ok
}
function step(title) {
  console.log(`\n${title}`)
}
const TIMEOUT = 20000
async function get(path) {
  try {
    const res = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT) })
    return { status: res.status, type: res.headers.get('content-type') ?? '', text: await res.text() }
  } catch (e) {
    return { status: 0, type: '', text: '', error: e.message }
  }
}
const canonicals = html => [...html.matchAll(/<link[^>]+rel="canonical"[^>]*>/g)].map(m => m[0].match(/href="([^"]+)"/)?.[1])
const hrefs = html => [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'))
/** Абсолютные адреса в тексте (HTML, Markdown) — сверка ссылок целиком, а не подстрокой. */
const urls = text => new Set([...(text.match(/https?:\/\/[^\s"'<>()`\]]+/g) ?? []), ...hrefs(text)].map(u => u.replace(/&amp;/g, '&').replace(/[.,;:]+$/, '')))

// ── Данные: схема, имена, связи ────────────────────────────────────────────
step('данные каталога')
const icons = await get('/data/icons.json')
let collection = null
try { collection = JSON.parse(icons.text) } catch {}
check('/data/icons.json — 200, JSON', icons.status === 200 && /json/.test(icons.type) && !!collection, `${icons.status} ${icons.type}`)
const all = collection?.icons ?? {}
const visible = Object.keys(all).filter(n => !all[n].hidden)
check('icons.json — коллекция Iconify bx24', collection?.prefix === 'bx24' && visible.length > 1000, `prefix ${collection?.prefix}, видимых ${visible.length}`)
const badBody = Object.entries(all).filter(([, i]) => typeof i.body !== 'string' || !i.body.includes('<')).map(([n]) => n)
check('у каждой иконки есть body', badBody.length === 0, badBody.slice(0, 5).join(', '))
const badName = Object.keys(all).filter(n => !NAME.test(n))
check('имена: строчные латиница, цифры, одиночные дефисы', badName.length === 0, badName.slice(0, 5).join(', '))
const aliases = collection?.aliases ?? {}
const badAlias = Object.entries(aliases).filter(([, a]) => !all[a.parent]).map(([n]) => n)
check('алиасы старых имён ведут на существующие иконки', badAlias.length === 0, badAlias.slice(0, 5).join(', '))

const search = await get('/data/search.json')
let index = null
try { index = JSON.parse(search.text) } catch {}
check('/data/search.json — 200, JSON', search.status === 200 && !!index, `${search.status} ${search.type}`)
const groups = Array.isArray(index?.groups) ? index.groups : []
check('search.json — prefix bx24, версия, группы', index?.prefix === 'bx24' && /^\d+\.\d+\.\d+/.test(index?.version ?? '') && groups.length > 500,
  `prefix ${index?.prefix}, версия ${index?.version}, групп ${groups.length}`)
const badGroup = groups.filter(g => typeof g.base !== 'string' || !Array.isArray(g.variants) || !g.variants.length
  || !Array.isArray(g.keywords) || !Array.isArray(g.themes) || !Array.isArray(g.legacy)
  || g.variants.some(v => typeof v.name !== 'string' || typeof v.set !== 'string' || typeof v.size !== 'string')).map(g => g.base)
check('группы поиска — схема { base, variants[{ name, set, size }], keywords, themes, legacy }', badGroup.length === 0, badGroup.slice(0, 5).join(', '))
const missing = groups.flatMap(g => g.variants.map(v => v.name)).filter(n => !all[n])
check('каждый вариант поиска есть в коллекции', missing.length === 0, missing.slice(0, 5).join(', '))
const inSearch = new Set(groups.flatMap(g => g.variants.map(v => v.name)))
const notFound = visible.filter(n => !inSearch.has(n))
check('каждую видимую иконку можно найти', notFound.length === 0, `${notFound.length}: ${notFound.slice(0, 5).join(', ')}`)
const hiddenNames = Object.keys(all).filter(n => all[n].hidden)
const hiddenFound = hiddenNames.filter(n => inSearch.has(n))
check(`скрытых иконок (${hiddenNames.length}) нет в поиске`, hiddenFound.length === 0, hiddenFound.slice(0, 5).join(', '))
const withKeywords = groups.filter(g => g.keywords.length).length
check('ключевые слова у большинства групп (≥ 90 %)', withKeywords >= groups.length * 0.9, `${withKeywords} из ${groups.length}`)
const version = index?.version ?? ''
if (args.version) check(`версия данных = ${args.version}`, version === args.version, `в search.json ${version}`)

// ── HTML: главная, список, страницы иконок, «Для AI», 404 ──────────────────
step('страницы')
const metas = (html, key) => [...html.matchAll(/<meta[^>]+(?:property|name)="([^"]+)"[^>]*>/g)]
  .filter(m => m[1] === key).map(m => m[0].match(/content="([^"]*)"/)?.[1])
const ogTitles = new Map()
const pageCanonical = (path, html, label) => {
  const c = canonicals(html)
  // свои og:title и og:url у каждой страницы, картинка и карточка для соцсетей (#110)
  const title = metas(html, 'og:title')
  check(`${label}: один og:title, свой у страницы`, title.length === 1 && !ogTitles.has(title[0]), title.join(' | ') || 'нет')
  ogTitles.set(title[0], label)
  if (!origin) return check(`${label}: canonical нет (сборка без SITE_URL)`, c.length === 0, c.join(' '))
  const og = metas(html, 'og:url')
  check(`${label}: og:url = canonical`, og.length === 1 && og[0] === `${origin}${path}`, og.join(' ') || 'нет')
  check(`${label}: og:image ${origin}/og-image.png и twitter:card`, metas(html, 'og:image')[0] === `${origin}/og-image.png`
    && metas(html, 'twitter:card')[0] === 'summary_large_image')
  return check(`${label}: один canonical ${origin}${path}`, c.length === 1 && c[0] === `${origin}${path}`, c.join(' ') || 'нет')
}
const home = await get('/')
check('/ — 200, HTML', home.status === 200 && /text\/html/.test(home.type), `${home.status} ${home.type}`)
pageCanonical('/', home.text, '/')
check('/: один h1', (home.text.match(/<h1[\s>]/g) ?? []).length === 1)
check(`/: версия ${version} на странице (без JS)`, !!version && home.text.includes(`v${version}`))
check(`/: число иконок ${visible.length} в HTML (без JS)`, home.text.includes(String(visible.length)))
check(`/: «Создать приложение с AI» → ${VIBECODING}`, urls(home.text).has(VIBECODING))
check('/: поле поиска каталога с доступным именем', /<input[^>]+aria-label="Поиск иконок"/.test(home.text))
check('/: Markdown страницы для агентов (rel=alternate)', /rel="alternate"[^>]+text\/markdown/.test(home.text))
// структурированные данные и значки сайта (#114)
const ld = [...home.text.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => {
  try { const j = JSON.parse(m[1]); return j['@graph'] ?? [j] } catch { return [{ '@type': 'ОШИБКА JSON' }] }
})
const ldTypes = ld.map(n => n?.['@type'])
if (origin) {
  const ws = ld.find(n => n?.['@type'] === 'WebSite')
  check('/: JSON-LD — WebSite с поиском и Organization', ws?.url === `${origin}/` && ws?.potentialAction?.target?.urlTemplate === `${origin}/?q={search_term_string}`
    && ldTypes.includes('Organization') && !ldTypes.includes('ОШИБКА JSON'), ldTypes.join(', ') || 'нет')
} else check('/: JSON-LD нет (сборка без SITE_URL)', ld.length === 0, ldTypes.join(', '))
check('/: значки — favicon.ico, SVG, PNG 32, apple-touch-icon', ['/favicon.ico', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png'].every(h => hrefs(home.text).includes(h)))

const list = await get('/icons/')
check('/icons/ — 200', list.status === 200, `${list.status}`)
pageCanonical('/icons/', list.text, '/icons/')
const listed = new Set(hrefs(list.text).filter(h => h.startsWith('/icons/') && h.length > 7).map(h => h.slice(7)))
const unlisted = visible.filter(n => !listed.has(n))
check('/icons/: ссылки на все видимые иконки', unlisted.length === 0, `нет ${unlisted.length}: ${unlisted.slice(0, 5).join(', ')}`)

for (const name of SAMPLE.filter(n => all[n] && !all[n].hidden)) {
  const page = await get(`/icons/${name}`)
  check(`/icons/${name} — 200`, page.status === 200, `${page.status}`)
  pageCanonical(`/icons/${name}`, page.text, `/icons/${name}`)
  check(`/icons/${name}: имя i-bx24-${name} и SVG в HTML`, page.text.includes(`i-bx24-${name}`) && /<svg[\s>]/.test(page.text))
  const svg = await get(`/svg/${name}.svg`)
  check(`/svg/${name}.svg — image/svg+xml, без скриптов`, svg.status === 200 && /image\/svg\+xml/.test(svg.type)
    && svg.text.startsWith('<svg') && !/<script|\son\w+=|javascript:/i.test(svg.text), `${svg.status} ${svg.type}`)
}
const hidden = Object.keys(all).find(n => all[n].hidden)
if (hidden) {
  const page = await get(`/icons/${hidden}`)
  check(`скрытая иконка ${hidden} — без страницы (404)`, page.status === 404, `${page.status}`)
}

const ai = await get('/ai')
check('/ai — 200', ai.status === 200, `${ai.status}`)
pageCanonical('/ai', ai.text, '/ai')
const aiLinks = hrefs(ai.text)
check('/ai: MCP b24-ui, навыки и «Создать приложение»', urls(ai.text).has(MCP) && aiLinks.some(h => h.includes('/docs/getting-started/ai/skills/'))
  && urls(ai.text).has(VIBECODING))

const migration = await get('/migration')
check('/migration — 200, руководство с командами codemod', migration.status === 200
  && migration.text.includes('npx @bxshefby/icons-migrate src'), `${migration.status}`)
pageCanonical('/migration', migration.text, '/migration')
check('главная ссылается на руководство', hrefs(home.text).includes('/migration'))
check('/ai#migrate ведёт к руководству', /id="migrate"/.test(ai.text) && aiLinks.includes('/migration'))

// файл /svg/<имя>.svg у каждой иконки коллекции, скрытые тоже: на них ссылается MCP (preview)
const svgMissing = []
const names = Object.keys(all)
for (let i = 0; i < names.length; i += 16) {
  await Promise.all(names.slice(i, i + 16).map(async n => {
    const head = () => fetch(`${base}/svg/${n}.svg`, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT) }).catch(() => null)
    let r = await head()
    // 429/503 от прокси и сбой сети — не «нет файла»: один повтор с паузой
    if (!r || r.status === 429 || r.status === 503) { await new Promise(z => setTimeout(z, 2000)); r = await head() }
    if (r?.status !== 200) svgMissing.push(`${n} ${r?.status ?? 'сеть'}`)
  }))
}
check(`/svg/: файл у каждой из ${names.length} иконок`, names.length > 0 && svgMissing.length === 0, `нет ${svgMissing.length}: ${svgMissing.slice(0, 3).join(', ')}`)

const ogImage = await get('/og-image.png')
check('/og-image.png — 200, image/png', ogImage.status === 200 && /image\/png/.test(ogImage.type), `${ogImage.status}`)
for (const [path, type] of [['/favicon.ico', /image\/(x-icon|vnd\.microsoft\.icon)/], ['/favicon.svg', /image\/svg\+xml/], ['/favicon-32.png', /image\/png/], ['/apple-touch-icon.png', /image\/png/]]) {
  const r = await get(path)
  check(`${path} — 200, ${type.source.replace(/\\/g, '')}`, r.status === 200 && type.test(r.type), `${r.status} ${r.type}`)
}
// что выложено: версия коллекции = данные каталога; коммит — при сборке образа (#114)
const ver = await get('/version.json')
let deployed = null
try { deployed = JSON.parse(ver.text) } catch {}
check(`/version.json — коллекция ${version}`, ver.status === 200 && deployed?.collection === version
  && (deployed.revision === null || /^[0-9a-f]{7,40}$/.test(deployed.revision)), `${ver.status} ${clean(ver.text.slice(0, 120))}`)

const nope = await get('/nope-not-an-icon')
check('неизвестный адрес — 404 страницей каталога', nope.status === 404 && /text\/html/.test(nope.type) && nope.text.includes('bx24'), `${nope.status} ${nope.type}`)

// ── Для агентов и поисковиков ──────────────────────────────────────────────
step('llms.txt, sitemap, robots')
const llms = await get('/llms.txt')
check('/llms.txt — 200, text/plain; charset=utf-8', llms.status === 200 && /text\/plain/.test(llms.type) && /utf-8/i.test(llms.type), `${llms.status} ${llms.type}`)
check('llms.txt — компактный индекс Markdown (< 8 КБ, заголовок #)', /^# /.test(llms.text) && Buffer.byteLength(llms.text) < 8192, `${Buffer.byteLength(llms.text)} байт`)
check(`llms.txt — версия ${version}, MCP, данные и «Создать приложение»`, llms.text.includes(version) && urls(llms.text).has(MCP)
  && llms.text.includes('/data/search.json') && urls(llms.text).has(VIBECODING))
check(`llms.txt — ${visible.length} иконок и ${hiddenNames.length} скрытых названы`, new RegExp(`(?<!\\d)${visible.length} иконок`).test(llms.text)
  && (!hiddenNames.length || new RegExp(`(?<!\\d)${hiddenNames.length} скрыт`).test(llms.text)))
// Сверяем адрес целиком, включая домен, а без SITE_URL — от корня сайта.
// Выше проверены HTTP 200 для всех файлов и image/svg+xml для примеров SAMPLE.
const svgLinks = llms.text.split(/\s+/).filter(word => word.includes('/svg/') && !word.startsWith('`/svg/<'))
check('llms.txt — ссылки на существующие SVG вместо каталога /svg/', svgLinks.length > 0
  && svgLinks.every(link => visible.some(name => link === `${origin}/svg/${name}.svg`)), svgLinks.join(', '))
const full = await get('/llms-full.txt')
if (check('/llms-full.txt — 200, text/plain', full.status === 200 && /text\/plain/.test(full.type), `${full.status} ${full.type}`)) {
  // строка группы: «- `i-bx24-<основная>` — варианты: `i-bx24-…`, … — ключевые слова: …»
  const listed = new Set(full.text.split('\n').filter(l => l.startsWith('- `i-bx24-'))
    .flatMap(l => [...l.matchAll(/`i-bx24-([a-z0-9-]+)`/g)].map(m => m[1])))
  const absent = visible.filter(n => !listed.has(n))
  const extra = [...listed].filter(n => !all[n] || all[n].hidden)
  check(`llms-full.txt — ровно ${visible.length} видимых иконок`, absent.length === 0 && extra.length === 0,
    `нет ${absent.length}: ${absent.slice(0, 3).join(', ')}; лишних ${extra.length}: ${extra.slice(0, 3).join(', ')}`)
}

if (origin) {
  const sitemap = await get('/sitemap.xml')
  const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  check('/sitemap.xml — 200', sitemap.status === 200 && locs.length > 0, `${sitemap.status}, <loc>: ${locs.length}`)
  const need = [`${origin}/`, `${origin}/icons/`, `${origin}/ai`, `${origin}/migration`, ...visible.map(n => `${origin}/icons/${n}`)]
  const set = new Set(locs)
  const absent = need.filter(u => !set.has(u))
  check('sitemap: главная, /icons/, /ai, /migration и все видимые иконки', absent.length === 0, `нет ${absent.length}: ${absent.slice(0, 3).join(' ')}`)
  const foreign = locs.filter(u => !u.startsWith(`${origin}/`))
  const hiddenIn = locs.filter(u => { const n = u.split('/icons/')[1]; return n && all[n]?.hidden })
  check(`sitemap: только ${origin}, без скрытых иконок`, foreign.length === 0 && hiddenIn.length === 0, [...foreign, ...hiddenIn].slice(0, 3).join(' '))
  const robots = await get('/robots.txt')
  check('/robots.txt — User-agent и Sitemap', robots.status === 200 && /^User-agent:/m.test(robots.text) && robots.text.includes(`Sitemap: ${origin}/sitemap.xml`), `${robots.status}`)
}

// ── Сжатие: CSS блокирует отрисовку, данные и sitemap — самые тяжёлые файлы (приёмка 07.12, #99) ─────
step('сжатие')
const css = home.text.match(/\/_nuxt\/entry\.[\w-]+\.css/)?.[0]
check('на главной найден entry.css для проверки сжатия', !!css)
for (const path of [css, '/data/icons.json', '/data/search.json', origin && '/sitemap.xml'].filter(Boolean)) {
  const label = `${path} — сжат (gzip)`
  try {
    const res = await fetch(base + path, {
      method: 'HEAD', headers: { 'Accept-Encoding': 'gzip' },
      redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT)
    })
    const enc = res.headers.get('content-encoding') ?? ''
    check(label, res.status === 200 && enc.toLowerCase() === 'gzip', `${res.status} ${enc || 'без сжатия'}`)
  } catch (e) {
    check(label, false, e.message)
  }
}

// ── MCP b24-ui: те же данные, что в каталоге (#111) ─────────────────────────
// Сразу после выпуска MCP может отставать: b24-ui подтягивает коллекцию своим выпуском. Отставание до LAG_HOURS
// от публикации версии в npm — не ошибка; дольше — FAIL («MCP не отстаёт», bx-shef/b24-ui#300).
const LAG_HOURS = 48
if (args.mcp) {
  step(`MCP ${args.mcp}`)
  let id = 1
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const call = async (name, args_) => {
    const reqId = id++
    for (let attempt = 1; attempt <= 3; attempt++) {
      let res = null, text = ''
      try {
        res = await fetch(args.mcp, {
          method: 'POST',
          signal: AbortSignal.timeout(15000),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
          body: JSON.stringify({ jsonrpc: '2.0', id: reqId, method: 'tools/call', params: { name, arguments: args_ } })
        })
        text = await res.text()
      } catch (e) {
        if (attempt === 3) return { error: `сеть: ${e.message}` }
        await sleep(2000 * attempt)
        continue
      }
      // повторяем только 429 и 5xx; 4xx — ошибка запроса, повтор не поможет
      if (res.status === 429 || res.status >= 500) {
        if (attempt === 3) return { error: `HTTP ${res.status}` }
        await sleep(Math.min(10, Number(res.headers.get('retry-after')) || 2 * attempt) * 1000)
        continue
      }
      if (res.status !== 200) return { error: `HTTP ${res.status}` }
      try {
        // JSON или SSE: в SSE берём событие с ответом на наш id, а не уведомление
        const msgs = text.trimStart().startsWith('{') ? [text]
          : text.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5))
        const j = msgs.map(m => JSON.parse(m)).find(m => m?.id === reqId)
        if (!j) return { error: 'нет ответа с нужным id' }
        if (j.error) return { error: j.error.message ?? 'ошибка JSON-RPC' }
        if (j.result?.isError) return { error: j.result.content?.[0]?.text ?? 'ошибка инструмента' }
        const out = j.result?.structuredContent ?? JSON.parse(j.result?.content?.[0]?.text ?? 'null')
        return out && typeof out === 'object' ? out : { error: 'ответ не объект' }
      } catch {
        return { error: `ответ не JSON: ${text.slice(0, 120)}` }
      }
    }
  }
  const probe = await call('b24-ui-search-icons', { query: 'check' })
  if (check('MCP отвечает (search-icons)', !probe.error && Array.isArray(probe.icons) && probe.icons.length > 0, probe.error ?? 'пустой ответ')) {
    const mcpVersion = String(probe.collectionVersion ?? '')
    if (mcpVersion === version) check(`MCP: версия коллекции ${version}`, true)
    else {
      let hours = Infinity
      try {
        const reg = await fetch('https://registry.npmjs.org/@bxshefby/icons-json', { signal: AbortSignal.timeout(TIMEOUT) }).then(r => r.json())
        const at = Date.parse(reg.time?.[version])
        if (at) hours = (Date.now() - at) / 3.6e6
      } catch {}
      const ok = hours < LAG_HOURS
      check(`MCP: версия коллекции ${version}${ok ? ` (в MCP ${clean(mcpVersion)}: отставание ${Math.round(hours)} ч, допуск ${LAG_HOURS} ч)` : ''}`, ok,
        `в MCP ${mcpVersion}; ${version} вышла в npm ${Number.isFinite(hours) ? `${Math.round(hours)} ч назад` : '— время неизвестно'}`)
    }
    // SVG выборки и одной скрытой иконки — тот же body, что в каталоге
    const pick = [...SAMPLE, ...visible.filter((_, i) => i % 200 === 0), ...hiddenNames.slice(0, 1)].filter(n => all[n])
    const bad = []
    const svgs = {}
    for (const n of pick) {
      const r = await call('b24-ui-get-icon', { name: n })
      svgs[n] = r
      const body = typeof r.svg === 'string' ? r.svg.trim().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') : null
      if (body !== all[n].body) bad.push(`${n}: ${r.error ?? 'SVG другой'}`)
    }
    check(`MCP get-icon: SVG ${pick.length} иконок = каталог`, pick.length > 0 && bad.length === 0, bad.slice(0, 3).join('; '))
    if (hiddenNames.length) {
      const h = hiddenNames[0]
      check(`MCP get-icon ${h}: отдаёт с пометкой hidden`, svgs[h]?.hidden === true, svgs[h]?.error ?? `hidden ${svgs[h]?.hidden}`)
      // поиск по полному имени и по словам имени: скрытая не должна найтись ни так, ни так
      const leaked = [], errors = []
      const bare = s => String(s).replace(/^i-bx24-/, '').replace(/^bx24:/, '')
      for (const n of hiddenNames) {
        for (const query of [n, n.replace(/^[a-z]+-/, '').replace(/-/g, ' ')]) {
          const s = await call('b24-ui-search-icons', { query })
          if (s.error || !Array.isArray(s.icons)) { errors.push(`${query}: ${s.error ?? 'нет icons'}`); continue }
          for (const i of s.icons) if (all[bare(i?.name)]?.hidden) leaked.push(bare(i.name))
        }
      }
      check(`MCP search-icons: ${hiddenNames.length} скрытых не находятся`, leaked.length === 0 && errors.length === 0,
        [...new Set(leaked)].slice(0, 3).join(', ') || errors.slice(0, 2).join('; '))
    }
  }
}

console.log()
if (failures.length) {
  console.log(`icons: FAIL ${failures.length}`)
  process.exit(1)
}
console.log('icons: профиль выполнен')
