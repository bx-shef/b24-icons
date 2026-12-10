import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Карта проекта docs/project-map.md (#113): пути, команды и версии в ней — правда.
// MAP_STRICT=1 (ночной site-check.yml): ещё штамп сверки не старше 14 дней и открытые задачи раздела 8 — открыты.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const map = readFileSync(resolve(root, 'docs/project-map.md'), 'utf8')
const json = p => JSON.parse(readFileSync(resolve(root, p), 'utf8'))

test('карта: на неё ссылаются AGENTS.md и README.md', () => {
  for (const f of ['AGENTS.md', 'README.md']) assert.match(readFileSync(resolve(root, f), 'utf8'), /docs\/project-map\.md/, f)
})

test('карта: пути в обратных кавычках существуют', () => {
  const paths = [...map.matchAll(/`([a-z.][\w./-]*\/[\w.*/<>-]*|[\w-]+\.(?:md|json|mjs|yml))`/gi)].map(m => m[1])
    .filter(p => !/^https?:|^@|<|\*|^i-bx24|^bx24:|\/(mcp|svg|data)\/?$|^\/|^\.github\/audit/.test(p))
  // файлы соседних репозиториев, названные в карте: bx-shef/ecosystem и bx-shef/b24-ui
  const external = ['GOALS.md', 'ROADMAP.md', 'docs/server/utils/bx24Icons.ts']
  // создаются сборкой и в git не лежат (.gitignore)
  const generated = ['site-dist/']
  const missing = [...new Set(paths)].filter(p => !external.includes(p) && !generated.includes(p)
    && ![p, `docs/${p}`, `.github/workflows/${p}`].some(c => existsSync(resolve(root, c))))
  assert.deepEqual(missing, [], `нет путей: ${missing.join(', ')}`)
  assert.ok(paths.length > 20, `проверено путей: ${paths.length}`)
})

test('карта: команды pnpm есть в package.json', () => {
  const scripts = Object.keys(json('package.json').scripts)
  const used = [...map.matchAll(/pnpm ([a-z][\w:-]*)/g)].map(m => m[1]).filter(c => !['install', 'exec'].includes(c))
  const unknown = [...new Set(used)].filter(c => !scripts.includes(c))
  assert.deepEqual(unknown, [], `нет скриптов: ${unknown.join(', ')}`)
})

test('карта: версия коллекции и ссылка на версию b24-ui', () => {
  const head = map.split('\n').find(l => l.startsWith('> Последняя сверка:'))
  assert.ok(head, 'нет строки штампа')
  // PR выпуска поднимает версию в package.json раньше, чем карта сверена: обычная проверка
  // допускает и предыдущий выпуск из CHANGELOG, ночная (MAP_STRICT) — только текущую версию.
  const version = json('packages/icons-json/package.json').version
  const released = [...readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8').matchAll(/^## \[(\d+\.\d+\.\d+[^\]]*)\]/gm)].map(m => m[1])
  const allowed = process.env.MAP_STRICT ? [version] : [version, released[released[0] === version ? 1 : 0]]
  assert.ok(allowed.some(v => v && head.includes(`коллекция ${v} `)), `${head}\nожидается коллекция ${allowed.join(' или ')}`)
  assert.ok(head.includes('[версия B24 UI для сайта](../site/package.json)'), head)
  assert.match(json('site/package.json').dependencies['@bxshefby/b24ui-nuxt'], /^\d+\.\d+\.\d+$/)
})

test('карта (MAP_STRICT): штамп не старше 14 дней, открытые задачи открыты', { skip: !process.env.MAP_STRICT }, async () => {
  const stamp = map.match(/Последняя сверка: (\d{4}-\d{2}-\d{2})/)?.[1]
  const days = (Date.now() - Date.parse(stamp)) / 864e5
  assert.ok(days <= 14, `штамп ${stamp}: ${Math.floor(days)} дн.`)
  const open = map.slice(map.indexOf('## 8.'), map.indexOf('## 9.'))
  const refs = [...open.matchAll(/github\.com\/(bx-shef\/[\w-]+)\/(?:issues|pull)\/(\d+)/g)].map(m => [m[1], m[2]])
  const closed = []
  for (const [repo, n] of refs) {
    const res = await fetch(`https://api.github.com/repos/${repo}/issues/${n}`, {
      headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}
    })
    if (res.ok && (await res.json()).state === 'closed') closed.push(`${repo}#${n}`)
  }
  assert.deepEqual(closed, [], `в разделе 8 закрытые: ${closed.join(', ')}`)
})
