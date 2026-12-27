<script setup lang="ts">
// Шапка по контракту сайтов семейства (bx-shef/b24-ui#193, .github/contributing/site-contract.md в b24-ui):
// переключатель «UI | JS SDK | Icons», бейдж версии, поиск, «Создать с AI», «Спросить AI», тема, GitHub.
// На узком экране сокращаем название продукта, оставляя версию и все три действия.
import { useMediaQuery } from '@vueuse/core'
import { RESOURCES, CREATE_APP_URL, ASK_AI_URL, ICONS_MIGRATION_URL } from '~/utils/resources'

// Скрытая при расширении окна шторка может перехватывать нажатия до явного закрытия.
const menuOpen = ref(false)
const desktop = useMediaQuery('(min-width: 1280px)')
watch(desktop, (wide) => {
  if (wide) menuOpen.value = false
})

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
  <!-- На 1024 px горизонтальное меню с сенсорными кнопками вытесняет GitHub за край. -->
  <B24Header
    v-model:open="menuOpen"
    mode="drawer"
    class="bg-(--ui-color-accent-soft-element-violet)/40 dark:bg-(--ui-color-copilot-bg-content-3)/40 backdrop-blur-md"
    :b24ui="{
      container: 'lg:ps-10.5 h-auto max-sm:gap-1',
      left: 'max-sm:gap-1',
      right: 'gap-1 max-[360px]:gap-0 sm:gap-3 max-sm:-me-3',
      center: 'hidden lg:hidden xl:flex',
      toggle: 'max-sm:size-11 max-sm:-ms-3 lg:inline-flex xl:hidden',
      content: 'lg:flex xl:hidden',
      overlay: 'lg:block xl:hidden'
    }"
  >
    <template #left>
      <div class="flex h-[58px] items-center gap-x-1.5 gap-y-0.5 max-sm:flex-wrap sm:pe-xs">
        <NuxtLink
          to="/"
          aria-label="bx-shef Icons — на главную"
          class="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-(--ui-font-weight-bold) text-label min-[420px]:gap-2 min-[420px]:text-base sm:text-lg"
        >
          <Cornflower class="size-[18px] shrink-0 min-[420px]:size-6" />
          <span><span class="max-[360px]:hidden">bx-shef </span>Icons</span>
        </NuxtLink>
        <a
          v-if="summary?.version"
          :href="`https://www.npmjs.com/package/@bxshefby/icons-json/v/${summary.version}`"
          target="_blank"
          class="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-(--b24ui-accent) min-[420px]:mb-4"
          title="Версия коллекции @bxshefby/icons-json"
        >
          <B24Badge :label="`v${summary.version}`" color="air-primary-copilot" size="xs" class="text-xs dark:text-(--ui-color-base-black-fixed)" />
        </a>
      </div>
      <FamilySwitch class="ms-1 max-lg:hidden" />
    </template>

    <B24NavigationMenu :items="links" orientation="horizontal" />

    <template #right>
      <B24Button
        icon="i-bx24-main-search-2"
        aria-label="Поиск иконок"
        color="air-tertiary-no-accent"
        class="max-sm:size-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        @click="openSearch"
      />
      <B24Button
        :to="ASK_AI_URL"
        target="_blank"
        icon="i-bx24-outline-ai-stars"
        color="air-selection"
        aria-label="Спросить AI"
        class="max-sm:size-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
      />
      <B24ColorModeButton class="max-sm:size-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11" />
      <B24Button
        aria-label="bx-shef Icons на GitHub"
        icon="i-bx24-social-github"
        to="https://github.com/bx-shef/b24-icons"
        target="_blank"
        size="sm"
        class="max-sm:hidden pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        :b24ui="{ baseLine: '[--ui-btn-icon-size:16px]' }"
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
