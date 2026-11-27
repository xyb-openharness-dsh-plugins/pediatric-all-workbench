/**
 * 小童白宝 PedAllPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'pedall_diagnosis_genetics', 'mrd_bm_assessments', 'treatment_courses',
  'it_cns_procedures', 'peg_asp_hd_mtx_logs', 'maintenance_thiopurine_logs',
  'immune_growth_cardiac_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'mrd_bm_response', title: '1. 诱导/巩固骨髓 MRD 与形态学' },
  { key: 'maintenance_wbc_anc', title: '2. 维持期 6-MP/MTX 靶向 WBC/ANC 窗口' },
  { key: 'peg_asp_toxicity', title: '3. 培门冬酶（PEG-Asp）凝血、血脂与过敏监测' },
  { key: 'hd_mtx_elimination', title: '4. 大剂量甲氨蝶呤（HD-MTX 2–5 g/m²）排泄与解救' },
  { key: 'cns_it_prophylaxis', title: '5. 中枢白血病预防与三联鞘注（IT）' },
  { key: 'hepatic_thiopurine_metab', title: '6. 维持期药物性肝损与巯嘌呤代谢' },
  { key: 'steroid_on_glucose', title: '7. 激素/门冬相关骨坏死与血糖监测' },
  { key: 'immune_pjp_vaccine', title: '8. 免疫重建、PJP 预防与疫苗补种' },
  { key: 'growth_cardiac_survivorship', title: '9. 儿童生长发育与心脏远期随访' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insDiag = db.prepare(`INSERT INTO pedall_diagnosis_genetics
      (profile_key, diagnosis_date, lineage_text, who_subtype_text, fusion_genetics_text, risk_group_text, baseline_wbc_cns_text, pgx_nudt15_tpmt_text, diagnosis_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insMrd = db.prepare(`INSERT INTO mrd_bm_assessments
      (profile_key, assessed_on, timepoint_label, bm_blast_pct, flow_mrd_pct, mrd_grade, mrd_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insTrt = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, it_injection_cnt, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insIt = db.prepare(`INSERT INTO it_cns_procedures
      (profile_key, procedure_date, it_seq_label, drugs_dose_text, csf_wbc, csf_rbc, cns_grade, csf_note_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insPegMtx = db.prepare(`INSERT INTO peg_asp_hd_mtx_logs
      (profile_key, event_date, module_tag, fibrinogen_gl, at3_pct, triglycerides, amylase_ul, asp_allergy_grade, mtx_48h_umol, urine_ph_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insMaint = db.prepare(`INSERT INTO maintenance_thiopurine_logs
      (profile_key, logged_on, wbc_count, anc_value, alt_ul, dbil_umol, rbc_6tgn, dose_note_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insImmune = db.prepare(`INSERT INTO immune_growth_cardiac_logs
      (profile_key, logged_on, serum_igg, alc_value, pjp_smz_note, vaccine_plan_text, echo_lvef, anthracycline_note, height_sds, bmi_sds, lansky_score, avn_mri_note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, logged_on, title, content, mood_tag, is_private, ver) VALUES (?,?,?,?,?,?,1)`)
    const insPrep = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_date, category, content, done, is_private, ver) VALUES (?,?,?,?,?,0,1)`)
    const insView = db.prepare(`INSERT INTO viewpoints
      (profile_key, logged_on, speaker, topic, content, is_private, ver) VALUES (?,?,?,?,?,0,1)`)
    const insRpt = db.prepare(`INSERT INTO reports
      (profile_key, report_date, report_type, title, summary, org, is_private, ver) VALUES (?,?,?,?,?,?,0,1)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, hospital_name, department, physician, visit_date, note, is_primary, is_private, ver) VALUES (?,?,?,?,?,?,?,0,1)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, is_private, created_on) VALUES (?,?,?,?,?,0,?)`)
    const insMedReal = db.prepare(`INSERT INTO meds
      (profile_key, drug_name, dose_text, schedule, start_date, end_date, purpose, is_private, ver) VALUES (?,?,?,?,?,?,?,0,1)`)
    const insFact = db.prepare(`INSERT INTO profile_facts
      (profile_key, fact_key, fact_value, recorded_on, is_private, ver) VALUES (?,?,?,?,0,1)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)

    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(p.dashKeys || ['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'ECHO_LVEF']),
        seed.TODAY, p.isDemo ? 1 : 0,
      )
      ;(seed.METRIC_GROUPS || DEFAULT_METRIC_GROUPS).forEach((g, idx) => {
        insGroupTitle.run(p.id, g.key, g.title, idx)
      })
      if (p.diagnosisGenetics) {
        const dg = p.diagnosisGenetics
        insDiag.run(
          p.id, dg.diagnosisDate ?? null, dg.lineageText, dg.whoSubtypeText ?? null,
          dg.fusionGeneticsText ?? null, dg.riskGroupText ?? null, dg.baselineWbcCnsText ?? null,
          dg.pgxNudt15TpmtText ?? null, dg.diagnosisOrg ?? null, dg.reportRef ?? null, seed.TODAY,
        )
        if (dg.subtypeLabel) insFact.run(p.id, 'pedall_subtype_label', dg.subtypeLabel, seed.TODAY)
      }
      for (const m of p.mrdAssessments || []) {
        insMrd.run(p.id, m.assessedOn, m.timepointLabel, m.bmBlastPct ?? null, m.flowMrdPct ?? null, m.mrdGrade ?? null, m.mrdNoteVerbatim ?? null, m.scanOrg ?? null, m.note ?? null, seed.TODAY)
      }
      for (const l of p.labs || []) {
        insLab.run(p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null, l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null, l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null)
      }
      for (const t of p.treatments || []) {
        insTrt.run(p.id, t.courseKind || 'other', t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null, t.itInjectionCnt ?? null, t.cycleCount ?? null, t.cumulativeNote ?? null, t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY)
      }
      for (const it of p.itProcedures || []) {
        insIt.run(p.id, it.procedureDate, it.itSeqLabel ?? null, it.drugsDoseText ?? null, it.csfWbc ?? null, it.csfRbc ?? null, it.cnsGrade ?? null, it.csfNoteText ?? null, it.org ?? null, seed.TODAY)
      }
      for (const pm of p.pegMtxLogs || []) {
        insPegMtx.run(p.id, pm.eventDate, pm.moduleTag, pm.fibrinogenGl ?? null, pm.at3Pct ?? null, pm.triglycerides ?? null, pm.amylaseUl ?? null, pm.aspAllergyGrade ?? null, pm.mtx48hUmol ?? null, pm.urinePhText ?? null, pm.org ?? null, seed.TODAY)
      }
      for (const ml of p.maintLogs || []) {
        insMaint.run(p.id, ml.loggedOn, ml.wbcCount ?? null, ml.ancValue ?? null, ml.altUl ?? null, ml.dbilUmol ?? null, ml.rbc6Tgn ?? null, ml.doseNoteText ?? null, ml.org ?? null, seed.TODAY)
      }
      for (const ig of p.immuneGrowthLogs || []) {
        insImmune.run(p.id, ig.loggedOn, ig.serumIgg ?? null, ig.alcValue ?? null, ig.pjpSmzNote ?? null, ig.vaccinePlanText ?? null, ig.echoLvef ?? null, ig.anthracyclineNote ?? null, ig.heightSds ?? null, ig.bmiSds ?? null, ig.lanskyScore ?? null, ig.avnMriNote ?? null, seed.TODAY)
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.date || seed.TODAY, f.title ?? null, f.content, f.mood ?? null, f.private === false ? 0 : 1)
      }
      for (const vp of p.visitPrep || []) {
        insPrep.run(p.id, vp.date ?? null, vp.category ?? null, vp.content, vp.done ? 1 : 0)
      }
      for (const vw of p.viewpoints || []) {
        insView.run(p.id, vw.date || seed.TODAY, vw.speaker || '家长代记', vw.topic || '随访记录', vw.content)
      }
      for (const r of p.reports || []) {
        insRpt.run(p.id, r.date ?? null, r.type || '门诊小结', r.title, r.summary ?? null, r.org ?? null)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.hospitalName, h.department ?? null, h.physician ?? null, h.visitDate ?? null, h.note ?? null, h.isPrimary ? 1 : 0)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.date ?? null, d.state ?? '已登记', seed.TODAY)
      }
      for (const m of p.meds || []) {
        insMedReal.run(p.id, m.name, m.dose ?? null, m.schedule ?? null, m.startDate ?? null, m.endDate ?? null, m.purpose ?? null)
      }
    }

    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_cache
      (record_id, nct_id, title, full_title, study_type, raw_study_type, overall_status, phases_json, conditions_json, interventions_json, countries_json, has_china_site, healthy_volunteers, is_pedall_specific, source_url, status_note, snapshot_date)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    for (const tr of seed.TRIAL_SAMPLES || []) {
      insTrial.run(
        tr.recordId, tr.nctId ?? null, tr.title, tr.fullTitle ?? null, tr.studyType ?? null,
        tr.rawStudyType ?? null, tr.overallStatus ?? null, JSON.stringify(tr.phases || []),
        JSON.stringify(tr.conditions || []), JSON.stringify(tr.interventions || []),
        JSON.stringify(tr.countries || []), tr.hasChinaSite ? 1 : 0,
        tr.healthyVolunteers ? 1 : 0, tr.isPedAllSpecific ? 1 : 0,
        tr.sourceUrl ?? null, tr.statusNote ?? null, tr.snapshotDate ?? seed.TODAY,
      )
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  const seed = loadDemoSeed()
  const extraByKey = {}
  for (const m of seed.METRIC_DEFS || []) extraByKey[m.key] = m
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord ASC, rowid ASC').all().map((r) => {
    const ex = extraByKey[r.key] || {}
    return {
      key: r.key,
      title: r.title,
      shortTitle: ex.shortTitle || r.title,
      category: r.category,
      unit: r.unit,
      decimals: r.decimals,
      chartMode: r.chart_mode,
      discrete: r.chart_mode === 'dots' || Boolean(ex.discrete),
      changeMode: r.change_mode,
      color: r.color,
      ctcaeTerm: r.ctcae_term,
      refText: ex.refText || r.note || '',
      note: r.note,
    }
  })
}

export function readSubject(db, profileKey) {
  const row = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!row) return null
  const dgRow = db.prepare('SELECT * FROM pedall_diagnosis_genetics WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'pedall_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const mrdRows = db.prepare('SELECT * FROM mrd_bm_assessments WHERE profile_key = ? ORDER BY assessed_on ASC, rowid ASC').all(profileKey)
  const labRows = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on ASC, rowid ASC').all(profileKey)
  const trtRows = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? ORDER BY start_date ASC, rowid ASC').all(profileKey)
  const itRows = db.prepare('SELECT * FROM it_cns_procedures WHERE profile_key = ? ORDER BY procedure_date ASC, rowid ASC').all(profileKey)
  const pegMtxRows = db.prepare('SELECT * FROM peg_asp_hd_mtx_logs WHERE profile_key = ? ORDER BY event_date ASC, rowid ASC').all(profileKey)
  const maintRows = db.prepare('SELECT * FROM maintenance_thiopurine_logs WHERE profile_key = ? ORDER BY logged_on ASC, rowid ASC').all(profileKey)
  const immuneRows = db.prepare('SELECT * FROM immune_growth_cardiac_logs WHERE profile_key = ? ORDER BY logged_on ASC, rowid ASC').all(profileKey)
  const feelRows = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY logged_on DESC, rowid DESC').all(profileKey)
  const prepRows = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid ASC').all(profileKey)
  const viewRows = db.prepare('SELECT * FROM viewpoints WHERE profile_key = ? ORDER BY rowid ASC').all(profileKey)
  const rptRows = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY report_date DESC, rowid DESC').all(profileKey)
  const hospRows = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY is_primary DESC, rowid ASC').all(profileKey)
  const docRows = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY rowid ASC').all(profileKey)
  const medRows = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid ASC').all(profileKey)

  return {
    id: row.profile_key,
    name: row.name,
    ageYears: row.age_years,
    tag: row.meta,
    headline: row.headline,
    anchorDate: row.anchor_date,
    anchorLabel: row.anchor_label,
    actionPlan: row.action_plan,
    dashKeys: JSON.parse(row.dash_keys || '[]'),
    isDemo: Boolean(row.is_demo),
    diagnosisGenetics: dgRow ? {
      diagnosisDate: dgRow.diagnosis_date,
      lineageText: dgRow.lineage_text,
      whoSubtypeText: dgRow.who_subtype_text,
      fusionGeneticsText: dgRow.fusion_genetics_text,
      riskGroupText: dgRow.risk_group_text,
      baselineWbcCnsText: dgRow.baseline_wbc_cns_text,
      pgxNudt15TpmtText: dgRow.pgx_nudt15_tpmt_text,
      diagnosisOrg: dgRow.diagnosis_org,
      reportRef: dgRow.report_ref,
      subtypeLabel: subtypeFact?.fact_value ?? null,
    } : null,
    mrdAssessments: mrdRows.map((m) => ({
      id: m.id,
      assessedOn: m.assessed_on,
      timepointLabel: m.timepoint_label,
      bmBlastPct: m.bm_blast_pct,
      flowMrdPct: m.flow_mrd_pct,
      mrdGrade: m.mrd_grade,
      mrdNoteVerbatim: m.mrd_note_verbatim,
      scanOrg: m.scan_org,
      note: m.note,
      private: Boolean(m.is_private),
    })),
    labs: labRows.map((l) => ({
      id: l.id,
      metricKey: l.metric_key,
      date: l.measured_on,
      carePhase: l.care_phase,
      value: l.value,
      valueText: l.value_text,
      unit: l.unit,
      refLow: l.ref_low,
      refHigh: l.ref_high,
      method: l.method,
      org: l.org,
      note: l.note,
      private: Boolean(l.is_private),
    })),
    treatments: trtRows.map((t) => ({
      id: t.id,
      courseKind: t.course_kind,
      title: t.title,
      regimenText: t.regimen_text,
      startDate: t.start_date,
      endDate: t.end_date,
      itInjectionCnt: t.it_injection_cnt,
      cycleCount: t.cycle_count,
      cumulativeNote: t.cumulative_note,
      statusText: t.status_text,
      org: t.org,
      note: t.note,
      private: Boolean(t.is_private),
    })),
    itProcedures: itRows.map((it) => ({
      id: it.id,
      procedureDate: it.procedure_date,
      itSeqLabel: it.it_seq_label,
      drugsDoseText: it.drugs_dose_text,
      csfWbc: it.csf_wbc,
      csfRbc: it.csf_rbc,
      cnsGrade: it.cns_grade,
      csfNoteText: it.csf_note_text,
      org: it.org,
      private: Boolean(it.is_private),
    })),
    pegMtxLogs: pegMtxRows.map((pm) => ({
      id: pm.id,
      eventDate: pm.event_date,
      moduleTag: pm.module_tag,
      fibrinogenGl: pm.fibrinogen_gl,
      at3Pct: pm.at3_pct,
      triglycerides: pm.triglycerides,
      amylaseUl: pm.amylase_ul,
      aspAllergyGrade: pm.asp_allergy_grade,
      mtx48hUmol: pm.mtx_48h_umol,
      urinePhText: pm.urine_ph_text,
      org: pm.org,
      private: Boolean(pm.is_private),
    })),
    maintLogs: maintRows.map((ml) => ({
      id: ml.id,
      loggedOn: ml.logged_on,
      wbcCount: ml.wbc_count,
      ancValue: ml.anc_value,
      altUl: ml.alt_ul,
      dbilUmol: ml.dbil_umol,
      rbc6Tgn: ml.rbc_6tgn,
      doseNoteText: ml.dose_note_text,
      org: ml.org,
      private: Boolean(ml.is_private),
    })),
    immuneGrowthLogs: immuneRows.map((ig) => ({
      id: ig.id,
      loggedOn: ig.logged_on,
      serumIgg: ig.serum_igg,
      alcValue: ig.alc_value,
      pjpSmzNote: ig.pjp_smz_note,
      vaccinePlanText: ig.vaccine_plan_text,
      echoLvef: ig.echo_lvef,
      anthracyclineNote: ig.anthracycline_note,
      heightSds: ig.height_sds,
      bmiSds: ig.bmi_sds,
      lanskyScore: ig.lansky_score,
      avnMriNote: ig.avn_mri_note,
      private: Boolean(ig.is_private),
    })),
    feelings: feelRows.map((f) => ({
      id: f.id,
      date: f.logged_on,
      title: f.title,
      content: f.content,
      mood: f.mood_tag,
      private: Boolean(f.is_private),
    })),
    visitPrep: prepRows.map((vp) => ({
      id: vp.id,
      date: vp.item_date,
      category: vp.category,
      content: vp.content,
      done: Boolean(vp.done),
      private: Boolean(vp.is_private),
    })),
    viewpoints: viewRows.map((vw) => ({
      id: vw.id,
      date: vw.logged_on,
      speaker: vw.speaker,
      topic: vw.topic,
      content: vw.content,
      private: Boolean(vw.is_private),
    })),
    reports: rptRows.map((r) => ({
      id: r.id,
      date: r.report_date,
      type: r.report_type,
      title: r.title,
      summary: r.summary,
      org: r.org,
      private: Boolean(r.is_private),
    })),
    hospitals: hospRows.map((h) => ({
      id: h.id,
      hospitalName: h.hospital_name,
      department: h.department,
      physician: h.physician,
      visitDate: h.visit_date,
      note: h.note,
      isPrimary: Boolean(h.is_primary),
    })),
    docs: docRows.map((d) => ({
      id: d.id,
      name: d.name,
      docType: d.doc_type,
      date: d.doc_date,
      state: d.state,
      private: Boolean(d.is_private),
    })),
    meds: medRows.map((m) => ({
      id: m.id,
      name: m.drug_name,
      dose: m.dose_text,
      schedule: m.schedule,
      startDate: m.start_date,
      endDate: m.end_date,
      purpose: m.purpose,
      private: Boolean(m.is_private),
    })),
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const subjects = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
  const profiles = subjects.map((s) => readSubject(db, s.profile_key)).filter(Boolean)
  const trials = db.prepare('SELECT * FROM trials_cache ORDER BY rowid ASC').all().map((t) => ({
    recordId: t.record_id,
    nctId: t.nct_id,
    title: t.title,
    fullTitle: t.full_title,
    studyType: t.study_type,
    rawStudyType: t.raw_study_type,
    overallStatus: t.overall_status,
    phases: JSON.parse(t.phases_json || '[]'),
    conditions: JSON.parse(t.conditions_json || '[]'),
    interventions: JSON.parse(t.interventions_json || '[]'),
    countries: JSON.parse(t.countries_json || '[]'),
    hasChinaSite: Boolean(t.has_china_site),
    healthyVolunteers: Boolean(t.healthy_volunteers),
    isPedAllSpecific: Boolean(t.is_pedall_specific),
    sourceUrl: t.source_url,
    statusNote: t.status_note,
    snapshotDate: t.snapshot_date,
  }))
  return {
    TODAY: seed.TODAY || '2026-11-27',
    METRIC_GROUPS: seed.METRIC_GROUPS || DEFAULT_METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SAMPLES: trials.length ? trials : (seed.TRIAL_SAMPLES || []),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const boot = readBootstrap(db)
  if (exit === 'raw') return boot
  return stripPrivateFromBootstrap(boot)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-27') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('pedall-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建儿童急性淋巴细胞白血病随访档案').trim()
  const headline = String(input.headline || `${name} 的本机健康工作台档案，可在各模块陆续登记免疫分型、融合基因、NUDT15/TPMT、d19/d46 MRD、门冬/HD-MTX 监测与复诊清单。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'RBC_6TGN']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.lineageText || input.whoSubtypeText || input.fusionGeneticsText || input.riskGroupText) {
    db.prepare(`INSERT INTO pedall_diagnosis_genetics
      (profile_key, diagnosis_date, lineage_text, who_subtype_text, fusion_genetics_text, risk_group_text, pgx_nudt15_tpmt_text, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.lineageText || '待补充免疫分型原话'), input.whoSubtypeText ?? null, input.fusionGeneticsText ?? null, input.riskGroupText ?? null, input.pgxNudt15TpmtText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.hospitalName || input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, hospital_name, department, physician, visit_date, note, is_primary, is_private, ver) VALUES (?,?,?,?,?,?,?,0,1)')
    .run(key, name, input.department ? String(input.department).trim() : (input.dept ? String(input.dept).trim() : null), input.physician ? String(input.physician).trim() : null, input.visitDate || today, input.note ? String(input.note).trim() : null, input.isPrimary ? 1 : 0)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长自录', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('治疗名称不能为空')
    const info = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, it_injection_cnt, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.itInjectionCnt ? Number(p.itInjectionCnt) : null, p.cycleCount ? Number(p.cycleCount) : null,
        p.cumulativeNote ?? null, p.statusText || '进行中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'peg_mtx') {
    const info = db.prepare(`INSERT INTO peg_asp_hd_mtx_logs
      (profile_key, event_date, module_tag, fibrinogen_gl, at3_pct, triglycerides, amylase_ul, asp_allergy_grade, mtx_48h_umol, urine_ph_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.eventDate || today, p.moduleTag || 'peg_asp',
        p.fibrinogenGl != null && p.fibrinogenGl !== '' ? Number(p.fibrinogenGl) : null,
        p.at3Pct != null && p.at3Pct !== '' ? Number(p.at3Pct) : null,
        p.triglycerides != null && p.triglycerides !== '' ? Number(p.triglycerides) : null,
        p.amylaseUl != null && p.amylaseUl !== '' ? Number(p.amylaseUl) : null,
        p.aspAllergyGrade != null && p.aspAllergyGrade !== '' ? Number(p.aspAllergyGrade) : null,
        p.mtx48hUmol != null && p.mtx48hUmol !== '' ? Number(p.mtx48hUmol) : null,
        p.urinePhText ?? null, p.org ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'it_cns') {
    const info = db.prepare(`INSERT INTO it_cns_procedures
      (profile_key, procedure_date, it_seq_label, drugs_dose_text, csf_wbc, csf_rbc, cns_grade, csf_note_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.procedureDate || today, p.itSeqLabel ?? null, p.drugsDoseText ?? null,
        p.csfWbc != null && p.csfWbc !== '' ? Number(p.csfWbc) : null,
        p.csfRbc != null && p.csfRbc !== '' ? Number(p.csfRbc) : null,
        p.cnsGrade != null && p.cnsGrade !== '' ? Number(p.cnsGrade) : null,
        p.csfNoteText ?? null, p.org ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'maint') {
    const info = db.prepare(`INSERT INTO maintenance_thiopurine_logs
      (profile_key, logged_on, wbc_count, anc_value, alt_ul, dbil_umol, rbc_6tgn, dose_note_text, org, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.loggedOn || today,
        p.wbcCount != null && p.wbcCount !== '' ? Number(p.wbcCount) : null,
        p.ancValue != null && p.ancValue !== '' ? Number(p.ancValue) : null,
        p.altUl != null && p.altUl !== '' ? Number(p.altUl) : null,
        p.dbilUmol != null && p.dbilUmol !== '' ? Number(p.dbilUmol) : null,
        p.rbc6Tgn != null && p.rbc6Tgn !== '' ? Number(p.rbc6Tgn) : null,
        p.doseNoteText ?? null, p.org ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'immune_growth') {
    const info = db.prepare(`INSERT INTO immune_growth_cardiac_logs
      (profile_key, logged_on, serum_igg, alc_value, pjp_smz_note, vaccine_plan_text, echo_lvef, anthracycline_note, height_sds, bmi_sds, lansky_score, avn_mri_note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.loggedOn || today,
        p.serumIgg != null && p.serumIgg !== '' ? Number(p.serumIgg) : null,
        p.alcValue != null && p.alcValue !== '' ? Number(p.alcValue) : null,
        p.pjpSmzNote ?? null, p.vaccinePlanText ?? null,
        p.echoLvef != null && p.echoLvef !== '' ? Number(p.echoLvef) : null,
        p.anthracyclineNote ?? null,
        p.heightSds != null && p.heightSds !== '' ? Number(p.heightSds) : null,
        p.bmiSds != null && p.bmiSds !== '' ? Number(p.bmiSds) : null,
        p.lanskyScore != null && p.lanskyScore !== '' ? Number(p.lanskyScore) : null,
        p.avnMriNote ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_date, category, content, done, is_private, ver) VALUES (?,?,?,?,0,?,1)`)
      .run(key, p.date || today, p.category || '问医生问题', content, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const content = String(p.content || p.body || '').trim()
    if (!content) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, logged_on, title, content, mood_tag, is_private, ver) VALUES (?,?,?,?,?,?,1)`)
      .run(key, p.date || today, p.title ?? null, content, p.mood ?? null, p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || p.drugName || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, drug_name, dose_text, schedule, start_date, end_date, purpose, is_private, ver) VALUES (?,?,?,?,?,?,?,?,1)')
      .run(key, name, p.dose ?? null, p.schedule ?? null, p.startDate || today, p.endDate ?? null, p.purpose ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, is_private, created_on) VALUES (?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '病历/检查原件', p.date || today, p.state || '已登记', p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
