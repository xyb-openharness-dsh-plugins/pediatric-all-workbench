/* 小童白宝 PedAllPal · 儿童急性淋巴细胞白血病临床试验粗筛纯函数（NCCN #60 · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-27」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /acute\s+lymphoblastic\s+leuk(?:emia|aemia)|lymphoblastic\s+leuk(?:emia|aemia)|pediatric\s+all\b|childhood\s+all\b|\bb[-\s]?all\b|\bt[-\s]?all\b|etp[-\s]?all|ph[-\s]?like\s+all|bcr::?abl1|etv6::?runx1|kmt2a|iamp21|tcf3::?pbx1|cccg[-\s]?all|aall1731|blinatumomab|tisagenlecleucel|ctl019|nudt15|6[-\s]?mercaptopurine|peg[-\s]?asparaginase|急性淋巴细胞白血病|儿童白血病|前体\s*b\s*细胞|前体\s*t\s*细胞|淋系白血病|贝林妥欧|培门冬酶|巯嘌呤/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefSubtype = prefs && prefs.subtype ? String(prefs.subtype) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isPedAllSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（儿童急性淋巴细胞白血病 B-ALL / T-ALL / ETP-ALL）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Pediatric ALL / B-ALL / T-ALL / CCCG-ALL / AALL1731 / Tisagenlecleucel 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是儿童 ALL 患者治疗/随访试验 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|infant|subject|women|men)s?|健康(人群|志愿者|受试者|儿童|婴幼儿)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|routine\s+immunization|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|leukemia|leukaemia|lymphoblastic|治疗性|白血病治疗/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为儿童急性淋巴细胞白血病患者（非健康人群 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照儿童急性淋巴细胞白血病患者治疗/随访类研究；健康人群或预防性疫苗试验不适用已确诊患儿'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 儿童 ALL 分子亚型与阶段精准偏好 */
    if (prefSubtype === 'pedall_newly_lr_ir') {
      var mLr = /newly\s+diagnosed|standard\s+risk|intermediate\s+risk|cccg[-\s]?all|aall1731|etv6|hyperdiploid|blinatumomab|初诊|标危|低危|中危/i.test(haystack)
      out.push({
        state: mLr ? '✓' : '?',
        label: '登记词条涉及初诊标危/中危一线分层或 CCCG-ALL-2020 / COG AALL1731 贝林妥欧单抗巩固',
        hard: false,
        got: mLr ? '标题/适应症含初诊标危/中危、CCCG-ALL-2020、AALL1731 或贝林妥欧单抗词条' : '快照摘要未结构化标注初诊标危/中危要求，标为待确认',
        req: '档案关注初诊标危/中危分层与减毒/双抗巩固方案，以研究方案原文为准'
      })
    } else if (prefSubtype === 'pedall_ph_phlike_hr') {
      var mHr = /bcr::?abl|ph\+|ph[-\s]?like|dasatinib|ruxolitinib|kmt2a|iamp21|t[-\s]?all|total\s+therapy|达沙替尼|芦可替尼|高危/i.test(haystack)
      out.push({
        state: mHr ? '✓' : '?',
        label: '登记词条涉及 Ph+ / Ph-like / KMT2A / iAMP21 / T-ALL 高危靶向联合方案',
        hard: false,
        got: mHr ? '标题/适应症含 BCR::ABL1、Ph-like、达沙替尼、芦可替尼、KMT2A 或 T-ALL 词条' : '快照摘要未结构化标注高危靶向要求，标为待确认',
        req: '档案关注 Ph+/Ph-like/KMT2A/iAMP21/T-ALL 精准强化方案，以方案原文为准'
      })
    } else if (prefSubtype === 'pedall_relapsed_cart') {
      var mCart = /relapsed|refractory|car[-\s]?t|tisagenlecleucel|ctl019|cd19|cd22|extramedullary|cns\s+relapse|复发|难治/i.test(haystack)
      out.push({
        state: mCart ? '✓' : '?',
        label: '登记词条涉及复发/难治、CNS/睾丸髓外复发及 Tisagenlecleucel / CD19-CD22 CAR-T',
        hard: false,
        got: mCart ? '标题/适应症含复发难治、Tisagenlecleucel/CTL019、CD19/CD22 CAR-T 或 CNS 复发词条' : '快照摘要未结构化标注复发难治要求，标为待确认',
        req: '档案关注复发难治儿童 ALL 细胞免疫与髓外清除研究，以方案原文为准'
      })
    } else if (prefSubtype === 'pedall_maintenance_survivorship') {
      var mMaint = /maintenance|nudt15|tpmt|6[-\s]?tgn|6[-\s]?mercaptopurine|asparaginase|survivorship|维持|巯嘌呤|远期/i.test(haystack)
      out.push({
        state: mMaint ? '✓' : '?',
        label: '登记词条涉及维持期 NUDT15 / 6-MP / 6-TGN 监测或远期生存质量随访队列',
        hard: false,
        got: mMaint ? '标题/适应症含 NUDT15、6-MP/6-TGN 维持期监测或远期随访词条' : '快照摘要未结构化标注维持期/远期随访要求，标为待确认',
        req: '档案关注维持期精准滴定与远期心脏/免疫/生长随访，以方案原文为准'
      })
    }

    /* ⑤ 招募状态（硬口径：登记状态未核实，始终标待确认 '?' 不进分母） */
    out.push({
      state: '?',
      label: '当前招募与入排资格（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，条目无法结构化替代入排审核，标为待确认，需核方案原文 · 快照 2026-11-27）',
      req: '实时在招且符合全部年龄/分子分型/MRD/器官功能入排标准——以 ClinicalTrials.gov 官方登记页与儿童血液肿瘤中心核实为准'
    })

    return out
  }

  function score(itemListOrFacts, prefs) {
    var list = Array.isArray(itemListOrFacts) ? itemListOrFacts : items(itemListOrFacts || {}, prefs || {})
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    if (hardFail) {
      var failReason = '未满足硬性条件（疾病相关性或受试人群为儿童急性淋巴细胞白血病患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-27'
      return {
        items: list,
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: failReason,
        note: failReason
      }
    }
    var ok = comparable.filter(function (i) { return i.state === '✓' }).length
    var m = comparable.length
    if (m < 2) {
      var needInfo = '已对照 ' + m + ' 项（不足 2 项不出百分数），' + unknown + ' 项待确认；登记状态未核实 · 快照 2026-11-27'
      return {
        items: list,
        pct: null,
        ok: ok,
        matched: ok,
        m: m,
        checked: m,
        unknown: unknown,
        tier: '需补充信息',
        reason: needInfo,
        note: needInfo
      }
    }
    var pct = Math.round((ok / m) * 100)
    var tier = pct >= 80 ? '高度贴合偏好' : pct >= 50 ? '部分符合偏好' : '低贴合度'
    var note = '部分符合/已对照 ' + m + ' 项（符合 ' + ok + ' 项），另有 ' + unknown + ' 项待核官方登记页与主诊医生（这不是入组资格，登记状态未核实 · 快照 2026-11-27）'
    return {
      items: list,
      pct: pct,
      ok: ok,
      matched: ok,
      m: m,
      checked: m,
      unknown: unknown,
      tier: tier,
      reason: note,
      note: note
    }
  }

  var api = { items: items, score: score }
  global.TRIAL_MATCH = api
  global.PedAllTrialMatch = api
})(typeof globalThis !== 'undefined' ? globalThis : window)
