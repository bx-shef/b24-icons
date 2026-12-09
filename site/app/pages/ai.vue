<script setup lang="ts">
// «Для AI»: как агенту найти и подключить иконку bx24 (bx-shef/b24-icons#46). Своего MCP и чата у каталога нет —
// они в b24-ui; здесь только описание и ссылки.
const config = useRuntimeConfig()
const toast = useToast()
const { data: summary } = await useFetch('/api/summary')

// Три пути, как в блоке «Для AI» сайтов b24-ui и b24-js-sdk (bx-shef/b24-icons#72, bx-shef/b24-ui#193).
// «Создать приложение» появится, когда b24-ui опубликует общую страницу: адрес — в CREATE_APP_URL (utils/resources.ts).
const paths = [
  { title: 'Задать вопрос', text: 'Чат документации b24-ui знает компоненты и иконки bx24. На странице иконки — кнопка «Спросить AI» с готовым вопросом.', to: ASK_AI_URL, label: 'Спросить AI' },
  { title: 'Подключить агента', text: 'MCP, навыки и llms.txt: агент сам находит имя иконки и пример кода, не выдумывая.', to: '#mcp', label: 'MCP, Skills, llms.txt' },
  ...(CREATE_APP_URL ? [{ title: 'Создать приложение', text: 'Общий сценарий: шаблон, b24-ui, JS SDK и иконки вместе.', to: CREATE_APP_URL, label: 'Создать приложение с AI' }] : [])
]

const blocks = [
  {
    id: 'mcp',
    title: 'MCP',
    text: 'MCP-сервер b24-ui ищет иконки по-русски, по-английски и по старому имени компонента (CheckLIcon), отдаёт SVG и примеры кода. Своего MCP у каталога нет.',
    code: 'claude mcp add --transport http b24-ui https://b24-ui.bx-shef.by/mcp/',
    note: 'Инструменты: b24-ui-search-icons (поиск), b24-ui-get-icon (SVG и примеры). В ответе — collectionVersion: версия коллекции, по которой искал сервер. Cursor, VS Code и другие клиенты — на странице MCP.',
    link: { label: 'MCP в документации b24-ui', to: 'https://b24-ui.bx-shef.by/docs/getting-started/ai/mcp/' }
  },
  {
    id: 'skills',
    title: 'Skills',
    text: 'Навык b24-ui-nuxt учит агента собирать интерфейс на b24-ui, в том числе брать иконки bx24 через MCP. Навык bx24-icons-migration — переход со старой библиотеки (ниже).',
    code: 'npx skills add bx-shef/b24-ui',
    link: { label: 'Навыки в документации b24-ui', to: 'https://b24-ui.bx-shef.by/docs/getting-started/ai/skills/' }
  },
  {
    id: 'llms',
    title: 'llms.txt и данные',
    text: 'Для агента без MCP: краткая справка и машиночитаемые данные каталога. Документация b24-ui — в её llms.txt (индекс) и llms-full.txt (полный текст).',
    code: '/llms.txt          — справка по иконкам для агентов\n/data/search.json  — поиск: группы, ключевые слова ru/en, старые имена\n/data/icons.json   — коллекция Iconify JSON\n/svg/<имя>.svg     — файл одной иконки\n/icons/            — все иконки списком'
  },
  {
    id: 'migrate',
    title: 'Переход со старой библиотеки',
    text: 'Codemod меняет компоненты @bitrix24/b24icons-vue на имена bx24. Навык для агента bx24-icons-migration — в том же пакете: порядок шагов и разбор каждого manual:.',
    code: 'npx @bxshefby/icons-migrate src            # отчёт\nnpx @bxshefby/icons-migrate src --write    # применить',
    note: 'Навык ставится командой npx skills add bx-shef/b24-icons --skill bx24-icons-migration или лежит в пакете: node_modules/@bxshefby/icons-migrate/skills/bx24-icons-migration/SKILL.md. Для проектов на b24-ui — с @bxshefby/b24ui-nuxt 2.17.0 и новее: навык проверяет версию сам.',
    link: { label: 'Раздел «Переход» в README', to: 'https://github.com/bx-shef/b24-icons#readme' }
  },
  {
    id: 'b24-ui',
    title: 'Справочник: b24-ui',
    text: 'С @bxshefby/b24ui-nuxt 2.17.0 коллекция bx24 подключена модулем — ставить ничего не нужно.',
    code: '<B24Button icon="i-bx24-outline-check-l" label="Готово" />\n<B24Icon name="i-bx24-outline-check-l" />'
  },
  {
    id: 'nuxt',
    title: 'Справочник: Nuxt, Nuxt UI',
    code: "// nuxt.config.ts\nimport { icons as bx24 } from '@bxshefby/icons-json'\nexport default defineNuxtConfig({ icon: { customCollections: [bx24] } })\n\n// <UIcon name=\"i-bx24-outline-check-l\" />"
  },
  {
    id: 'vue',
    title: 'Справочник: Vue',
    code: "import { Icon, addCollection } from '@iconify/vue'\nimport { icons as bx24 } from '@bxshefby/icons-json'\naddCollection(bx24)\n\n// <Icon icon=\"bx24:outline-check-l\" />"
  },
  {
    id: 'react',
    title: 'Справочник: React',
    code: "import { Icon, addCollection } from '@iconify/react'\nimport { icons as bx24 } from '@bxshefby/icons-json'\naddCollection(bx24)\n\n// <Icon icon=\"bx24:outline-check-l\" />"
  }
]

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: 'Скопировано', duration: 1500 })
  } catch {
    toast.add({ title: 'Не удалось скопировать', color: 'air-primary-alert' })
  }
}

useSeoMeta({
  title: 'Иконки bx24 для AI-агентов — MCP, Skills, llms.txt, справочник',
  description: 'Как AI-агенту найти и подключить иконки Битрикс24 bx24: MCP-сервер и навыки b24-ui, llms.txt, codemod перехода со старой библиотеки, справочник для b24-ui, Nuxt, Vue и React.',
  ogTitle: 'Иконки bx24 для AI-агентов',
  ogDescription: 'MCP и навыки b24-ui, llms.txt, codemod перехода со старой библиотеки, справочник имён иконок bx24.'
})
useHead({
  link: [
    ...(config.public.siteUrl ? [{ rel: 'canonical', href: `${config.public.siteUrl}/ai` }] : []),
    { rel: 'alternate', type: 'text/markdown', href: '/raw/ai.md' }
  ]
})
</script>

<template>
  <B24Container class="py-8 max-w-4xl">
    <nav aria-label="Навигационная цепочка" class="text-sm text-(--tai-text-2) mb-4"><NuxtLink to="/" class="vsk-link">Каталог</NuxtLink> / Для AI</nav>
    <h1 class="text-2xl sm:text-3xl font-semibold text-[#1b1a22] dark:text-white">Иконки bx24 для AI-агентов</h1>
    <p class="mt-2 text-(--tai-text-2)">
      {{ summary?.icons ?? '' }} иконок коллекции <code class="font-mono">bx24</code><template v-if="summary?.version"> v{{ summary.version }}</template>.
      Имя иконки — <code class="font-mono">i-bx24-&lt;набор&gt;-&lt;имя&gt;</code> в Nuxt и b24-ui,
      <code class="font-mono">bx24:&lt;набор&gt;-&lt;имя&gt;</code> в Iconify. Имена не придумывайте: ищите их через MCP или в <NuxtLink to="/" class="vsk-link">каталоге</NuxtLink>.
    </p>

    <div class="mt-6 grid gap-3" :class="paths.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'">
      <a
        v-for="p in paths"
        :key="p.title"
        :href="p.to"
        :target="p.to.startsWith('http') ? '_blank' : undefined"
        class="group rounded-lg p-4 ring ring-inset ring-(--ui-color-divider-default) bg-(--ui-color-bg-content-secondary) hover:ring-(--b24ui-accent) outline-none focus-visible:ring-2 focus-visible:ring-(--b24ui-accent) transition-shadow"
      >
        <h2 class="font-semibold text-[#1b1a22] dark:text-white">{{ p.title }}</h2>
        <p class="mt-1 text-sm text-(--tai-text-2)">{{ p.text }}</p>
        <span class="mt-2 inline-block text-sm vsk-link">{{ p.label }} →</span>
      </a>
    </div>

    <section v-for="b in blocks" :id="b.id" :key="b.id" class="mt-8 scroll-mt-20">
      <h2 class="text-lg font-semibold text-[#1b1a22] dark:text-white">{{ b.title }}</h2>
      <p v-if="b.text" class="mt-1 text-sm text-(--tai-text-2)">{{ b.text }}</p>
      <div class="mt-2 flex flex-col sm:flex-row gap-2 min-w-0">
        <pre class="flex-1 min-w-0 overflow-x-auto rounded-md bg-black/5 dark:bg-white/10 px-3 py-2 text-xs font-mono">{{ b.code }}</pre>
        <B24Button size="sm" color="air-secondary-accent" label="Копировать" class="self-start" @click="copy(b.code)" />
      </div>
      <p v-if="b.note" class="mt-1 text-xs text-(--tai-text-2)">{{ b.note }}</p>
      <a v-if="b.link" :href="b.link.to" target="_blank" class="vsk-link text-sm inline-block py-1">{{ b.link.label }} →</a>
    </section>
  </B24Container>
</template>
