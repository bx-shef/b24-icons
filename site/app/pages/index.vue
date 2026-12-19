<script setup lang="ts">
import type { Bx24SearchResult } from '@bxshefby/icons-json/search'
import { refDebounced, useElementSize, useEventListener } from '@vueuse/core'
import { strToU8, zipSync } from 'fflate'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const { state, find, svg, svgFile, snippet, ensure } = useCatalog()
const config = useRuntimeConfig()

useSeoMeta({
  title: 'bx-shef Icons',
  ogTitle: 'bx-shef Icons'
})

// Сводка, отрисованная при генерации: число иконок, темы и популярные иконки есть в HTML без JS (#46)
const { data: summary } = await useFetch('/api/summary')
useHead({
  link: [
    ...(config.public.siteUrl ? [{ rel: 'canonical', href: `${config.public.siteUrl}/` }] : []),
    // Markdown для агентов (контракт сайтов, bx-shef/b24-ui#193)
    { rel: 'alternate', type: 'text/markdown', href: '/raw/index.md' }
  ]
})

// ---- state in the URL: ?q=&set=&theme=&icon= ----
const query = ref('')
const set = ref('')
const theme = ref('')
const openName = ref('')

// The page is prerendered without a query string, and hydration resets the address to "/".
// An inline script in nuxt.config.ts keeps the original query in window.__bx24Search.
onMounted(() => {
  const w = window as { __bx24Search?: string }
  // only the first page load needs the saved query; later client-side visits (e.g. from /icons/<name>) have it in location
  const p = new URLSearchParams(w.__bx24Search ?? window.location.search)
  delete w.__bx24Search
  // Hydration of the prerendered "/" then finishes its own navigation to plain "/" and drops the query
  // from the address bar: write the state back once, as soon as that happens (checked for 3 s).
  if (p.size) {
    const poll = setInterval(() => {
      if (window.location.pathname === '/' && !window.location.search) syncUrl(true)
    }, 100)
    setTimeout(() => clearInterval(poll), 3000)
  }
  query.value = p.get('q') ?? ''
  set.value = p.get('set') ?? ''
  theme.value = p.get('theme') ?? ''
  openName.value = p.get('icon') ?? ''
})

watch([query, set, theme], () => syncUrl())
// Открытие панели иконки — новая запись истории: «назад» закрывает панель, а не уводит со страницы (#46)
watch(openName, (name, prev) => syncUrl(false, !!name && !prev))
watch(() => route.query.icon, (icon) => {
  const name = typeof icon === 'string' ? icon : ''
  if (name !== openName.value) openName.value = name
})
function syncUrl(force = false, push = false) {
  const q: Record<string, string> = {}
  if (query.value) q.q = query.value
  if (set.value) q.set = set.value
  if (theme.value) q.theme = theme.value
  if (openName.value) q.icon = openName.value
  if (force && Object.keys(q).length) history.replaceState(history.state, '', router.resolve({ path: '/', query: q }).href)
  else if (push) router.push({ query: q })
  else router.replace({ query: q })
}

// ---- copy format and preview size: per-viewer, kept in localStorage ----
const format = ref<CopyFormat>('nuxt')
// на телефоне набор, формат, размер и выбор нескольких — под кнопкой, чтобы поиск и сетка были на первом экране
const showOptions = ref(false)
const detailsMounted = ref(false)
watch(openName, (n) => { if (n) detailsMounted.value = true }, { immediate: true })
const showInstall = ref(false)
// ссылка /#install раскрывает подключение сразу
onMounted(() => {
  if (location.hash !== '#install') return
  showInstall.value = true
  nextTick(() => document.getElementById('install')?.scrollIntoView())
})
const iconSize = ref(32)
onMounted(() => {
  try {
    const f = localStorage.getItem('bx24:format') as CopyFormat | null
    if (f && COPY_FORMATS.some(x => x.value === f)) format.value = f
    const s = Number(localStorage.getItem('bx24:size'))
    if (s >= 16 && s <= 64) iconSize.value = s
  } catch {}
})
watch(format, v => { try { localStorage.setItem('bx24:format', v) } catch {} })
watch(iconSize, v => { try { localStorage.setItem('bx24:size', String(v)) } catch {} })

// ---- search ----
const debounced = refDebounced(query, 120)
const results = computed<Bx24SearchResult[]>(() => state.ready
  ? find(debounced.value, { set: set.value || undefined, theme: theme.value || undefined })
  : [])

// ---- grid: in the DOM only the rows on screen (and a few around), not all 1264 cards (#95) ----
// Карточки одной высоты (имя — не больше двух строк), поэтому строку и ряд считаем без замеров.
const GAP = 8
const OVERSCAN = 3
const gridBox = ref<HTMLElement | null>(null)
// ширина — у секции, которая есть с первой отрисовки: у gridBox до замера 0, сетка сначала встала бы в одну колонку (CLS, #99)
// ResizeObserver отдаёт ширину асинхронно — первую берём сразу при монтировании.
const gridArea = ref<HTMLElement | null>(null)
const { width: observedWidth } = useElementSize(gridArea)
const gridWidth = ref(0)
onMounted(() => { gridWidth.value = gridArea.value?.clientWidth ?? 0 })
watch(observedWidth, (w) => { if (w) gridWidth.value = w })
const cardMin = computed(() => Math.max(104, iconSize.value * 2.4))
const cardHeight = computed(() => iconSize.value + 90)
const rowHeight = computed(() => cardHeight.value + GAP)
const cols = computed(() => Math.max(1, Math.floor((gridWidth.value + GAP) / (cardMin.value + GAP))))
const rows = computed(() => Math.ceil(results.value.length / cols.value))
const view = ref({ first: 0, last: 6 })
let frame = 0
let lastFocused = 0
function measure() {
  frame = 0
  const el = gridBox.value
  if (!el) return
  const top = el.getBoundingClientRect().top
  const first = Math.max(0, Math.floor(-top / rowHeight.value) - OVERSCAN)
  const last = Math.min(rows.value, Math.ceil((window.innerHeight - top) / rowHeight.value) + OVERSCAN)
  if (first === view.value.first && last === view.value.last) return
  // сфокусированная карточка уходит из DOM — фокус на сетку, а не на body; стрелки вернут его к ней (#99)
  const active = document.activeElement as HTMLElement | null
  if (active?.dataset.card !== undefined) {
    const i = Number(active.dataset.index)
    if (i < first * cols.value || i >= last * cols.value) {
      lastFocused = i
      el.focus({ preventScroll: true })
    }
  }
  view.value = { first, last: Math.max(first, last) }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(measure)
}
useEventListener(import.meta.client ? window : null, 'scroll', schedule, { passive: true })
useEventListener(import.meta.client ? window : null, 'resize', schedule, { passive: true })
watch([results, cols, rowHeight, gridBox], () => nextTick(measure))
const shown = computed(() => results.value
  .slice(view.value.first * cols.value, view.value.last * cols.value)
  .map((group, i) => ({ group, index: view.value.first * cols.value + i })))

// ---- filters ----
const setItems = computed(() => {
  const counts: Record<string, number> = {}
  for (const g of state.index?.groups ?? []) for (const s of new Set(g.variants.map(v => v.set))) counts[s] = (counts[s] ?? 0) + 1
  return [{ label: 'Все наборы', value: ALL }, ...Object.keys(SET_TITLES).filter(s => counts[s]).map(s => ({ label: `${SET_TITLES[s]} · ${counts[s]}`, value: s }))]
})
// themes in the order the owner set in the catalog editor (metadata.json), with group counts
const themeItems = computed(() => {
  const counts: Record<string, number> = {}
  for (const g of state.index?.groups ?? []) {
    if (set.value && !g.variants.some(v => v.set === set.value)) continue
    for (const t of g.themes) counts[t] = (counts[t] ?? 0) + 1
  }
  if (!state.index) return summary.value?.themes ?? []
  return state.themes.filter(t => counts[t]).map(t => ({ title: t, count: counts[t]! }))
})
const total = computed(() => state.index?.groups.length ?? summary.value?.groups ?? 0)
const iconCount = computed(() => state.index?.groups.reduce((n, g) => n + g.variants.length, 0) ?? summary.value?.icons ?? 0)

// Reka Select does not allow an empty value: "all" stands for "no filter"
const ALL = 'all'
const setModel = computed({ get: () => set.value || ALL, set: v => { set.value = v === ALL ? '' : v } })
const themeModel = computed({ get: () => theme.value || ALL, set: v => { theme.value = v === ALL ? '' : v } })

function resetFilters() {
  query.value = ''
  set.value = ''
  theme.value = ''
}

function setOf(name: string, group: Bx24SearchResult) {
  return group.variants.find(v => v.name === name)?.set ?? ''
}

function variantsLabel(n: number) {
  const m10 = n % 10, m100 = n % 100
  const word = m10 === 1 && m100 !== 11 ? 'вариант' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'варианта' : 'вариантов'
  return `${n} ${word}`
}

// ---- actions ----
function nameFor(group: Bx24SearchResult) {
  return set.value ? (group.variants.find(v => v.set === set.value && (v.size === 'l' || v.size === ''))?.name ?? group.name) : group.name
}

async function copy(name: string, fmt: CopyFormat = format.value) {
  if (fmt === 'svg' || fmt === 'datauri') await ensure(name)
  const text = snippet(name, fmt)
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: 'Скопировано', description: fmt === 'svg' || fmt === 'datauri' ? `${name} · ${fmt.toUpperCase()}` : text, duration: 1800 })
  } catch {
    toast.add({ title: 'Не удалось скопировать', color: 'air-primary-alert', duration: 2500 })
  }
}

// ---- several icons: selection mode, copy the list, download a ZIP of SVG files ----
const selecting = ref(false)
const selected = ref<string[]>([])
function toggle(name: string) {
  const i = selected.value.indexOf(name)
  if (i === -1) selected.value.push(name)
  else selected.value.splice(i, 1)
}
function activate(name: string) {
  if (selecting.value) toggle(name)
  else copy(name)
}
function stopSelecting() {
  selecting.value = false
  selected.value = []
}
function selectShown() {
  for (const g of results.value) {
    const n = nameFor(g)
    if (!selected.value.includes(n)) selected.value.push(n)
  }
}
async function copySelected() {
  if (format.value === 'svg' || format.value === 'datauri') await Promise.all(selected.value.map(ensure))
  const text = selected.value.map(n => snippet(n, format.value)).join('\n')
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: 'Скопировано', description: `${selected.value.length} шт. · ${COPY_FORMATS.find(f => f.value === format.value)?.label ?? ''}`, duration: 1800 })
  } catch {
    toast.add({ title: 'Не удалось скопировать', color: 'air-primary-alert', duration: 2500 })
  }
}
async function downloadZip() {
  await Promise.all(selected.value.map(ensure))
  const files: Record<string, Uint8Array> = {}
  for (const n of selected.value) files[`${n}.svg`] = strToU8(svgFile(n) + '\n')
  const blob = new Blob([zipSync(files, { level: 6 })], { type: 'application/zip' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `bx24-icons-${selected.value.length}.zip`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const openGroup = computed(() => openName.value
  ? state.index?.groups.find(g => g.variants.some(v => v.name === openName.value)) ?? null
  : null)

function open(name: string) {
  openName.value = name
}

// ---- keyboard: / focuses search, arrows move between cards, Enter copies, I opens details ----
const searchInput = useTemplateRef<{ inputRef: HTMLInputElement }>('searchInput')
defineShortcuts({
  '/': () => searchInput.value?.inputRef?.focus()
})

function focusFirstCard() {
  document.querySelector<HTMLElement>('[data-card]')?.focus()
}

function onGridKey(e: KeyboardEvent) {
  if (e.target === gridBox.value && ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter', 'Tab'].includes(e.key) && !e.shiftKey) {
    e.preventDefault()
    focusCard(Math.min(lastFocused, results.value.length - 1))
    return
  }
  const card = (e.target as HTMLElement).closest<HTMLElement>('[data-card]')
  if (!card) return
  const move: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols.value, ArrowUp: -cols.value }
  if (e.key in move) {
    e.preventDefault()
    const to = Math.min(results.value.length - 1, Math.max(0, Number(card.dataset.index) + move[e.key]!))
    focusCard(to)
  } else if (e.key === 'i' || e.key === 'ш') {
    e.preventDefault()
    open(card.dataset.name!)
  }
}
// соседняя карточка может быть ещё не в DOM: сначала прокрутить к её строке
async function focusCard(index: number) {
  const find = () => gridBox.value?.querySelector<HTMLElement>(`[data-index="${index}"]`)
  let el = find()
  const r = el?.getBoundingClientRect()
  if (!el || !r || r.top < 0 || r.bottom > window.innerHeight) {
    const top = gridBox.value!.getBoundingClientRect().top + window.scrollY + Math.floor(index / cols.value) * rowHeight.value
    window.scrollTo({ top: top - window.innerHeight / 2 + rowHeight.value / 2 })
    measure()
    await nextTick()
    el = find()
  }
  el?.focus({ preventScroll: true })
}
</script>

<template>
  <div>
    <!-- Первый экран — поиск и каталог (визуальный аудит, #112): шапка страницы короткая, подключение раскрывается кнопкой -->
    <B24Container class="pt-4 sm:pt-6 pb-4">
      <div class="flex flex-col gap-4">
        <div class="max-w-3xl">
          <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1b1a22] dark:text-white">
            bx-shef <span class="vsk-gradient-text">Icons</span>
          </h1>
          <p class="mt-2 text-sm sm:text-base text-(--tai-text-2)">
            {{ iconCount || '…' }} иконок коллекции Iconify <code class="font-mono">bx24</code><template v-if="summary?.version">{{ ' ' }}<a class="vsk-link" :href="`https://www.npmjs.com/package/@bxshefby/icons-json/v/${summary.version}`" target="_blank">v{{ summary.version }}</a></template> для Nuxt, b24-ui, Vue, React и SVG.
            <!-- Абзац целиком и на телефоне: короче — крупнее него становится баннер cookie, и LCP уезжает
                 на показ баннера (Lighthouse 02.12: 4,3 с, #72). Поиск всё равно на первом экране. -->
            Размеры и стили одной иконки собраны в одну карточку — всего {{ total || '…' }} карточек.
            Клик по иконке копирует её имя; ищите по-русски, по-английски и по старому имени компонента.
          </p>
          <!-- «Для AI»: три пути, как на главных b24-ui и b24-js-sdk (контракт сайтов, bx-shef/b24-ui#193) -->
          <section aria-labelledby="home-ai" class="mt-3 flex flex-wrap items-center gap-2">
            <h2 id="home-ai" class="text-sm font-semibold text-[#1b1a22] dark:text-white me-1">Для AI</h2>
            <div class="contents">
              <B24Button :to="CREATE_APP_URL" target="_blank" color="air-primary" size="sm" icon="i-bx24-outline-ai-stars" label="Создать приложение с AI" />
              <B24Button :to="ASK_AI_URL" target="_blank" color="air-tertiary" size="sm" label="Спросить AI" />
              <B24Button to="/ai#mcp" color="air-tertiary" size="sm" label="Подключить агента: MCP, навыки" />
            </div>
          </section>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <B24Button
              :to="ICONS_MIGRATION_URL"
              color="air-secondary-accent-2"
              size="md"
              label="Переход с @bitrix24 на @bxshefby"
              :b24ui="{ label: 'whitespace-normal' }"
            />
            <B24Button
              color="air-tertiary"
              size="sm"
              :label="showInstall ? 'Скрыть подключение' : 'Как подключить: Nuxt, Vue, React'"
              :aria-expanded="showInstall"
              aria-controls="install"
              @click="showInstall = !showInstall"
            />
          </div>
        </div>
        <!-- Подключение раскрывается кнопкой на всех ширинах, чтобы поиск был на первом экране (#72, #112) -->
        <!-- гидрация, когда блок виден: он скрыт до кнопки «Как подключить» (TBT главной, #72) -->
        <LazyInstallTabs id="install" hydrate-on-visible :class="showInstall ? '' : 'hidden'" />
      </div>
      <nav v-if="summary?.popular.length" aria-label="Популярные иконки" class="max-sm:hidden mt-3 text-sm text-(--tai-text-2) flex flex-wrap gap-x-3 gap-y-1">
        <span>Часто ищут:</span>
        <a v-for="name in summary.popular" :key="name" :href="`/icons/${name}`" class="vsk-link font-mono text-xs inline-block py-1">{{ name }}</a>
        <a href="/icons/" class="vsk-link">все иконки списком →</a>
      </nav>
    </B24Container>

    <div class="sticky top-(--b24ui-header-height) z-10 backdrop-blur-md bg-white/70 dark:bg-(--ui-color-copilot-bg-content-3)/50 border-y border-black/10 dark:border-white/10">
      <B24Container class="py-3 flex flex-wrap gap-2 items-center">
        <B24Input
          ref="searchInput"
          v-model="query"
          icon="i-bx24-main-search-2"
          placeholder="Поиск: корзина, arrow, CheckLIcon…"
          class="w-full sm:w-80"
          aria-label="Поиск иконок"
          @keydown.down.prevent="focusFirstCard"
        >
          <template #trailing>
            <B24Kbd value="/" class="hidden sm:inline-flex" />
          </template>
        </B24Input>
        <B24Button
          class="sm:hidden"
          color="air-tertiary"
          :label="showOptions ? 'Скрыть настройки' : 'Набор, формат, размер'"
          :aria-expanded="showOptions"
          aria-controls="catalog-options"
          @click="showOptions = !showOptions"
        />
        <div id="catalog-options" class="flex-wrap gap-2 items-center w-full sm:w-auto" :class="showOptions ? 'flex' : 'hidden sm:flex'">
        <B24Select v-model="setModel" :items="setItems" class="w-full sm:w-52" aria-label="Набор" />
        <B24Select
          v-model="format"
         
          :items="COPY_FORMATS"
          class="w-full sm:w-60"
          aria-label="Что копировать по клику"
        />
        <B24Button
          :color="selecting ? 'air-primary' : 'air-tertiary'"
          :label="selecting ? 'Готово' : 'Выбрать несколько'"
          :aria-pressed="selecting"
          @click="selecting ? stopSelecting() : (selecting = true)"
        />
        <label class="flex items-center gap-2 text-sm text-(--tai-text-2)">
          Размер
          <input v-model.number="iconSize" type="range" min="16" max="64" step="4" class="w-24 accent-(--tai-accent)">
        </label>
        </div>
      </B24Container>
    </div>

    <B24Container class="py-6 grid lg:grid-cols-[220px_1fr] gap-6">
      <nav aria-label="Темы" class="hidden lg:block">
        <div class="sticky top-[calc(var(--b24ui-header-height)+76px)] max-h-[calc(100vh-var(--b24ui-header-height)-96px)] overflow-y-auto pe-2 space-y-0.5">
          <button
            type="button"
            class="w-full flex justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-start transition-colors"
            :class="!theme ? 'bg-black/10 dark:bg-white/15 text-[#1b1a22] dark:text-white' : 'text-(--tai-text-2) hover:bg-black/5 dark:hover:bg-white/10'"
            @click="theme = ''"
          >
            <span>Все темы</span><span class="text-(--tai-text-2)">{{ total }}</span>
          </button>
          <button
            v-for="t in themeItems"
            :key="t.title"
            type="button"
            class="w-full flex justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-start transition-colors"
            :class="theme === t.title ? 'bg-black/10 dark:bg-white/15 text-[#1b1a22] dark:text-white' : 'text-(--tai-text-2) hover:bg-black/5 dark:hover:bg-white/10'"
            @click="theme = t.title"
          >
            <span>{{ t.title }}</span><span class="text-(--tai-text-2)">{{ t.count }}</span>
          </button>
        </div>
      </nav>

      <!-- высота под сетку до загрузки коллекции: иначе подвал виден и потом уезжает вниз (CLS, #46) -->
      <section ref="gridArea" aria-live="polite" class="min-w-0 min-h-screen">
        <div class="lg:hidden mb-3">
          <B24Select
            v-model="themeModel"
           
            :items="[{ label: 'Все темы', value: ALL }, ...themeItems.map(t => ({ label: `${t.title} · ${t.count}`, value: t.title }))]"
            class="w-full"
            aria-label="Тема"
          />
        </div>

        <p class="text-sm text-(--tai-text-2) mb-3">
          <template v-if="state.error">Не удалось загрузить коллекцию: {{ state.error }}</template>
          <template v-else-if="!state.ready">{{ total }} карточек</template>
          <template v-else>
            {{ results.length }} из {{ total }} карточек
            <button v-if="query || set || theme" type="button" class="ms-2 vsk-link text-[#1b1a22] dark:text-white" @click="resetFilters">
              сбросить фильтры
            </button>
          </template>
        </p>

        <div
          v-if="state.ready && results.length && gridWidth"
          ref="gridBox"
          tabindex="-1"
          aria-label="Иконки"
          class="outline-none"
          :style="{ height: `${rows * rowHeight - GAP}px` }"
          @keydown="onGridKey"
        >
        <div
          class="grid gap-2"
          :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, transform: `translateY(${view.first * rowHeight}px)` }"
        >
          <div v-for="{ group, index } in shown" :key="group.base" class="group relative">
          <div
            data-card
            :data-index="index"
            :style="{ height: `${cardHeight}px` }"
            :data-name="nameFor(group)"
            tabindex="0"
            role="button"
            :aria-pressed="selecting ? selected.includes(nameFor(group)) : undefined"
            :class="selecting && selected.includes(nameFor(group)) ? 'ring-2 ring-(--tai-accent) border-(--tai-accent) bg-black/5 dark:bg-white/10' : ''"
            class="relative h-full flex flex-col items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-black/5 dark:hover:bg-white/10 hover:border-(--tai-accent) focus-visible:outline-2 px-2 pt-4 pb-2 cursor-pointer text-[#1b1a22] dark:text-white transition-colors"
            @click="activate(nameFor(group))"
            @keydown.enter.prevent="activate(nameFor(group))"
            @keydown.space.prevent="selecting && toggle(nameFor(group))"
          >
            <span v-if="selecting" class="absolute top-1 start-1 size-4 rounded border text-[10px] leading-none flex items-center justify-center" :class="selected.includes(nameFor(group)) ? 'bg-(--tai-accent) border-(--tai-accent) text-white' : 'border-black/30 dark:border-white/40'" aria-hidden="true">{{ selected.includes(nameFor(group)) ? '✓' : '' }}</span>
            <span
              class="flex items-center justify-center"
              :style="{ width: `${iconSize}px`, height: `${iconSize}px` }"
              v-html="svg(nameFor(group), iconSize)"
            />
            <span class="text-xs text-(--tai-text-2) text-center break-words leading-tight line-clamp-2 min-h-[2lh]" :title="group.base">{{ group.base }}</span>
            <span class="text-xs leading-4 text-(--tai-text-2) text-center line-clamp-1">
              {{ SET_TITLES[setOf(nameFor(group), group)] ?? '' }}<template v-if="group.variants.length > 1"> · {{ variantsLabel(group.variants.length) }}</template>
            </span>
            <!-- имя для чтения с экрана — из видимого текста карточки и действия (WCAG 2.5.3) -->
            <span class="sr-only">: {{ nameFor(group) }}, {{ selecting ? 'выбрать' : 'копировать' }}</span>
          </div>
            <!-- кнопка рядом с карточкой, а не внутри: вложенные интерактивные элементы (axe nested-interactive, #99) -->
            <button
              type="button"
              class="absolute top-0.5 end-0.5 size-8 sm:size-6 rounded-md text-sm sm:text-xs text-(--tai-text-2) hover:text-[#1b1a22] dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/15 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus-visible:opacity-100"
              :aria-label="`Подробнее: ${group.base}`"
              title="Подробнее (I)"
              @click.stop="open(nameFor(group))"
            >
              ⓘ
            </button>
          </div>
        </div>
        </div>
        <B24Empty
          v-else-if="state.ready && !results.length"
          title="Ничего не нашлось"
          description="Попробуйте другое слово: по-русски, по-английски или старое имя компонента. Или сбросьте фильтры."
          :actions="[{ label: 'Сбросить фильтры', onClick: resetFilters }]"
        />
      </section>
    </B24Container>

    <div
      v-if="selecting"
      class="fixed bottom-0 inset-x-0 z-20 border-t border-black/10 dark:border-white/10 backdrop-blur-md bg-white/85 dark:bg-(--ui-color-copilot-bg-content-3)/80"
      role="region"
      aria-label="Выбранные иконки"
    >
      <B24Container class="py-3 flex flex-wrap gap-2 items-center">
        <span class="text-sm text-[#1b1a22] dark:text-white me-2">Выбрано: {{ selected.length }}</span>
        <B24Button size="sm" color="air-primary" label="Скачать ZIP" :disabled="!selected.length" @click="downloadZip" />
        <B24Button size="sm" color="air-secondary" label="Копировать список" :disabled="!selected.length" @click="copySelected" />
        <B24Button size="sm" color="air-tertiary" label="Выбрать найденные" @click="selectShown" />
        <B24Button size="sm" color="air-tertiary" label="Снять выбор" :disabled="!selected.length" @click="selected = []" />
        <span class="hidden md:inline text-xs text-(--tai-text-2) ms-auto">Клик или пробел — выбрать, список копируется в формате «{{ COPY_FORMATS.find(f => f.value === format)?.label }}»</span>
      </B24Container>
    </div>
    <div v-if="selecting" class="h-16" />

    <!-- панель монтируется при первом открытии и дальше остаётся (анимация закрытия) — гидрация главной легче -->
    <LazyIconDetails
      v-if="detailsMounted"
      :group="openGroup"
      :name="openName"
      @update:name="openName = $event"
      @close="openName = ''"
      @copy="copy"
    />
  </div>
</template>
