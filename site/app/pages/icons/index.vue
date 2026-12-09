<script setup lang="ts">
// Все иконки списком: обычные ссылки на /icons/<имя>, без JS (bx-shef/b24-icons#46).
const config = useRuntimeConfig()
const { data } = await useFetch('/api/all-icons')
const groups = computed(() => data.value?.groups ?? [])
const letters = computed(() => {
  const map = new Map<string, typeof groups.value>()
  for (const g of groups.value) {
    const l = /^[a-z]/.test(g.base) ? g.base[0]! : '#'
    map.set(l, [...(map.get(l) ?? []), g])
  }
  return [...map.entries()]
})
const total = computed(() => groups.value.reduce((n, g) => n + g.variants.length, 0))

useSeoMeta({
  title: 'Все иконки bx24 списком — иконки Битрикс24',
  description: `Полный список ${total.value} иконок коллекции bx24 по алфавиту: ссылки на страницы с SVG и примерами для Nuxt, b24-ui, Vue и React.`,
  ogTitle: 'Все иконки bx24 списком',
  ogDescription: `${total.value} иконок коллекции bx24 по алфавиту, ссылки на страницы с SVG.`
})
useHead({
  link: config.public.siteUrl ? [{ rel: 'canonical', href: `${config.public.siteUrl}/icons/` }] : []
})
</script>

<template>
  <B24Container class="py-8">
    <nav aria-label="Навигационная цепочка" class="text-sm text-(--tai-text-2) mb-4"><NuxtLink to="/" class="vsk-link">Каталог</NuxtLink> / Все иконки</nav>
    <h1 class="text-2xl sm:text-3xl font-semibold text-[#1b1a22] dark:text-white">Все иконки списком</h1>
    <p class="mt-1 text-(--tai-text-2)">{{ total }} иконок, {{ groups.length }} групп. Поиск и предпросмотр — в <NuxtLink to="/" class="vsk-link">каталоге</NuxtLink>.</p>
    <p class="mt-3 flex flex-wrap gap-1 text-sm">
      <a v-for="[l] in letters" :key="l" :href="`#${l}`" class="vsk-link inline-flex items-center justify-center min-w-7 min-h-7">{{ l.toUpperCase() }}</a>
    </p>
    <section v-for="[l, list] in letters" :id="l" :key="l" class="mt-6">
      <h2 class="text-lg font-semibold text-[#1b1a22] dark:text-white">{{ l.toUpperCase() }}</h2>
      <!-- Группа — заголовок и варианты плашками, а не сплошной список ссылок (визуальный аудит, #112) -->
      <ul class="mt-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-sm">
        <li v-for="g in list" :key="g.base" class="min-w-0">
          <span class="font-medium text-[#1b1a22] dark:text-white">{{ g.base }}</span>
          <span class="mt-1 flex flex-wrap gap-1">
            <a
              v-for="v in g.variants"
              :key="v"
              :href="`/icons/${v}`"
              class="font-mono text-xs rounded-md px-1.5 py-1 bg-black/5 dark:bg-white/10 text-(--tai-text-2) hover:text-[#1b1a22] dark:hover:text-white hover:bg-black/10 dark:hover:bg-white/15 focus-visible:outline-2 transition-colors"
            >{{ v }}</a>
          </span>
        </li>
      </ul>
    </section>
  </B24Container>
</template>
