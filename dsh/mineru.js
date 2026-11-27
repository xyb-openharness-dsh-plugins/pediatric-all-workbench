/**
 * MinerU 六部件（儿童急性淋巴细胞白血病 · 小童白宝 PedAllPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 人工核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.pediatric-all-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'PED_MRD_PCT', names: ['流式MRD', 'NGS MRD', '骨髓MRD', '微小残留病', 'PED_MRD_PCT'] },
  { code: 'BM_BLAST_PCT', names: ['骨髓原始细胞', '骨髓原幼淋比例', 'BM Blast', 'BM_BLAST_PCT'] },
  { code: 'MRD_TIMEPOINT_GRADE', names: ['MRD等级', 'MRD分层等级', 'MRD_TIMEPOINT_GRADE'] },
  { code: 'WBC_COUNT', names: ['白细胞计数', '白细胞', 'WBC', 'WBC_COUNT'] },
  { code: 'ANC', names: ['中性粒细胞绝对值', '中性粒细胞计数', 'ANC'] },
  { code: 'PLT', names: ['血小板计数', '血小板', 'PLT'] },
  { code: 'HB', names: ['血红蛋白浓度', '血红蛋白', 'Hb', 'HB'] },
  { code: 'FIBRINOGEN', names: ['纤维蛋白原', '血浆纤维蛋白原', 'FIB', 'FIBRINOGEN'] },
  { code: 'AT3_PCT', names: ['抗凝血酶III', 'AT-III', 'AT3', 'AT3_PCT'] },
  { code: 'TRIGLYCERIDES', names: ['甘油三酯', '血清甘油三酯', 'TG', 'TRIGLYCERIDES'] },
  { code: 'SERUM_AMYLASE', names: ['血清淀粉酶', '淀粉酶', 'AMY', 'SERUM_AMYLASE'] },
  { code: 'ASP_ALLERGY_GRADE', names: ['门冬过敏分级', '培门冬酶过敏', 'ASP_ALLERGY_GRADE'] },
  { code: 'MTX_48H_CONC', names: ['48h MTX浓度', '48小时甲氨蝶呤浓度', 'MTX 48h', 'MTX_48H_CONC'] },
  { code: 'SERUM_CREATININE', names: ['血肌酐', '血清肌酐', 'SCr', 'SERUM_CREATININE'] },
  { code: 'CSF_CNS_GRADE', names: ['CNS分级', '中枢分级', '脑脊液分级', 'CSF_CNS_GRADE'] },
  { code: 'ALT', names: ['丙氨酸氨基转移酶', '谷丙转氨酶', 'ALT'] },
  { code: 'AST', names: ['天门冬氨酸氨基转移酶', '谷草转氨酶', 'AST'] },
  { code: 'DBIL', names: ['直接胆红素', '结合胆红素', 'DBIL'] },
  { code: 'RBC_6TGN', names: ['6-TGN', '红细胞6-TGN', '6TGN', 'RBC_6TGN'] },
  { code: 'FASTING_GLUCOSE', names: ['空腹血糖', '血糖', 'FPG', 'FASTING_GLUCOSE'] },
  { code: 'SERUM_IGG', names: ['血清IgG', '免疫球蛋白G', 'IgG', 'SERUM_IGG'] },
  { code: 'ALC', names: ['淋巴细胞绝对值', '淋巴细胞计数', 'ALC'] },
  { code: 'HEIGHT_SDS', names: ['身高SDS', '身高Z值', 'HEIGHT_SDS'] },
  { code: 'BMI_SDS', names: ['BMI SDS', 'BMI Z值', 'BMI_SDS'] },
  { code: 'ECHO_LVEF', names: ['左室射血分数', 'LVEF', '心功能LVEF', 'ECHO_LVEF'] },
  { code: 'LANSKY_SCORE', names: ['Lansky评分', 'Lansky体能', 'LANSKY_SCORE'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹⁸²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
