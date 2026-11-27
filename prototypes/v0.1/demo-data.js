/* 小童白宝 PedAllPal · 儿童急性淋巴细胞白血病演示数据（NCCN #60 · 虚构合成示例）
 * 0 患儿/家长访谈 · 0 临床审核；与 lib/db.mjs SQLite 种子完全同源。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-27'

  var METRIC_GROUPS = [
    { key: 'mrd_bm_response', title: '1. 诱导/巩固骨髓 MRD 与形态学' },
    { key: 'maintenance_wbc_anc', title: '2. 维持期 6-MP/MTX 靶向 WBC/ANC 窗口' },
    { key: 'peg_asp_toxicity', title: '3. 培门冬酶（PEG-Asp）凝血、血脂与过敏监测' },
    { key: 'hd_mtx_elimination', title: '4. 大剂量甲氨蝶呤（HD-MTX 2–5 g/m²）排泄与解救' },
    { key: 'cns_it_prophylaxis', title: '5. 中枢白血病预防与三联鞘注（IT）' },
    { key: 'hepatic_thiopurine_metab', title: '6. 维持期药物性肝损与巯嘌呤代谢' },
    { key: 'steroid_on_glucose', title: '7. 激素/门冬相关骨坏死与血糖监测' },
    { key: 'immune_pjp_vaccine', title: '8. 免疫重建、PJP 预防与疫苗补种' },
    { key: 'growth_cardiac_survivorship', title: '9. 儿童生长发育与心脏远期随访' }
  ]

  var METRIC_DEFS = [
    /* 组 1: mrd_bm_response */
    { key: 'PED_MRD_PCT', title: '骨髓多参数流式/NGS 微小残留病（MRD）', shortTitle: '骨髓 MRD', category: 'mrd_bm_response', unit: '%', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#1e5a8a', ctcaeTerm: null, refText: 'd15/d19 目标 <0.1%（LR 准入），EOI d33/d46 必须 <0.01%（<10⁻⁴ 深度阴性）', note: '8–10 色流式细胞术或 IG/TR NGS 检测' },
    { key: 'BM_BLAST_PCT', title: '骨髓涂片原始+幼稚淋系细胞比例', shortTitle: '骨髓原始细胞', category: 'mrd_bm_response', unit: '%', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#2b6cb0', ctcaeTerm: null, refText: '<5.0% 为形态学完全缓解（M1）；5%–24.9% 为 M2；≥25% 为 M3', note: '骨髓细胞形态学涂片评估' },
    { key: 'MRD_TIMEPOINT_GRADE', title: '关键节点 MRD 动态分层等级', shortTitle: 'MRD 节点等级', category: 'mrd_bm_response', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#6b4c9a', ctcaeTerm: null, refText: '0级=<0.01% 深度阴性 · 1级=0.01%–<0.1% 低残留 · 2级=0.1%–<1.0% 中度残留 · 3级=≥1.0%（离散散点）', note: 'd19 与 EOI d46 关键骨穿节点分层记录' },
    /* 组 2: maintenance_wbc_anc */
    { key: 'WBC_COUNT', title: '外周血白细胞计数（维持期靶窗口）', shortTitle: '白细胞 WBC', category: 'maintenance_wbc_anc', unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#00a3c4', ctcaeTerm: '白细胞减少', refText: '维持期靶向治疗窗 WBC 2.0–3.0 ×10⁹/L（非普通健康参考值！过高易复发）', note: '每 1–2 周复查血常规调整 6-MP/MTX' },
    { key: 'ANC', title: '中性粒细胞绝对值（维持期靶窗口）', shortTitle: '中性粒 ANC', category: 'maintenance_wbc_anc', unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#2b7a78', ctcaeTerm: '中性粒细胞计数降低', refText: '维持期靶向窗口 ANC 0.50–1.50 ×10⁹/L；<0.50 须暂停口服化疗；结合 NUDT15/TPMT 基因型', note: '家长居家维持期最核心锚定指标' },
    { key: 'PLT', title: '血小板计数（PLT）', shortTitle: '血小板 PLT', category: 'maintenance_wbc_anc', unit: '×10⁹/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#3182ce', ctcaeTerm: '血小板计数降低', refText: '维持期安全线 ≥50 ×10⁹/L（正常 150–400）；<50 暂停 6-MP/MTX', note: '血常规三系监测' },
    { key: 'HB', title: '血红蛋白浓度（Hb）', shortTitle: '血红蛋白 Hb', category: 'maintenance_wbc_anc', unit: 'g/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#667eea', ctcaeTerm: '贫血', refText: '儿童参考 115–150 g/L；维持期一般稳定 ≥100 g/L', note: '反映造血恢复与营养状况' },
    /* 组 3: peg_asp_toxicity */
    { key: 'FIBRINOGEN', title: '血浆纤维蛋白原（凝血防线）', shortTitle: '纤维蛋白原 FIB', category: 'peg_asp_toxicity', unit: 'g/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#c05621', ctcaeTerm: '纤维蛋白原降低', refText: '正常 2.0–4.0 g/L；<1.0 g/L 评估输注冷沉淀/人纤维蛋白原', note: '培门冬酶抑制肝脏合成凝血因子' },
    { key: 'AT3_PCT', title: '抗凝血酶 III 活性（静脉窦血栓防线）', shortTitle: '抗凝血酶 AT-III', category: 'peg_asp_toxicity', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#dd6b20', ctcaeTerm: '血栓形成风险', refText: '正常 80%–120%；<50%–60% 高度警惕颅内硬脑膜静脉窦血栓（CVST）', note: '若伴头痛抽搐须急查头颅 MRV' },
    { key: 'TRIGLYCERIDES', title: '血清甘油三酯（门冬+激素高脂防线）', shortTitle: '甘油三酯 TG', category: 'peg_asp_toxicity', unit: 'mmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#b7791f', ctcaeTerm: '高甘油三酯血症', refText: '正常 <1.70 mmol/L；门冬期严格低脂饮食，>11.3 mmol/L 极易诱发急性胰腺炎', note: '门冬+糖皮质激素叠加监测' },
    { key: 'SERUM_AMYLASE', title: '血清淀粉酶（急性胰腺炎防线）', shortTitle: '淀粉酶 AMY', category: 'peg_asp_toxicity', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#9b2c2c', ctcaeTerm: '胰腺炎', refText: '正常 30–110 U/L；>3×ULN 伴腹痛呕吐确诊门冬胰腺炎须永久停门冬', note: '门冬期腹痛即刻急查淀粉酶/脂肪酶' },
    { key: 'ASP_ALLERGY_GRADE', title: '培门冬酶过敏/静默失活分级', shortTitle: '门冬过敏分级', category: 'peg_asp_toxicity', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#e53e3e', ctcaeTerm: '过敏反应', refText: '0级=正常 · 1级=轻度皮疹 · 2级=临床过敏或静默失活(<0.1 IU/mL)须换欧文氏菌门冬酶 · 3级=休克（离散散点）', note: '严禁直接弃用门冬，必须切换欧文氏菌替代' },
    /* 组 4: hd_mtx_elimination */
    { key: 'MTX_48H_CONC', title: '输注开始后 48h 甲氨蝶呤血药浓度', shortTitle: '48h MTX 浓度', category: 'hd_mtx_elimination', unit: 'μmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#d53f8c', ctcaeTerm: '药物排泄延迟', refText: '24h 滴注方案 48h 安全目标 <0.40–0.50 μmol/L（72h <0.10–0.20 出仓线）；>1.0 倍增亚叶酸钙解救', note: '输注前尿 pH 7.0–8.0，禁联用 PPI/NSAIDs/磺胺' },
    { key: 'SERUM_CREATININE', title: '血清肌酐（MTX 肾小管结晶监测）', shortTitle: '血肌酐 SCr', category: 'hd_mtx_elimination', unit: 'μmol/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#718096', ctcaeTerm: '急性肾损伤', refText: '儿童参考 20–60 μmol/L；较基线升高 ≥50% 高度警惕 HD-MTX 排泄延迟', note: '每轮 HD-MTX 前后必查肾功' },
    /* 组 5: cns_it_prophylaxis */
    { key: 'CSF_CNS_GRADE', title: '脑脊液中枢神经系统分级（CNS1 / CNS2 / CNS3）', shortTitle: 'CSF/CNS 分级', category: 'cns_it_prophylaxis', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#4c51bf', ctcaeTerm: null, refText: '1级=CNS1 阴性 · 2级=CNS2(WBC<5 见原始细胞或TLP+) · 3级=CNS3(WBC≥5 伴原始细胞/颅神经麻痹，离散散点)', note: '全程 16–24 次三联鞘注取代全颅脑放疗' },
    /* 组 6: hepatic_thiopurine_metab */
    { key: 'ALT', title: '丙氨酸氨基转移酶（ALT）', shortTitle: '谷丙转氨酶 ALT', category: 'hepatic_thiopurine_metab', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#dd6b20', ctcaeTerm: '丙氨酸氨基转移酶升高', refText: '正常 0–40 U/L；维持期单纯 ALT 升高而 DBIL 正常且无症状时一般不停用 6-MP/MTX', note: '避免因无症状转氨酶波动频繁停药增复发风险' },
    { key: 'AST', title: '天门冬氨酸氨基转移酶（AST）', shortTitle: '谷草转氨酶 AST', category: 'hepatic_thiopurine_metab', unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#ed8936', ctcaeTerm: '天门冬氨酸氨基转移酶升高', refText: '正常 0–40 U/L；结合 ALT 与 DBIL 共同判读', note: '维持期肝功能常规监测' },
    { key: 'DBIL', title: '直接胆红素（胆汁淤积 / SOS 警戒线）', shortTitle: '直接胆红素 DBIL', category: 'hepatic_thiopurine_metab', unit: 'μmol/L', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#9b2c2c', ctcaeTerm: '血胆红素升高', refText: '正常 0–6.8 μmol/L；若 DBIL >25–34 μmol/L 伴腹痛/血小板骤降警惕 SOS，必须停药就医', note: '区分良性高转氨酶与胆汁淤积的核心指标' },
    { key: 'RBC_6TGN', title: '红细胞 6-硫鸟嘌呤核苷酸活性浓度（6-TGN）', shortTitle: '红细胞 6-TGN', category: 'hepatic_thiopurine_metab', unit: 'pmol/8×10⁸ RBC', decimals: 0, chartMode: 'curve', changeMode: 'pct', color: '#2b7a78', ctcaeTerm: null, refText: '维持期理想治疗窗 235–450 pmol/8×10⁸ RBC；鉴别药量不足、漏服或代谢旁路偏移', note: '6-MP 体内抗白血病活性代谢物 TDM' },
    /* 组 7: steroid_on_glucose */
    { key: 'FASTING_GLUCOSE', title: '清晨空腹血糖（激素+门冬高血糖监测）', shortTitle: '空腹血糖 FPG', category: 'steroid_on_glucose', unit: 'mmol/L', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#805ad5', ctcaeTerm: '高血糖', refText: '正常 3.9–6.1 mmol/L；空腹 ≥7.0 需饮食控糖/短期胰岛素；≥10 岁关注髋膝 MRI 骨坏死筛查', note: '诱导/再诱导地塞米松叠加门冬期重点监测' },
    /* 组 8: immune_pjp_vaccine */
    { key: 'SERUM_IGG', title: '血清免疫球蛋白 G 浓度（IgG）', shortTitle: '血清 IgG', category: 'immune_pjp_vaccine', unit: 'g/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#2f855a', ctcaeTerm: '低丙种球蛋白血症', refText: '儿童参考 5.5–14.5 g/L；<4.0 g/L 或双抗/CAR-T 后 B 细胞缺失期予 IVIG 替代', note: '体液免疫重建与疫苗补种前必查' },
    { key: 'ALC', title: '外周血淋巴细胞绝对值（ALC）', shortTitle: '淋巴细胞 ALC', category: 'immune_pjp_vaccine', unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#38a169', ctcaeTerm: '淋巴细胞减少', refText: '正常 1.20–4.00 ×10⁹/L；化疗及停药 3 月内每周连服 3 天 SMZ-TMP 防 PJP；达标后重启疫苗补种', note: '结疗满 3–6 月灭活疫苗、6–12 月活疫苗评估' },
    /* 组 9: growth_cardiac_survivorship */
    { key: 'HEIGHT_SDS', title: '身高年龄标准差积分（Height SDS）', shortTitle: '身高 SDS', category: 'growth_cardiac_survivorship', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#319795', ctcaeTerm: null, refText: '正常 -2.00 ~ +2.00 SD；维持期及停药后迎来追赶生长', note: '每 3 个月固定晨间测量身高' },
    { key: 'BMI_SDS', title: '体重指数年龄标准差积分（BMI SDS）', shortTitle: 'BMI SDS', category: 'growth_cardiac_survivorship', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#00a3c4', ctcaeTerm: null, refText: '正常 -2.00 ~ +1.00 SD；激素期常一过性升至 +1.5~+2.2 SD，维持期回落', note: '预防激素性向心性肥胖与代谢综合征' },
    { key: 'ECHO_LVEF', title: '超声心动图左心室射血分数（LVEF）', shortTitle: '心功能 LVEF', category: 'growth_cardiac_survivorship', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2b6cb0', ctcaeTerm: '射血分数降低', refText: '正常 ≥55%–60%；核算柔红霉素+多柔比星累积剂量（LR 60 / IR-HR 120–240 mg/m²）', note: '定期复查心脏超声护航远期心功能' },
    { key: 'LANSKY_SCORE', title: 'Lansky 儿童游戏体能评分', shortTitle: 'Lansky 体能', category: 'growth_cardiac_survivorship', unit: '分', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2c7a7b', ctcaeTerm: null, refText: '90–100 分可正常游戏并佩戴口罩重返幼儿园/中小学', note: '儿童生活质量与返校康复评估' }
  ]

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT03914625',
      nctId: 'NCT03914625',
      title: '贝林妥欧单抗（Blinatumomab）联合标准化疗治疗新诊断标危及中高危特征儿童前体 B 细胞急性淋巴细胞白血病（B-ALL）的国际多中心随机 III 期临床研究（COG AALL1731）',
      fullTitle: 'A Phase 3 Trial Investigating Blinatumomab (IND# 117467, NSC# 765986) in Combination With Chemotherapy in Patients With Newly Diagnosed Standard Risk or Down Syndrome B-Lymphoblastic Leukemia (B-ALL) and the Treatment of Patients With Localized B-Lymphoblastic Lymphoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Pediatric B-Lymphoblastic Leukemia (B-ALL)', 'Standard Risk ALL', 'Intermediate Risk B-ALL', 'MRD Positive B-ALL'],
      interventions: ['Blinatumomab (15 mcg/m²/day × 28 days × 2 cycles) + Standard Chemotherapy', 'Standard Chemotherapy Alone'],
      countries: ['United States', 'Canada', 'Australia', 'New Zealand'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03914625',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT04684147',
      nctId: 'NCT04684147',
      title: '中国儿童急性淋巴细胞白血病协作组（CCCG-ALL-2020）基于 d19/d46 MRD 动态危险度分层、NUDT15 指导巯嘌呤个体化给药与低危减毒脉冲治疗的全国多中心前瞻性研究',
      fullTitle: "Chinese Children's Cancer Group ALL-2020 (CCCG-ALL-2020) Risk-Stratified and MRD-Directed Multicenter Study for Newly Diagnosed Pediatric Acute Lymphoblastic Leukemia",
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Pediatric Acute Lymphoblastic Leukemia', 'Childhood B-ALL', 'Childhood T-ALL', 'ETV6::RUNX1', 'BCR::ABL1', 'NUDT15 Polymorphism'],
      interventions: ['CCCG-ALL-2020 Risk-Adapted Regimen (VDLP -> CAT -> HD-MTX 3-5 g/m² + Triple IT -> Re-induction -> NUDT15-Guided 6-MP/MTX Maintenance; Dasatinib for Ph+ ALL)'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04684147',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT03117751',
      nctId: 'NCT03117751',
      title: '基于全基因组/转录组分子分型与药敏分析联合精准靶向与免疫治疗（达沙替尼 / 芦可替尼 / 贝林妥欧单抗）治疗新诊断儿童与青少年急性淋巴细胞白血病的 II/III 期研究（Total Therapy XVII）',
      fullTitle: 'Total Therapy XVII for Newly Diagnosed Patients With Acute Lymphoblastic Leukemia and Lymphoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2', 'PHASE3'],
      conditions: ['Pediatric Acute Lymphoblastic Leukemia', 'BCR::ABL1-Like (Ph-Like) ALL', 'Ph+ ALL', 'KMT2A Rearranged ALL', 'T-Cell ALL'],
      interventions: ['Genomic-Directed Risk Therapy', 'Dasatinib (for BCR::ABL1 & ABL-class Ph-like)', 'Ruxolitinib (for CRLF2/JAK-STAT)', 'Blinatumomab (for Persistent MRD)'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03117751',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT02435849',
      nctId: 'NCT02435849',
      title: '自体抗 CD19 嵌合抗原受体 T 细胞（Tisagenlecleucel / CTL019）治疗复发或难治性儿童及年轻成人 B 细胞急性淋巴细胞白血病的全球多中心 II 期注册临床研究（ELIANA）',
      fullTitle: 'Determine Efficacy and Safety of CTL019 in Pediatric Patients With Relapsed and Refractory B-cell Acute Lymphoblastic Leukemia (ELIANA)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['PHASE2'],
      conditions: ['Relapsed/Refractory Pediatric B-Cell Acute Lymphoblastic Leukemia', 'Post-HSCT Relapsed B-ALL', 'CD19+ Pediatric ALL'],
      interventions: ['Tisagenlecleucel (CTL019 Autologous Anti-CD19 CAR-T Cell Single Infusion after Fludarabine/Cyclophosphamide Lymphodepletion)'],
      countries: ['United States', 'Canada', 'France', 'Germany', 'Japan'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02435849',
      statusNote: 'COMPLETED（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT05658640',
      nctId: 'NCT05658640',
      title: '自体 CD19/CD22 双靶点嵌合抗原受体 T 细胞（CD19/CD22 CAR-T）治疗复发/难治性（含 CNS2/CNS3 中枢或睾丸髓外复发）儿童 B 细胞急性淋巴细胞白血病的中国 I/II 期临床研究',
      fullTitle: 'Phase I/II Clinical Study of Autologous CD19/CD22 Dual-Targeted CAR-T Cells in Pediatric Patients With Relapsed or Refractory B-Cell Acute Lymphoblastic Leukemia (Including Extramedullary CNS/Testicular Relapse)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Relapsed/Refractory Pediatric B-ALL', 'CNS Relapsed ALL', 'Testicular Relapsed ALL', 'CD19/CD22 Positive Leukemia'],
      interventions: ['Autologous CD19/CD22 Bispecific or Co-infused CAR-T Cells'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05658640',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    },
    {
      recordId: 'CTGOV:NCT05912452',
      nctId: 'NCT05912452',
      title: '中国儿童急性淋巴细胞白血病维持期 NUDT15/TPMT 指导巯嘌呤（6-TGN）精准监测、培门冬酶凝血/过敏管理及结疗后免疫重建与心脏生长远期生存质量前瞻性队列研究',
      fullTitle: 'Prospective Cohort Study on NUDT15-Guided Thiopurine Metabolite (6-TGN) Monitoring, PEG-Asparaginase Safety, Immune Reconstitution, and Long-Term Survivorship in Chinese Children With ALL',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: ['N/A'],
      conditions: ['Pediatric Acute Lymphoblastic Leukemia', '6-Mercaptopurine Maintenance', 'NUDT15 Variant', 'PEG-Asparaginase Allergy', 'Childhood Cancer Survivorship'],
      interventions: ['Observational Tracking (WBC/ANC Window, RBC 6-TGN, HD-MTX 48h PK, Asparaginase Activity, Serum IgG, Echo LVEF & Height/BMI SDS)'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPedAllSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05912452',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: TODAY
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林小满（模拟档案 A · 5 岁女童 · 妈妈代记）',
      ageYears: 5,
      tag: 'B-ALL（ETV6::RUNX1 阳性）· CCCG-ALL-2020 低危组（LR）· NUDT15 *1/*3 维持期',
      headline: '4 岁半初诊前体 B 细胞 ALL（WBC 14.2×10⁹/L，CNS1，FISH t(12;21) ETV6::RUNX1 89% 阳性）；CCCG-ALL-2020 低危方案诱导 d19 MRD 0.03%、d46 EOI MRD <0.01% 清零，顺畅完成 4 轮 HD-MTX 3g/m² 与再诱导；因携带 NUDT15 c.415C>T（*1/*3）杂合突变，现以 6-MP 30 mg/m²/d（60% 量）+ MTX 维持第 6 个月，WBC 2.42 / ANC 0.92 稳居靶窗，已半日返园。',
      anchorDate: '2025-11-15',
      anchorLabel: 'CCCG-ALL-2020 低危组（LR）诱导启治起点',
      actionPlan: '【门诊随访原话照录】1）维持期继续每晚睡前空腹口服 6-巯嘌呤（按 NUDT15 *1/*3 杂合型维持 30 mg/m²/d，禁与牛奶/乳制品同服，前后空腹 ≥1–2h）+ 每周五口服甲氨蝶呤 20 mg/m²；2）每 1–2 周复查血常规，目标将 WBC 控制在 2.0–3.0×10⁹/L、ANC 控制在 0.5–1.5×10⁹/L（若 ANC <0.5 或 PLT <50 立即暂停口服化疗并联系主诊组）；3）每周五、六、日连服 3 天复方磺胺甲噁唑（SMZ-TMP）预防肺孢子菌肺炎；4）单纯 ALT 轻度升高但直接胆红素（DBIL）正常时切勿自行停化疗；5）在院及停药满 6–12 个月前严禁接种麻腮风、水痘等减毒活疫苗。',
      dashKeys: ['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'RBC_6TGN'],
      isDemo: true,
      diagnosisGenetics: {
        diagnosisDate: '2025-11-15',
        lineageText: '前体 B 细胞急性淋巴细胞白血病（Common B-ALL）：CD19(+)、CD10(强+)、cyCD79a(+)、CD22(+)、TdT(+)、PAX5(+)、sIgM(-)。',
        whoSubtypeText: 'WHO 5th：B-淋巴母细胞白血病伴 ETV6::RUNX1 融合（B-ALL with ETV6::RUNX1）',
        fusionGeneticsText: 'FISH 检出 t(12;21)(p13.2;q22.1) ETV6::RUNX1 融合阳性（89%），BCR::ABL1、KMT2A、TCF3::PBX1 及 iAMP21 阴性；RNA-seq 确认无 Ph-like 激酶融合。',
        riskGroupText: 'CCCG-ALL-2020 低危组（Low Risk, LR）：NCI 标危基线（4.5 岁、WBC 14.2）+ ETV6::RUNX1 良好遗传学 + d19 MRD 0.03%（<0.1%）+ d46 EOI MRD <0.01%。',
        baselineWbcCnsText: '初诊最高 WBC 14.20 ×10⁹/L，骨髓原始+幼稚淋系细胞 84.0%；首次无创腰穿脑脊液阴性（CNS1）。',
        pgxNudt15TpmtText: 'NUDT15 c.415C>T（*1/*3 杂合中等代谢型），TPMT *1/*1 野生型——6-MP 维持起始剂量按 50%–60%（30 mg/m²/d）滴定。',
        diagnosisOrg: '国家儿童医学中心 · 血液肿瘤与分子诊断中心（模拟）',
        reportRef: 'ALL-2025-LR-1115',
        subtypeLabel: 'B-ALL · ETV6::RUNX1 · CCCG 低危 LR · NUDT15 *1/*3'
      },
      mrdAssessments: [
        { assessedOn: '2025-11-15', timepointLabel: 'baseline', bmBlastPct: 84.0, flowMrdPct: 84.00, mrdGrade: 3, mrdNoteVerbatim: '初诊骨穿基线：骨髓增生极度活跃，原始+幼稚淋系细胞占 84.0%，流式异常 B 淋母细胞占 84.00%。', scanOrg: '儿童医学中心骨髓室（模拟）', note: '初诊基线' },
        { assessedOn: '2025-12-03', timepointLabel: 'd15_d19', bmBlastPct: 1.5, flowMrdPct: 0.03, mrdGrade: 1, mrdNoteVerbatim: 'CCCG 诱导第 19 天骨穿：形态学 M1（1.5%），8 色流式 MRD 0.03%（<0.1%），符合低危组（LR）继续留组标准。', scanOrg: '儿童医学中心流式室（模拟）', note: 'd19 快速降幅' },
        { assessedOn: '2025-12-30', timepointLabel: 'eoi_d33_d46', bmBlastPct: 1.0, flowMrdPct: 0.00, mrdGrade: 0, mrdNoteVerbatim: '诱导结束 EOI d46 骨穿：形态学完全缓解（1.0%），流式 MRD <0.01%（深度阴性，0 级）。', scanOrg: '儿童医学中心流式室（模拟）', note: 'EOI 深度转阴' },
        { assessedOn: '2026-06-10', timepointLabel: 'pre_maint', bmBlastPct: 1.2, flowMrdPct: 0.00, mrdGrade: 0, mrdNoteVerbatim: '再诱导结束转维持前骨穿：IG/TR NGS MRD <10⁻⁶ 未检出残留克隆。', scanOrg: '分子诊断中心（模拟）', note: '转维持前 NGS 阴性' },
        { assessedOn: '2026-11-20', timepointLabel: 'maint_fu', bmBlastPct: 1.0, flowMrdPct: 0.00, mrdGrade: 0, mrdNoteVerbatim: '维持期第 6 个月复评：骨髓形态学 M1（1.0%），流式 MRD <0.01% 持续阴性。', scanOrg: '儿童医学中心流式室（模拟）', note: '维持期持续清零' }
      ],
      treatments: [
        { courseKind: 'cccg_vdlp_cat_induction', title: 'CCCG-ALL-2020 低危诱导（VDLP + CAT）', regimenText: '泼尼松预试验 → 泼尼松 60 mg/m² + VCR 1.5 mg/m² qw×4 + 柔红霉素 25 mg/m² ×2（LR 累积 60 mg/m² 封顶）+ 培门冬酶 2000 IU/m² d6/d26 + CAT 早期强化 + 三联鞘注', startDate: '2025-11-15', endDate: '2026-01-25', itInjectionCnt: 5, cycleCount: 1, cumulativeNote: '诱导 d19 MRD 0.03%、d46 EOI MRD <0.01%；培门冬酶期间一过性 FIB 1.12 g/L，低脂饮食平稳度过', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '顺利达深度缓解' },
        { courseKind: 'hd_mtx_triple_it_consol', title: 'HD-MTX 3 g/m² × 4 轮巩固 + 三联鞘注', regimenText: 'HD-MTX 3 g/m² 24h 持续滴注 × 4 轮（每 14 天 1 轮）+ 亚叶酸钙定时解救 + 每日口服 6-MP 25 mg/m² + 每轮三联鞘注', startDate: '2026-02-01', endDate: '2026-03-25', itInjectionCnt: 4, cycleCount: 4, cumulativeNote: '4 轮 48h MTX 血药浓度 0.18–0.32 μmol/L 全部按期出仓，4 次鞘注均 CNS1', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '无排泄延迟及重度黏膜炎' },
        { courseKind: 'reinduction_vdlp_cat', title: '延迟强化 / 再诱导（VDLP + CAT）', regimenText: '地塞米松脉冲 + VCR qw×3 + 培门冬酶（d7 酶活性 0.38 IU/mL 充足无过敏）+ CTX/Ara-C + 三联鞘注', startDate: '2026-04-15', endDate: '2026-06-05', itInjectionCnt: 3, cycleCount: 1, cumulativeNote: '转维持前 IG/TR NGS MRD <10⁻⁶；全疗程培门冬酶 0 级过敏', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '按期转入居家维持' },
        { courseKind: 'oral_6mp_mtx_maintenance', title: 'NUDT15 指导 6-MP/MTX 居家维持（第 6 月）', regimenText: '每晚睡前空腹口服 6-MP 30 mg/m²/d（NUDT15 *1/*3 减至 60% 量，禁与牛奶同服）+ 每周五口服 MTX 20 mg/m² + 每周五六日 SMZ-TMP 防 PJP + 定期三联鞘注', startDate: '2026-06-10', endDate: null, itInjectionCnt: 1, cycleCount: 6, cumulativeNote: 'WBC 2.42 / ANC 0.92 稳居靶窗，RBC 6-TGN 310 pmol/8×10⁸ RBC；已半日返园', statusText: '维持治疗中', org: '儿童血液肿瘤门诊（模拟）', note: '妈妈居家每日打卡' }
      ],
      labs: [
        /* 组 1: mrd_bm_response */
        { metricKey: 'PED_MRD_PCT', date: '2025-11-15', carePhase: '初诊骨穿基线', value: 84.00, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式细胞术', org: '儿童医学中心（模拟）', note: '初诊白血病负荷 84%' },
        { metricKey: 'PED_MRD_PCT', date: '2025-12-03', carePhase: '诱导 d19', value: 0.03, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '<0.1% 达低危标准' },
        { metricKey: 'PED_MRD_PCT', date: '2025-12-30', carePhase: 'EOI d46', value: 0.00, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '<0.01% 深度阴性' },
        { metricKey: 'PED_MRD_PCT', date: '2026-06-10', carePhase: '转维持前', value: 0.00, unit: '%', refLow: 0, refHigh: 0.01, method: 'IG/TR NGS MRD', org: '分子诊断中心（模拟）', note: 'NGS <10⁻⁶ 清零' },
        { metricKey: 'PED_MRD_PCT', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.00, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '持续深度阴性' },
        { metricKey: 'BM_BLAST_PCT', date: '2025-11-15', carePhase: '初诊基线', value: 84.0, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: '原始+幼稚淋系 84%' },
        { metricKey: 'BM_BLAST_PCT', date: '2025-12-03', carePhase: '诱导 d19', value: 1.5, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1 缓解' },
        { metricKey: 'BM_BLAST_PCT', date: '2025-12-30', carePhase: 'EOI d46', value: 1.0, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1 缓解' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-06-10', carePhase: '转维持前', value: 1.2, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1 缓解' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-11-20', carePhase: '维持第 6 月', value: 1.0, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: '持续 M1' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2025-11-15', carePhase: '初诊基线', value: 3, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '3 级 (≥1.0%)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2025-12-03', carePhase: '诱导 d19', value: 1, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '1 级 (0.03%)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2025-12-30', carePhase: 'EOI d46', value: 0, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '0 级 (<0.01%)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-06-10', carePhase: '转维持前', value: 0, unit: '级', method: 'NGS MRD 分层', org: '分子诊断中心（模拟）', note: '0 级 (<10⁻⁶)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-11-20', carePhase: '维持第 6 月', value: 0, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '0 级持续阴性' },
        /* 组 2: maintenance_wbc_anc */
        { metricKey: 'WBC_COUNT', date: '2025-11-15', carePhase: '初诊基线', value: 14.20, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '初诊 <50 属 NCI 标危' },
        { metricKey: 'WBC_COUNT', date: '2025-12-30', carePhase: 'EOI d46', value: 4.50, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '造血恢复' },
        { metricKey: 'WBC_COUNT', date: '2026-03-18', carePhase: 'HD-MTX 巩固', value: 3.20, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '巩固间歇' },
        { metricKey: 'WBC_COUNT', date: '2026-06-10', carePhase: '维持第 2 周', value: 2.65, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '社区/门诊（模拟）', note: '60% 量 6-MP 稳入靶窗' },
        { metricKey: 'WBC_COUNT', date: '2026-11-20', carePhase: '维持第 6 月', value: 2.42, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '社区/门诊（模拟）', note: '黄金靶窗 2.0–3.0' },
        { metricKey: 'ANC', date: '2025-11-15', carePhase: '初诊基线', value: 0.65, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '初诊粒系受抑' },
        { metricKey: 'ANC', date: '2025-12-30', carePhase: 'EOI d46', value: 2.10, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '诱导恢复' },
        { metricKey: 'ANC', date: '2026-03-18', carePhase: 'HD-MTX 巩固', value: 1.45, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ANC', date: '2026-06-10', carePhase: '维持第 2 周', value: 1.05, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '社区/门诊（模拟）', note: '稳居靶窗' },
        { metricKey: 'ANC', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.92, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '社区/门诊（模拟）', note: '黄金靶窗 0.5–1.5' },
        { metricKey: 'PLT', date: '2025-11-15', carePhase: '初诊基线', value: 42, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '初诊偏低' },
        { metricKey: 'PLT', date: '2025-12-30', carePhase: 'EOI d46', value: 235, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '完全恢复' },
        { metricKey: 'PLT', date: '2026-03-18', carePhase: 'HD-MTX 巩固', value: 188, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '安全' },
        { metricKey: 'PLT', date: '2026-06-10', carePhase: '维持第 2 周', value: 162, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '社区/门诊（模拟）', note: '达标' },
        { metricKey: 'PLT', date: '2026-11-20', carePhase: '维持第 6 月', value: 176, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '社区/门诊（模拟）', note: '稳定' },
        { metricKey: 'HB', date: '2025-11-15', carePhase: '初诊基线', value: 78, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '中度贫血' },
        { metricKey: 'HB', date: '2025-12-30', carePhase: 'EOI d46', value: 112, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '明显回升' },
        { metricKey: 'HB', date: '2026-03-18', carePhase: 'HD-MTX 巩固', value: 115, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'HB', date: '2026-06-10', carePhase: '维持第 2 周', value: 118, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '社区/门诊（模拟）', note: '正常' },
        { metricKey: 'HB', date: '2026-11-20', carePhase: '维持第 6 月', value: 124, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '社区/门诊（模拟）', note: '正常' },
        /* 组 3: peg_asp_toxicity */
        { metricKey: 'FIBRINOGEN', date: '2025-11-15', carePhase: '门冬前基线', value: 2.85, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FIBRINOGEN', date: '2025-11-28', carePhase: '首剂门冬后 d8', value: 1.12, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '轻度低纤，无出血' },
        { metricKey: 'FIBRINOGEN', date: '2025-12-30', carePhase: 'EOI d46', value: 2.40, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '恢复' },
        { metricKey: 'FIBRINOGEN', date: '2026-05-18', carePhase: '再诱导门冬后', value: 1.35, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '安全可控' },
        { metricKey: 'FIBRINOGEN', date: '2026-11-20', carePhase: '维持第 6 月', value: 2.92, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AT3_PCT', date: '2025-11-15', carePhase: '门冬前基线', value: 96, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III 活性', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AT3_PCT', date: '2025-11-28', carePhase: '首剂门冬后 d8', value: 64, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III 活性', org: '儿童医学中心（模拟）', note: '轻降，未低于 50%' },
        { metricKey: 'AT3_PCT', date: '2025-12-30', carePhase: 'EOI d46', value: 88, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III 活性', org: '儿童医学中心（模拟）', note: '恢复' },
        { metricKey: 'AT3_PCT', date: '2026-05-18', carePhase: '再诱导门冬后', value: 70, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III 活性', org: '儿童医学中心（模拟）', note: '安全' },
        { metricKey: 'AT3_PCT', date: '2026-11-20', carePhase: '维持第 6 月', value: 98, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III 活性', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2025-11-15', carePhase: '门冬前基线', value: 1.05, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2025-11-28', carePhase: '首剂门冬后 d8', value: 3.85, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂生化', org: '儿童医学中心（模拟）', note: '启动严格低脂餐' },
        { metricKey: 'TRIGLYCERIDES', date: '2025-12-30', carePhase: 'EOI d46', value: 1.42, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂生化', org: '儿童医学中心（模拟）', note: '恢复正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-05-18', carePhase: '再诱导门冬后', value: 2.40, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂生化', org: '儿童医学中心（模拟）', note: '低脂饮食平稳' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.98, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2025-11-15', carePhase: '门冬前基线', value: 52, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2025-11-28', carePhase: '首剂门冬后 d8', value: 68, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '无腹痛，未升高' },
        { metricKey: 'SERUM_AMYLASE', date: '2025-12-30', carePhase: 'EOI d46', value: 58, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-05-18', carePhase: '再诱导门冬后', value: 64, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-11-20', carePhase: '维持第 6 月', value: 50, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2025-11-15', carePhase: '基线', value: 0, unit: '级', method: '临床观察', org: '儿童医学中心（模拟）', note: '0 级正常' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2025-11-28', carePhase: '诱导 PEG-Asp', value: 0, unit: '级', method: '临床观察', org: '儿童医学中心（模拟）', note: '0 级耐受良好' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2025-12-30', carePhase: 'EOI d46', value: 0, unit: '级', method: '临床观察', org: '儿童医学中心（模拟）', note: '0 级' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-05-18', carePhase: '再诱导 PEG-Asp', value: 0, unit: '级', method: '酶活性 0.38 IU/mL', org: '儿童医学中心（模拟）', note: '无过敏且无静默失活' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-11-20', carePhase: '维持期', value: 0, unit: '级', method: '随访记录', org: '儿童医学中心（模拟）', note: '0 级' },
        /* 组 4: hd_mtx_elimination */
        { metricKey: 'MTX_48H_CONC', date: '2026-02-05', carePhase: 'HD-MTX 第 1 轮', value: 0.32, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '72h 0.08 按时出仓' },
        { metricKey: 'MTX_48H_CONC', date: '2026-02-20', carePhase: 'HD-MTX 第 2 轮', value: 0.25, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '顺畅排泄' },
        { metricKey: 'MTX_48H_CONC', date: '2026-03-05', carePhase: 'HD-MTX 第 3 轮', value: 0.21, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '顺畅排泄' },
        { metricKey: 'MTX_48H_CONC', date: '2026-03-18', carePhase: 'HD-MTX 第 4 轮', value: 0.18, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '4 轮全部达标出仓' },
        { metricKey: 'MTX_48H_CONC', date: '2026-11-20', carePhase: '维持期参照', value: 0.00, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: '非大剂量期', org: '儿童医学中心（模拟）', note: '无大剂量输注' },
        { metricKey: 'SERUM_CREATININE', date: '2026-02-05', carePhase: 'HD-MTX 第 1 轮', value: 30, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-02-20', carePhase: 'HD-MTX 第 2 轮', value: 28, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-03-05', carePhase: 'HD-MTX 第 3 轮', value: 29, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-03-18', carePhase: 'HD-MTX 第 4 轮', value: 28, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-11-20', carePhase: '维持第 6 月', value: 29, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '肾功稳定' },
        /* 组 5: cns_it_prophylaxis */
        { metricKey: 'CSF_CNS_GRADE', date: '2025-11-16', carePhase: '首诊无创腰穿', value: 1, unit: '级', method: 'CSF 涂片+流式', org: '儿童医学中心（模拟）', note: 'CNS1 阴性' },
        { metricKey: 'CSF_CNS_GRADE', date: '2025-12-30', carePhase: 'EOI d46 鞘注', value: 1, unit: '级', method: 'CSF 涂片', org: '儿童医学中心（模拟）', note: 'CNS1 阴性' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-03-18', carePhase: 'HD-MTX 第 4 轮鞘注', value: 1, unit: '级', method: 'CSF 涂片', org: '儿童医学中心（模拟）', note: 'CNS1 阴性' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-06-10', carePhase: '再诱导鞘注', value: 1, unit: '级', method: 'CSF 涂片', org: '儿童医学中心（模拟）', note: 'CNS1 阴性' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-11-20', carePhase: '第 13 次三联鞘注', value: 1, unit: '级', method: 'CSF 涂片', org: '儿童医学中心（模拟）', note: '累计 13 次全程 CNS1' },
        /* 组 6: hepatic_thiopurine_metab */
        { metricKey: 'ALT', date: '2025-11-15', carePhase: '初诊基线', value: 22, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ALT', date: '2026-03-18', carePhase: 'HD-MTX 巩固后', value: 96, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '一过性波动' },
        { metricKey: 'ALT', date: '2026-06-10', carePhase: '维持第 2 周', value: 48, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '接近正常' },
        { metricKey: 'ALT', date: '2026-09-05', carePhase: '维持第 3 月', value: 118, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: 'DBIL 正常，不停 6-MP' },
        { metricKey: 'ALT', date: '2026-11-20', carePhase: '维持第 6 月', value: 62, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '平稳回落' },
        { metricKey: 'AST', date: '2025-11-15', carePhase: '初诊基线', value: 28, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AST', date: '2026-03-18', carePhase: 'HD-MTX 巩固后', value: 64, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '轻度升高' },
        { metricKey: 'AST', date: '2026-06-10', carePhase: '维持第 2 周', value: 39, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AST', date: '2026-09-05', carePhase: '维持第 3 月', value: 76, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '无黄疸' },
        { metricKey: 'AST', date: '2026-11-20', carePhase: '维持第 6 月', value: 45, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功生化', org: '儿童医学中心（模拟）', note: '回落' },
        { metricKey: 'DBIL', date: '2025-11-15', carePhase: '初诊基线', value: 3.1, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-03-18', carePhase: 'HD-MTX 巩固后', value: 4.5, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-06-10', carePhase: '维持第 2 周', value: 3.6, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-09-05', carePhase: '维持第 3 月', value: 4.2, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功生化', org: '儿童医学中心（模拟）', note: '无胆汁淤积，支持不停药' },
        { metricKey: 'DBIL', date: '2026-11-20', carePhase: '维持第 6 月', value: 3.8, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'RBC_6TGN', date: '2025-11-15', carePhase: '初诊未服药', value: 0, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '基线' },
        { metricKey: 'RBC_6TGN', date: '2026-03-18', carePhase: '巩固低量 6-MP', value: 165, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '低剂量巩固期' },
        { metricKey: 'RBC_6TGN', date: '2026-06-10', carePhase: '维持第 2 周', value: 268, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: 'NUDT15 *1/*3 60% 量即达标' },
        { metricKey: 'RBC_6TGN', date: '2026-09-05', carePhase: '维持第 3 月', value: 328, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '稳居理想窗 235–450' },
        { metricKey: 'RBC_6TGN', date: '2026-11-20', carePhase: '维持第 6 月', value: 310, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '依从性极佳' },
        /* 组 7: steroid_on_glucose */
        { metricKey: 'FASTING_GLUCOSE', date: '2025-11-15', carePhase: '基线', value: 4.6, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹静脉血', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FASTING_GLUCOSE', date: '2025-11-28', carePhase: 'VDLP 激素+门冬', value: 6.4, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹静脉血', org: '儿童医学中心（模拟）', note: '轻度波动，控糖恢复' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-03-18', carePhase: '巩固期', value: 4.8, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹静脉血', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-05-18', carePhase: '再诱导地塞米松', value: 5.9, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹静脉血', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-11-20', carePhase: '维持期', value: 4.7, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹静脉血', org: '儿童医学中心（模拟）', note: '正常' },
        /* 组 8: immune_pjp_vaccine */
        { metricKey: 'SERUM_IGG', date: '2025-11-15', carePhase: '初诊基线', value: 8.20, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_IGG', date: '2025-12-30', carePhase: '诱导结束', value: 5.60, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '安全线以上' },
        { metricKey: 'SERUM_IGG', date: '2026-03-18', carePhase: '巩固期', value: 5.10, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '无反复感染' },
        { metricKey: 'SERUM_IGG', date: '2026-06-10', carePhase: '再诱导结束', value: 4.85, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '接近正常' },
        { metricKey: 'SERUM_IGG', date: '2026-11-20', carePhase: '维持第 6 月', value: 6.40, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '稳步回升至正常' },
        { metricKey: 'ALC', date: '2025-11-15', carePhase: '初诊基线', value: 2.80, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ALC', date: '2025-12-30', carePhase: '诱导结束', value: 0.95, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: 'SMZ-TMP 防 PJP' },
        { metricKey: 'ALC', date: '2026-03-18', carePhase: '巩固期', value: 0.78, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: 'SMZ-TMP 防 PJP' },
        { metricKey: 'ALC', date: '2026-06-10', carePhase: '再诱导结束', value: 0.68, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: '低位' },
        { metricKey: 'ALC', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.85, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: '维持期禁活疫苗' },
        /* 组 9: growth_cardiac_survivorship */
        { metricKey: 'HEIGHT_SDS', date: '2025-11-15', carePhase: '初诊基线', value: 0.10, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '4 岁半基线' },
        { metricKey: 'HEIGHT_SDS', date: '2025-12-30', carePhase: '诱导后', value: 0.05, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'HEIGHT_SDS', date: '2026-03-18', carePhase: '巩固期', value: -0.05, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '轻度放缓' },
        { metricKey: 'HEIGHT_SDS', date: '2026-06-10', carePhase: '再诱导后', value: -0.10, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '转维持' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.08, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '儿童生长曲线', org: '家长自录（模拟）', note: '出现追赶生长' },
        { metricKey: 'BMI_SDS', date: '2025-11-15', carePhase: '初诊基线', value: -0.20, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'BMI_SDS', date: '2025-12-30', carePhase: 'VDLP 激素后', value: 1.35, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '激素性满月脸' },
        { metricKey: 'BMI_SDS', date: '2026-03-18', carePhase: '巩固期', value: 0.85, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '逐步回落' },
        { metricKey: 'BMI_SDS', date: '2026-06-10', carePhase: '再诱导后', value: 1.15, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '儿童生长曲线', org: '儿童医学中心（模拟）', note: '脉冲激素后' },
        { metricKey: 'BMI_SDS', date: '2026-11-20', carePhase: '维持第 6 月', value: 0.35, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '儿童生长曲线', org: '家长自录（模拟）', note: '体脂平稳回落' },
        { metricKey: 'ECHO_LVEF', date: '2025-11-15', carePhase: '初诊基线', value: 67, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '心功能优良' },
        { metricKey: 'ECHO_LVEF', date: '2025-12-30', carePhase: '诱导后', value: 66, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '柔红霉素仅 60 mg/m²' },
        { metricKey: 'ECHO_LVEF', date: '2026-03-18', carePhase: '巩固期', value: 66, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '稳定' },
        { metricKey: 'ECHO_LVEF', date: '2026-06-10', carePhase: '再诱导后', value: 65, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '稳定' },
        { metricKey: 'ECHO_LVEF', date: '2026-11-20', carePhase: '维持第 6 月', value: 66, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '无蒽环心脏毒性' },
        { metricKey: 'LANSKY_SCORE', date: '2025-11-15', carePhase: '初诊基线', value: 60, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '骨痛倦怠' },
        { metricKey: 'LANSKY_SCORE', date: '2025-12-30', carePhase: 'EOI d46', value: 80, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '精神好转' },
        { metricKey: 'LANSKY_SCORE', date: '2026-03-18', carePhase: '巩固期', value: 90, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '院外活动自如' },
        { metricKey: 'LANSKY_SCORE', date: '2026-06-10', carePhase: '转维持', value: 90, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '家长自录（模拟）', note: '准备返园' },
        { metricKey: 'LANSKY_SCORE', date: '2026-11-20', carePhase: '维持第 6 月', value: 100, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '家长自录（模拟）', note: '已半日返园大班' }
      ],
      itProcedures: [
        { procedureDate: '2025-11-16', itSeqLabel: '第 1 次诊断性腰穿+三联鞘注', drugsDoseText: 'MTX 12 mg + Ara-C 30 mg + 地塞米松 2.5 mg', csfWbc: 1, csfRbc: 0, cnsGrade: 1, csfNoteText: '无创腰穿成功，CSF 离心涂片未见原始细胞（CNS1）', org: '儿童血液肿瘤科（模拟）' },
        { procedureDate: '2026-11-20', itSeqLabel: '第 13 次维持期三联鞘注', drugsDoseText: 'MTX 12 mg + Ara-C 30 mg + 地塞米松 2.5 mg', csfWbc: 0, csfRbc: 0, cnsGrade: 1, csfNoteText: '累计 13 次三联鞘注全程 CNS1 阴性，术后平卧 2h 无头痛', org: '儿童血液肿瘤门诊（模拟）' }
      ],
      pegMtxLogs: [
        { eventDate: '2025-11-28', moduleTag: 'peg_asp', fibrinogenGl: 1.12, at3Pct: 64, triglycerides: 3.85, amylaseUl: 68, aspAllergyGrade: 0, mtx48hUmol: null, urinePhText: '首剂培门冬酶 d8 低谷：FIB 1.12 g/L 无出血，严格无油低脂餐控制高甘油三酯', org: '儿童血液肿瘤科（模拟）' },
        { eventDate: '2026-02-05', moduleTag: 'hd_mtx', fibrinogenGl: null, at3Pct: null, triglycerides: null, amylaseUl: null, aspAllergyGrade: null, mtx48hUmol: 0.32, urinePhText: '第 1 轮 HD-MTX 3 g/m²：尿 pH 7.5 达标，48h 0.32 μmol/L，72h 0.08 μmol/L 准时出仓', org: '儿童血液肿瘤科（模拟）' }
      ],
      maintLogs: [
        { loggedOn: '2026-09-05', wbcCount: 2.55, ancValue: 0.98, altUl: 118, dbilUmol: 4.2, rbc6Tgn: 328, doseNoteText: '维持第 3 月：单纯 ALT 118 U/L 而 DBIL 4.2 μmol/L 正常，医嘱不停 6-MP（30 mg/m²/d）辅以双环醇护肝', org: '儿童血液肿瘤门诊（模拟）' },
        { loggedOn: '2026-11-20', wbcCount: 2.42, ancValue: 0.92, altUl: 62, dbilUmol: 3.8, rbc6Tgn: 310, doseNoteText: '维持第 6 月：NUDT15 *1/*3 按 60% 量 6-MP 稳守 WBC 2.0–3.0 / ANC 0.5–1.5 黄金靶窗', org: '儿童血液肿瘤门诊（模拟）' }
      ],
      immuneGrowthLogs: [
        { loggedOn: '2026-11-20', serumIgg: 6.40, alcValue: 0.85, pjpSmzNote: '每周五六日口服 SMZ-TMP 预防 PJP，IgG 6.40 g/L 无需 IVIG', vaccinePlanText: '维持期严禁接种减毒活疫苗；预计 2027-11 停药后 3–6 月评估补种灭活疫苗、6–12 月补种麻腮风/水痘', echoLvef: 66, anthracyclineNote: '柔红霉素终生累积仅 60 mg/m²（LR 减毒保护心肌）', heightSds: 0.08, bmiSds: 0.35, lanskyScore: 100, avnMriNote: '4.5–5 岁低龄儿童骨坏死极低危，无髋膝痛' }
      ],
      docs: [
        { name: '初诊骨髓流式+ETV6::RUNX1 FISH报告.pdf', docType: '骨髓与分子报告', date: '2025-11-15', state: '已摘录' },
        { name: 'NUDT15与TPMT药物基因组检测.pdf', docType: '药物基因组学', date: '2025-11-18', state: '已核对' },
        { name: '维持期第6个月血常规与6-TGN记录.pdf', docType: '门诊随访化验', date: '2026-11-20', state: '已入库' }
      ],
      meds: [
        { name: '6-巯嘌呤（6-MP）', dose: '30 mg/m²/d（NUDT15 *1/*3 60% 量）', schedule: '每晚睡前空腹顿服（禁与牛奶同服）', purpose: '维持期核心口服抗白血病治疗' },
        { name: '甲氨蝶呤片（MTX）', dose: '20 mg/m²/wk', schedule: '每周五固定口服', purpose: '维持期联合巩固' },
        { name: '复方磺胺甲噁唑（SMZ-TMP）', dose: '25 mg/kg/d 分 2 次', schedule: '每周五、六、日连服 3 天', purpose: '预防耶氏肺孢子菌肺炎（PJP）' }
      ],
      hospitals: [
        { hospitalName: '国家儿童医学中心（模拟）', department: '儿童血液肿瘤科', physician: '林主任团队（模拟）', visitDate: '2026-11-20', note: 'CCCG-ALL-2020 低危组主诊随访中心', isPrimary: true }
      ],
      visitPrep: [
        { date: '2026-11-25', category: '问医生问题', content: '维持期第 6 个月 WBC 2.42 / ANC 0.92 已稳居靶窗，下次三联鞘注前需要复查 6-TGN 吗？', done: false },
        { date: '2026-11-25', category: '居家护理核对', content: '确认幼儿园老师知晓「不喝生水/带独立餐具/班级若有水痘病例立即通知家长 72h 内干预」', done: true }
      ],
      feelings: [
        { date: '2026-11-21', title: '孩子重新背上小书包进幼儿园', content: '（私密记录）看着小满戴着小口罩走进大班教室和好朋友挥手，这一年最难熬的门冬期和骨穿都挺过来了，只希望维持期平平安安走完。', mood: '欣慰与珍惜', private: true }
      ],
      viewpoints: [
        { date: '2026-11-20', speaker: '妈妈代记', topic: 'ALT 波动未停药的焦虑化解', content: '9 月看到 ALT 118 时吓坏了差点自己停 6-MP，幸好主任看 DBIL 正常安慰我们坚持吃药，11 月 ALT 自己降到 62 了。' }
      ],
      reports: [
        { date: '2026-11-20', type: '维持期门诊小结', title: '维持第 6 月复诊：WBC 2.42 · ANC 0.92 · 6-TGN 310 · Lansky 100', summary: '骨髓持续 M1 且流式 MRD 阴性，LVEF 66%，维持当前 60% 剂量 6-MP + MTX', org: '儿童血液肿瘤门诊（模拟）' }
      ]
    },
    {
      id: 'profile-b',
      name: '陈知行（模拟档案 B · 11 岁男童 · 爸爸代记）',
      ageYears: 11,
      tag: 'B-ALL（iAMP21 + IKZF1 缺失 · 初诊 CNS2）· 中高危组（IR/HR）· 贝林妥欧单抗清零转维持',
      headline: '11 岁初诊高白细胞 B-ALL（WBC 68.5×10⁹/L，CNS2，FISH 证实 iAMP21 扩增伴 IKZF1 缺失，NUDT15/TPMT 野生型）；加密三联鞘注第 2 针起持续 CNS1，因第 3 剂培门冬酶 2 级临床过敏伴酶失活切换欧文氏菌门冬酶；针对 EOI d46 低水平 MRD（0.04%），完成 HD-MTX 5g/m²×4 后穿插 2 周期贝林妥欧单抗（AALL1731 方案）实现 NGS MRD <10⁻⁶ 深度清零，双髋双膝 MRI 无骨坏死，现已顺利转入 6-MP/MTX 维持早期。',
      anchorDate: '2026-02-08',
      anchorLabel: 'VDLD 高危诱导与贝林妥欧单抗清零 MRD 起点',
      actionPlan: '【出院与维持随访原话照录】1）目前已进入口服维持治疗早期（NUDT15/TPMT 野生型，足量 6-MP 50 mg/m²/d 睡前空腹服 + 每周口服 MTX 20 mg/m²），每周复查血常规锚定 WBC 2.0–3.0×10⁹/L、ANC 0.5–1.5×10⁹/L；2）既往培门冬酶（PEG-Asp）2 级临床超敏反应伴酶活性失活已记入过敏警示栏，后续已由欧文氏菌门冬酰胺酶圆满替代完毕；3）贝林妥欧单抗巩固后每月复查血清 IgG，若 <4.0 g/L 安排日间输注丙种球蛋白（IVIG），坚持每周 3 天口服 SMZ-TMP 防 PJP；4）青春期大龄儿童若出现腹股沟、大腿或膝关节酸痛跛行，随时复查双髋双膝平扫 MRI 排查迟发性骨坏死。',
      dashKeys: ['PED_MRD_PCT', 'ANC', 'FIBRINOGEN', 'ECHO_LVEF'],
      isDemo: true,
      diagnosisGenetics: {
        diagnosisDate: '2026-02-08',
        lineageText: '前体 B 细胞急性淋巴细胞白血病（Common B-ALL）：CD19(+)、CD10(+)、CD22(+)、cyCD79a(+)、TdT(+)、sIgM(-)。',
        whoSubtypeText: 'WHO 5th：B-淋巴母细胞白血病伴 21 号染色体内部扩增（B-ALL with iAMP21）',
        fusionGeneticsText: 'FISH 检出 RUNX1 信号簇状扩增 ≥6 拷贝（iAMP21），MLPA 证实伴 IKZF1 外显子 4–7 缺失；BCR::ABL1、KMT2A、ETV6::RUNX1 阴性。',
        riskGroupText: 'CCCG-ALL-2020 中高危组（IR/HR）联合 COG AALL1731 贝林妥欧单抗免疫巩固：11 岁 + 高白细胞 68.5 + iAMP21 + 初诊 CNS2 + EOI d46 MRD 0.04%。',
        baselineWbcCnsText: '初诊最高 WBC 68.50 ×10⁹/L（≥50 NCI 高危）；2026-02-09 首次镇静下腰穿 CSF WBC 3/μL、RBC 0/μL，甩片见 2 个原始淋系细胞（CNS2）。',
        pgxNudt15TpmtText: 'NUDT15 *1/*1 且 TPMT *1/*1 双野生型——维持期按 100% 标准起始剂量（6-MP 50 mg/m²/d）滴定。',
        diagnosisOrg: '国家儿童医学中心 · 分子与细胞遗传实验室（模拟）',
        reportRef: 'ALL-2026-HR-0208',
        subtypeLabel: 'B-ALL · iAMP21+IKZF1 · CNS2 · 贝林妥欧单抗清零'
      },
      mrdAssessments: [
        { assessedOn: '2026-02-08', timepointLabel: 'baseline', bmBlastPct: 91.5, flowMrdPct: 91.50, mrdGrade: 3, mrdNoteVerbatim: '初诊骨穿基线：原始+幼稚淋系细胞 91.5%，流式 91.50%。', scanOrg: '儿童医学中心骨髓室（模拟）', note: '初诊高负荷' },
        { assessedOn: '2026-02-26', timepointLabel: 'd15_d19', bmBlastPct: 2.5, flowMrdPct: 0.45, mrdGrade: 2, mrdNoteVerbatim: '诱导 d19 骨穿：形态学 M1（2.5%），流式 MRD 0.45%（2 级中度残留）。', scanOrg: '儿童医学中心流式室（模拟）', note: 'd19 中度残留' },
        { assessedOn: '2026-03-25', timepointLabel: 'eoi_d33_d46', bmBlastPct: 1.8, flowMrdPct: 0.04, mrdGrade: 1, mrdNoteVerbatim: 'EOI d46 骨穿：形态学 M1（1.8%），流式 MRD 0.04%（≥0.01% 低残留阳性），决策巩固期穿插 2 周期贝林妥欧单抗。', scanOrg: '儿童医学中心流式室（模拟）', note: 'EOI 低残留转免疫巩固' },
        { assessedOn: '2026-08-15', timepointLabel: 'post_blina_tp2', bmBlastPct: 1.0, flowMrdPct: 0.00, mrdGrade: 0, mrdNoteVerbatim: '贝林妥欧单抗 2 周期巩固后骨穿：流式与 IG/TR NGS MRD <10⁻⁶ 彻底清零！', scanOrg: '分子诊断中心（模拟）', note: '双抗深度清零' },
        { assessedOn: '2026-11-22', timepointLabel: 'pre_maint', bmBlastPct: 1.0, flowMrdPct: 0.00, mrdGrade: 0, mrdNoteVerbatim: '延迟强化结束进入维持早期：流式 MRD <0.01% 持续阴性。', scanOrg: '儿童医学中心流式室（模拟）', note: '维持早期阴性' }
      ],
      treatments: [
        { courseKind: 'cccg_vdlp_cat_induction', title: 'VDLD 强化诱导 + 加密三联鞘注（5 次）', regimenText: '地塞米松 8 mg/m² + VCR + 柔红霉素（配合右雷佐生护心）+ PEG-Asp + CAT 强化；针对初诊 CNS2 每周三联鞘注共 5 次，第 2 针起持续 CNS1', startDate: '2026-02-08', endDate: '2026-04-12', itInjectionCnt: 7, cycleCount: 1, cumulativeNote: '第 3 剂 PEG-Asp 发生 2 级过敏+失活，立即切换欧文氏菌门冬酶；诱导期类固醇血糖 8.9 短期胰岛素逆转', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: 'CNS2 迅速转阴' },
        { courseKind: 'hd_mtx_triple_it_consol', title: 'HD-MTX 5 g/m² × 4 轮巩固 + 鞘注', regimenText: 'HD-MTX 5 g/m² 24h 持续滴注 × 4 轮 + 强化水化碱化 + 亚叶酸钙解救 + 每轮三联鞘注', startDate: '2026-04-20', endDate: '2026-06-15', itInjectionCnt: 4, cycleCount: 4, cumulativeNote: '第 1 轮 48h MTX 0.86 μmol/L 轻度延迟，倍增亚叶酸钙后 96h 安全出仓，后续 3 轮 0.24–0.36 顺畅', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '中枢防线稳固' },
        { courseKind: 'cog_aall1731_blinatumomab', title: 'COG AALL1731 贝林妥欧单抗巩固（2 周期）', regimenText: '贝林妥欧单抗 15 μg/m²/d 便携泵 24h×28 天持续静脉输注 × 2 周期 + d1/d29 三联鞘注', startDate: '2026-06-20', endDate: '2026-08-25', itInjectionCnt: 4, cycleCount: 2, cumulativeNote: '仅 d2 轻度发热 38.1°C（CRS 1 级），无 ICANS；将 EOI 0.04% MRD 压至 NGS <10⁻⁶ 深度阴性；IgG 3.65 g/L 予 IVIG 护航', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '实现分子学清零免移植' },
        { courseKind: 'reinduction_vdlp_cat', title: '延迟强化（间歇地塞米松 + 欧文氏菌门冬酶）', regimenText: '地塞米松 d1–7 / d15–21 间歇给药（护骨骺防骨坏死）+ 欧文氏菌门冬酰胺酶 25,000 IU/m² q48h×6 剂（酶活性 0.26 IU/mL 达标）+ 蒽环累积 180 mg/m²', startDate: '2026-09-01', endDate: '2026-10-25', itInjectionCnt: 3, cycleCount: 1, cumulativeNote: '双髋双膝 MRI 骨坏死筛查阴性，欧文氏菌门冬酶 0 级过敏圆满替代', statusText: '已完成', org: '儿童血液肿瘤科（模拟）', note: '顺利衔接维持' },
        { courseKind: 'oral_6mp_mtx_maintenance', title: '标准足量 6-MP + MTX 维持早期', regimenText: '6-MP 50 mg/m²/d 每晚睡前空腹 + 每周 MTX 20 mg/m² + SMZ-TMP 防 PJP + 定期鞘注', startDate: '2026-11-01', endDate: null, itInjectionCnt: 1, cycleCount: 1, cumulativeNote: 'WBC 2.58 / ANC 1.12 达标，RBC 6-TGN 285 pmol/8×10⁸ RBC，Lansky 90 分准备返校', statusText: '维持治疗中', org: '儿童血液肿瘤门诊（模拟）', note: '爸爸居家记录' }
      ],
      labs: [
        /* 组 1: mrd_bm_response */
        { metricKey: 'PED_MRD_PCT', date: '2026-02-08', carePhase: '初诊基线', value: 91.50, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式细胞术', org: '儿童医学中心（模拟）', note: '初诊高负荷' },
        { metricKey: 'PED_MRD_PCT', date: '2026-02-26', carePhase: '诱导 d19', value: 0.45, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '2 级中度残留' },
        { metricKey: 'PED_MRD_PCT', date: '2026-03-25', carePhase: 'EOI d46', value: 0.04, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '低残留阳性，切入双抗' },
        { metricKey: 'PED_MRD_PCT', date: '2026-08-15', carePhase: '贝林妥欧巩固后', value: 0.00, unit: '%', refLow: 0, refHigh: 0.01, method: 'IG/TR NGS MRD', org: '分子诊断中心（模拟）', note: 'NGS <10⁻⁶ 彻底清零' },
        { metricKey: 'PED_MRD_PCT', date: '2026-11-22', carePhase: '维持早期', value: 0.00, unit: '%', refLow: 0, refHigh: 0.01, method: '8 色流式 MRD', org: '儿童医学中心（模拟）', note: '持续阴性' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-02-08', carePhase: '初诊基线', value: 91.5, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: '91.5% 原始淋母' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-02-26', carePhase: '诱导 d19', value: 2.5, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-03-25', carePhase: 'EOI d46', value: 1.8, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-08-15', carePhase: '贝林妥欧巩固后', value: 1.0, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1' },
        { metricKey: 'BM_BLAST_PCT', date: '2026-11-22', carePhase: '维持早期', value: 1.0, unit: '%', refLow: 0, refHigh: 5.0, method: '骨髓涂片', org: '儿童医学中心（模拟）', note: 'M1' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-02-08', carePhase: '初诊基线', value: 3, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '3 级' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-02-26', carePhase: '诱导 d19', value: 2, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '2 级 (0.45%)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-03-25', carePhase: 'EOI d46', value: 1, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '1 级 (0.04%)' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-08-15', carePhase: '贝林妥欧巩固后', value: 0, unit: '级', method: 'NGS MRD 分层', org: '分子诊断中心（模拟）', note: '0 级清零' },
        { metricKey: 'MRD_TIMEPOINT_GRADE', date: '2026-11-22', carePhase: '维持早期', value: 0, unit: '级', method: '流式 MRD 分层', org: '儿童医学中心（模拟）', note: '0 级持续' },
        /* 组 2: maintenance_wbc_anc */
        { metricKey: 'WBC_COUNT', date: '2026-02-08', carePhase: '初诊基线', value: 68.50, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '高白细胞 ≥50' },
        { metricKey: 'WBC_COUNT', date: '2026-03-25', carePhase: 'EOI d46', value: 3.90, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '恢复' },
        { metricKey: 'WBC_COUNT', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 3.10, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'WBC_COUNT', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 4.60, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '双抗无骨髓抑制' },
        { metricKey: 'WBC_COUNT', date: '2026-11-22', carePhase: '维持早期', value: 2.58, unit: '×10⁹/L', refLow: 2.0, refHigh: 3.0, method: '血常规', org: '儿童医学中心（模拟）', note: '足量维持稳入靶窗' },
        { metricKey: 'ANC', date: '2026-02-08', carePhase: '初诊基线', value: 1.20, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '基线' },
        { metricKey: 'ANC', date: '2026-03-25', carePhase: 'EOI d46', value: 1.80, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '恢复' },
        { metricKey: 'ANC', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 1.38, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '安全' },
        { metricKey: 'ANC', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 2.45, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '造血极佳' },
        { metricKey: 'ANC', date: '2026-11-22', carePhase: '维持早期', value: 1.12, unit: '×10⁹/L', refLow: 0.5, refHigh: 1.5, method: '血常规', org: '儿童医学中心（模拟）', note: '稳居靶窗 0.5–1.5' },
        { metricKey: 'PLT', date: '2026-02-08', carePhase: '初诊基线', value: 28, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '腰穿前输血小板提升' },
        { metricKey: 'PLT', date: '2026-03-25', carePhase: 'EOI d46', value: 195, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '恢复' },
        { metricKey: 'PLT', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 165, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '安全' },
        { metricKey: 'PLT', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 240, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'PLT', date: '2026-11-22', carePhase: '维持早期', value: 158, unit: '×10⁹/L', refLow: 50, refHigh: 400, method: '血常规', org: '儿童医学中心（模拟）', note: '达标' },
        { metricKey: 'HB', date: '2026-02-08', carePhase: '初诊基线', value: 84, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '贫血' },
        { metricKey: 'HB', date: '2026-03-25', carePhase: 'EOI d46', value: 108, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '回升' },
        { metricKey: 'HB', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 110, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '稳定' },
        { metricKey: 'HB', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 122, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'HB', date: '2026-11-22', carePhase: '维持早期', value: 119, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        /* 组 3: peg_asp_toxicity */
        { metricKey: 'FIBRINOGEN', date: '2026-02-08', carePhase: '基线', value: 3.10, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FIBRINOGEN', date: '2026-02-22', carePhase: '诱导 PEG-Asp 低谷', value: 0.88, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '输冷沉淀 4U 护航' },
        { metricKey: 'FIBRINOGEN', date: '2026-04-08', carePhase: '第 3 剂过敏停药', value: 2.55, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '失活未耗竭' },
        { metricKey: 'FIBRINOGEN', date: '2026-09-18', carePhase: '欧文氏菌门冬酶期', value: 1.48, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '药效重建达标' },
        { metricKey: 'FIBRINOGEN', date: '2026-11-22', carePhase: '维持早期', value: 2.95, unit: 'g/L', refLow: 2.0, refHigh: 4.0, method: '凝血象', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AT3_PCT', date: '2026-02-08', carePhase: '基线', value: 94, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AT3_PCT', date: '2026-02-22', carePhase: '诱导 PEG-Asp 低谷', value: 55, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III', org: '儿童医学中心（模拟）', note: '警惕血栓，无头痛' },
        { metricKey: 'AT3_PCT', date: '2026-04-08', carePhase: '第 3 剂过敏期', value: 86, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AT3_PCT', date: '2026-09-18', carePhase: '欧文氏菌门冬酶期', value: 72, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III', org: '儿童医学中心（模拟）', note: '安全' },
        { metricKey: 'AT3_PCT', date: '2026-11-22', carePhase: '维持早期', value: 95, unit: '%', refLow: 80, refHigh: 120, method: 'AT-III', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-02-08', carePhase: '基线', value: 1.18, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-02-22', carePhase: '诱导 PEG-Asp', value: 4.92, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂', org: '儿童医学中心（模拟）', note: '严格低脂饮食' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-04-08', carePhase: '第 3 剂期', value: 1.65, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-09-18', carePhase: '欧文氏菌期', value: 2.80, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂', org: '儿童医学中心（模拟）', note: '可控' },
        { metricKey: 'TRIGLYCERIDES', date: '2026-11-22', carePhase: '维持早期', value: 1.12, unit: 'mmol/L', refLow: 0, refHigh: 1.7, method: '血脂', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-02-08', carePhase: '基线', value: 56, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-02-22', carePhase: '诱导 PEG-Asp', value: 76, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-04-08', carePhase: '第 3 剂期', value: 62, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-09-18', carePhase: '欧文氏菌期', value: 69, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_AMYLASE', date: '2026-11-22', carePhase: '维持早期', value: 54, unit: 'U/L', refLow: 30, refHigh: 110, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-02-08', carePhase: '基线', value: 0, unit: '级', method: '临床观察', org: '儿童医学中心（模拟）', note: '0 级' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-02-22', carePhase: '诱导 PEG-Asp', value: 0, unit: '级', method: '临床观察', org: '儿童医学中心（模拟）', note: '0 级' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-04-08', carePhase: '第 3 剂 PEG-Asp', value: 2, unit: '级', method: '酶活性 <0.02 IU/mL', org: '儿童医学中心（模拟）', note: '2 级荨麻疹+失活，换欧文氏菌！' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-09-18', carePhase: '欧文氏菌门冬酶', value: 0, unit: '级', method: '酶活性 0.26 IU/mL', org: '儿童医学中心（模拟）', note: '0 级耐受良好' },
        { metricKey: 'ASP_ALLERGY_GRADE', date: '2026-11-22', carePhase: '维持早期', value: 0, unit: '级', method: '随访', org: '儿童医学中心（模拟）', note: '0 级' },
        /* 组 4: hd_mtx_elimination */
        { metricKey: 'MTX_48H_CONC', date: '2026-04-22', carePhase: 'HD-MTX 第 1 轮 5g/m²', value: 0.86, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '轻度延迟，倍增亚叶酸钙 96h 出仓' },
        { metricKey: 'MTX_48H_CONC', date: '2026-05-06', carePhase: 'HD-MTX 第 2 轮 5g/m²', value: 0.36, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '提前碱化达标' },
        { metricKey: 'MTX_48H_CONC', date: '2026-05-20', carePhase: 'HD-MTX 第 3 轮 5g/m²', value: 0.29, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '顺畅' },
        { metricKey: 'MTX_48H_CONC', date: '2026-06-04', carePhase: 'HD-MTX 第 4 轮 5g/m²', value: 0.24, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: 'HPLC-MS/MS', org: '儿童医学中心（模拟）', note: '顺畅' },
        { metricKey: 'MTX_48H_CONC', date: '2026-11-22', carePhase: '维持早期参照', value: 0.00, unit: 'μmol/L', refLow: 0, refHigh: 0.5, method: '非大剂量期', org: '儿童医学中心（模拟）', note: '无大剂量输注' },
        { metricKey: 'SERUM_CREATININE', date: '2026-04-22', carePhase: 'HD-MTX 第 1 轮', value: 58, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '一过性轻升' },
        { metricKey: 'SERUM_CREATININE', date: '2026-05-06', carePhase: 'HD-MTX 第 2 轮', value: 44, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '回落正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-05-20', carePhase: 'HD-MTX 第 3 轮', value: 43, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-06-04', carePhase: 'HD-MTX 第 4 轮', value: 42, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_CREATININE', date: '2026-11-22', carePhase: '维持早期', value: 43, unit: 'μmol/L', refLow: 20, refHigh: 60, method: '生化', org: '儿童医学中心（模拟）', note: '肾功稳定' },
        /* 组 5: cns_it_prophylaxis */
        { metricKey: 'CSF_CNS_GRADE', date: '2026-02-09', carePhase: '初诊腰穿', value: 2, unit: '级', method: 'CSF 甩片', org: '儿童医学中心（模拟）', note: 'CNS2：WBC 3 见 2 个原始细胞' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-02-16', carePhase: '诱导第 2 针鞘注', value: 1, unit: '级', method: 'CSF 甩片', org: '儿童医学中心（模拟）', note: 'CNS1 快速转阴' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-03-25', carePhase: 'EOI d46 鞘注', value: 1, unit: '级', method: 'CSF 甩片', org: '儿童医学中心（模拟）', note: 'CNS1' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-05-20', carePhase: 'HD-MTX 鞘注', value: 1, unit: '级', method: 'CSF 甩片', org: '儿童医学中心（模拟）', note: 'CNS1' },
        { metricKey: 'CSF_CNS_GRADE', date: '2026-11-22', carePhase: '第 18 次鞘注', value: 1, unit: '级', method: 'CSF 甩片', org: '儿童医学中心（模拟）', note: '持续 CNS1' },
        /* 组 6: hepatic_thiopurine_metab */
        { metricKey: 'ALT', date: '2026-02-08', carePhase: '基线', value: 26, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ALT', date: '2026-03-25', carePhase: '诱导末', value: 84, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '门冬+激素期' },
        { metricKey: 'ALT', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 132, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '巩固期波动' },
        { metricKey: 'ALT', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 29, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '完全正常' },
        { metricKey: 'ALT', date: '2026-11-22', carePhase: '维持早期', value: 55, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'AST', date: '2026-02-08', carePhase: '基线', value: 34, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AST', date: '2026-03-25', carePhase: '诱导末', value: 58, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '轻升' },
        { metricKey: 'AST', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 88, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '巩固期' },
        { metricKey: 'AST', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 27, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'AST', date: '2026-11-22', carePhase: '维持早期', value: 42, unit: 'U/L', refLow: 0, refHigh: 40, method: '肝功', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'DBIL', date: '2026-02-08', carePhase: '基线', value: 3.8, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-03-25', carePhase: '诱导末', value: 6.2, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 5.4, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-08-15', carePhase: '贝林妥欧巩固', value: 3.5, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'DBIL', date: '2026-11-22', carePhase: '维持早期', value: 4.0, unit: 'μmol/L', refLow: 0, refHigh: 6.8, method: '肝功', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'RBC_6TGN', date: '2026-02-08', carePhase: '初诊基线', value: 0, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '基线' },
        { metricKey: 'RBC_6TGN', date: '2026-03-25', carePhase: '诱导末', value: 0, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '未入维持' },
        { metricKey: 'RBC_6TGN', date: '2026-05-20', carePhase: '巩固低量 6-MP', value: 142, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '巩固期' },
        { metricKey: 'RBC_6TGN', date: '2026-08-15', carePhase: '贝林妥欧期', value: 0, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '暂停口服' },
        { metricKey: 'RBC_6TGN', date: '2026-11-22', carePhase: '维持第 4 周', value: 285, unit: 'pmol/8×10⁸ RBC', refLow: 235, refHigh: 450, method: 'HPLC TDM', org: '儿童医学中心（模拟）', note: '达标进入理想窗' },
        /* 组 7: steroid_on_glucose */
        { metricKey: 'FASTING_GLUCOSE', date: '2026-02-08', carePhase: '基线', value: 4.9, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹血糖', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-02-22', carePhase: 'VDLD 激素+门冬', value: 8.9, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹血糖', org: '儿童医学中心（模拟）', note: '类固醇高血糖，短效胰岛素逆转' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-05-20', carePhase: '巩固期', value: 4.8, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹血糖', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-09-18', carePhase: '间歇地塞米松', value: 6.5, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹血糖', org: '儿童医学中心（模拟）', note: '双髋双膝 MRI 无骨坏死' },
        { metricKey: 'FASTING_GLUCOSE', date: '2026-11-22', carePhase: '维持早期', value: 4.9, unit: 'mmol/L', refLow: 3.9, refHigh: 6.1, method: '空腹血糖', org: '儿童医学中心（模拟）', note: '正常' },
        /* 组 8: immune_pjp_vaccine */
        { metricKey: 'SERUM_IGG', date: '2026-02-08', carePhase: '基线', value: 10.40, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_IGG', date: '2026-03-25', carePhase: 'EOI d46', value: 6.80, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_IGG', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 5.90, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'SERUM_IGG', date: '2026-08-15', carePhase: '贝林妥欧巩固后', value: 3.65, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '<4.0 g/L 予 IVIG 替代 2 次' },
        { metricKey: 'SERUM_IGG', date: '2026-11-22', carePhase: '维持早期', value: 5.80, unit: 'g/L', refLow: 5.5, refHigh: 14.5, method: '免疫比浊法', org: '儿童医学中心（模拟）', note: '回升至安全线' },
        { metricKey: 'ALC', date: '2026-02-08', carePhase: '基线', value: 3.10, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ALC', date: '2026-03-25', carePhase: 'EOI d46', value: 0.92, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: 'SMZ-TMP 防 PJP' },
        { metricKey: 'ALC', date: '2026-05-20', carePhase: 'HD-MTX 巩固', value: 0.75, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: 'SMZ-TMP 防 PJP' },
        { metricKey: 'ALC', date: '2026-08-15', carePhase: '贝林妥欧巩固后', value: 1.15, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: 'T 细胞扩增良好' },
        { metricKey: 'ALC', date: '2026-11-22', carePhase: '维持早期', value: 0.88, unit: '×10⁹/L', refLow: 1.2, refHigh: 4.0, method: '血常规', org: '儿童医学中心（模拟）', note: '继续防 PJP' },
        /* 组 9: growth_cardiac_survivorship */
        { metricKey: 'HEIGHT_SDS', date: '2026-02-08', carePhase: '基线', value: 0.25, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '11 岁基线' },
        { metricKey: 'HEIGHT_SDS', date: '2026-03-25', carePhase: '诱导后', value: 0.20, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-20', carePhase: '巩固期', value: 0.15, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '平稳' },
        { metricKey: 'HEIGHT_SDS', date: '2026-08-15', carePhase: '贝林妥欧期', value: 0.18, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '恢复生长' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-22', carePhase: '维持早期', value: 0.16, unit: 'SD', refLow: -2.0, refHigh: 2.0, method: '生长曲线', org: '家长自录（模拟）', note: '稳定' },
        { metricKey: 'BMI_SDS', date: '2026-02-08', carePhase: '基线', value: 0.10, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'BMI_SDS', date: '2026-03-25', carePhase: 'VDLD 激素后', value: 1.55, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '一过性上升' },
        { metricKey: 'BMI_SDS', date: '2026-05-20', carePhase: '巩固期', value: 0.95, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '回落' },
        { metricKey: 'BMI_SDS', date: '2026-08-15', carePhase: '贝林妥欧期', value: 0.55, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '生长曲线', org: '儿童医学中心（模拟）', note: '理想' },
        { metricKey: 'BMI_SDS', date: '2026-11-22', carePhase: '维持早期', value: 0.72, unit: 'SD', refLow: -2.0, refHigh: 1.0, method: '生长曲线', org: '家长自录（模拟）', note: '可控' },
        { metricKey: 'ECHO_LVEF', date: '2026-02-08', carePhase: '基线', value: 65, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '正常' },
        { metricKey: 'ECHO_LVEF', date: '2026-03-25', carePhase: '诱导后', value: 64, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '右雷佐生护心' },
        { metricKey: 'ECHO_LVEF', date: '2026-05-20', carePhase: '巩固期', value: 64, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '稳定' },
        { metricKey: 'ECHO_LVEF', date: '2026-08-15', carePhase: '贝林妥欧期', value: 64, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '稳定' },
        { metricKey: 'ECHO_LVEF', date: '2026-11-22', carePhase: '维持早期', value: 63, unit: '%', refLow: 55, refHigh: 75, method: '超声心动图', org: '儿童医学中心（模拟）', note: '累积 180 mg/m² 心功能良好' },
        { metricKey: 'LANSKY_SCORE', date: '2026-02-08', carePhase: '基线', value: 60, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '起病倦怠' },
        { metricKey: 'LANSKY_SCORE', date: '2026-03-25', carePhase: 'EOI d46', value: 80, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '明显好转' },
        { metricKey: 'LANSKY_SCORE', date: '2026-05-20', carePhase: '巩固期', value: 80, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '稳定' },
        { metricKey: 'LANSKY_SCORE', date: '2026-08-15', carePhase: '贝林妥欧期', value: 90, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '儿童血液肿瘤科（模拟）', note: '便携泵居家生活自如' },
        { metricKey: 'LANSKY_SCORE', date: '2026-11-22', carePhase: '维持早期', value: 90, unit: '分', refLow: 80, refHigh: 100, method: 'Lansky 评分', org: '家长自录（模拟）', note: '恢复线上网课与返校衔接' }
      ],
      itProcedures: [
        { procedureDate: '2026-02-09', itSeqLabel: '第 1 次诊断性腰穿+三联鞘注', drugsDoseText: 'MTX 15 mg + Ara-C 30 mg + 地塞米松 2.5 mg', csfWbc: 3, csfRbc: 0, cnsGrade: 2, csfNoteText: 'CNS2（离心甩片见 2 个原始淋系细胞），加密每周鞘注', org: '儿童血液肿瘤科（模拟）' },
        { procedureDate: '2026-02-16', itSeqLabel: '第 2 次加密三联鞘注', drugsDoseText: 'MTX 15 mg + Ara-C 30 mg + 地塞米松 2.5 mg', csfWbc: 1, csfRbc: 0, cnsGrade: 1, csfNoteText: 'CNS1 快速转阴！', org: '儿童血液肿瘤科（模拟）' },
        { procedureDate: '2026-11-22', itSeqLabel: '第 18 次维持早期三联鞘注', drugsDoseText: 'MTX 15 mg + Ara-C 30 mg + 地塞米松 2.5 mg', csfWbc: 0, csfRbc: 0, cnsGrade: 1, csfNoteText: '持续 CNS1 零残留', org: '儿童血液肿瘤门诊（模拟）' }
      ],
      pegMtxLogs: [
        { eventDate: '2026-04-08', moduleTag: 'peg_asp', fibrinogenGl: 2.55, at3Pct: 86, triglycerides: 1.65, amylaseUl: 62, aspAllergyGrade: 2, mtx48hUmol: null, urinePhText: '第 3 剂 PEG-Asp 出现 2 级全身风团且酶活性 <0.02 IU/mL 失活，立即切换欧文氏菌门冬酶 q48h×6 剂', org: '儿童血液肿瘤科（模拟）' },
        { eventDate: '2026-04-22', moduleTag: 'hd_mtx', fibrinogenGl: null, at3Pct: null, triglycerides: null, amylaseUl: null, aspAllergyGrade: null, mtx48hUmol: 0.86, urinePhText: '第 1 轮 HD-MTX 5 g/m²：48h 0.86 μmol/L 轻度延迟，倍增亚叶酸钙 30 mg/m² q6h 于 96h 0.09 出仓', org: '儿童血液肿瘤科（模拟）' }
      ],
      maintLogs: [
        { loggedOn: '2026-11-22', wbcCount: 2.58, ancValue: 1.12, altUl: 55, dbilUmol: 4.0, rbc6Tgn: 285, doseNoteText: 'NUDT15/TPMT 野生型：足量 6-MP 50 mg/m²/d + MTX 20 mg/m²/wk 维持早期稳入靶窗', org: '儿童血液肿瘤门诊（模拟）' }
      ],
      immuneGrowthLogs: [
        { loggedOn: '2026-08-15', serumIgg: 3.65, alcValue: 1.15, pjpSmzNote: '贝林妥欧 2 周期后 IgG 3.65 g/L，予 IVIG 400 mg/kg 静脉补充 2 次', vaccinePlanText: '化疗与维持期间禁接种任何减毒活疫苗', echoLvef: 64, anthracyclineNote: '蒽环累积 180 mg/m² 配合右雷佐生护心', heightSds: 0.18, bmiSds: 0.55, lanskyScore: 90, avnMriNote: '间歇地塞米松法（d1–7/d15–21）后复查双髋双膝 MRI 无骨坏死' }
      ],
      docs: [
        { name: '初诊FISH_iAMP21与MLPA_IKZF1报告.pdf', docType: '分子遗传报告', date: '2026-02-08', state: '已摘录' },
        { name: '贝林妥欧单抗后IG_TR_NGS_MRD阴性报告.pdf', docType: 'MRD 深度评估', date: '2026-08-15', state: '已核对' },
        { name: '双髋双膝平扫MRI骨坏死筛查报告.pdf', docType: '影像学报告', date: '2026-09-18', state: '已入库' }
      ],
      meds: [
        { name: '6-巯嘌呤（6-MP）', dose: '50 mg/m²/d（NUDT15 野生型足量）', schedule: '每晚睡前空腹顿服', purpose: '维持期核心口服抗白血病治疗' },
        { name: '甲氨蝶呤片（MTX）', dose: '20 mg/m²/wk', schedule: '每周五固定口服', purpose: '维持期联合巩固' },
        { name: '复方磺胺甲噁唑（SMZ-TMP）', dose: '25 mg/kg/d 分 2 次', schedule: '每周连服 3 天', purpose: '预防肺孢子菌肺炎（PJP）' }
      ],
      hospitals: [
        { hospitalName: '国家儿童医学中心（模拟）', department: '儿童血液肿瘤科', physician: '陈主任团队（模拟）', visitDate: '2026-11-22', note: '中高危 B-ALL 免疫巩固与维持随访中心', isPrimary: true }
      ],
      visitPrep: [
        { date: '2026-11-25', category: '问医生问题', content: '下月需要复查血清 IgG 吗？如果仍保持在 5.5 g/L 以上是不是可以不用再输丙球了？', done: false },
        { date: '2026-11-25', category: '复诊携带', content: '携带第 3 剂培门冬酶过敏警示卡（已换欧文氏菌）及双髋双膝 MRI 阴性片', done: true }
      ],
      feelings: [
        { date: '2026-08-16', title: '看到 NGS MRD 阴性那一刻', content: '（私密记录）EOI 残留 0.04% 时整夜睡不着，生怕要走移植。背着贝林妥欧泵的两个月知行很坚强，今天拿到 <10⁻⁶ 阴性报告，父子俩在医院走廊抱在一起。', mood: '如释重负', private: true }
      ],
      viewpoints: [
        { date: '2026-11-22', speaker: '爸爸代记', topic: '欧文氏菌门冬酶及时替代的重要性', content: '第 3 针培门冬酶起风团后多亏医生立刻查酶活性发现失活并换用欧文氏菌，否则后面巩固疗效就打折扣了。' }
      ],
      reports: [
        { date: '2026-11-22', type: '维持早期随访小结', title: '维持早期：NGS MRD <10⁻⁶ · WBC 2.58 · ANC 1.12 · MRI 无骨坏死', summary: '已顺利转入 6-MP/MTX 维持早期，LVEF 63%，准备逐步恢复校园学习', org: '儿童血液肿瘤门诊（模拟）' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
