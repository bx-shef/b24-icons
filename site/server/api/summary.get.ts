// Сводка для главной при генерации (nuxt generate): число иконок, темы и популярные иконки попадают
// в HTML и payload страницы, поэтому видны без JS — поисковикам и агентам (bx-shef/b24-icons#46).
// На сервере каталога API нет (статический nginx).
import type { IconifyJSON } from '@iconify/types'
import type { Bx24SearchIndex } from '@bxshefby/icons-json/search'
import iconsJson from '@bxshefby/icons-json/icons.json'
import searchJson from '@bxshefby/icons-json/search.json'
import metadata from '@bxshefby/icons-json/metadata.json'
import pkg from '@bxshefby/icons-json/package.json'

const icons = iconsJson as IconifyJSON & { icons: Record<string, { hidden?: boolean }> }
const index = searchJson as Bx24SearchIndex

// Частые задачи интерфейса: ссылки на страницы этих иконок стоят на главной
const POPULAR = [
  'outline-check-l', 'outline-cross-l', 'main-search-2', 'outline-settings', 'outline-trashcan', 'outline-edit-l',
  'outline-plus-l', 'outline-copy', 'outline-download', 'outline-upload', 'outline-link', 'outline-filter',
  'outline-calendar', 'outline-clock', 'outline-person', 'outline-notification', 'outline-mail', 'outline-home',
  'outline-info-circle', 'main-warning', 'outline-chevron-down-l', 'outline-hamburger-menu', 'animated-loader-wait', 'outline-lock-l'
]

export default defineEventHandler(() => {
  const visible = Object.keys(icons.icons).filter(name => !icons.icons[name]!.hidden)
  const counts: Record<string, number> = {}
  for (const g of index.groups) for (const t of g.themes) counts[t] = (counts[t] ?? 0) + 1
  const order = Object.keys((metadata as { categories?: Record<string, unknown> }).categories ?? {})
  const themes = [...order, ...Object.keys(counts).filter(t => !order.includes(t))]
    .filter(t => counts[t])
    .map(title => ({ title, count: counts[title]! }))
  return {
    version: (pkg as { version: string }).version,
    icons: visible.length,
    groups: index.groups.length,
    themes,
    popular: POPULAR.filter(name => icons.icons[name] && !icons.icons[name]!.hidden)
  }
})
