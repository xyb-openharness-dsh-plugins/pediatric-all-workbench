/* 儿童急性淋巴细胞白血病（Pediatric ALL · 小童白宝 PedAllPal · NCCN #60）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/照护者视角记录，无任何结论标记列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 儿童 ALL 数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、危险度推算类、调量推算类或入选资格类列名；
 *   B. WHO 5th / ICC 免疫分型、FISH/RNA-seq（ETV6::RUNX1 / iAMP21 / BCR::ABL1 / KMT2A）、CCCG/COG 危险度分层、NUDT15/TPMT 基因型及 MRD 结论仅原话照录，工作台绝不推算；
 *   C. 9 大分组 26 项核心指标（含 MRD_TIMEPOINT_GRADE / ASP_ALLERGY_GRADE / CSF_CNS_GRADE 离散散点）仅存客观测量值与自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 B-ALL（ETV6::RUNX1 阳性）· CCCG-ALL-2020 低危组（LR）· NUDT15 *1/*3 维持期）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或诱导化疗启治锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「CCCG-ALL-2020 低危诱导启治」「VDLD 诱导与贝林妥欧单抗巩固起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE / CNS / MRD 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 诱导缓解(VDLP/VDLD) / 早期强化(CAT) / 贝林妥欧单抗巩固 / HD-MTX巩固 / 延迟强化再诱导 / 口服6-MP+MTX维持
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 多参数流式 MRD / IG-TR NGS / 血常规 / HPLC-MS / 凝血象 / 心脏超声
  org           TEXT,            -- 检验/影像机构或「家长自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、儿童急性淋巴细胞白血病专属临床实体（7） ---------- */

/* 1. 初诊免疫分型、分子遗传学、CCCG/COG 危险度原话与 NUDT15/TPMT 基因型 */
CREATE TABLE IF NOT EXISTS pedall_diagnosis_genetics (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  diagnosis_date         TEXT,            -- 初诊骨穿/分子遗传报告日期
  lineage_text           TEXT NOT NULL,   -- 免疫分型与流式原话（B-ALL / T-ALL / ETP-ALL：CD19/CD10/CD22/cyCD3/CD7）
  who_subtype_text       TEXT,            -- WHO 5th / ICC 分类病历原话（工作台绝不推算）
  fusion_genetics_text   TEXT,            -- 融合基因/核型/FISH/MLPA/RNA-seq 原话（ETV6::RUNX1 / iAMP21+IKZF1 / BCR::ABL1 / KMT2A）
  risk_group_text        TEXT,            -- CCCG-ALL-2020 / COG / BFM 危险度分层病历原话（LR / IR / HR）
  baseline_wbc_cns_text  TEXT,            -- 初诊最高 WBC、CNS 状态（CNS1/2/3）与睾丸受累原话
  pgx_nudt15_tpmt_text   TEXT,            -- NUDT15 与 TPMT 药物基因组检测原话（如 NUDT15 *1/*3 杂合）
  diagnosis_org          TEXT,
  report_ref             TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 2. 骨髓穿刺与 d15/d19、EOI d33/d46 MRD 纵向节点评估 */
CREATE TABLE IF NOT EXISTS mrd_bm_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- baseline / d15_d19 / eoi_d33_d46 / post_blina_tp2 / pre_maint / maint_fu
  bm_blast_pct          REAL,            -- 骨髓涂片原始+幼稚淋系细胞比例（%）
  flow_mrd_pct          REAL,            -- 流式/NGS MRD 测量值（%）
  mrd_grade             INTEGER,         -- 离散节点等级（0:<0.01% 1:0.01-<0.1% 2:0.1-<1.0% 3:>=1.0%）
  mrd_note_verbatim     TEXT,            -- 骨髓室/流式/NGS 报告原话照录
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 四阶段化疗、贝林妥欧单抗、HD-MTX、6-MP/MTX 维持与 CAR-T 治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- cccg_vdlp_cat_induction / hd_mtx_triple_it_consol / cog_aall1731_blinatumomab / reinduction_vdlp_cat / oral_6mp_mtx_maintenance / tisagenlecleucel_cart_salvage / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 完整方案原话
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  it_injection_cnt INTEGER,           -- 鞘内注射次数
  cycle_count      INTEGER,           -- 周期/轮次数
  cumulative_note  TEXT,              -- 累积剂量与关键防护备注（如 柔红霉素 60 mg/m²、6-MP 30 mg/m²/d、贝林妥欧 2 周期）
  status_text      TEXT,              -- 已完成 / 进行中 / 维持治疗中 / 结疗随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 腰椎穿刺与三联鞘内注射（IT）专表 */
CREATE TABLE IF NOT EXISTS it_cns_procedures (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  procedure_date   TEXT NOT NULL,
  it_seq_label     TEXT,              -- 如 第1次诊断性腰穿 / 第13次三联鞘注 / 第18次三联鞘注
  drugs_dose_text  TEXT,              -- MTX/Ara-C/Dex 按年龄定量原话
  csf_wbc          REAL,              -- 脑脊液白细胞 (/μL)
  csf_rbc          REAL,              -- 脑脊液红细胞 (/μL，记录是否无创腰穿)
  cns_grade        INTEGER,           -- 1=CNS1 / 2=CNS2 / 3=CNS3
  csf_note_text    TEXT,              -- 脑脊液甩片与医生原话
  org              TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 5. 培门冬酶（凝血/血脂/过敏/欧文氏菌切换）与 HD-MTX 药代解救日志 */
CREATE TABLE IF NOT EXISTS peg_asp_hd_mtx_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  event_date          TEXT NOT NULL,
  module_tag          TEXT NOT NULL,   -- peg_asp / erwinia_asp / hd_mtx
  fibrinogen_gl       REAL,            -- 纤维蛋白原 g/L
  at3_pct             REAL,            -- 抗凝血酶 III %
  triglycerides       REAL,            -- 甘油三酯 mmol/L
  amylase_ul          REAL,            -- 淀粉酶 U/L
  asp_allergy_grade   INTEGER,         -- 0-3 级离散节点
  mtx_48h_umol        REAL,            -- 48h MTX 血药浓度 μmol/L
  urine_ph_text       TEXT,            -- 尿 pH 达标与水化碱化/亚叶酸钙解救原话
  note                TEXT,
  org                 TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 6. 维持期 6-MP / MTX 靶向 WBC/ANC 窗口、RBC 6-TGN 与肝功鉴别日志 */
CREATE TABLE IF NOT EXISTS maintenance_thiopurine_logs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on         TEXT NOT NULL,
  wbc_count         REAL,              -- 白细胞 ×10⁹/L（靶窗 2.0–3.0）
  anc_value         REAL,              -- ANC ×10⁹/L（靶窗 0.5–1.5）
  alt_ul            REAL,              -- ALT U/L
  dbil_umol         REAL,              -- 直接胆红素 μmol/L
  rbc_6tgn          REAL,              -- 红细胞 6-TGN pmol/8×10⁸ RBC
  dose_note_text    TEXT,              -- 当前 6-MP/MTX 剂量比例与医嘱原话（如 6-MP 30 mg/m²/d 60%量）
  org               TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 7. 免疫重建（SMZ-TMP PJP/IgG/疫苗补种）、骨坏死 MRI、生长与心脏远期随访日志 */
CREATE TABLE IF NOT EXISTS immune_growth_cardiac_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on           TEXT NOT NULL,
  serum_igg           REAL,            -- 血清 IgG g/L
  alc_value           REAL,            -- ALC ×10⁹/L
  pjp_smz_note        TEXT,            -- SMZ-TMP PJP 预防与 IVIG 补充记录
  vaccine_plan_text   TEXT,            -- 减毒活疫苗禁忌与结疗补种进度原话
  echo_lvef           REAL,            -- 超声心动图 LVEF %
  anthracycline_note  TEXT,            -- 蒽环累积剂量与右雷佐生护心备注
  height_sds          REAL,            -- 身高 SDS
  bmi_sds             REAL,            -- BMI SDS
  lansky_score        INTEGER,         -- Lansky 儿童体能评分（0-100）
  avn_mri_note        TEXT,            -- 青少年双髋双膝 MRI 骨坏死筛查原话
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* ---------- 四、照护视角与就诊流程（6） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on     TEXT NOT NULL,
  title         TEXT,
  content       TEXT NOT NULL,
  mood_tag      TEXT,
  is_private    INTEGER NOT NULL DEFAULT 1, -- 家长私密记录默认 1，三出口强制隔离
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  item_date     TEXT,
  category      TEXT,            -- 复诊携带 / 问医生问题 / 居家护理核对
  content       TEXT NOT NULL,
  done          INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on   TEXT NOT NULL,
  speaker     TEXT NOT NULL,     -- 妈妈代记 / 爸爸代记 / 患儿自述 / 随访医生原话
  topic       TEXT NOT NULL,
  content     TEXT NOT NULL,     -- 仅记录视角，绝无结论标记列
  is_private  INTEGER NOT NULL DEFAULT 0,
  ver         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS reports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  report_date TEXT,
  report_type TEXT NOT NULL,
  title       TEXT NOT NULL,
  summary     TEXT,
  org         TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  ver         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  hospital_name TEXT NOT NULL,
  department    TEXT,
  physician     TEXT,
  visit_date    TEXT,
  note          TEXT,
  is_primary    INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS meds (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  drug_name   TEXT NOT NULL,
  dose_text   TEXT,
  schedule    TEXT,
  start_date  TEXT,
  end_date    TEXT,
  purpose     TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  ver         INTEGER NOT NULL DEFAULT 1
);

/* ---------- 五、原始文件与导入候选（4） ---------- */

CREATE TABLE IF NOT EXISTS documents (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  name        TEXT NOT NULL,
  doc_type    TEXT,
  doc_date    TEXT,
  state       TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  created_on  TEXT
);

CREATE TABLE IF NOT EXISTS import_batches (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key  TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on  TEXT NOT NULL,
  source_desc  TEXT,
  status       TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id     INTEGER NOT NULL REFERENCES import_batches(id),
  target_table TEXT NOT NULL,
  payload      TEXT NOT NULL,
  in_use       INTEGER NOT NULL DEFAULT 0,
  review_note  TEXT,
  is_private   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER NOT NULL REFERENCES import_candidates(id),
  conflict_kind TEXT NOT NULL,
  detail        TEXT,
  resolved_on   TEXT
);

/* ---------- 六、临床试验快照与粗筛（2） ---------- */

CREATE TABLE IF NOT EXISTS trials_cache (
  record_id         TEXT PRIMARY KEY,
  nct_id            TEXT,
  title             TEXT NOT NULL,
  full_title        TEXT,
  study_type        TEXT,
  raw_study_type    TEXT,
  overall_status    TEXT,
  phases_json       TEXT,
  conditions_json   TEXT,
  interventions_json TEXT,
  countries_json    TEXT,
  has_china_site    INTEGER NOT NULL DEFAULT 0,
  healthy_volunteers INTEGER NOT NULL DEFAULT 0,
  is_pedall_specific INTEGER NOT NULL DEFAULT 0,
  source_url        TEXT,
  status_note       TEXT,
  snapshot_date     TEXT
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  record_id     TEXT NOT NULL REFERENCES trials_cache(record_id),
  matched_count INTEGER NOT NULL DEFAULT 0,
  checked_count INTEGER NOT NULL DEFAULT 0,
  unknown_count INTEGER NOT NULL DEFAULT 0,
  pref_snapshot TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  updated_on    TEXT
);

/* ---------- 七、通用事实扩展与配置（2） ---------- */

CREATE TABLE IF NOT EXISTS profile_facts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key    TEXT NOT NULL,
  fact_value  TEXT NOT NULL,
  recorded_on TEXT,
  is_private  INTEGER NOT NULL DEFAULT 0,
  ver         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
