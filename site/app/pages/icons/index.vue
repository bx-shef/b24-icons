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
      <ul class="mt-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm">
        <li v-for="g in list" :key="g.base">
          <span class="text-(--tai-text-2)">{{ g.base }}:</span>
          <template v-for="(v, i) in g.variants" :key="v">
            <template v-if="i">, </template><a :href="`/icons/${v}`" class="vsk-link font-mono text-xs inline-block py-1">{{ v }}</a>
          </template>
        </li>
      </ul>
    </section>
  </B24Container>
</template>
