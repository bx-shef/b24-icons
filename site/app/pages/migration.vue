<script setup lang="ts">
const config = useRuntimeConfig()
const title = 'Переход с @bitrix24 на @bxshefby'
const description = 'Как заменить компоненты @bitrix24/b24icons-vue на иконки bx24 с помощью @bxshefby/icons-migrate.'

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
if (config.public.siteUrl) {
  useHead({ link: [{ rel: 'canonical', href: `${config.public.siteUrl}${ICONS_MIGRATION_URL}` }] })
}

const commands = [
  { project: 'B24 UI 2.17.0 и новее', command: 'npx @bxshefby/icons-migrate src --write' },
  { project: 'Nuxt с @nuxt/icon', command: 'npx @bxshefby/icons-migrate src --component Icon --write' },
  { project: 'Nuxt UI', command: 'npx @bxshefby/icons-migrate src --component UIcon --write' },
  { project: 'Vue с @iconify/vue', command: 'npx @bxshefby/icons-migrate src --component Icon --prefix bx24: --name-prop icon --write' }
]
</script>

<template>
  <B24Container class="py-8 max-w-4xl">
    <nav aria-label="Навигационная цепочка" class="mb-4 text-sm text-(--tai-text-2)">
      <NuxtLink to="/" class="vsk-link">Каталог</NuxtLink> / Переход на @bxshefby
    </nav>
    <h1 class="text-2xl sm:text-3xl font-semibold text-[#1b1a22] dark:text-white">{{ title }}</h1>
    <p class="mt-2 text-(--tai-text-2)">
      Замените импорты компонентов из <code>@bitrix24/b24icons-vue</code> на строковые имена из коллекции <code>bx24</code>.
      Например, <code>outline/CheckLIcon</code> становится <code>i-bx24-outline-check-l</code> в Nuxt и B24 UI или
      <code>bx24:outline-check-l</code> в Iconify.
    </p>

    <section class="mt-8 space-y-3">
      <h2 class="text-lg font-semibold">Подключите коллекцию</h2>
      <p>В B24 UI 2.17.0 и новее коллекция подключена модулем. Для Nuxt, Vue и React используйте примеры подключения в <NuxtLink to="/ai#nuxt" class="vsk-link">справочнике Icons</NuxtLink>.</p>
    </section>

    <section class="mt-8 space-y-3">
      <h2 class="text-lg font-semibold">Проверьте будущие замены</h2>
      <p>Запустите команду из корня проекта. Замените <code>src</code> на каталог с исходниками своего приложения. Для предварительной проверки возьмите команду для своего проекта из списка ниже и уберите <code>--write</code>. Codemod покажет отчёт с выбранными параметрами замены.</p>
      <p>Чтобы найти новое имя отдельной иконки, используйте <code>lookup</code>.</p>
      <pre class="overflow-x-auto rounded-md bg-black/5 dark:bg-white/10 p-3 text-sm"><code>npx @bxshefby/icons-migrate lookup outline/CheckLIcon</code></pre>
    </section>

    <section class="mt-8 space-y-3">
      <h2 class="text-lg font-semibold">Примените замену и проверьте результат</h2>
      <dl class="space-y-3">
        <div v-for="{ project, command } in commands" :key="project">
          <dt class="mb-1 font-medium">{{ project }}</dt>
          <dd><pre class="overflow-x-auto rounded-md bg-black/5 dark:bg-white/10 p-3 text-sm"><code>{{ command }}</code></pre></dd>
        </div>
      </dl>
      <p>Разберите пункты <code>manual:</code> из отчёта. В обычном Vue добавьте <code>import { Icon } from '@iconify/vue'</code> в файлы, где теперь используется <code>&lt;Icon&gt;</code>. Проверьте сборку и страницы с иконками. Удалите <code>@bitrix24/b24icons-vue</code>, когда старых импортов больше нет.</p>
      <a href="https://github.com/bx-shef/b24-icons#переход-со-старой-библиотеки" class="vsk-link">Примеры и ручные замены в README</a>
    </section>

    <section class="mt-8 space-y-3">
      <h2 class="text-lg font-semibold">Миграция с AI-агентом</h2>
      <p>Установите навык <code>bx24-icons-migration</code>. В npm-пакете он также доступен в <code class="break-all">node_modules/@bxshefby/icons-migrate/skills/bx24-icons-migration/SKILL.md</code>.</p>
      <pre class="overflow-x-auto rounded-md bg-black/5 dark:bg-white/10 p-3 text-sm"><code>npx skills add bx-shef/b24-icons --skill bx24-icons-migration</code></pre>
    </section>
  </B24Container>
</template>
