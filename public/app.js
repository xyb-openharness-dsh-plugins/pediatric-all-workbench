/* 小童白宝 PedAllPal · 儿童急性淋巴细胞白血病工作台前端核心（NCCN #60）
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 ≤ 2）；
 *  2. 9 大随访指标分组 + 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  4. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'warm-cream', 'night-calm']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '总览与状态卡', subs: [{ key: 'overview', label: '全景总览' }, { key: 'alerts', label: '随访提醒与待问' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（MRD/门冬过敏/CNS）' }] },
    { key: 'treatment', label: '治疗与分层', sub: '分子遗传 / MRD / 化疗历程', subs: [{ key: 'regimen_plan', label: '治疗历程与泳道' }, { key: 'diagnosis_genetics', label: '免疫分型与分子/NUDT15' }, { key: 'mrd_bm', label: 'd19/d46 MRD 骨穿节点' }] },
    { key: 'care', label: '安全专护', sub: '门冬/HD-MTX / 鞘注 / 维持 / 免疫', subs: [{ key: 'peg_mtx', label: '门冬防线与 HD-MTX 药代' }, { key: 'it_cns', label: '三联鞘注与中枢防线' }, { key: 'maint_6tgn', label: '维持期 WBC/ANC 与 6-TGN' }, { key: 'immune_growth', label: 'PJP/疫苗与生长护心' }] },
    { key: 'trials', label: '临床试验', sub: '儿童 ALL 精准粗筛', subs: [{ key: 'match', label: '试验粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '病历/用药/医院/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '在用药物' }, { key: 'hospitals', label: '就诊医院' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '问题清单与私密隔离区', subs: [{ key: 'prep', label: '复诊问题清单' }, { key: 'feelings', label: '私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'peg_mtx',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'CSF_CNS_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'interventional', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-27', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.pegMtxLogs, prof.maintLogs, prof.itProcedures, prof.immuneGrowthLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-27'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      cccg_vdlp_cat_induction: '#1e5a8a',
      hd_mtx_triple_it_consol: '#00a3c4',
      cog_aall1731_blinatumomab: '#6b4c9a',
      reinduction_vdlp_cat: '#c05621',
      oral_6mp_mtx_maintenance: '#2f855a',
      tisagenlecleucel_cart_salvage: '#b7791f'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      cccg_vdlp_cat_induction: 'CCCG-ALL-2020 诱导（VDLP/VDLD）+ CAT 早期强化',
      hd_mtx_triple_it_consol: 'HD-MTX 2–5 g/m² 巩固 + 三联鞘注（4 轮）',
      cog_aall1731_blinatumomab: 'COG AALL1731 贝林妥欧单抗 28 天免疫巩固',
      reinduction_vdlp_cat: '延迟强化 / 再诱导（间歇地塞米松法）',
      oral_6mp_mtx_maintenance: '长期居家口服维持（6-MP + MTX，1.5–2 年）',
      tisagenlecleucel_cart_salvage: 'Tisagenlecleucel / CD19-CD22 CAR-T 挽救治疗',
      other: '其他治疗/支持事件'
    }
    return map[kind] || kind || '治疗事件'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'pedall:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var lines = [
      '【小童白宝 PedAllPal · 儿童急性淋巴细胞白血病复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '标签：' + (prof.tag || '—'),
      '免疫分型与分子遗传原话：' + ((prof.diagnosisGenetics && prof.diagnosisGenetics.whoSubtypeText) || '未登记') + '；' + ((prof.diagnosisGenetics && prof.diagnosisGenetics.fusionGeneticsText) || ''),
      '危险度与 NUDT15/TPMT 原话：' + ((prof.diagnosisGenetics && prof.diagnosisGenetics.riskGroupText) || '未登记') + '；' + ((prof.diagnosisGenetics && prof.diagnosisGenetics.pgxNudt15TpmtText) || ''),
      '最新核心随访指标：'
    ]
    var keys = ['PED_MRD_PCT', 'WBC_COUNT', 'ANC', 'FIBRINOGEN', 'MTX_48H_CONC', 'CSF_CNS_GRADE', 'ALT', 'DBIL', 'RBC_6TGN', 'SERUM_IGG', 'ECHO_LVEF', 'LANSKY_SCORE']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + d.title + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + (last.date || '日期未知') + '）')
    }
    var preps = filterPublicRecords(prof.visitPrep).filter(function (q) { return !q.done })
    if (preps.length) {
      lines.push('待问医生问题：')
      preps.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我把以上公开记录整理成儿童血液肿瘤复诊沟通要点；未记录的内容请写“没有”，不要推测或建议改药。')
    return lines.join('\n')
  }

  function apiBase() {
    var raw = typeof window.__API_BASE__ === 'string' ? window.__API_BASE__ : ''
    if (!raw || raw.indexOf('__API_BASE') !== -1) return ''
    return raw.replace(/\/+$/, '')
  }

  function apiFetch(path, opts) {
    return fetch(apiBase() + path, opts).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {} }).then(function (b) { throw new Error(b.error || ('HTTP ' + r.status)) })
      return r.json()
    })
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = NAV_ITEMS.map(function (it) {
      return '<button type="button" class="nav-btn' + (state.page === it.key ? ' active' : '') + '" data-nav="' + it.key + '">' +
        '<span>' + esc(it.label) + '</span><small>' + esc(it.sub) + '</small></button>'
    }).join('')
  }

  function renderProfileSelect() {
    var sel = $('#profile-select'), meta = $('#profile-meta')
    var ps = data().profiles || []
    if (sel) {
      sel.innerHTML = ps.map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === state.profileId ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var prof = currentProfile()
    if (meta) {
      var priv = countPrivateRecords(prof)
      meta.innerHTML = '<div>' + esc(prof.tag || '尚未补充诊断标签') + '</div>' +
        (priv ? '<div class="privacy-note">已开启私密隔离：' + priv + ' 条私密记录不进入三出口</div>' : '')
    }
  }

  function renderTopbarAndTabs() {
    var item = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) item = NAV_ITEMS[i]
    var pt = $('#page-title'), ps = $('#page-sub'), st = $('#subtabs')
    if (pt) pt.textContent = item.label
    if (ps) ps.textContent = item.sub
    if (st) {
      var curSub = state.sub[state.page] || item.subs[0].key
      st.innerHTML = item.subs.map(function (s) {
        return '<button type="button" class="subtab' + (curSub === s.key ? ' active' : '') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }
  }

  function buildMetricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var last = rows[rows.length - 1], prev = rows[rows.length - 2]
    var disc = isDiscrete(def)
    var valStr = last ? fmtNum(last.value, def.decimals) : '—'
    var deltaStr = '首条记录'
    if (last && prev) {
      var diff = Number(last.value) - Number(prev.value)
      if (disc || def.changeMode === 'abs') {
        deltaStr = (diff > 0 ? '+' : '') + diff.toFixed(def.decimals) + ' ' + def.unit
      } else if (Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaStr = (pct > 0 ? '+' : '') + pct.toFixed(1) + '%'
      }
    }
    var flipped = Boolean(state.flipped[def.key])
    var recent = rows.slice(-4).reverse()
    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" tabindex="0" role="button" aria-label="' + esc(def.title) + '，点击翻转查看近4次记录" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="metric-head"><span class="metric-title">' + esc(def.title) + '</span>' +
            '<span class="metric-badge" style="background:' + esc(def.color) + '1a;color:' + esc(def.color) + '">' + (disc ? '离散散点' : '连续趋势') + '</span>' +
          '</div>' +
          '<div class="metric-val">' + esc(valStr) + ' <small>' + esc(def.unit) + '</small></div>' +
          '<div class="metric-foot"><span>' + esc((last && last.date) || '暂无日期') + ' · 较前次 ' + esc(deltaStr) + '</span><span>点击翻转 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="metric-head"><span class="metric-title">' + esc(shortTitleOf(def)) + ' · 近 4 次随访</span><span class="metric-badge">参考窗</span></div>' +
          '<div class="flip-back-list">' +
            (recent.length ? recent.map(function (r) {
              return '<div class="flip-back-row"><span>' + esc(r.date || '未知') + '</span><b>' + esc(fmtNum(r.value, def.decimals)) + ' ' + esc(def.unit) + '</b></div>'
            }).join('') : '<div class="flip-back-row"><span>暂无测量记录</span><b>—</b></div>') +
          '</div>' +
          '<div class="metric-ref">' + esc(def.refText || def.note || '') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof) {
    var sub = state.sub.dashboard || 'overview'
    var days = dayDiff(prof.anchorDate, data().TODAY)
    var dashKeys = prof.dashKeys && prof.dashKeys.length ? prof.dashKeys : ['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'RBC_6TGN']
    if (sub === 'alerts') {
      var preps = filterPublicRecords(prof.visitPrep)
      return '<div class="stack">' +
        '<div class="card"><div class="card-head"><h3>随访提醒与家长代记待办</h3><button type="button" class="btn-mini" data-action="send-visit-draft">发送到 AI 整理</button></div>' +
          '<ul class="bullet-list">' +
            '<li>维持期 6-MP 每晚睡前空腹顿服（餐后 ≥2h、服药后禁食 ≥1h），严禁与牛奶/乳制品同服；锚定 WBC 2.0–3.0 / ANC 0.5–1.5 ×10⁹/L。</li>' +
            '<li>每周固定连续 3 天口服 SMZ-TMP 预防肺孢子菌肺炎（PJP）；HD-MTX 住院当周暂停磺胺。</li>' +
            '<li>维持期单纯 ALT 升高而直接胆红素（DBIL）正常且无症状时切勿自行停药；停药满 6–12 个月前严禁接种减毒活疫苗。</li>' +
          '</ul>' +
        '</div>' +
        '<div class="card"><div class="card-head"><h3>待问主诊医生清单</h3><button type="button" class="btn-mini" data-action="add-prep">＋ 新增问题</button></div>' +
          '<div class="list">' + (preps.length ? preps.map(function (q) {
            return '<div class="list-item"><div><b>[' + esc(q.category || '复诊') + ']</b> ' + esc(q.content) + '</div><span class="badge">' + (q.done ? '已核对' : '待问') + '</span></div>'
          }).join('') : '<p class="muted">暂无待问问题，点击右上角新增。</p>') + '</div>' +
        '</div>' +
      '</div>'
    }

    var dg = prof.diagnosisGenetics || {}
    return '<div class="stack">' +
      '<div class="hero-card">' +
        '<div class="hero-top">' +
          '<div><span class="pill-tag">' + esc(prof.tag || '儿童急性淋巴细胞白血病档案') + '</span><h2>' + esc(prof.name) + '</h2></div>' +
          '<div class="hero-anchor"><strong>' + (days != null ? ('第 ' + days + ' 天') : '已建档') + '</strong><small>' + esc(prof.anchorLabel || '随访起点') + '</small></div>' +
        '</div>' +
        '<p class="hero-headline">' + esc(prof.headline || '') + '</p>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/血象</button>' +
          '<button type="button" class="btn-ghost" data-action="add-treatment">＋ 记录治疗事件</button>' +
          '<button type="button" class="btn-ghost" data-action="goto-timeline">查看一图秀</button>' +
          '<button type="button" class="btn-ghost" data-action="send-visit-draft">送到 AI 整理复诊摘要</button>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="card callout"><h3>主诊医生行动计划【原话照录】</h3><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
      '<div class="card-grid cols-4">' + dashKeys.map(function (k) {
        var d = defOf(k)
        return d ? buildMetricCardHtml(prof, d) : ''
      }).join('') + '</div>' +
      '<div class="card-grid cols-2">' +
        '<div class="card"><h3>免疫分型、融合基因与 NUDT15/TPMT 摘要</h3>' +
          '<p><b>WHO 5th 亚型：</b>' + esc(dg.whoSubtypeText || '未登记') + '</p>' +
          '<p><b>融合/FISH/MLPA：</b>' + esc(dg.fusionGeneticsText || '未登记') + '</p>' +
          '<p><b>危险度分层原话：</b>' + esc(dg.riskGroupText || '未登记') + '</p>' +
          '<p><b>NUDT15 / TPMT 基因型：</b>' + esc(dg.pgxNudt15TpmtText || '未登记') + '</p>' +
        '</div>' +
        '<div class="card"><h3>近期治疗历程与 MRD 节点</h3>' +
          '<div class="list">' + (prof.treatments || []).slice(-3).reverse().map(function (t) {
            return '<div class="list-item"><div><b>' + esc(t.title) + '</b><div class="muted">' + esc(t.startDate) + (t.endDate ? ' ~ ' + esc(t.endDate) : ' ~ 进行中') + ' · ' + esc(t.cumulativeNote || t.note || '') + '</div></div><span class="badge">' + esc(t.statusText || '进行中') + '</span></div>'
          }).join('') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderMetrics(prof) {
    var sub = state.sub.metrics || 'cards'
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<div class="card">' +
        '<div class="card-head"><h3>全部公开随访测量明细（共 ' + rows.length + ' 条）</h3><button type="button" class="btn-primary" data-action="add-lab">＋ 新增测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>阶段</th><th>数值</th><th>单位</th><th>方法/机构</th><th>备注</th></tr></thead><tbody>' +
        rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><b>' + esc((d && d.title) || r.metricKey) + '</b></td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc(fmtNum(r.value, d ? d.decimals : 1)) + '</td><td>' + esc(r.unit || (d && d.unit) || '') + '</td><td>' + esc(r.method || '—') + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') +
        '</tbody></table></div>' +
      '</div>'
    }

    var groups = metricGroups()
    var defs = metricDefs()
    return '<div class="stack">' +
      '<div class="toolbar"><span class="muted">共 9 大随访分组 · ' + defs.length + ' 项指标（点击任意卡片可 3D 翻转查看近 4 次记录与参考窗）</span><button type="button" class="btn-primary" data-action="add-lab">＋ 登记指标</button></div>' +
      groups.map(function (g) {
        var items = defs.filter(function (d) { return d.category === g.key })
        return '<section class="group-section"><h3 class="group-title">' + esc(g.title) + '</h3>' +
          '<div class="card-grid cols-3">' + items.map(function (d) { return buildMetricCardHtml(prof, d) }).join('') + '</div>' +
        '</section>'
      }).join('') +
    '</div>'
  }

  function renderTimeline(prof) {
    var sub = state.sub.timeline || 'chart'
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return '<div class="stack">' +
        '<div class="card"><h3>离散分级轨（仅绘制圆点散点 · 绝不连折线）</h3><p class="muted">涵盖：关键节点 MRD 动态分层（0–3 级）、培门冬酶过敏/静默失活分级（0–3 级）、脑脊液中枢分级 CNS1/2/3（1–3 级）。</p></div>' +
        '<div class="card-grid cols-3">' + discDefs.map(function (d) { return buildMetricCardHtml(prof, d) }).join('') + '</div>' +
      '</div>'
    }

    var allDates = []
    state.sel.forEach(function (k) {
      labsFor(prof, k, state.range).forEach(function (l) { if (l.date) allDates.push(l.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate) allDates.push(t.startDate)
      if (t.endDate) allDates.push(t.endDate)
    })
    allDates.sort()
    var minMs = allDates.length ? Date.parse(allDates[0] + 'T00:00:00') : Date.parse('2026-01-01T00:00:00')
    var maxMs = allDates.length ? Date.parse(allDates[allDates.length - 1] + 'T00:00:00') : Date.parse((data().TODAY || '2026-11-27') + 'T00:00:00')
    if (maxMs <= minMs) maxMs = minMs + 30 * 86400000

    var W = 920, H = 370
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB
    var xOf = function (iso) {
      var ms = Date.parse(iso + 'T00:00:00')
      return padL + ((ms - minMs) / (maxMs - minMs)) * plotW
    }

    var ticks = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var ms = minMs + f * (maxMs - minMs)
      var d = new Date(ms)
      var label = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
      return { x: padL + f * plotW, label: label }
    })

    var swimHtml = ''
    if (state.showEpisodes) {
      var trts = (prof.treatments || []).slice(0, 3)
      swimHtml = trts.map(function (t, idx) {
        var x1 = Math.max(padL, xOf(t.startDate))
        var x2 = Math.min(W - padR, t.endDate ? xOf(t.endDate) : W - padR)
        if (x2 - x1 < 8) x2 = x1 + 8
        var y = 14 + idx * 17
        var c = swimColor(t.courseKind)
        var lbl = t.title.length > 18 ? t.title.slice(0, 18) + '…' : t.title
        return '<rect x="' + x1.toFixed(1) + '" y="' + y + '" width="' + (x2 - x1).toFixed(1) + '" height="12" rx="4" fill="' + c + '" opacity="0.22" stroke="' + c + '" stroke-width="1"/>' +
          '<text x="' + (x1 + 4).toFixed(1) + '" y="' + (y + 9.5) + '" font-size="9.5" fill="' + c + '" font-weight="600">' + esc(lbl) + '</text>'
      }).join('')
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
      var y = padT + (1 - f) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endLabels = []
    var seriesHtml = state.sel.map(function (k) {
      var d = defOf(k)
      if (!d) return ''
      var rows = labsFor(prof, k, state.range)
      if (!rows.length) return ''
      var disc = isDiscrete(d)
      var vals = rows.map(function (r) { return Number(r.value) })
      var vmin = Math.min.apply(null, vals), vmax = Math.max.apply(null, vals)
      if (disc) { vmin = 0; vmax = Math.max(3, vmax) }
      if (vmax === vmin) { vmin = vmin - 1; vmax = vmax + 1 }
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - vmin) / (vmax - vmin)
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, raw: r }
      })
      var pathHtml = disc ? '' : '<path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(d.color) + '" stroke-width="2.4"/>'
      var dotsHtml = pts.map(function (pt, idx) {
        return '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (disc ? 5.2 : 4) + '" fill="' + esc(d.color) + '" stroke="#fff" stroke-width="1.5" class="chart-dot" data-dot-key="' + esc(k) + '" data-dot-idx="' + idx + '"/>'
      }).join('')
      var last = pts[pts.length - 1]
      endLabels.push({
        y: last.y,
        x: W - padR + 8,
        color: d.color,
        text: shortTitleOf(d) + ' ' + fmtNum(last.raw.value, d.decimals)
      })
      return pathHtml + dotsHtml
    }).join('')

    endLabels.sort(function (a, b) { return a.y - b.y })
    for (var li = 1; li < endLabels.length; li++) {
      if (endLabels[li].y - endLabels[li - 1].y < 18) endLabels[li].y = endLabels[li - 1].y + 18
    }
    if (endLabels.length) {
      endLabels[endLabels.length - 1].y = Math.min(H - padB - 6, endLabels[endLabels.length - 1].y)
      for (var bi = endLabels.length - 2; bi >= 0; bi--) {
        if (endLabels[bi + 1].y - endLabels[bi].y < 18) endLabels[bi].y = endLabels[bi + 1].y - 18
      }
    }
    var labelsHtml = endLabels.map(function (lb) {
      var cy = Math.max(padT + 8, Math.min(H - padB - 6, lb.y))
      return '<text x="' + lb.x + '" y="' + (cy + 3.5).toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(lb.color) + '">' + esc(lb.text) + '</text>'
    }).join('')

    var axisHtml = ticks.map(function (t) {
      return '<line x1="' + t.x.toFixed(1) + '" y1="' + (H - padB) + '" x2="' + t.x.toFixed(1) + '" y2="' + (H - padB + 5) + '" stroke="#7d95ab"/>' +
        '<text x="' + t.x.toFixed(1) + '" y="' + (H - padB + 18) + '" font-size="10.5" fill="#50677d" text-anchor="middle">' + esc(t.label) + '</text>'
    }).join('')

    return '<div class="stack">' +
      '<div class="card">' +
        '<div class="toolbar">' +
          '<div class="chip-row">' +
            ['all', '1y', '6m', '3m'].map(function (rk) {
              var lbl = rk === 'all' ? '全周期' : rk === '1y' ? '近 1 年' : rk === '6m' ? '近 6 月' : '近 3 月'
              return '<button type="button" class="pill-btn' + (state.range === rk ? ' accent' : '') + '" data-range="' + rk + '">' + lbl + '</button>'
            }).join('') +
            '<button type="button" class="pill-btn' + (state.showEpisodes ? ' accent' : '') + '" data-action="toggle-episodes">治疗泳道</button>' +
          '</div>' +
          '<span class="muted">最多选 5 项同图对比 · 已选 ' + state.sel.length + ' 项</span>' +
        '</div>' +
        '<div class="chip-row" style="margin-top:8px">' +
          defs.map(function (d) {
            var active = state.sel.indexOf(d.key) !== -1
            return '<button type="button" class="metric-chip' + (active ? ' active' : '') + '" style="' + (active ? ('border-color:' + esc(d.color) + ';background:' + esc(d.color) + '15;color:' + esc(d.color)) : '') + '" data-sel-metric="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + (isDiscrete(d) ? ' ·点' : '') + '</button>'
          }).join('') +
        '</div>' +
        '<div class="chart-wrap">' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" class="timeline-svg" role="img" aria-label="儿童 ALL 多指标一图秀">' +
            gridHtml + swimHtml +
            '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '" stroke="#9cb5ca"/>' +
            axisHtml + seriesHtml + labelsHtml +
          '</svg>' +
        '</div>' +
        '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），右侧末端标签已防重叠排布（padR=168）；离散分级（MRD/门冬过敏/CNS）仅绘制圆点</p>' +
      '</div>' +
    '</div>'
  }

  function renderTreatment(prof) {
    var sub = state.sub.treatment || 'regimen_plan'
    var dg = prof.diagnosisGenetics || {}
    if (sub === 'diagnosis_genetics') {
      return '<div class="card stack">' +
        '<h3>免疫分型、分子遗传学与 NUDT15/TPMT 原话档案（0 推算）</h3>' +
        '<div class="kv-grid">' +
          '<div><label>诊断日期与机构</label><p>' + esc((dg.diagnosisDate || '—') + ' · ' + (dg.diagnosisOrg || '—')) + '</p></div>' +
          '<div><label>WHO 5th / ICC 分类原话</label><p>' + esc(dg.whoSubtypeText || '未登记') + '</p></div>' +
          '<div><label>流式免疫分型原话</label><p>' + esc(dg.lineageText || '未登记') + '</p></div>' +
          '<div><label>融合基因 / FISH / MLPA 原话</label><p>' + esc(dg.fusionGeneticsText || '未登记') + '</p></div>' +
          '<div><label>CCCG/COG 危险度分层原话</label><p>' + esc(dg.riskGroupText || '未登记') + '</p></div>' +
          '<div><label>初诊最高 WBC 与 CNS 状态</label><p>' + esc(dg.baselineWbcCnsText || '未登记') + '</p></div>' +
          '<div><label>NUDT15 / TPMT 药物基因组原话</label><p>' + esc(dg.pgxNudt15TpmtText || '未登记') + '</p></div>' +
        '</div>' +
      '</div>'
    }
    if (sub === 'mrd_bm') {
      var list = prof.mrdAssessments || []
      return '<div class="card">' +
        '<h3>骨髓穿刺与 d15/d19、EOI d33/d46 MRD 动态节点</h3>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>节点</th><th>骨髓原始细胞</th><th>流式/NGS MRD</th><th>离散等级</th><th>骨髓/流式室原话</th></tr></thead><tbody>' +
        (list.length ? list.map(function (m) {
          return '<tr><td>' + esc(m.assessedOn) + '</td><td><b>' + esc(m.timepointLabel) + '</b></td><td>' + esc(m.bmBlastPct != null ? m.bmBlastPct + '%' : '—') + '</td><td>' + esc(m.flowMrdPct != null ? m.flowMrdPct.toFixed(2) + '%' : '—') + '</td><td>' + esc(m.mrdGrade != null ? m.mrdGrade + ' 级' : '—') + '</td><td>' + esc(m.mrdNoteVerbatim || '—') + '</td></tr>'
        }).join('') : '<tr><td colspan="6" class="muted">暂无骨穿 MRD 节点记录</td></tr>') +
        '</tbody></table></div>' +
      '</div>'
    }

    var trts = prof.treatments || []
    return '<div class="stack">' +
      '<div class="card">' +
        '<div class="card-head"><h3>四阶段化疗、双抗巩固、6-MP/MTX 维持与鞘注历程</h3><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button></div>' +
        '<div class="list">' + (trts.length ? trts.map(function (t) {
          return '<div class="list-item">' +
            '<div><b>' + esc(t.title) + '</b> <span class="badge">' + esc(courseKindLabel(t.courseKind)) + '</span>' +
              '<div class="muted">' + esc(t.startDate) + (t.endDate ? ' ~ ' + esc(t.endDate) : ' ~ 进行中') + (t.itInjectionCnt ? (' · 鞘注 ' + t.itInjectionCnt + ' 次') : '') + '</div>' +
              '<p>' + esc(t.regimenText || '') + '</p>' +
              (t.cumulativeNote ? '<p class="muted">关键防护/累积备注：' + esc(t.cumulativeNote) + '</p>' : '') +
            '</div>' +
            '<span class="badge">' + esc(t.statusText || '进行中') + '</span>' +
          '</div>'
        }).join('') : '<p class="muted">暂无治疗事件</p>') + '</div>' +
        '<div style="margin-top:12px"><button type="button" class="btn-ghost" data-action="add-treatment">＋ 记录新治疗事件</button></div>' +
      '</div>' +
    '</div>'
  }

  function renderCare(prof) {
    var sub = state.sub.care || 'peg_mtx'
    if (sub === 'it_cns') {
      var its = filterPublicRecords(prof.itProcedures)
      return '<div class="card">' +
        '<div class="card-head"><h3>腰椎穿刺与三联鞘内注射（IT）专表</h3><button type="button" class="btn-primary" data-action="add-it">＋ 登记鞘注/腰穿</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>次序</th><th>药物定量</th><th>CSF WBC/RBC</th><th>CNS 分级</th><th>脑脊液原话</th></tr></thead><tbody>' +
        (its.length ? its.map(function (it) {
          return '<tr><td>' + esc(it.procedureDate) + '</td><td><b>' + esc(it.itSeqLabel || '—') + '</b></td><td>' + esc(it.drugsDoseText || '—') + '</td><td>' + esc((it.csfWbc != null ? it.csfWbc : '—') + ' / ' + (it.csfRbc != null ? it.csfRbc : '—')) + '</td><td>' + esc(it.cnsGrade ? ('CNS' + it.cnsGrade) : '—') + '</td><td>' + esc(it.csfNoteText || '—') + '</td></tr>'
        }).join('') : '<tr><td colspan="6" class="muted">暂无鞘注记录</td></tr>') +
        '</tbody></table></div>' +
      '</div>'
    }
    if (sub === 'maint_6tgn') {
      var mls = filterPublicRecords(prof.maintLogs)
      return '<div class="card">' +
        '<div class="card-head"><h3>维持期 6-MP/MTX 靶向 WBC/ANC 窗口、RBC 6-TGN 与肝功鉴别</h3><button type="button" class="btn-primary" data-action="add-maint">＋ 登记维持周报</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>WBC</th><th>ANC</th><th>ALT</th><th>DBIL</th><th>6-TGN</th><th>调量与护航原话</th></tr></thead><tbody>' +
        (mls.length ? mls.map(function (ml) {
          return '<tr><td>' + esc(ml.loggedOn) + '</td><td>' + esc(fmtNum(ml.wbcCount, 2)) + '</td><td>' + esc(fmtNum(ml.ancValue, 2)) + '</td><td>' + esc(fmtNum(ml.altUl, 0)) + '</td><td>' + esc(fmtNum(ml.dbilUmol, 1)) + '</td><td>' + esc(fmtNum(ml.rbc6Tgn, 0)) + '</td><td>' + esc(ml.doseNoteText || '—') + '</td></tr>'
        }).join('') : '<tr><td colspan="7" class="muted">暂无维持期周报记录</td></tr>') +
        '</tbody></table></div>' +
      '</div>'
    }
    if (sub === 'immune_growth') {
      var igs = filterPublicRecords(prof.immuneGrowthLogs)
      return '<div class="card">' +
        '<div class="card-head"><h3>PJP 预防、疫苗补种、青春期骨坏死与心脏生长随访</h3><button type="button" class="btn-primary" data-action="add-immune">＋ 登记免疫/心功能</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>IgG / ALC</th><th>PJP 与疫苗补种计划</th><th>LVEF / 蒽环</th><th>身高/BMI SDS · Lansky</th><th>骨坏死 MRI</th></tr></thead><tbody>' +
        (igs.length ? igs.map(function (ig) {
          return '<tr><td>' + esc(ig.loggedOn) + '</td><td>' + esc(fmtNum(ig.serumIgg, 2) + ' g/L · ' + fmtNum(ig.alcValue, 2)) + '</td><td>' + esc((ig.pjpSmzNote || '') + ' ' + (ig.vaccinePlanText || '')) + '</td><td>' + esc((ig.echoLvef != null ? ig.echoLvef + '%' : '—') + ' · ' + (ig.anthracyclineNote || '')) + '</td><td>' + esc(fmtNum(ig.heightSds, 2) + ' / ' + fmtNum(ig.bmiSds, 2) + ' · ' + (ig.lanskyScore || '—') + '分') + '</td><td>' + esc(ig.avnMriNote || '—') + '</td></tr>'
        }).join('') : '<tr><td colspan="6" class="muted">暂无免疫与生长随访记录</td></tr>') +
        '</tbody></table></div>' +
      '</div>'
    }

    var pms = filterPublicRecords(prof.pegMtxLogs)
    return '<div class="card">' +
      '<div class="card-head"><h3>培门冬酶凝血/血脂/过敏切换与 HD-MTX 药代解救</h3><button type="button" class="btn-primary" data-action="add-peg-mtx">＋ 登记门冬/MTX</button></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>模块</th><th>FIB / AT-III</th><th>TG / AMY</th><th>门冬过敏</th><th>48h MTX</th><th>处理与解救原话</th></tr></thead><tbody>' +
      (pms.length ? pms.map(function (pm) {
        return '<tr><td>' + esc(pm.eventDate) + '</td><td><b>' + esc(pm.moduleTag) + '</b></td><td>' + esc((pm.fibrinogenGl != null ? pm.fibrinogenGl : '—') + ' / ' + (pm.at3Pct != null ? pm.at3Pct + '%' : '—')) + '</td><td>' + esc((pm.triglycerides != null ? pm.triglycerides : '—') + ' / ' + (pm.amylaseUl != null ? pm.amylaseUl : '—')) + '</td><td>' + esc(pm.aspAllergyGrade != null ? pm.aspAllergyGrade + '级' : '—') + '</td><td>' + esc(pm.mtx48hUmol != null ? pm.mtx48hUmol + ' μmol/L' : '—') + '</td><td>' + esc(pm.urinePhText || '—') + '</td></tr>'
      }).join('') : '<tr><td colspan="7" class="muted">暂无门冬/HD-MTX 监测记录</td></tr>') +
      '</tbody></table></div>' +
    '</div>'
  }

  function renderTrials() {
    var samples = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = String(state.trialPrefs.keyword || '').trim().toLowerCase()
    var list = samples.filter(function (t) {
      if (!kw) return true
      return JSON.stringify(t).toLowerCase().indexOf(kw) !== -1
    })
    var TM = window.TRIAL_MATCH || { score: function () { return { pct: null, tier: '待计算', items: [], note: '' } } }
    return '<div class="stack">' +
      '<div class="card">' +
        '<div class="toolbar">' +
          '<div class="chip-row">' +
            '<select id="trial-type" class="input-inline"><option value="all">全部研究类型</option><option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option><option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性队列</option></select>' +
            '<select id="trial-region" class="input-inline"><option value="all">全部地区</option><option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>仅看中国中心</option></select>' +
            '<select id="trial-subtype" class="input-inline"><option value="all">全部分层阶段</option><option value="pedall_newly_lr_ir"' + (state.trialPrefs.subtype === 'pedall_newly_lr_ir' ? ' selected' : '') + '>初诊 LR/IR (CCCG/AALL1731)</option><option value="pedall_ph_phlike_hr"' + (state.trialPrefs.subtype === 'pedall_ph_phlike_hr' ? ' selected' : '') + '>Ph+/Ph-like/KMT2A/iAMP21</option><option value="pedall_relapsed_cart"' + (state.trialPrefs.subtype === 'pedall_relapsed_cart' ? ' selected' : '') + '>复发/难治 CAR-T</option><option value="pedall_maintenance_survivorship"' + (state.trialPrefs.subtype === 'pedall_maintenance_survivorship' ? ' selected' : '') + '>维持期 NUDT15/6-TGN 与远期</option></select>' +
          '</div>' +
          '<input type="search" id="trial-kw" class="input-inline" placeholder="搜索 NCT / Blinatumomab / CAR-T…" value="' + esc(state.trialPrefs.keyword) + '"/>' +
        '</div>' +
        '<p class="muted" style="margin-top:8px">以下为离线快照粗筛对照（共 ' + list.length + ' 项）：登记状态一律「未核实」，本对照仅作信息梳理，不是入组资格或疗效预测。</p>' +
      '</div>' +
      list.map(function (t) {
        var sc = TM.score(t, state.trialPrefs)
        return '<div class="card trial-card">' +
          '<div class="card-head"><div><span class="badge">' + esc(t.nctId) + '</span> <b>' + esc(t.title) + '</b></div>' +
            '<span class="match-pill">登记字段符合度 ' + (sc.pct != null ? (sc.pct + '% · ') : '') + esc(sc.ok + ' / ' + sc.m + ' 项对得上 · ' + sc.tier) + '</span>' +
          '</div>' +
          '<p class="muted">' + esc(t.statusNote || t.overallStatus) + ' · ' + esc((t.conditions || []).join(' / ')) + '</p>' +
          '<div class="list">' + (sc.items || []).map(function (it) {
            return '<div class="list-item"><span><b>' + esc(it.state) + '</b> ' + esc(it.label) + '</span><small class="muted">' + esc(it.got) + '</small></div>'
          }).join('') + '</div>' +
        '</div>'
      }).join('') +
    '</div>'
  }

  function renderRecords(prof) {
    var sub = state.sub.records || 'docs'
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<div class="card"><div class="card-head"><h3>在用药物清单</h3><button type="button" class="btn-primary" data-action="add-med">＋ 登记药物</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>药名</th><th>剂量</th><th>用法频次</th><th>目的</th></tr></thead><tbody>' +
        meds.map(function (m) { return '<tr><td><b>' + esc(m.name) + '</b></td><td>' + esc(m.dose || '—') + '</td><td>' + esc(m.schedule || '—') + '</td><td>' + esc(m.purpose || '—') + '</td></tr>' }).join('') +
        '</tbody></table></div></div>'
    }
    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<div class="card"><div class="card-head"><h3>就诊医院与随访团队</h3><button type="button" class="btn-primary" data-action="add-hospital">＋ 登记医院</button></div>' +
        '<div class="list">' + hs.map(function (h) {
          return '<div class="list-item"><div><b>' + esc(h.hospitalName) + '</b> · ' + esc(h.department || '') + ' ' + esc(h.physician || '') + '<div class="muted">' + esc(h.note || '') + '</div></div><span class="badge">' + (h.isPrimary ? '主诊中心' : '协作中心') + '</span></div>'
        }).join('') + '</div></div>'
    }
    if (sub === 'import') {
      return '<div class="card stack">' +
        '<h3>本机化验单文本抽取（MinerU / 离线正则候选）</h3>' +
        '<p class="muted">粘贴出院小结或血常规/MRD/6-TGN 报告片段，系统抽取候选指标（in_use=0）供家长核对后入库。</p>' +
        '<textarea id="import-text" rows="5" placeholder="例如：\n2026-11-27\n白细胞计数: 2.48 ×10⁹/L\nANC: 0.96 ×10⁹/L\n6-TGN: 315 pmol/8×10⁸ RBC"></textarea>' +
        '<div><button type="button" class="btn-primary" data-action="run-local-import">抽取候选指标</button></div>' +
        (state.lastImportCandidates.length ? ('<div class="list">' + state.lastImportCandidates.map(function (c) {
          return '<div class="list-item"><span><b>' + esc(c.metricCode) + '</b> = ' + esc(c.valueRaw) + ' ' + esc(c.unitRaw || '') + '</span><small class="muted">' + esc(c.occurredAt || '未知日期') + '</small></div>'
        }).join('') + '</div>') : '') +
      '</div>'
    }
    var docs = filterPublicRecords(prof.docs)
    return '<div class="card"><div class="card-head"><h3>病历与检查报告原件目录</h3><button type="button" class="btn-primary" data-action="add-doc">＋ 登记原件</button></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>文件名</th><th>类型</th><th>日期</th><th>状态</th></tr></thead><tbody>' +
      docs.map(function (d) { return '<tr><td><b>' + esc(d.name) + '</b></td><td>' + esc(d.docType || '—') + '</td><td>' + esc(d.date || '—') + '</td><td><span class="badge">' + esc(d.state || '已登记') + '</span></td></tr>' }).join('') +
      '</tbody></table></div></div>'
  }

  function renderVisits(prof) {
    var sub = state.sub.visits || 'prep'
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<div class="stack">' +
        '<div class="card callout"><div class="card-head"><h3>家长私密感受随记（默认 is_private=1 · 三出口强隔离）</h3><button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密随记</button></div>' +
          '<p class="muted">本区内容仅保存在本机 SQLite，看板摘要、复诊导出与 AI 对话上下文三个出口均强制过滤。</p>' +
        '</div>' +
        '<div class="list">' + (feels.length ? feels.map(function (f) {
          return '<div class="card"><b>' + esc(f.title || '私密随记') + '</b> <span class="badge">' + esc(f.date) + '</span><p>' + esc(f.content) + '</p></div>'
        }).join('') : '<div class="card muted">暂无私密随记</div>') + '</div>' +
      '</div>'
    }
    var preps = filterPublicRecords(prof.visitPrep)
    var views = filterPublicRecords(prof.viewpoints)
    return '<div class="stack">' +
      '<div class="card"><div class="card-head"><h3>复诊问题清单</h3><button type="button" class="btn-primary" data-action="add-prep">＋ 新增问题</button></div>' +
        '<div class="list">' + preps.map(function (q) {
          return '<div class="list-item"><div><b>[' + esc(q.category || '问医生') + ']</b> ' + esc(q.content) + '</div><span class="badge">' + (q.done ? '已核对' : '待问') + '</span></div>'
        }).join('') + '</div></div>' +
      '<div class="card"><h3>家长与医生视角备忘（看法恒不为结论）</h3>' +
        '<div class="list">' + views.map(function (v) {
          return '<div class="list-item"><div><b>' + esc(v.speaker) + ' · ' + esc(v.topic) + '</b><p>' + esc(v.content) + '</p></div><small class="muted">' + esc(v.date) + '</small></div>'
        }).join('') + '</div></div>' +
    '</div>'
  }

  function renderMain() {
    var main = $('#main')
    if (!main) return
    var prof = currentProfile()
    var html = ''
    if (state.page === 'dashboard') html = renderDashboard(prof)
    else if (state.page === 'metrics') html = renderMetrics(prof)
    else if (state.page === 'timeline') html = renderTimeline(prof)
    else if (state.page === 'treatment') html = renderTreatment(prof)
    else if (state.page === 'care') html = renderCare(prof)
    else if (state.page === 'trials') html = renderTrials()
    else if (state.page === 'records') html = renderRecords(prof)
    else if (state.page === 'visits') html = renderVisits(prof)
    main.innerHTML = html
  }

  function render() {
    renderNav()
    renderProfileSelect()
    renderTopbarAndTabs()
    renderMain()
  }

  var activeDialogMode = null
  function openDialog(mode) {
    activeDialogMode = mode
    var dlg = $('#dialog'), title = $('#dialog-title'), body = $('#dialog-body')
    if (!dlg || !body) return
    var today = data().TODAY || '2026-11-27'
    if (mode === 'create-subject') {
      title.textContent = '新建儿童 ALL 患儿档案'
      body.innerHTML = '<label>患儿姓名/昵称<input name="name" required placeholder="例如：小宇"/></label>' +
        '<label>年龄（岁）<input name="ageYears" type="number" min="0" max="21" placeholder="6"/></label>' +
        '<label>危险度与亚型原话标签<input name="tag" placeholder="例如：B-ALL · CCCG 低危组（LR）"/></label>' +
        '<label>免疫分型与分子遗传原话<input name="whoSubtypeText" placeholder="例如：Common B-ALL · ETV6::RUNX1"/></label>' +
        '<label>NUDT15 / TPMT 基因型原话<input name="pgxNudt15TpmtText" placeholder="例如：NUDT15 *1/*1 野生型"/></label>'
    } else if (mode === 'add-lab') {
      title.textContent = '登记化验 / 血象 / MRD 指标'
      body.innerHTML = '<label>指标<select name="metricKey">' + metricDefs().map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(d.title + ' (' + d.unit + ')') + '</option>'
      }).join('') + '</select></label>' +
        '<label>检测日期<input name="date" type="date" value="' + today + '" required/></label>' +
        '<label>数值<input name="value" type="number" step="any" required placeholder="输入数值"/></label>' +
        '<label>治疗阶段<input name="carePhase" value="维持期随访"/></label>' +
        '<label>备注<input name="note" placeholder="可选备注"/></label>'
    } else if (mode === 'add-treatment') {
      title.textContent = '记录新治疗事件'
      body.innerHTML = '<label>治疗阶段类别<select name="courseKind">' +
        '<option value="cccg_vdlp_cat_induction">CCCG-ALL-2020 诱导（VDLP/VDLD）+ CAT</option>' +
        '<option value="hd_mtx_triple_it_consol">HD-MTX 2–5 g/m² 巩固 + 三联鞘注</option>' +
        '<option value="cog_aall1731_blinatumomab">COG AALL1731 贝林妥欧单抗免疫巩固</option>' +
        '<option value="reinduction_vdlp_cat">延迟强化 / 再诱导（间歇地塞米松）</option>' +
        '<option value="oral_6mp_mtx_maintenance">6-MP + MTX 居家口服维持</option>' +
        '<option value="tisagenlecleucel_cart_salvage">Tisagenlecleucel / CD19-CD22 CAR-T</option>' +
        '<option value="other">其他治疗/支持事件</option>' +
      '</select></label>' +
        '<label>事件标题<input name="title" required placeholder="例如：第 14 次三联鞘注 / 6-MP 调量"/></label>' +
        '<label>开始日期<input name="startDate" type="date" value="' + today + '" required/></label>' +
        '<label>方案细节原话<textarea name="regimenText" rows="3" placeholder="记录剂量与防护要点"></textarea></label>' +
        '<label>状态<select name="statusText"><option>进行中</option><option>已完成</option><option>维持治疗中</option></select></label>'
    } else if (mode === 'add-feeling') {
      title.textContent = '写一条私密感受（is_private=1 三出口隔离）'
      body.innerHTML = '<label>标题<input name="title" placeholder="例如：今天血象稳住了"/></label>' +
        '<label>内容<textarea name="content" rows="4" required placeholder="仅保存在本机，不进 AI 上下文与导出"></textarea></label>'
    } else {
      title.textContent = '新增随访记录'
      body.innerHTML = '<label>日期<input name="date" type="date" value="' + today + '" required/></label>' +
        '<label>名称/类别<input name="title" required placeholder="输入名称或问题"/></label>' +
        '<label>详细内容<textarea name="content" rows="3" placeholder="记录客观事实原话"></textarea></label>'
    }
    if (typeof dlg.showModal === 'function') dlg.showModal()
  }

  function handleDialogSubmit(ev) {
    ev.preventDefault()
    var form = $('#dialog-form')
    var fd = new FormData(form)
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-27'
    var dlg = $('#dialog')

    if (activeDialogMode === 'create-subject') {
      var payload = {
        name: fd.get('name'),
        ageYears: fd.get('ageYears'),
        tag: fd.get('tag'),
        whoSubtypeText: fd.get('whoSubtypeText'),
        pgxNudt15TpmtText: fd.get('pgxNudt15TpmtText')
      }
      apiFetch('/api/subjects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (res) {
          if (res.profile) {
            data().profiles.push(res.profile)
            state.profileId = res.profile.id
          }
          if (dlg && dlg.open) dlg.close()
          render()
          showToast('已创建并落库新档案')
        }).catch(function () {
          var key = 'pedall-' + Date.now().toString(36)
          data().profiles.push({
            id: key, name: payload.name, ageYears: Number(payload.ageYears) || null,
            tag: payload.tag || '新建儿童 ALL 档案', anchorDate: today,
            diagnosisGenetics: { whoSubtypeText: payload.whoSubtypeText, pgxNudt15TpmtText: payload.pgxNudt15TpmtText },
            labs: [], treatments: []
          })
          state.profileId = key
          if (dlg && dlg.open) dlg.close()
          render()
          showToast('已在本机演示会话创建档案')
        })
      return
    }

    if (activeDialogMode === 'add-lab') {
      var recLab = {
        metricKey: fd.get('metricKey'),
        date: fd.get('date') || today,
        value: Number(fd.get('value')),
        carePhase: fd.get('carePhase') || '随访期',
        note: fd.get('note') || ''
      }
      prof.labs = prof.labs || []
      prof.labs.push(recLab)
      apiFetch('/api/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'lab', profileKey: prof.id, payload: recLab }) }).catch(function () {})
    } else if (activeDialogMode === 'add-treatment') {
      var recTrt = {
        courseKind: fd.get('courseKind'),
        title: fd.get('title'),
        startDate: fd.get('startDate') || today,
        regimenText: fd.get('regimenText') || '',
        statusText: fd.get('statusText') || '进行中'
      }
      prof.treatments = prof.treatments || []
      prof.treatments.push(recTrt)
      apiFetch('/api/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'treatment', profileKey: prof.id, payload: recTrt }) }).catch(function () {})
    } else if (activeDialogMode === 'add-feeling') {
      var recFeel = { date: today, title: fd.get('title') || '私密随记', content: fd.get('content'), private: true }
      prof.feelings = prof.feelings || []
      prof.feelings.unshift(recFeel)
      apiFetch('/api/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'feeling', profileKey: prof.id, payload: recFeel }) }).catch(function () {})
    } else {
      var recPrep = { date: fd.get('date') || today, category: fd.get('title') || '问医生问题', content: fd.get('content') || fd.get('title'), done: false }
      prof.visitPrep = prof.visitPrep || []
      prof.visitPrep.push(recPrep)
      apiFetch('/api/records', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'visit_prep', profileKey: prof.id, payload: recPrep }) }).catch(function () {})
    }
    if (dlg && dlg.open) dlg.close()
    render()
    showToast('记录已保存')
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }
      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }
      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var fk = flipCard.getAttribute('data-flip')
        state.flipped[fk] = !state.flipped[fk]
        flipCard.classList.toggle('flipped', state.flipped[fk])
        return
      }
      var selBtn = ev.target.closest('[data-sel-metric]')
      if (selBtn) {
        var mk = selBtn.getAttribute('data-sel-metric')
        var idx = state.sel.indexOf(mk)
        if (idx !== -1 && state.sel.length > 1) state.sel.splice(idx, 1)
        else if (idx === -1 && state.sel.length < 5) state.sel.push(mk)
        render()
        return
      }
      var rangeBtn = ev.target.closest('[data-range]')
      if (rangeBtn) { state.range = rangeBtn.getAttribute('data-range'); render(); return }

      var actEl = ev.target.closest('[data-action]')
      if (actEl) {
        var act = actEl.getAttribute('data-action')
        if (act === 'toggle-episodes') { state.showEpisodes = !state.showEpisodes; render(); return }
        if (act === 'goto-timeline') { state.page = 'timeline'; render(); return }
        if (act === 'send-visit-draft') { postDraftToAgent(buildVisitDraft(currentProfile())); return }
        if (act === 'run-local-import') {
          var txt = ($('#import-text') && $('#import-text').value) || ''
          var m = txt.match(/(WBC|白细胞|ANC|6-TGN|MRD|FIB|LVEF)[^0-9<>]*([<>]?\s*\d+(?:\.\d+)?)/gi) || []
          state.lastImportCandidates = m.map(function (s) {
            return { metricCode: s.split(/[:：\s]/)[0], valueRaw: s, unitRaw: '', occurredAt: data().TODAY }
          })
          render()
          showToast('已抽取 ' + state.lastImportCandidates.length + ' 条候选指标')
          return
        }
        openDialog(act)
      }
    })

    document.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id === 'profile-select') {
        state.profileId = ev.target.value
        render()
      } else if (ev.target && ev.target.id === 'trial-type') {
        state.trialPrefs.type = ev.target.value; render()
      } else if (ev.target && ev.target.id === 'trial-region') {
        state.trialPrefs.region = ev.target.value; render()
      } else if (ev.target && ev.target.id === 'trial-subtype') {
        state.trialPrefs.subtype = ev.target.value; render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'trial-kw') {
        state.trialPrefs.keyword = ev.target.value
        renderMain()
      }
    })

    var dlgForm = $('#dialog-form')
    if (dlgForm) dlgForm.addEventListener('submit', handleDialogSubmit)
    var dlgClose = $('#dialog-close'), dlgCancel = $('#dialog-cancel'), dlg = $('#dialog')
    if (dlgClose && dlg) dlgClose.addEventListener('click', function () { dlg.close() })
    if (dlgCancel && dlg) dlgCancel.addEventListener('click', function () { dlg.close() })

    var btnTheme = $('#btn-theme'), btnFont = $('#btn-font'), agentToggle = $('#agent-toggle'), agentClose = $('#btn-agent-close')
    if (btnTheme) btnTheme.addEventListener('click', function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    })
    if (btnFont) btnFont.addEventListener('click', function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large-font', state.largeFont)
    })
    if (agentToggle) agentToggle.addEventListener('click', function () {
      var pane = $('#agent-pane')
      if (pane) pane.classList.toggle('collapsed')
    })
    if (agentClose) agentClose.addEventListener('click', function () {
      var pane = $('#agent-pane')
      if (pane) pane.classList.add('collapsed')
    })
  }

  function bootstrapFromServer() {
    apiFetch('/api/bootstrap').then(function (boot) {
      if (boot && Array.isArray(boot.profiles) && boot.profiles.length) {
        window.DEMO_DATA = boot
        if (!boot.profiles.some(function (p) { return p.id === state.profileId })) {
          state.profileId = boot.profiles[0].id
        }
        render()
      }
    }).catch(function () { /* 离线/原型态继续使用 window.DEMO_DATA */ })
  }

  function init() {
    var verEl = $('#app-version'), chipEl = $('#ver-chip'), bldEl = $('#app-build')
    if (verEl) verEl.textContent = APP_INFO.version
    if (chipEl) chipEl.textContent = APP_INFO.version
    if (bldEl) bldEl.textContent = APP_INFO.build
    bindEvents()
    render()
  }

  window.PEDALL_APP = { state: state, render: render, openDialog: openDialog }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.PEDALL_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.PEDALL_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.PEDALL_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[pedallpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.PEDALL_APP) {
      window.PEDALL_APP.state.trialRecords = t.records
      if (t.total) window.PEDALL_APP.state.trialSnapshotTotal = t.total
      if (window.PEDALL_APP.state.page === 'trials') window.PEDALL_APP.render()
    }
  }).catch(function () {})
})()
