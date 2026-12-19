<script setup lang="ts">
// Шапка по контракту сайтов семейства (bx-shef/b24-ui#193, .github/contributing/site-contract.md в b24-ui):
// переключатель «UI | JS SDK | Icons», бейдж версии, поиск, «Создать с AI», «Спросить AI», тема, GitHub;
// на узком экране то же — в шапке и в шторке меню. Кнопки-значки — размера по умолчанию, как в шапке b24-ui (34 px, #112);
// «Спросить AI» уже 360 px — в шторке: на 320 вместе с ней шапка шире окна.
import { RESOURCES, CREATE_APP_URL, ASK_AI_URL, ICONS_MIGRATION_URL } from '~/utils/resources'

const route = useRoute()
const { data: summary } = await useFetch('/api/summary')

const resources = RESOURCES.map(r => ({
  label: r.label,
  description: r.description,
  to: r.to,
  target: r.current ? undefined : '_blank',
  current: !!r.current
}))

const migrationLink = computed(() => ({
  label: 'Переход на @bxshefby',
  to: ICONS_MIGRATION_URL,
  active: route.path === ICONS_MIGRATION_URL
}))

// «Каталог» — логотип; в меню шапки не дублируем, иначе на 1024 px шапка шире окна
const links = computed(() => [
  { label: 'Все иконки', to: '/icons/', active: route.path === '/icons/' || route.path === '/icons' },
  { label: 'Для AI', to: '/ai', active: route.path.startsWith('/ai') },
  { label: 'Создать с AI', to: CREATE_APP_URL, target: '_blank' },
  { label: 'Ресурсы', children: [migrationLink.value, ...resources] }
])

const mobileLinks = computed(() => [
  { label: 'Каталог', to: '/', active: route.path === '/' },
  ...links.value.filter(l => !l.children),
  migrationLink.value,
  { label: 'Спросить AI', to: ASK_AI_URL, target: '_blank' },
  // «Иконки bx24» — этот же сайт: в шторке он дублировал «Каталог» вторым активным пунктом (#112)
  ...resources.filter(r => !r.current)
])

/** Поиск — поле каталога на главной; с других страниц — переход на главную, поле в фокусе (autofocus). */
async function openSearch() {
  if (route.path !== '/') await navigateTo('/')
  // после перехода поле появляется не сразу (гидрация главной): ждём до ~1 с, иначе фокус остаётся на кнопке (#99)
  let input: HTMLInputElement | null = null
  for (let i = 0; i < 60 && !input; i++) {
    await new Promise(r => requestAnimationFrame(r))
    input = document.querySelector<HTMLInputElement>('input[aria-label="Поиск иконок"]')
  }
  input?.focus()
  input?.scrollIntoView({ block: 'center' })
}
</script>

<template>
  <B24Header
    mode="drawer"
    class="bg-(--ui-color-accent-soft-element-violet)/40 dark:bg-(--ui-color-copilot-bg-content-3)/40 backdrop-blur-md"
    :b24ui="{ right: 'gap-1 sm:gap-3' }"
  >
    <template #left>
      <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-lg max-[374px]:gap-1 max-[374px]:text-base" aria-label="bx-shef Icons — на главную">
        <Cornflower class="size-7" />
        <span class="whitespace-nowrap text-[#1b1a22] dark:text-white">bx-shef <span class="vsk-gradient-text">Icons</span></span>
      </NuxtLink>
      <a
        v-if="summary?.version"
        :href="`https://www.npmjs.com/package/@bxshefby/icons-json/v/${summary.version}`"
        target="_blank"
        class="ms-2 rounded-full px-2 py-0.5 max-[374px]:ms-0 max-[374px]:px-1 text-xs font-mono text-(--b24ui-typography-description-color) ring ring-inset ring-(--ui-color-divider-default) hover:text-(--b24ui-typography-label-color) outline-none focus-visible:ring-2 focus-visible:ring-(--b24ui-accent)"
        :title="`Версия коллекции @bxshefby/icons-json`"
      >v{{ summary.version }}</a>
      <FamilySwitch class="ms-3 max-lg:hidden" />
    </template>

    <B24NavigationMenu :items="links" orientation="horizontal" />

    <template #right>
      <B24Button
        icon="i-bx24-main-search-2"
        aria-label="Поиск иконок"
        color="air-tertiary"
        @click="openSearch"
      />
      <B24Button
        :to="ASK_AI_URL"
        target="_blank"
        icon="i-bx24-outline-ai-stars"
        color="air-selection"
        aria-label="Спросить AI"
        class="max-[359px]:hidden"
      />
      <B24ColorModeButton />
      <B24Button
        aria-label="bx-shef Icons на GitHub"
        icon="i-bx24-social-github"
        to="https://github.com/bx-shef/b24-icons"
        target="_blank"
        size="sm"
        class="max-sm:hidden"
      />
    </template>

    <template #body>
      <FamilySwitch block class="mb-4" />
      <B24NavigationMenu orientation="vertical" :items="mobileLinks" class="-mx-2.5" />
      <B24Button
        class="mt-4"
        aria-label="bx-shef Icons на GitHub"
        icon="i-bx24-social-github"
        label="GitHub"
        to="https://github.com/bx-shef/b24-icons"
        target="_blank"
        size="sm"
      />
    </template>
  </B24Header>
</template>
