<script setup lang="ts">
// «Для AI»: как агенту найти и подключить иконку bx24 (bx-shef/b24-icons#46). Своего MCP и чата у каталога нет —
// они в b24-ui; здесь только описание и ссылки.
const config = useRuntimeConfig()
const toast = useToast()
const { data: summary } = await useFetch('/api/summary')

const blocks = [
  {
    title: 'MCP-сервер b24-ui',
    text: 'Поиск иконок по-русски, по-английски и по старому имени компонента (CheckLIcon), SVG и примеры кода. Сервер — на сайте b24-ui, отдельного у каталога нет.',
    code: 'claude mcp add --transport http b24-ui https://b24-ui.bx-shef.by/mcp/',
    note: 'Инструменты: b24-ui-search-icons (поиск), b24-ui-get-icon (SVG и примеры). Подключение в Cursor, VS Code и других клиентах — на странице MCP документации b24-ui.',
    link: { label: 'Страница MCP в документации b24-ui', to: 'https://b24-ui.bx-shef.by/docs/getting-started/ai/mcp/' }
  },
  {
    title: 'Переход со старой библиотеки',
    text: 'Codemod меняет компоненты @bitrix24/b24icons-vue на имена bx24. Навык для агента bx24-icons-migration — в том же пакете: порядок шагов и разбор каждого manual:.',
    code: 'npx @bxshefby/icons-migrate src            # отчёт\nnpx @bxshefby/icons-migrate src --write    # применить',
    note: 'Навык: node_modules/@bxshefby/icons-migrate/skills/bx24-icons-migration/SKILL.md. Для проектов на b24-ui — только с версией, где есть bx-shef/b24-ui#69: навык проверяет это сам.',
    link: { label: 'Раздел «Переход» в README', to: 'https://github.com/bx-shef/b24-icons#readme' }
  },
  {
    title: 'Nuxt, Nuxt UI',
    code: "// nuxt.config.ts\nimport { icons as bx24 } from '@bxshefby/icons-json'\nexport default defineNuxtConfig({ icon: { customCollections: [bx24] } })\n\n// <UIcon name=\"i-bx24-outline-check-l\" />"
  },
  {
    title: 'Vue',
    code: "import { Icon, addCollection } from '@iconify/vue'\nimport { icons as bx24 } from '@bxshefby/icons-json'\naddCollection(bx24)\n\n// <Icon icon=\"bx24:outline-check-l\" />"
  },
  {
    title: 'React',
    code: "import { Icon, addCollection } from '@iconify/react'\nimport { icons as bx24 } from '@bxshefby/icons-json'\naddCollection(bx24)\n\n// <Icon icon=\"bx24:outline-check-l\" />"
  },
  {
    title: 'Данные без установки',
    text: 'Для агента без MCP: краткая справка и машиночитаемые данные каталога.',
    code: '/llms.txt          — справка для агентов\n/data/search.json  — поиск: группы, ключевые слова ru/en, старые имена\n/data/icons.json   — коллекция Iconify JSON\n/svg/<имя>.svg     — файл одной иконки\n/icons/            — все иконки списком'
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
  title: 'Иконки bx24 для AI-агентов — MCP, переход, рецепты',
  description: 'Как AI-агенту найти и подключить иконки Битрикс24 bx24: MCP-сервер b24-ui, codemod и навык перехода со старой библиотеки, рецепты для Nuxt, Vue и React, llms.txt.'
})
useHead({
  link: config.public.siteUrl ? [{ rel: 'canonical', href: `${config.public.siteUrl}/ai` }] : []
})
</script>

<template>
  <B24Container class="py-8 max-w-4xl">
    <nav class="text-sm text-(--tai-text-2) mb-4"><NuxtLink to="/" class="vsk-link">Каталог</NuxtLink> / Для AI</nav>
    <h1 class="text-2xl sm:text-3xl font-semibold text-[#1b1a22] dark:text-white">Иконки bx24 для AI-агентов</h1>
    <p class="mt-2 text-(--tai-text-2)">
      {{ summary?.icons ?? '' }} иконок коллекции <code class="font-mono">bx24</code><template v-if="summary?.version"> v{{ summary.version }}</template>.
      Имя иконки — <code class="font-mono">i-bx24-&lt;набор&gt;-&lt;имя&gt;</code> в Nuxt и b24-ui,
      <code class="font-mono">bx24:&lt;набор&gt;-&lt;имя&gt;</code> в Iconify. Имена не придумывайте: ищите их через MCP или в <NuxtLink to="/" class="vsk-link">каталоге</NuxtLink>.
    </p>

    <section v-for="b in blocks" :key="b.title" class="mt-8">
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
