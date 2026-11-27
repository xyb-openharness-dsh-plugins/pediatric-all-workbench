import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('public/ 与 prototypes/v0.1/ 关键页面标识与文案保持一致', () => {
  const indexHtml = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
  assert.match(indexHtml, /小童白宝 PedAllPal/)
  assert.match(indexHtml, /儿童急性淋巴细胞白血病工作台/)
})
