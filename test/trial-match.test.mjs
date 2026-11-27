import test from 'node:test'
import assert from 'node:assert/strict'
import '../public/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('TRIAL_MATCH 导出完整且支持双签名 score() 与硬性排除', () => {
  assert.ok(TM && typeof TM.items === 'function' && typeof TM.score === 'function')

  const pedAllTrial = {
    title: '中国儿童急性淋巴细胞白血病协作组（CCCG-ALL-2020）',
    fullTitle: 'CCCG-ALL-2020 Risk-Stratified and MRD-Directed Study for Newly Diagnosed Pediatric ALL',
    conditions: ['Pediatric Acute Lymphoblastic Leukemia', 'ETV6::RUNX1'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
    isPedAllSpecific: true,
  }

  const sc1 = TM.score(pedAllTrial, { type: 'interventional', region: 'china', subtype: 'pedall_newly_lr_ir' })
  assert.equal(sc1.pct, 100)
  assert.equal(sc1.tier, '高度贴合偏好')

  const sc1b = TM.score(TM.items(pedAllTrial, { type: 'interventional', region: 'china', subtype: 'pedall_newly_lr_ir' }))
  assert.equal(sc1b.pct, sc1.pct)
  assert.equal(sc1b.tier, sc1.tier)

  const healthyTrial = {
    title: 'Phase 1 Study in Healthy Volunteers for Prophylactic Vaccine Immunogenicity',
    conditions: ['Healthy Volunteers'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    healthyVolunteers: true,
    isPedAllSpecific: false,
  }
  const scHealthy = TM.score(healthyTrial, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(scHealthy.pct, 0)
  assert.equal(scHealthy.tier, '硬性条件不满足')

  const nonPedAll = {
    title: 'Randomized Trial of Statin in Adult Hypertension',
    conditions: ['Hypertension'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    healthyVolunteers: false,
    isPedAllSpecific: false,
  }
  const sc3 = TM.score(nonPedAll, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
