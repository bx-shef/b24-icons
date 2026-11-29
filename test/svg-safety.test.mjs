// Каталог вставляет SVG через v-html (site/), MCP b24-ui отдаёт его агентам: в собранной коллекции не должно быть
// активного содержимого — скриптов, обработчиков, внешних ссылок (bx-shef/b24-icons#46, пункт 3).
// Сборка уже отсекает такое (scripts/build.mjs: cleanupSVG, assertSafeSvg для анимированных); тест держит это.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const icons = JSON.parse(readFileSync(new URL('../packages/icons-json/icons.json', import.meta.url), 'utf8'))

const UNSAFE = [
  [/<script\b/i, '<script>'],
  [/<foreignObject\b/i, '<foreignObject>'],
  [/<(?:iframe|object|embed|image)\b/i, 'встроенный документ или картинка'],
  [/\son[a-z]+\s*=/i, 'обработчик on*='],
  [/javascript:/i, 'javascript:'],
  [/(?:href|xlink:href)\s*=\s*["'](?!#)/i, 'ссылка не на свой #id'],
  [/url\(\s*["']?(?!#)/i, 'url() не на свой #id'],
  [/@import/i, '@import']
]

test('в коллекции нет активного содержимого SVG', () => {
  const bad = []
  for (const [name, { body }] of Object.entries(icons.icons)) {
    for (const [re, what] of UNSAFE) if (re.test(body)) bad.push(`${name}: ${what}`)
  }
  assert.deepEqual(bad, [])
})

test('проверка ловит опасное', () => {
  for (const sample of ['<script>1</script>', '<g onload="x()"/>', '<a href="https://x">', '<use xlink:href="data:x"/>', '<rect style="fill:url(https://x)"/>', '<foreignObject/>']) {
    assert.ok(UNSAFE.some(([re]) => re.test(sample)), sample)
  }
})
