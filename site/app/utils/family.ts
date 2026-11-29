/**
 * Продукты линейки для переключателя в шапке — тот же список и вид, что у сайта b24-ui
 * (bx-shef/b24-ui docs/shared/family.ts, #138), чтобы три сайта переключались одинаково (bx-shef/b24-icons#46).
 */
export interface FamilyProduct {
  code: 'ui' | 'sdk' | 'icons'
  label: string
  to: string
  title: string
}

/** Продукт, на сайте которого мы находимся. */
export const CURRENT_PRODUCT: FamilyProduct['code'] = 'icons'

export const FAMILY_PRODUCTS: readonly FamilyProduct[] = [
  { code: 'ui', label: 'UI', to: 'https://b24-ui.bx-shef.by/', title: 'Bitrix24 UI — компоненты для приложений' },
  { code: 'sdk', label: 'JS SDK', to: 'https://b24-js-sdk.bx-shef.by/', title: 'B24 JS SDK — работа с REST API Битрикс24' },
  { code: 'icons', label: 'Icons', to: '/', title: 'B24 Icons — иконки в стиле Битрикс24' }
]
