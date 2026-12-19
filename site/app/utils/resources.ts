/** Ресурсы линейки bx-shef: шапка («Ресурсы») и подвал каталога. */
export const RESOURCES = [
  { label: 'Bitrix24 JS SDK', description: 'b24-js-sdk.bx-shef.by', to: 'https://b24-js-sdk.bx-shef.by' },
  { label: 'Bitrix24 UI', description: 'b24-ui.bx-shef.by', to: 'https://b24-ui.bx-shef.by' },
  { label: 'Шаблоны', description: '11 бизнес-шаблонов b24-ui', to: 'https://b24-ui.bx-shef.by/templates/' },
  { label: 'Иконки bx24', description: 'b24-icons.bx-shef.by', to: '/', current: true },
  { label: 'npm: @bxshefby/icons-json', description: 'npmjs.com', to: 'https://www.npmjs.com/package/@bxshefby/icons-json' }
]

export const ICONS_MIGRATION_URL = '/ai#migrate'

/**
 * «Спросить AI» об иконке: чат документации b24-ui с готовым вопросом (bx-shef/b24-ui#139, #151).
 * Свой LLM у каталога нет — чат и MCP иконок живут в b24-ui. Текст до 500 символов, отправляет человек.
 */
export function askAiUrl(name: string): string {
  const question = `Как использовать иконку i-bx24-${name} в Bitrix24 UI (B24Button, B24Icon) и в Vue? Есть ли похожие иконки?`
  return `https://b24-ui.bx-shef.by/?ask=${encodeURIComponent(question)}`
}

/** Общая страница «Создать приложение с AI» на сайте b24-ui (bx-shef/b24-ui#193, #198) — одна для трёх сайтов. */
export const CREATE_APP_URL = 'https://b24-ui.bx-shef.by/vibecoding/'

/** «Спросить AI» в шапке: чат документации b24-ui с вопросом про иконки (отправляет человек). */
export const ASK_AI_URL = `https://b24-ui.bx-shef.by/?ask=${encodeURIComponent('Как подобрать и подключить иконки bx24 в приложении на Bitrix24 UI?')}`
