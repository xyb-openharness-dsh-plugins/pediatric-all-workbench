import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 双形态规范化与交界防重拼接', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('api/pediatric-all/'), '/api/pediatric-all')
  assert.equal(validateApiBase('/api/pediatric-all').ok, true)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('https://example.com').ok, false)
  assert.equal(buildApiUrl('', '/api/bootstrap'), '/api/bootstrap')
  assert.equal(buildApiUrl('/api/pediatric-all', '/api/bootstrap'), '/api/pediatric-all/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/pediatric-all'), 'hosted')
  assert.equal(guardStartupApiBase('/api').ok, false)
})
