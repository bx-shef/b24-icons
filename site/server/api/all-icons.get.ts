// Список всех видимых иконок для страницы /icons/ (только при генерации): обычные ссылки на страницы
// иконок, чтобы поисковик дошёл до каждой без JS (bx-shef/b24-icons#46).
import type { Bx24SearchIndex } from '@bxshefby/icons-json/search'
import searchJson from '@bxshefby/icons-json/search.json'

export default defineEventHandler(() => {
  const groups = (searchJson as Bx24SearchIndex).groups
    .map(g => ({ base: g.base, variants: g.variants.map(v => v.name) }))
    .sort((a, b) => a.base.localeCompare(b.base))
  return { groups }
})
