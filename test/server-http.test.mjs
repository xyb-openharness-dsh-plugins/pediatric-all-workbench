import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Workbench } from '../dsh/workbench.js'
import { createHandler, serveStandalone } from '../dsh/server.js'
import { PUBLIC_DIR } from '../dsh/index.js'
import { version, displayVersion, build as buildDate } from '../lib/version.js'

test('HTTP 服务在 /api/pediatric-all 挂载下正常响应', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedall-http-'))
  const wb = new Workbench({ root: dir })
  wb.open()
  const services = {
    version, displayVersion, buildDate,
    capabilities: ['bootstrap', 'health', 'trials'],
    bootstrap: () => wb.bootstrap(),
    trialMatch: (kw) => wb.trialMatch(kw),
  }
  const handler = createHandler({ apiBase: '/api/pediatric-all', publicDir: PUBLIC_DIR, services })
  const server = await serveStandalone({ port: 0, handler })
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const h = await fetch(base + '/api/pediatric-all/api/health').then((r) => r.json())
    assert.equal(h.ok, true)
    const b = await fetch(base + '/api/pediatric-all/api/bootstrap').then((r) => r.json())
    assert.equal(b.profiles.length, 2)
    assert.equal(b.METRIC_GROUPS.length, 9)
    const t = await fetch(base + '/api/pediatric-all/api/trials?keyword=AALL1731').then((r) => r.json())
    assert.ok(t.records.length >= 1)
    const html = await fetch(base + '/pediatric-all/').then((r) => r.text())
    assert.ok(html.includes('小童白宝'))
  } finally {
    server.close()
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
