/* 疾病概要（儿童急性淋巴细胞白血病 Pediatric Acute Lymphoblastic Leukemia · 小童白宝 PedAllPal · NCCN #60）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '儿童急性淋巴细胞白血病（Pediatric Acute Lymphoblastic Leukemia, Pediatric ALL · ICD-10: C91.0）',
  brand: '小童白宝 PedAllPal',
  updated: '2026-11-27',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患儿/家长访谈 · 0 临床审核），仅供患儿家长背景认知与儿童血液肿瘤复诊沟通准备，不构成诊断、危险度分组推算或个体化调量/用药推荐。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '急性淋巴细胞白血病（ALL）是儿童期最常见的恶性肿瘤（占 0–14 岁儿童白血病的 75%–80%，高峰年龄 2–5 岁），分为前体 B 细胞型（B-ALL，占 80%–85%）与前体 T 细胞型（T-ALL，占 12%–15%，含 ETP-ALL）。依托分子遗传学分层、早期骨髓微小残留病（MRD）动态重分层、靶向免疫巩固及 1.5–2 年居家口服维持，当代儿童 ALL 5 年总生存率已突破 90%–94%。',
      points: [
        '分子遗传学底牌与药物基因组：初诊骨髓同步排查 ETV6::RUNX1、高超二倍体（51–67 条）、TCF3::PBX1、BCR::ABL1（Ph+）、Ph-like（CRLF2/JAK2/ABL-class）、KMT2A 重排、iAMP21 扩增及低亚二倍体（伴胚系 TP53）；东亚患儿必查 NUDT15 与 TPMT 基因型以指导维持期 6-巯嘌呤起始剂量。本台仅原话照录，绝不推算。',
        'CCCG-ALL-2020 / COG 动态危险度分层：结合初诊 NCI 基线（年龄 1–<10 岁且 WBC <50×10⁹/L vs ≥10 岁或 WBC ≥50×10⁹/L）、遗传学与 CNS 状态，再依诱导中期（d15/d19）及诱导末（EOI d33/d46）流式/NGS MRD（<0.01% 为阴性）动态划归低危（LR）、中危（IR）或高危（HR）。',
        '五大照护防线：从诱导期培门冬酶（低纤/低 AT-III 血栓、高脂胰腺炎、临床过敏/静默失活换欧文氏菌门冬酶）、HD-MTX 48h 药代与三联鞘注中枢防线，到维持期 6-MP/MTX 靶向 WBC 2.0–3.0 / ANC 0.5–1.5 窗口与 PJP 预防/疫苗补种。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Pediatric Acute Lymphoblastic Leukemia (NCCN #60)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/category_1',
          note: '官方目录入口（需注册访问原件）'
        },
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Childhood Acute Lymphoblastic Leukemia Treatment (PDQ)',
          version: '2025–2026',
          original: false,
          secondaryUrl: 'https://www.cancer.gov/types/leukemia/patient/child-all-treatment-pdq',
          note: 'NCI 儿童急性淋巴细胞白血病权威患者科普入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有危险度分层、MRD 评估、化疗与维持期调量均归儿童血液肿瘤专科主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Pediatric Acute Lymphoblastic Leukemia Guidelines (#60)', '公开条目', { url: 'https://www.nccn.org/guidelines/category_1', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐 B-ALL / T-ALL 分子分型、d15/d19 与 EOI MRD 分层、AALL1731 贝林妥欧单抗及维持随访路径'],
          ['CCCG-ALL-2020 / COG', '中国儿童 ALL 协作组方案与 COG AALL1731 / CPIC NUDT15 指南', '2020–2025 公开共识', { nolink: true, text: '公开文献口径已核', note: '对齐 LR/IR/HR 动态重分层、NUDT15 杂合/纯合减量、维持期 WBC/ANC 靶窗与三联鞘注免放疗' }, '明确 9 大随访指标分组（26 项指标）与 MRD/门冬过敏/CNS 离散散点字段，仅照录医生原话'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '培门冬酶过敏（0–3 级）、低纤维蛋白原/胰腺炎、HD-MTX 排泄延迟与骨坏死不良事件对照'],
          ['ClinicalTrials.gov', '儿童 ALL 临床试验离线快照（6 项代表性研究）', '2026-11-27', { url: 'https://clinicaltrials.gov/search?cond=Pediatric+Acute+Lymphoblastic+Leukemia', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Pediatric Acute Lymphoblastic Leukemia Guidelines (#60)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/category_1',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.cancer.gov/types/leukemia/patient/child-all-treatment-pdq',
        rationale: '严格按照 NCCN #60 与 NCI 儿童 ALL PDQ 公开分类，依次呈现诱导缓解（VDLP/VDLD）、早期强化/贝林妥欧单抗巩固、HD-MTX+三联鞘注巩固、间歇地塞米松再诱导及 1.5–2 年 6-MP/MTX 维持治疗，不作个体排序推荐。'
      },
      intro: '儿童 ALL 治疗横跨 2–2.5 年，分为诱导、早期强化/双抗巩固、大剂量甲氨蝶呤+三联鞘注、延迟强化再诱导及长期居家口服维持五大环节，各阶段对应明确的家长监测重点。',
      points: [
        '诱导与门冬防线：VDLP/VDLD 诱导首周防 TLS，门冬期间严格低脂饮食防高甘油三酯胰腺炎并查 FIB/AT-III 防静脉窦血栓；若后续再暴露发生临床过敏或静默失活，须切换欧文氏菌门冬酰胺酶而非直接弃用。',
        'HD-MTX 冲水与三联鞘注：巩固期 4 轮 HD-MTX（2–5 g/m²）前测尿 pH 7.0–8.0、停用 PPI/NSAIDs/当周磺胺，紧盯 48h 血药浓度 <0.40–0.50 μmol/L；全程 16–24 次三联鞘注替代全颅脑放疗保护智力发育。',
        'AALL1731 双抗与 6-MP/MTX 维持：COG AALL1731 证实新诊断标危/中高危特征 B-ALL 联用 2 周期贝林妥欧单抗可大幅提升无病生存；维持期每晚空腹服 6-MP（忌与牛奶同服），依 NUDT15 基因型与血常规锚定 WBC 2.0–3.0 / ANC 0.5–1.5 ×10⁹/L，单纯 ALT 升高而 DBIL 正常时不轻易停药。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体方案与调量需要问你的医生。'
      ],
      sources: [
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Childhood Acute Lymphoblastic Leukemia Treatment (PDQ)',
          version: '2025–2026',
          original: false,
          url: 'https://www.cancer.gov/types/leukemia/patient/child-all-treatment-pdq',
          secondaryUrl: 'https://www.cancer.gov/types/leukemia/patient/child-all-treatment-pdq',
          note: '儿童 ALL 危险度分层、巩固、维持与复发免疫治疗循证科普'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与结疗后免疫生长随访',
      intro: '现代儿童 ALL 协作组（CCCG / COG / St. Jude）正持续推进 IG/TR NGS 超高敏 MRD 监测、贝林妥欧单抗前移减毒化疗、Ph-like 精准靶向（达沙替尼/芦可替尼）以及复发难治 Tisagenlecleucel / CD19-CD22 双靶 CAR-T。',
      points: [
        'PJP 预防与结疗疫苗补种：全化疗及停药后 3 个月内每周连服 3 天 SMZ-TMP 防 PJP；结疗满 3–6 个月且 ALC/IgG 达标方可补种灭活疫苗，满 6–12 个月方可评估补种麻腮风/水痘减毒活疫苗。',
        '青春期骨坏死与心脏远期护航：≥10 岁青少年再诱导采用间歇地塞米松法（d1–7、d15–21）减半骨坏死风险，髋膝隐痛须行 MRI 筛查；核算蒽环累积剂量并追踪超声心动图 LVEF 与身高/BMI 追赶生长。',
        '返校与家庭私密隔离：Lansky 体能恢复至 90–100 分且血象稳定即可戴口罩返校；家长情绪随记默认开启 is_private=1 三出口私密隔离。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Pediatric Acute Lymphoblastic Leukemia Clinical Trials Registry',
          version: '2026-11-27 快照',
          original: false,
          url: 'https://clinicaltrials.gov/search?cond=Pediatric+Acute+Lymphoblastic+Leukemia',
          secondaryUrl: 'https://clinicaltrials.gov/search?cond=Pediatric+Acute+Lymphoblastic+Leukemia',
          note: '登记状态一律未核实，请以官方登记页与主诊医生核实为准'
        }
      ]
    }
  ]
}
