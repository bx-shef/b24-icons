// Публичный каталог иконок bx24 на b24-ui (bx-shef/b24-icons#20). Статическая генерация:
// `pnpm site` → site-dist/ (образ deploy/Dockerfile). Данные коллекции — в public/data
// (кладёт scripts/site.mjs из packages/icons-json), страница читает их в браузере.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '')

// Страница на каждую видимую иконку: /icons/<имя> (bx-shef/b24-icons#20). Коллекцию собирает `pnpm build`.
const collection = JSON.parse(readFileSync(fileURLToPath(new URL('../packages/icons-json/icons.json', import.meta.url)), 'utf8'))
const iconRoutes = Object.entries(collection.icons as Record<string, { hidden?: boolean }>)
  .filter(([, icon]) => !icon.hidden)
  .map(([name]) => `/icons/${name}`)

export default defineNuxtConfig({
  modules: ['@bxshefby/b24ui-nuxt'],

  // CSS только для компонентов, которые есть в каталоге, а не для всей библиотеки: entry.css блокирует первую
  // отрисовку (Lighthouse mobile, #72). Опция модуля b24-ui (как в Nuxt UI) — ищет B24* в app/.
  // tokens: 'components' — только токены Air, которые читают компоненты (b24-ui 2.21, bx-shef/b24-ui#261): без токенов
  // чата, левого меню, bitrix-gpt и палитры, каталог их не использует.
  b24ui: {
    tokens: 'components',
    experimental: { componentDetection: true }
  },

  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'bx24 icons — иконки Битрикс24',
      meta: [
        { name: 'description', content: 'Иконки Битрикс24 как коллекция Iconify bx24: поиск по-русски и по-английски, темы, имена для Nuxt, b24-ui, Vue, React и SVG.' }
      ],
      // Keep ?q=&set=&theme=&icon= before Nuxt hydrates the prerendered "/" and drops them
      script: [
        { innerHTML: 'if(location.pathname==="/")window.__bx24Search=location.search', tagPosition: 'head' },
        // Класс темы до первой отрисовки (без вспышки) — та же логика, что у useColorMode b24-ui
        // (ключ vueuse-color-scheme; нет выбора — системная тема). Копия из docs/nuxt.config.ts bx-shef/b24-ui.
        {
          innerHTML: '(function(){try{var k="vueuse-color-scheme",s=localStorage.getItem(k);if(s==="edge-dark"){s="dark";localStorage.setItem(k,s)}var m=s&&s!=="auto"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"edge-light");if(m==="light")m="edge-light";document.documentElement.classList.add(m)}catch(e){document.documentElement.classList.add("edge-light")}})()',
          tagPosition: 'head'
        }
      ],
      link: [
        // canonical — на каждой странице свой (index.vue, icons/*.vue), общий здесь дал бы два тега
        // SVG — для браузеров, что его понимают; ICO и PNG — запасные (старые браузеры, закладки, iOS) (#114)
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ]
    }
  },

  runtimeConfig: {
    public: {
      siteUrl,
      // Яндекс Метрика: номер вшивается при генерации (deploy/Dockerfile, секрет YANDEX_METRIKA_ID).
      // Пусто — ни счётчика, ни баннера cookie (plugins/metrika.client.ts).
      yandexMetrikaId: process.env.NUXT_PUBLIC_YANDEX_METRIKA_ID ?? ''
    }
  },


  nitro: {
    prerender: { routes: ['/', '/icons/', '/ai', '/migration', ...iconRoutes], crawlLinks: false }
  },

  compatibilityDate: '2026-11-01'
})
