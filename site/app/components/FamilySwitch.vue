<script setup lang="ts">
// Переключатель «UI / JS SDK / Icons» — копия header/FamilySwitch.vue сайта b24-ui (bx-shef/b24-ui#138).
// Список постоянный: разметка на сервере и в браузере совпадает.
const props = withDefaults(defineProps<{ block?: boolean }>(), { block: false })
const products = FAMILY_PRODUCTS
</script>

<template>
  <nav
    aria-label="Продукты Bitrix24 для разработчиков"
    data-family-switch
    class="items-center gap-px rounded-full p-0.5 bg-(--ui-color-bg-content-secondary) ring ring-inset ring-(--ui-color-divider-default)"
    :class="props.block ? 'flex w-full' : 'inline-flex'"
  >
    <a
      v-for="product in products"
      :key="product.code"
      :href="product.to"
      :title="product.title"
      :data-product="product.code"
      :aria-current="product.code === CURRENT_PRODUCT ? 'page' : undefined"
      class="rounded-full px-3 py-1 text-sm leading-[18px] whitespace-nowrap text-center outline-none focus-visible:ring-2 focus-visible:ring-(--b24ui-accent) transition-colors"
      :class="[
        props.block ? 'flex-1 py-1.5' : '',
        product.code === CURRENT_PRODUCT
          ? 'bg-(--ui-color-bg-content-primary) text-(--b24ui-typography-label-color) font-(--ui-font-weight-bold) shadow-xs'
          : 'text-(--b24ui-typography-description-color) hover:text-(--b24ui-typography-label-color)'
      ]"
    >{{ product.label }}</a>
  </nav>
</template>
