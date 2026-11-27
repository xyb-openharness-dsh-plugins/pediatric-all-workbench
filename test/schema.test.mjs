import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema.sql 与 0001_initial.sql 逐字节一致且无判读列', () => {
  const s1 = readFileSync(new URL('../schema/schema.sql', import.meta.url), 'utf8')
  const s2 = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url), 'utf8')
  const h1 = createHash('sha256').update(s1).digest('hex')
  const h2 = createHash('sha256').update(s2).digest('hex')
  assert.equal(h1, h2)
  assert.equal(/risk_level_calc|is_eligible|grade_eval|stage_calc|is_conclusion/i.test(s1), false)

  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    assert.ok(names.includes('pedall_diagnosis_genetics'))
    assert.ok(names.includes('mrd_bm_assessments'))
    assert.ok(names.includes('it_cns_procedures'))
    assert.ok(names.includes('peg_asp_hd_mtx_logs'))
    assert.ok(names.includes('maintenance_thiopurine_logs'))
    assert.ok(names.includes('immune_growth_cardiac_logs'))
    assert.ok(names.length >= 23)
  } finally {
    closeStore(db)
  }
})
