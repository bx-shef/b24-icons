import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { validateIconSet, getIconData, quicklyValidateIconSet } from '@iconify/utils'
import { NAME_RE, SETS, PREFIX } from '../scripts/lib/config.mjs'

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'))
const icons = read('../packages/icons-json/icons.json')
const metadata = read('../packages/icons-json/metadata.json')
const legacy = read('../data/legacy-map.json')

test('collection is a valid Iconify JSON with the bx24 prefix', () => {
  assert.equal(icons.prefix, PREFIX)
  assert.ok(quicklyValidateIconSet(icons))
  validateIconSet(icons)
})

test('every icon name is "<set>-<name>" with a valid name', () => {
  for (const name of Object.keys(icons.icons)) {
    assert.match(name, NAME_RE, name)
    assert.ok(SETS.some(set => name.startsWith(`${set}-`)), `${name}: unknown set`)
  }
})

test('monochrome icons do not keep inherited UI colors', () => {
  for (const [name, icon] of Object.entries(icons.icons)) {
    if (name.startsWith('file-type-') || name.includes('specialized-')) continue
    assert.doesNotMatch(icon.body, /#(333|333333|525c69|535c69)\b/i, name)
  }
})

test('every legacy component maps to an existing icon', () => {
  for (const [legacyName, target] of Object.entries(legacy)) {
    const [prefix, name] = target.split(':')
    assert.equal(prefix, PREFIX)
    assert.ok(getIconData(icons, name), `${legacyName} → ${target}`)
  }
})

test('catalog categories reference existing icons', () => {
  for (const [title, names] of Object.entries(metadata.categories ?? {})) {
    for (const name of names) assert.ok(icons.icons[name], `${title}: ${name}`)
  }
})

test('animated icons keep transform-origin, so rotation stays centered', () => {
  const rotating = Object.entries(icons.icons).filter(([, i]) => /@keyframes[^}]*rotate/.test(i.body))
  assert.ok(rotating.length >= 3, 'expected animated icons with rotation')
  for (const [name, icon] of rotating) assert.match(icon.body, /transform-origin/, name)
})

test('renamed after publication: the old name stays an alias, hidden from search (#6)', () => {
  const renames = read('../data/renames.json').renames.filter(r => r.alias)
  assert.ok(renames.length > 0)
  const search = read('../packages/icons-json/search.json')
  const searchable = new Set(search.groups.flatMap(g => g.variants.map(v => v.name)))
  for (const r of renames) {
    const from = `${r.set}-${r.from}`, to = `${r.set}-${r.to}`
    assert.equal(icons.aliases?.[from]?.parent, to, from)
    assert.ok(getIconData(icons, from), `${from} renders`)
    assert.ok(!searchable.has(from), `${from} is not in search`)
  }
})

test('nuxt-ui-map: замены шаблонов Nuxt UI — существующие видимые иконки bx24', () => {
  const { icons: map } = read('../data/nuxt-ui-map.json')
  assert.ok(Object.keys(map).length > 100)
  for (const [from, { bx24, match, note }] of Object.entries(map)) {
    assert.match(from, /^i-[a-z0-9]+(-[a-z0-9]+)+$/, from)
    assert.ok(['exact', 'close', 'none'].includes(match), `${from}: match`)
    if (match === 'none') {
      assert.equal(bx24, null, `${from}: none без замены`)
      assert.ok(note, `${from}: none — что делать`)
      continue
    }
    if (match === 'close') assert.ok(note, `${from}: close — чем отличается`)
    const target = icons.icons[bx24] ?? icons.aliases?.[bx24]
    assert.ok(target, `${from} → ${bx24}: нет в коллекции`)
    assert.ok(!target.hidden, `${from} → ${bx24}: скрытая иконка`)
  }
})
