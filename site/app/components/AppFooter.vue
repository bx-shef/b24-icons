<script setup lang="ts">
import { RESOURCES } from '~/utils/resources'

const config = useRuntimeConfig()
const sites = RESOURCES.filter(r => r.to.startsWith('http') && !r.to.includes('npmjs'))
</script>

<template>
  <B24Footer>
    <template #left>
      <div class="text-sm text-(--tai-text-2) space-y-1">
        <p class="flex flex-wrap gap-x-4 gap-y-1">
          <a v-for="r in sites" :key="r.to" class="vsk-link inline-block py-1" :href="r.to" target="_blank">{{ r.label }}</a>
          <a class="vsk-link inline-block py-1" href="https://github.com/bx-shef/b24-icons" target="_blank">GitHub</a>
        </p>
        <p>
          <a class="vsk-link inline-block py-1" href="https://github.com/bx-shef/b24-icons/blob/main/LICENSE" target="_blank">Лицензия MIT</a>
          © 2024 Bitrix24, © 2026 ООО «БэИксШефБай». Иконки основаны на bitrix24/b24icons.
        </p>
      </div>
    </template>
    <template #right>
      <!-- Отзыв согласия на cookie (cookie-consent.js): только когда на сайте есть Метрика -->
      <button
        v-if="config.public.yandexMetrikaId"
        type="button"
        data-cookie-settings
        class="text-sm text-(--tai-text-2) hover:underline"
      >
        Настроить cookie
      </button>
    </template>
  </B24Footer>
</template>
