<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'

const config = useRuntimeConfig()
const route = useRoute()
const site = config.public.siteUrl
// Общее для всех страниц: og:url — адрес самой страницы, картинка и карточка для соцсетей (#110).
// Заголовок и описание по умолчанию — главной; страницы задают свои.
useSeoMeta({
  ogTitle: 'bx24 icons — иконки Битрикс24',
  ogDescription: 'Иконки Битрикс24 как коллекция Iconify bx24: поиск, темы, имена для Nuxt, b24-ui, Vue, React и SVG.',
  ogUrl: () => site ? `${site}${route.path}` : undefined,
  ogType: 'website',
  ogSiteName: 'bx24 icons',
  ogLocale: 'ru_RU',
  ogImage: site ? `${site}/og-image.png` : undefined,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'bx24 icons — иконки Битрикс24 для Nuxt, b24-ui, Vue и React',
  twitterCard: 'summary_large_image'
})
// Структурированные данные для поисковиков (#114): сайт с поиском и автор. Без адреса сайта — без них.
if (site) {
  useHead({
    script: [{
      type: 'application/ld+json',
      key: 'ld-site',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${site}/#website`,
            'url': `${site}/`,
            'name': 'bx24 icons',
            'description': 'Иконки Битрикс24 как коллекция Iconify bx24',
            'inLanguage': 'ru',
            'publisher': { '@id': `${site}/#org` },
            'potentialAction': {
              '@type': 'SearchAction',
              'target': { '@type': 'EntryPoint', 'urlTemplate': `${site}/?q={search_term_string}` },
              'query-input': 'required name=search_term_string'
            }
          },
          {
            '@type': 'Organization',
            '@id': `${site}/#org`,
            'name': 'bx-shef',
            'url': 'https://github.com/bx-shef',
            'logo': { '@type': 'ImageObject', 'url': `${site}/apple-touch-icon.png`, 'width': 180, 'height': 180 }
          }
        ]
      }).replace(/</g, '\\u003c') // закрывающий тег скрипта в адресе не выйдет из блока
    }]
  })
}
</script>

<template>
  <B24App :locale="ru">
    <a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:bg-white focus:text-[#1b1a22] focus:shadow">К содержимому</a>
    <AppHeader />
    <B24Main id="content" tabindex="-1">
      <NuxtPage />
    </B24Main>
    <AppFooter />
  </B24App>
</template>
