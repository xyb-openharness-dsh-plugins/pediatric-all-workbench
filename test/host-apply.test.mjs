import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, PLUGIN_ID, API_PREFIX } from '../dsh/index.js'

function mockRes() {
  const res = { status: 0, headers: {}, body: '' }
  res.writeHead = (s, h) => { res.status = s; res.headers = h || {} }
  res.end = (b) => { res.body = String(b || '') }
  return res
}

test('identity 常量与 cordis.patch.yml 保持一致（pediatric-all-main / pediatric-all）', () => {
  assert.equal(PLUGIN_ID, 'pediatric-all-main')
  assert.equal(API_PREFIX, 'pediatric-all')
  const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
  assert.match(patch, /id:\s*pediatric-all-main/)
  assert.match(patch, /dshHomePath\('pediatric-all'\)/)
})

test('托管前缀 /api/pediatric-all 下 API 与 UI 路由正常响应', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedall-apply-'))
  const routes = []
  const disposers = []
  const ctx = {
    webServer: { register(r) { routes.push(r); return () => {} } },
    connection: { requestRejection() { return undefined } },
    effect(fn) { const d = fn(); if (typeof d === 'function') disposers.push(d) },
  }
  try {
    apply(ctx, { root: dir })
    const invoke = async (urlPath) => {
      const exact = routes.find((r) => r.kind === 'exact' && r.path === urlPath)
      const prefix = routes.filter((r) => r.kind === 'prefix' && urlPath.startsWith(r.path)).sort((a, b) => b.path.length - a.path.length)[0]
      const target = exact || prefix
      assert.ok(target, `no route matched ${urlPath}`)
      const res = mockRes()
      await target.handler({ method: 'GET', url: urlPath, headers: {} }, res)
      return res
    }
    const h = await invoke('/api/pediatric-all/api/health')
    assert.equal(h.status, 200)
    assert.equal(JSON.parse(h.body).ok, true)

    const ui = await invoke('/pediatric-all/')
    assert.equal(ui.status, 200)
    assert.match(ui.body, /小童白宝 PedAllPal/)
  } finally {
    for (const d of disposers) { try { d() } catch {} }
    rmSync(dir, { recursive: true, force: true })
  }
})
