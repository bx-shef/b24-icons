<script setup lang="ts">
import { ru } from '@bxshefby/b24ui-nuxt/locale'
import type { NuxtError } from '#app'

// Своя страница ошибки: без неё Nuxt показывает английскую заглушку без шапки сайта (404.html, #99)
const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: notFound.value ? 'Страница не найдена — bx24 icons' : 'Ошибка — bx24 icons' })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <B24App :locale="ru">
    <AppHeader />
    <B24Main id="content" tabindex="-1">
      <B24Container class="py-16 max-w-2xl">
        <p class="text-sm text-(--tai-text-2)">{{ error.statusCode }}</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">
          {{ notFound ? 'Такой страницы нет' : 'Что-то пошло не так' }}
        </h1>
        <p class="mt-3 text-(--tai-text-2)">
          {{ notFound ? 'Возможно, иконку переименовали или адрес набран с ошибкой. Найдите её в каталоге — по-русски, по-английски или по старому имени компонента.' : 'Обновите страницу или вернитесь в каталог.' }}
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <B24Button color="air-primary" label="В каталог" @click="clearError({ redirect: '/' })" />
          <B24Button color="air-tertiary" label="Все иконки списком" @click="clearError({ redirect: '/icons/' })" />
        </div>
      </B24Container>
    </B24Main>
    <AppFooter />
  </B24App>
</template>
