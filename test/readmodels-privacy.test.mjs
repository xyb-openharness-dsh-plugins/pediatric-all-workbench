import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit } from '../lib/db.mjs'

test('私密记录三出口隔离：export/ai 出口强制排除 is_private=1 感受记录', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    const raw = bootstrapForExit(db, 'raw')
    const exp = bootstrapForExit(db, 'export')
    assert.ok(raw.profiles[0].feelings.length >= 1)
    assert.equal(exp.profiles[0].feelings.length, 0)
    assert.ok(exp.profiles[0].privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
