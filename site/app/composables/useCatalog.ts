import { createSearch } from '@bxshefby/icons-json/search'
import type { Bx24SearchIndex, Bx24IconGroup, Bx24SearchResult } from '@bxshefby/icons-json/search'
import { replaceIDs } from '@iconify/utils'

export const PREFIX = 'bx24'

export const SET_TITLES: Record<string, string> = {
  'outline': 'Outline',
  'solid': 'Solid',
  'main': 'Main',
  'actions': 'Actions',
  'animated': 'Animated',
  'button': 'Button',
  'button-specialized': 'Button specialized',
  'common-b24': 'Битрикс24',
  'common-service': 'Сервисы',
  'contact-center': 'Контакт-центр',
  'crm': 'CRM',
  'editor': 'Редактор',
  'file-type': 'Типы файлов',
  'social': 'Соцсети',
  'specialized': 'Иллюстрации'
}

export type CopyFormat = 'nuxt' | 'iconify' | 'b24ui' | 'vue' | 'react' | 'svg' | 'datauri'

export const COPY_FORMATS: { value: CopyFormat, label: string }[] = [
  { value: 'nuxt', label: 'i-bx24-… (Nuxt, Nuxt UI, b24-ui)' },
  { value: 'iconify', label: 'bx24:… (Iconify)' },
  { value: 'b24ui', label: '<B24Button icon> (b24-ui 2.17+)' },
  { value: 'vue', label: 'Vue (@iconify/vue)' },
  { value: 'react', label: 'React (@iconify/react)' },
  { value: 'svg', label: 'SVG' },
  { value: 'datauri', label: 'data:URI' }
]

interface CatalogState {
  ready: boolean
  error: string
  index: Bx24SearchIndex | null
  themes: string[]
}

const state = reactive<CatalogState>({ ready: false, error: '', index: null, themes: [] })
let search: ReturnType<typeof createSearch> | null = null
let loading: Promise<void> | null = null
// SVG одной иконки — файл /svg/<имя>.svg (его пишет scripts/site.mjs, тот же, что svgFile из коллекции).
// Грузим только то, что показано: вся коллекция (icons.json, 1,35 МБ) странице не нужна (#95).
const files = shallowReactive(new Map<string, string>())
const pending = new Map<string, Promise<string>>()
const svgCache = new Map<string, string>()

function ensure(name: string): Promise<string> {
  const have = files.get(name)
  if (have !== undefined) return Promise.resolve(have)
  let p = pending.get(name)
  if (!p) {
    p = $fetch<string>(`/svg/${name}.svg`, { responseType: 'text' })
      .then((text) => {
        const svg = String(text).trim()
        files.set(name, svg)
        return svg
      })
      .catch(() => '')
      .finally(() => pending.delete(name))
    pending.set(name, p)
  }
  return p
}

/** Height = size, width keeps the icon's aspect ratio (viewBox). */
function sized(file: string, size: number | string) {
  const box = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(file)
  const h = Number(size)
  const w = box ? Math.round(h * Number(box[1]) / Number(box[2]) * 100) / 100 : h
  return file.replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${w}" height="${h}" aria-hidden="true"`)
}

/** Search index and themes are fetched once in the browser (public/data, put there by scripts/site.mjs). */
export function useCatalog() {
  if (import.meta.client && !loading) {
    loading = Promise.all([
      $fetch<Bx24SearchIndex>('/data/search.json'),
      $fetch<{ categories?: Record<string, string[]> }>('/data/metadata.json')
    ]).then(([index, metadata]) => {
      state.themes = Object.keys(metadata.categories ?? {})
      state.index = markRaw(index)
      search = createSearch(index)
      state.ready = true
    }).catch((e) => {
      state.error = e?.message || String(e)
    })
  }

  function find(query: string, options: { set?: string, theme?: string } = {}): Bx24SearchResult[] {
    if (!search) return []
    return search(query, { ...options, limit: 100000 }).results
  }

  /** Inline SVG for a variant, empty until its file is loaded (reactive); ids are made unique so gradients do not clash. */
  function svg(name: string, size: number | string = 24): string {
    const file = files.get(name)
    if (file === undefined) {
      if (import.meta.client) ensure(name)
      return ''
    }
    const key = `${name}@${size}`
    const cached = svgCache.get(key)
    if (cached) return cached
    const html = file ? replaceIDs(sized(file, size), `${name}-`) : ''
    svgCache.set(key, html)
    return html
  }

  /** Standalone SVG file content (real size, currentColor stays); call `ensure` first for icons not shown yet. */
  function svgFile(name: string): string {
    return files.get(name) ?? ''
  }

  function snippet(name: string, format: CopyFormat): string {
    switch (format) {
      case 'nuxt': return `i-${PREFIX}-${name}`
      case 'iconify': return `${PREFIX}:${name}`
      case 'b24ui': return `<B24Button icon="i-${PREFIX}-${name}" />`
      case 'vue': return `<Icon icon="${PREFIX}:${name}" />`
      case 'react': return `<Icon icon="${PREFIX}:${name}" />`
      case 'svg': return svgFile(name)
      case 'datauri': return `data:image/svg+xml;utf8,${encodeURIComponent(svgFile(name))}`
    }
  }

  return { state, find, svg, svgFile, snippet, ensure }
}

/** Variant chosen inside a group: by set and size. */
export function pickVariant(group: Bx24IconGroup, set?: string, size?: string) {
  const inSet = group.variants.filter(v => v.set === (set ?? group.variants[0]!.set))
  const list = inSet.length ? inSet : group.variants
  return list.find(v => v.size === size) ?? list.find(v => v.size === 'l') ?? list[0]!
}
