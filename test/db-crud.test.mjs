import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord } from '../lib/db.mjs'

test('SQLite 种子播种、9组26指标与 CRUD 闭环', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedall-db-'))
  const db = openStore(join(dir, 'test.sqlite'))
  try {
    const res = seedDemoData(db)
    assert.equal(res.skipped, false)
    assert.equal(res.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.equal(boot.METRIC_DEFS.length, 26)
    assert.equal(boot.profiles.length, 2)
    assert.ok(boot.profiles[0].diagnosisGenetics.whoSubtypeText.includes('ETV6::RUNX1'))

    const created = createSubject(db, { name: '小宇', ageYears: 6, whoSubtypeText: 'Common B-ALL' })
    assert.equal(created.ok, true)
    assert.ok(created.profileKey.startsWith('pedall-'))

    const rec = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'ANC', date: '2026-11-27', value: 0.95, unit: '×10⁹/L' },
    })
    assert.equal(rec.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
    rmSync(dir, { recursive: true, force: true })
  }
})
