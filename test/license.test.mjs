import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

// GitHub узнаёт MIT только в чистом тексте: дописанное после него даёт NOASSERTION (#114).
// Атрибуция иконок Bitrix24 — в NOTICE; оба файла едут в каждом npm-пакете (условие MIT).
const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const PACKAGES = ['icons-json', 'icons-svg', 'icons-migrate']

test('LICENSE — чистый MIT с правообладателями Bitrix24 и bx-shef', () => {
  const license = read('LICENSE')
  assert.match(license, /^MIT License\n\nCopyright \(c\) 2024 Bitrix24\nCopyright \(c\) 2026 /)
  assert.match(license, /Permission is hereby granted, free of charge/)
  assert.ok(license.trimEnd().endsWith('SOFTWARE.'), 'после текста MIT ничего нет — атрибуция в NOTICE')
})

test('NOTICE называет исходную библиотеку и её правообладателя', () => {
  const notice = read('NOTICE')
  assert.match(notice, /Copyright \(c\) 2024 Bitrix24/)
  assert.match(notice, /derived from https:\/\/github\.com\/bitrix24\/b24icons/)
})

test('LICENSE и NOTICE — в каждом npm-пакете', () => {
  for (const pkg of PACKAGES) {
    const { files } = JSON.parse(read(`packages/${pkg}/package.json`))
    for (const file of ['LICENSE', 'NOTICE']) {
      assert.ok(files.includes(file), `${pkg}: ${file} нет в files`)
      assert.equal(read(`packages/${pkg}/${file}`), read(file), `${pkg}/${file} не совпадает с корневым (нужна сборка)`)
    }
  }
})
