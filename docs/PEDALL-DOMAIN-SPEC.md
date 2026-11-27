# 小童白宝 PedAllPal · 儿童急性淋巴细胞白血病专业医学架构简报（PEDALL-DOMAIN-SPEC）

> **工作台定位**：NCCN #60 儿童急性淋巴细胞白血病 T0 儿童样板（Pediatric Acute Lymphoblastic Leukemia，`pediatric-all-workbench`，**小童白宝 PedAllPal**，关联 Issue `#40`）
> **代记主视角**：**患儿家长/照护者全周期代记**（横跨初诊诱导住院、大剂量甲氨蝶呤冲水出仓、门冬酶凝血/过敏防线、三联鞘注腰穿记录，以及长达 1.5–2 年居家口服 6-MP + MTX 维持期每周血常规 WBC/ANC 靶向窗口记录与返校疫苗补种准备）。
> **诚实声明**：**0 患儿/家长访谈 · 0 临床审核**。本工作台所含 WHO 5th / ICC 淋系肿瘤分类、CCCG-ALL-2020 / COG / AIEOP-BFM 危险度分层（LR / IR / HR）、诱导期 d15/d19 及诱导末 EOI d33/d46 MRD 动态节点、NUDT15/TPMT 药物基因组指导巯嘌呤调量及临床试验快照仅用于患儿家庭复诊资料整理与医患沟通准备；**工作台数据层严守 0 判读列（危险度分组、CNS 分级与 MRD 结论均原话照录，绝不自动推算或开具调量处方）；所有临床试验登记状态均标注「未核实」，不代表入组资格或疗效预测，请以官方登记页及主诊儿童血液肿瘤专科医生评估为准**。

---

## 1. 硬性工程与命名空间契约（供 `@pedall-builder` 与 `@pedall-auditor` 对齐）

- `API_PREFIX = 'pediatric-all'`
- `PLUGIN_ID = 'pediatric-all-main'`
- `DB_FILE = 'pediatric_all_workbench.sqlite'`
- 前端全局命名空间：`window.PEDALL_APP`
- 临床试验粗筛全局导出：`globalThis.TRIAL_MATCH`（同时兼容 `globalThis.PedAllTrialMatch`，且 `TRIAL_MATCH.score` 兼容 `(facts, prefs)` 与 `(itemList)` 双调用签名）
- 路由入口：`dsh/index.js` 注册 `'/pediatric-all'` 与 `'/api/pediatric-all'`，`src/client.js` 中 `UI_ENTRY = '/pediatric-all/'`（并同步编译 `lib/client.js`）
- 门禁首两项：`package.json` 的 `check` 首两项必为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 `<= 2`）
- 视觉硬性防错：
  1. `public/style.css` 保留 `UI-COMPAT-BEGIN...END` 并显式声明 `.flip-front { transform: rotateY(0deg); backface-visibility: hidden; -webkit-backface-visibility: hidden; }` 与 `.flip-back { transform: rotateY(180deg); backface-visibility: hidden; -webkit-backface-visibility: hidden; background: var(--accent-soft); }`；`scripts/capture-shots.mjs` 点击翻转卡片后等待 `>= 750ms` 再截图。
  2. 一图秀 SVG 保持右侧留白 `padR >= 168` 且不截断末端标签，确保离散散点（`chartMode: 'dots'`）与连续折线（`chartMode: 'curve'`）右侧末端文字完整无裁切、无重叠。

---

## 2. 儿童急性淋巴细胞白血病（Pediatric ALL）核心疾病谱（家长代记主视角）

急性淋巴细胞白血病（ALL）是儿童最常见的恶性肿瘤（占 0–14 岁儿童白血病的 75%–80%，发病高峰为 **2–5 岁**）。依托现代儿童协作组（中国 **CCCG-ALL-2020** / **SCCCG-ALL**、北美 **COG**、欧洲 **AIEOP-BFM**、**St. Jude Total Therapy**）基于**分子遗传学亚型 + 早期骨髓微小残留病（MRD）动态重分层 + 靶向免疫巩固（如 CD19×CD3 双特异性抗体贝林妥欧单抗、TKI、CAR-T）+ 1.5–2 年精细化维持治疗**，当代儿童 ALL 总体 5 年总生存率（OS）已突破 **90%–94%**。

对于患儿家长而言，儿童 ALL 不是几个月的短期住院手术，而是一场长达 **2–2.5 年（约 104–130 周）** 的精细化家庭慢病管理战役。工作台信息架构严格围绕家长最核心的五大照护抓手构建：**① 遗传学底牌与危险度原话 → ② d15/d19 与 d33/d46 骨髓 MRD 清零里程碑 → ③ 诱导/巩固期门冬酶凝血过敏、HD-MTX 排泄与三联鞘注防线 → ④ 维持期 1.5–2 年居家口服 6-MP/MTX 靶向 WBC/ANC 窗口与 NUDT15/肝功账本 → ⑤ 结疗后免疫重建、疫苗补种与生长/心脏远期护航**。

### 2.1 免疫分型谱系：儿童 B-ALL 与 T-ALL

| 免疫谱系（WHO 5th / NCCN） | 占比与好发特征 | 典型多参数流式免疫表型 | 临床起病特点与中枢/髓外倾向 | 一线治疗差异要点 |
|---|---|---|---|---|
| **前体 B 细胞急性淋巴细胞白血病**（B-Cell Precursor ALL, **B-ALL**） | 占儿童 ALL 的 **80%–85%**；2–6 岁学龄前儿童最常见 | `CD19(+)`、`cyCD79a(+)`、`CD22(+)`、`TdT(+)`、`PAX5(+)`；绝大多数为 Common B-ALL（**`CD10` 强阳性**），婴儿或 `KMT2A` 重排常为 Pro-B 表型（`CD10-`、`NG2+`）；`sIgM(-)` | 发热、苍白贫血、皮肤出血点/瘀斑、骨关节隐痛（常误诊为生长痛或幼年特发性关节炎）、肝脾淋巴结肿大；偶伴无痛性睾丸肿大或颅神经受累 | 按 LR / IR / HR 分层；**COG AALL1731 证实新诊断标危/中高危特征 B-ALL 在化疗骨架上联合 2 周期贝林妥欧单抗（Blinatumomab）可大幅降低骨髓与髓外复发（3 年 DFS >95%）**；复发/难治者有 CD19/CD22 双抗、奥加伊妥珠单抗及 **Tisagenlecleucel CAR-T** 成熟武器 |
| **前体 T 细胞急性淋巴细胞白血病**（T-Cell ALL, **T-ALL**，含早期前体 T 细胞白血病 **ETP-ALL**） | 占儿童 ALL 的 **12%–15%**；好发于年长男童及青春期少年 | 胞质或膜 **`cyCD3/mCD3(+)`**、**`CD7(强+)`**、`CD5(+)`、`CD2(+)`、`TdT(+)`、`CD1a(+/-)`、`CD4/CD8` 双阳或双阴。<br>• **ETP-ALL（早期前体 T）特征**：`CD1a(-)`、`CD8(-)`、`CD5` 弱阳（`<75%`），且合并表达 ≥1 项干细胞/髓系标志（`CD34`、`CD117`、`HLA-DR`、`CD13`、`CD33`、`CD11b`、`CD65`） | 常以**高白细胞计数（`WBC ≥ 50–100 ×10⁹/L`）**、**前纵隔胸腺肿块**（需警惕气道与上腔静脉受压、麻醉窒息风险及急性肿瘤溶解综合征 TLS）起病，**中枢神经系统白血病（CNS2/CNS3）发生率显著高于 B-ALL** | 在 CCCG-ALL-2020 中，**所有 T-ALL 一律至少按中危（IR）或高危（HR）方案治疗（绝不归入低危 LR）**；诱导期优先选用中枢穿透力更强的**地塞米松（Dexamethasone）**，巩固期常规采用 **HD-MTX `5 g/m²`**（高于 B-ALL 低危的 `2–3 g/m²`）并加密三联鞘注；奈拉滨（Nelarabine）可用于高危/CNS+ T-ALL |

---

### 2.2 核心分子遗传学亚型与靶向治疗图谱（WHO 5th / ICC / NCCN Pediatric ALL）

初诊骨髓必须同步送检 **G 显带核型分析 + FISH 探针组 + 多重融合基因 RT-PCR / 全转录组测序（RNA-seq）+ MLPA（排查 `IKZF1` 缺失与 `iAMP21`）+ 药物基因组学（`NUDT15` / `TPMT`）**：

| 预后分层归属 | 分子遗传学亚型 | 细胞遗传学 / FISH / 融合特征 | 儿童占比与临床生物学特征 | 分层与精准干预策略 |
|---|---|---|---|---|
| **良好预后亚型（Favorable）** | **`ETV6::RUNX1` 融合**（原 *TEL-AML1*） | **`t(12;21)(p13.2;q22.1)`**（常规核型多隐匿漏检，须靠 FISH 或 RT-PCR/RNA-seq 检出） | 占儿童 B-ALL **20%–25%**，集中于 2–9 岁；对**培门冬酶（PEG-Asp）与大剂量甲氨蝶呤**高度敏感 | 若 NCI 标危、CNS1 且 d19 MRD `<0.1%`、EOI d33/d46 MRD `<0.01%`，归入 **低危组（LR）**，5 年 EFS **>95%**，可减免蒽环类累积剂量减少远期心脏毒性 |
| **良好预后亚型（Favorable）** | **高超二倍体（High Hyperdiploidy）** | 骨髓白血病细胞染色体条数 **51–67 条**（或流式 DNA 指数 `DI ≥ 1.16`），典型伴 **+4、+10、+17 号染色体三体（Triple Trisomy）** | 占儿童 B-ALL **25%–30%**；白血病细胞在体外易自发凋亡，胞内聚谷氨酸甲氨蝶呤（MTX-PG）蓄积能力极强，对代谢类药物（MTX、6-MP）极敏感 | MRD 早期转阴者归入 **低危组（LR）**，5 年 OS **>95%**（需严格与染色体加倍的近单倍体/低亚二倍体假性超二倍体即 Masked Hypodiploidy 相鉴别！） |
| **中危/强化巩固亚型（Intermediate）** | **`TCF3::PBX1` 融合**（原 *E2A-PBX1*） | **`t(1;19)(q23;p13.3)`**（Pre-B 表型：胞质 μ 重链 `cμ+`、`CD19+`、`CD10+`、`CD34-`） | 占儿童 B-ALL **4%–6%**；既往常规方案下**中枢神经系统（CNS）复发风险较高** | 在 CCCG-ALL-2020 中归入 **中危组（IR）**，通过强化 **HD-MTX（`5 g/m²`）与加密三联鞘注**，其治愈率已追平标危（5 年 EFS **~90%**）；极重要鉴别：绝不可与极高危的 **`TCF3::HLF` `t(17;19)`** 混淆！ |
| **高危·靶向敏感亚型（High Risk · TKI）** | **`BCR::ABL1` 阳性（Ph+ ALL）** | **`t(9;22)(q34.1;q11.2)`** 费城染色体，儿童 80%–90% 为 **p190（e1a2）转录本**，少数为 p210 | 占儿童 B-ALL **3%–5%**（随年龄增长升高）；单纯化疗时代预后极差，TKI 时代彻底改写自然病程 | 一经检出（通常诱导第 8–15 天报告），**立即全程联用二代酪氨酸激酶抑制剂达沙替尼（Dasatinib `60–80 mg/m²/d`，CCCG-ALL-2015 证实其穿透血脑屏障预防 CNS 复发显著优于伊马替尼！）**；若 EOI/巩固后 PCR MRD 深度转阴，绝大多数患儿**无需一线异基因造血干细胞移植** |
| **高危·靶向敏感亚型（High Risk · TKI/JAKi）** | **`BCR::ABL1` 样（Ph-like ALL）** | 无 `BCR::ABL1` 融合，但基因表达谱与 Ph+ ALL 高度一致，常伴 **`IKZF1` 缺失**。<br>• **CRLF2/JAK-STAT 类（占 50%–60%）**：`P2RY8::CRLF2` 或 `IGH::CRLF2` 重排 ± `JAK2`/`JAK1`/`IL7R` 突变、`JAK2` 或 `EPOR` 融合；<br>• **ABL 激酶类（占 10%–15%）**：`ABL1`、`ABL2`、`PDGFRB`、`CSF1R` 融合 | 占儿童标危 ~10%、青少年高危 B-ALL 高达 **20%–25%**；诱导缓解慢，常表现为 **EOI d33/d46 MRD 持续阳性** | 归入 **中高危/高危（IR/HR）**：携带 **ABL-class（如 `EBF1::PDGFRB`、`RANBP2::ABL1`）者对达沙替尼/伊马替尼高度敏感**；携带 **CRLF2/JAK2/EPOR 激活者可评估联用芦可替尼（Ruxolitinib）或早期穿插贝林妥欧单抗清除 MRD** |
| **高危亚型（High Risk）** | **`KMT2A` 重排**（原 *MLL* 重排） | **`11q23.3` 重排**，最常见为 `t(4;11)(q21;q23)` **`KMT2A::AFF1`**、`t(9;11)` `KMT2A::MLLT3`、`t(11;19)` `KMT2A::MLLT1` | **<1 岁婴儿 ALL 中占比高达 70%–80%**，年长儿占 2%–3%；常伴极高白细胞、CNS 受累、Pro-B 表型（`CD10-`）及淋髓系谱系转换（Lineage Switch）风险 | 婴儿或慢 MRD 应答者归入 **高危组（HR）**（采用 Interfant 联合贝林妥欧单抗方案或新型 **Menin 抑制剂 Revumenib** 临床研究，高危组评估异基因 HSCT；注意 CD19 单靶免疫治疗时警惕向 AML 谱系转换） |
| **高危亚型（High Risk）** | **21 号染色体内部扩增（`iAMP21`）** | FISH 用 `ETV6::RUNX1` 探针检测时意外发现：**单个中期/间期细胞内 `RUNX1` 基因拷贝数 `≥5 个`（或在一条异常 21 号染色体上呈串联簇状扩增 ≥3 个额外信号）** | 占儿童 B-ALL 约 **2%**，中位发病年龄偏大（9–11 岁），初诊白细胞往往不高，若误按标危/低危治疗复发率高达 **>70%**！ | **一旦按高危/强化中危（HR / COG High Risk + 贝林妥欧单抗巩固）足量强化治疗，5 年 EFS 可从 <30% 逆转跃升至 >80%–88%，且 MRD 转阴者可豁免移植** |
| **极高危亚型（Very High Risk）** | **低亚二倍体 / 近单倍体（Hypodiploidy）** 及 **`TCF3::HLF`** | • **近单倍体（Near-haploidy）**：**24–29 条染色体**；<br>• **低亚二倍体（Low hypodiploidy）**：**30–39 条染色体**（>90% 伴 *TP53* 突变，其中约 **50% 为胚系 *TP53* 突变即 Li-Fraumeni 综合征**！）；<br>• **`TCF3::HLF`**：`t(17;19)(q22;p13)` 伴高钙血症与凝血病 | 合计占儿童 B-ALL **1%–2%**；对传统细胞毒化疗原发耐药率高 | 一律定为 **高危/极高危（HR）**：低亚二倍体患儿**必须行胚系 *TP53* 遗传咨询（避免含放疗预处理防第二肿瘤）**；诱导后尽早启用 **贝林妥欧单抗 / CD19 CAR-T 清零 MRD 并评估异基因造血干细胞移植（allo-HSCT）** |

---

### 2.3 CCCG-ALL-2020 / COG / AIEOP-BFM 危险度分层与 d15/d19、EOI d33/d46 MRD 动态重分层

儿童 ALL 的危险度不是一锤定音的静态标签，而是 **「初诊临床生物学基线」+「诱导期骨髓 MRD 动态应答」** 的双阶梯精准决策：

| 危险度层级 | 初诊基线准入条件（NCI + 遗传学 + CNS） | 诱导中期节点（d15 / CCCG d19）流式 MRD | 诱导结束节点（EOI d29/d33 / CCCG d46）MRD | 临床治疗强度与核心转归决策 |
|---|---|---|---|---|
| **低危组（Low Risk, LR / Standard Risk-Favorable）** | 必须**同时满足**：<br>1. **B-ALL 免疫表型**（非 T-ALL）；<br>2. **NCI 标危基线**：年龄 `≥1 岁且 <10 岁`，且初诊最高 `WBC < 50 ×10⁹/L`；<br>3. 无 `CNS3` 或睾丸白血病受累；<br>4. 遗传学为 `ETV6::RUNX1`、高超二倍体或无任何高危分子遗传学异常 | **CCCG d19 流式 MRD `<0.1%`（`<10⁻³`）**（或 BFM d15 流式 MRD `<0.1%` 且骨髓涂片 M1 `<5%`） | **EOI d33/d46 流式/PCR MRD `<0.01%`（`<10⁻⁴` 深度阴性）** | 维持 **LR 低强度方案**：柔红霉素累积量压低至 `60 mg/m²`（保护心肌）、HD-MTX 采用 `2–3 g/m²`、维持期可减少 VCR/Dex 脉冲频次，减少门冬与激素毒性，5 年 EFS **93%–96%** |
| **中危组（Intermediate Risk, IR / High-Risk Chemotherapy or Blina-Consolidation）** | 具备以下任一特征且无 HR 红线：<br>1. 年龄 `≥10 岁` 或初诊 `WBC ≥ 50 ×10⁹/L`（NCI 高危 B-ALL）；<br>2. **所有无极高危特征的 T-ALL**；<br>3. 合并 `CNS2`、外伤性腰穿伴原始细胞（`TLP+`）、`TCF3::PBX1`、`Ph-like`（MRD 应答良好者）、`iAMP21`（部分协作组归入强化 IR/HR）；<br>4. 原初诊 LR 患儿但 **d19 MRD 在 `0.1% ~ <1.0%`** | • 原 LR 若 **d19 MRD `≥0.1%`**（尤其 `≥1.0%`），**动态升级为 IR**（d19 `≥1.0%` 者提前追加早期强化）；<br>• 原 IR 要求 d19 MRD `<10%` | • 原 LR 若 **EOI d33/d46 MRD `0.01% ~ <1.0%`**，**必须立即升级为 IR/HR**；<br>• 原 IR 要求 **EOI MRD `<0.01%`**（若 EOI MRD `0.01%–<1.0%`，按 COG AALL1731 / NCCN 强烈推荐穿插 **贝林妥欧单抗 Blinatumomab 巩固清零**） | 接受 **足量四药诱导（VDLP/VDLD）+ CAT 强化 + HD-MTX `5 g/m²` × 4 轮 + 完整 VDLP/CAT 再诱导 + 加密三联鞘注**；B-ALL 推荐联用 **2 周期贝林妥欧单抗** 免细胞毒强化清除微残留，5 年 EFS **85%–92%** |
| **高危组（High Risk, HR / Very High Risk）** | 存在以下任一高危红线：<br>1. 遗传学为 **`BCR::ABL1`**（Ph+，归入 TKI 专属组）、**`KMT2A` 重排**（尤其 `<1 岁` 婴儿或慢应答）、**低亚二倍体（`<44` 条染色体）**、**`TCF3::HLF`**；<br>2. 初诊合并 **`CNS3`** 或经强化仍持续 CNS+（注：现代 CCCG/St. Jude 方案通过高频三联鞘注+全身 HD-MTX/地塞米松，已基本豁免全颅脑放疗以保护儿童智力发育！）；<br>3. 泼尼松预试验 d8 不良反应（BFM `PPR` 外周血原始细胞 `≥1000/μL`）伴慢 MRD | d15/d19 骨髓原始细胞极高（如 d19 MRD `≥10%` 提示原发高度耐药） | 1. **任何患儿 EOI d33/d46 MRD `≥1.0%`**，或诱导末骨髓形态学未缓解（M2/M3 `≥5%` 原始细胞，即诱导失败 Induction Failure）；<br>2. **巩固后（Week 12 / TP2）MRD 仍 `≥0.01%` 持续不转阴** | • **B-ALL**：立即启动 **贝林妥欧单抗（Blinatumomab）** 或 **Tisagenlecleucel / CD19-CD22 CAR-T** 将骨髓 MRD 压至 `<0.01%`（NGS `<10⁻⁶`）后，评估桥接**异基因造血干细胞移植（allo-HSCT）**；<br>• **Ph+ / ABL-class Ph-like**：全程联合 **达沙替尼** + 免疫治疗 |

---

### 2.4 儿童 ALL 四阶段（含再诱导）2–2.5 年标准治疗全景（家长代记时间轴）

| 阶段序号与周期跨度 | 治疗阶段名称 | 标准骨架方案（CCCG-ALL-2020 / COG / BFM） | 家长住院/门诊照护核心关注点 |
|---|---|---|---|
| **第 1 阶段**<br>（第 1–6 周） | **诱导缓解治疗（Induction）** | **VDLP / VDLD 方案**：<br>• 糖皮质激素预试验（泼尼松 4–7 天）→ **泼尼松（Pred `60 mg/m²`）或地塞米松（Dex `6–10 mg/m²`）** × 28 天（阶梯减停）；<br>• **长春新碱（VCR `1.5 mg/m²`，单次封顶 2 mg）** qw × 4 次；<br>• **柔红霉素（DNR `25–30 mg/m²`）** × 2–4 次（LR 减量）；<br>• **培门冬酶（PEG-Asp `2000–2500 IU/m²` IM/IV）** d6 & d26；<br>• **三联鞘注（IT：MTX + Ara-C + 地塞米松）** 2–5 次（CNS2/CNS3 加密） | 1. **首周防急性肿瘤溶解综合征（TLS）**：大水化 + 别嘌醇/拉布立酶；<br>2. **门冬+激素双防线**：严格**低脂饮食**（防门冬高甘油三酯诱发急性重症胰腺炎！），监测纤维蛋白原/AT-III（防颅内静脉窦血栓）与清晨血糖；<br>3. **盯紧两次骨穿大考**：**d15/d19** 与 **d33/d46 EOI MRD**；<br>4. 防便秘（VCR 肠麻痹风险，常规乳果糖软化大便）与肛周护理 |
| **第 2 阶段**<br>（第 7–10 周，可衔接双抗） | **早期强化 / 巩固 IB（Early Intensification / CAT）± 贝林妥欧单抗** | **CAT / CAM 方案**：<br>• **环磷酰胺（CTX `1000 mg/m²`）** d1（IR/HR d1 & d15，配美司钠防出血性膀胱炎）；<br>• **阿糖胞苷（Ara-C `75 mg/m²/d`）** 4 天连打 × 2–4 组；<br>• **6-巯嘌呤（6-MP `60 mg/m²/d`）** 口服 d1–14 + 三联鞘注；<br>• **【B-ALL 现代免疫升级 · COG AALL1731】**：可穿插 1–2 周期 **贝林妥欧单抗（Blinatumomab `15 μg/m²/d` × 28 天便携泵持续静脉输注）** | 1. CAT 期会出现显著**IV 度粒缺与血小板低下**，家长需严守熟食无菌饮食，耳温 `≥38.3°C`（或持续 `≥38.0°C` 满 1h）**黄金 1 小时内急诊抽血培养并上广谱抗感染**；<br>2. 贝林妥欧单抗背泵居家/日间输注期：前 3 天住院监护低级别 CRS（发热）与手抖/嗜睡（ICANS），后续可背便携电子泵自由活动 |
| **第 3 阶段**<br>（第 11–28 周，约 4–5 个月） | **大剂量甲氨蝶呤巩固（HD-MTX × 4 轮）+ 延迟强化/再诱导（Re-induction）** | 1. **HD-MTX 巩固（每 2 周 1 轮 × 4 轮）**：**HD-MTX**（LR `2–3 g/m²`，IR/HR 及 T-ALL `5 g/m²` 24h 持续静滴）+ **亚叶酸钙（Leucovorin）定时解救** + 每晚口服低剂量 6-MP `25 mg/m²/d` + 每轮三联鞘注；<br>2. **延迟强化 / 再诱导（VDLP + CAT 再循环，6–8 周）**：地塞米松（**d1–7 及 d15–21 间歇脉冲给药，中间停 7 天显著降低大龄儿童骨坏死率！**）+ VCR + 多柔比星/柔红霉素 + 培门冬酶 + CTX/Ara-C/6-TG | 1. **HD-MTX 冲水铁律**：开机前测尿 `pH 7.0–8.0`，前 48h 停用一切奥美拉唑（PPI）、布洛芬（NSAIDs）、青霉素及当周复方新诺明（SMZ-TMP）；盯紧 **48h MTX 血药浓度 `<0.40–0.50 μmol/L`** 与亚叶酸钙含漱护口腔；<br>2. **再诱导培门冬酶再暴露高度警惕临床过敏与静默失活**（备欧文氏菌门冬酶转换）；≥10 岁患儿关注髋/膝隐痛排查骨坏死 |
| **第 4 阶段**<br>（第 29 周至总疗程满 2–2.5 年） | **长期居家口服维持治疗（Maintenance，约 1.5–2 年）** | • **基础双口服化疗**：<br>  - **6-巯嘌呤（6-MP `50 mg/m²/d` 起始）**：每晚睡前空腹（餐后 ≥2h、服药后禁食 ≥1h，**忌与牛奶/乳制品同服**，防牛奶中黄嘌呤氧化酶降解 6-MP！）；<br>  - **甲氨蝶呤（MTX `20 mg/m²/wk`）**：每周固定一天（如每周五）口服；<br>• 结合 **`NUDT15` / `TPMT` 基因型** 与每周血常规动态增减剂量；<br>• 阶段性三联鞘注 ± VCR/地塞米松脉冲（按协作组危险度要求）；<br>• **感染预防底线**：全程每周连服 3 天 **SMZ-TMP（复方磺胺甲噁唑）** 预防致命性耶氏肺孢子菌肺炎（PJP） | 1. **家长代记最核心战场**：每 1–2 周记录 WBC 与 ANC，将 **WBC 稳在 `2.0–3.0 ×10⁹/L`、ANC 稳在 `0.5–1.5 ×10⁹/L`**（过高易复发，过低 `<0.5` 易重症感染需暂停药）；<br>2. 区分维持期单纯转氨酶升高（无黄疸、DBIL 正常时不停药）与高直接胆红素肝损；<br>3. 结疗停药后 3–12 个月跟进体液/细胞免疫重建并按序重启国家免疫规划疫苗补种 |

---

## 3. 九大随访指标分组架构（26 项明细指标 · 含 5 点趋势示例数据与 3 项离散散点示例）

为精准覆盖儿童 ALL 从首诊骨髓 MRD 清零、维持期 6-MP/MTX 靶向血象窗口、培门冬酶五大毒性（低纤/低 AT-III 血栓、高脂胰腺炎、临床过敏/静默失活）、大剂量甲氨蝶呤排泄解救、三联鞘注中枢防线、巯嘌呤 `6-TGN` 代谢与肝损鉴别、激素高血糖/骨坏死，到 PJP 免疫预防及生长心脏远期随访的全生命周期，本规范严格定义 **9 大随访指标分组（共 26 项指标）**。

> **工程映射硬性说明（供 `@pedall-builder` 实现 `METRIC_GROUPS` 与 `METRIC_DEFS`）**：
> - `prototypes/v0.1/demo-data.js`、`public/app.js` 与 `lib/db.mjs` 必须完整落地以下 **9 大分组**与全部 **26 项指标键**。
> - 其中 **3 项有序等级指标**——**组 1 `MRD_TIMEPOINT_GRADE`（0–3 级）**、**组 3 `ASP_ALLERGY_GRADE`（0–3 级）**、**组 5 `CSF_CNS_GRADE`（1–3 级）** 必须设置 `chartMode: 'dots', discrete: true`（在一图秀与指标趋势图中只画圆点散点，绝不连折线！），其余 23 项连续数值指标设置 `chartMode: 'curve'`。

### 3.1 九大随访指标分组与 26 项明细总览表

| 分组序号 | 分组 Key (`category`) | 分组中文名称 (`catTitle`) | 核心指标键 (`key`) | 指标中文名 (`title`) | 英文缩写 | 单位 | 参考范围 / 临床监测窗口 | 图表模式 (`chartMode`) |
|---:|---|---|---|---|---|---|---|---|
| **组 1** | `mrd_bm_response` | 1. 诱导/巩固骨髓 MRD 与形态学 | `PED_MRD_PCT`<br>`BM_BLAST_PCT`<br>`MRD_TIMEPOINT_GRADE` | 骨髓多参数流式/NGS 微小残留病<br>骨髓涂片原始+幼稚淋系细胞比例<br>关键节点 MRD 动态分层等级 | Flow/NGS MRD<br>BM Blast %<br>MRD Grade | `%`<br>`%`<br>`级` (0–3) | **MRD**：d15/d19 目标 `<0.1%`（LR 准入），EOI d33/d46 必须 `<0.01%`（`<10⁻⁴` 阴性）；**骨髓原始细胞**：`<5.0%` 为形态学完全缓解（M1）；**`MRD_TIMEPOINT_GRADE`（离散 0–3 级）**：`0 级` = `<0.01%` 深度阴性 · `1 级` = `0.01%–<0.1%` 低残留 · `2 级` = `0.1%–<1.0%` 中度残留 · `3 级` = `≥1.0%` 慢应答/诱导失败 | `curve`（`PED_MRD_PCT` / `BM_BLAST_PCT`）<br>**`dots`（`MRD_TIMEPOINT_GRADE` 离散散点）** |
| **组 2** | `maintenance_wbc_anc` | 2. 维持期 6-MP/MTX 靶向 WBC/ANC 窗口 | `WBC_COUNT`<br>`ANC`<br>`PLT`<br>`HB` | 外周血白细胞计数（维持期靶窗口）<br>中性粒细胞绝对值（维持期靶窗口）<br>血小板计数<br>血红蛋白浓度 | WBC<br>ANC<br>PLT<br>Hb | `×10⁹/L`<br>`×10⁹/L`<br>`×10⁹/L`<br>`g/L` | **维持期靶向治疗窗**（非普通健康参考值！）：**`WBC 2.0–3.0 ×10⁹/L`** 且 **`ANC 0.50–1.50 ×10⁹/L`**、**`PLT ≥ 50 ×10⁹/L`**（若 `ANC <0.5` 或 `PLT <50` 需暂停 6-MP/MTX 待恢复后减量重启；结合 **`NUDT15`/`TPMT`** 基因型防骨髓崩溃；长期 `WBC >3.5` 且依从性好时由医生评估上调剂量） | `curve` |
| **组 3** | `peg_asp_toxicity` | 3. 培门冬酶（PEG-Asp）凝血、血脂与过敏监测 | `FIBRINOGEN`<br>`AT3_PCT`<br>`TRIGLYCERIDES`<br>`SERUM_AMYLASE`<br>`ASP_ALLERGY_GRADE` | 血浆纤维蛋白原（凝血防线）<br>抗凝血酶 III 活性（静脉窦血栓防线）<br>血清甘油三酯（门冬+激素高脂防线）<br>血清淀粉酶（急性胰腺炎防线）<br>培门冬酶过敏/静默失活分级 | FIB<br>AT-III<br>TG<br>AMY<br>Asp Allergy | `g/L`<br>`%`<br>`mmol/L`<br>`U/L`<br>`级` (0–3) | **FIB**：正常 `2.0–4.0 g/L`（`<1.0 g/L` 评估输注冷沉淀/人纤维蛋白原）；**AT-III**：正常 `80%–120%`（`<50%–60%` 警惕脑静脉窦血栓 CVST）；**甘油三酯**：正常 `<1.70 mmol/L`（门冬期需严格低脂饮食，`>11.3 mmol/L` 极易诱发胰腺炎）；**淀粉酶**：`30–110 U/L`（`>3×ULN` 伴腹痛确诊门冬胰腺炎须永久停门冬）；**`ASP_ALLERGY_GRADE`（离散 0–3 级）**：`0 级` 正常 · `1 级` 轻度皮疹 · `2 级` 临床过敏或静默失活（酶活性 `<0.1 IU/mL`）**须换欧文氏菌门冬酶** · `3 级` 过敏性休克 | `curve`（前 4 项）<br>**`dots`（`ASP_ALLERGY_GRADE` 离散散点）** |
| **组 4** | `hd_mtx_elimination` | 4. 大剂量甲氨蝶呤（HD-MTX 2–5 g/m²）排泄与解救 | `MTX_48H_CONC`<br>`SERUM_CREATININE` | 输注开始后 48h 甲氨蝶呤血药浓度<br>血清肌酐（MTX 肾小管结晶监测） | 48h MTX<br>SCr | `μmol/L`<br>`μmol/L` | **48h MTX 浓度**：24h 持续滴注方案下 48h 安全目标 **`<0.40–0.50 μmol/L`**（72h `<0.10–0.20 μmol/L` 出仓线；24h 稳态浓度在 5 g/m² 时约 `40–100 μmol/L`）；若 48h `>1.0 μmol/L` 或 **SCr**（儿童参考 `20–60 μmol/L`）较基线升高 `≥50%` 为排泄延迟，须立即强化水化碱化并按列线图倍增亚叶酸钙解救 | `curve` |
| **组 5** | `cns_it_prophylaxis` | 5. 中枢白血病预防与三联鞘注（IT） | `CSF_CNS_GRADE` | 脑脊液中枢神经系统分级（CNS1 / CNS2 / CNS3） | CNS Grade | `级` (1–3) | **`CSF_CNS_GRADE`（离散 1–3 级）**：`1 级` = **CNS1**（CSF 离心涂片无原始淋系细胞，且无颅神经麻痹/脑膜病灶）· `2 级` = **CNS2**（CSF WBC `<5/μL` 但涂片见原始细胞，或外伤性腰穿 `TLP+` 经 Steinherz-Bleyer 公式校正阳性，需加密三联鞘注）· `3 级` = **CNS3**（CSF WBC `≥5/μL` 伴原始细胞，或颅神经麻痹/脑实质脑膜受累） | **`dots`（`CSF_CNS_GRADE` 离散散点）** |
| **组 6** | `hepatic_thiopurine_metab` | 6. 维持期药物性肝损与巯嘌呤代谢 | `ALT`<br>`AST`<br>`DBIL`<br>`RBC_6TGN` | 丙氨酸氨基转移酶<br>天门冬氨酸氨基转移酶<br>直接胆红素（胆汁淤积/SOS 警戒线）<br>红细胞 6-硫鸟嘌呤核苷酸活性浓度 | ALT<br>AST<br>DBIL<br>6-TGN | `U/L`<br>`U/L`<br>`μmol/L`<br>`pmol/8×10⁸ RBC` | **ALT / AST**：正常 `0–40 U/L`（维持期单纯 ALT/AST 升至 `3–10×ULN` 但 **`DBIL < 17–25 μmol/L` 正常且无症状者，一般无需停用 6-MP/MTX**，以防减停药导致白血病复发！）；**DBIL**：正常 `0–6.8 μmol/L`（若 `DBIL > 25–34 μmol/L` 伴右上腹痛/血小板骤降警惕肝窦阻塞综合征 SOS 或重度胆汁淤积，必须停药就医）；**`RBC_6TGN`**：维持期理想治疗窗 **`235–450 pmol/8×10⁸ RBC`**（`>450` 极易重度骨髓抑制；若 `6-TGN` 偏低而肝毒产物 `6-MMPN > 5700` 导致严重高转氨酶/低血糖，医生可评估联用小剂量别嘌醇纠偏） | `curve` |
| **组 7** | `steroid_on_glucose` | 7. 激素/门冬相关骨坏死与血糖监测 | `FASTING_GLUCOSE` | 清晨空腹血糖（激素+门冬类固醇高血糖监测） | FPG | `mmol/L` | **空腹血糖**：正常 `3.9–6.1 mmol/L`；诱导与再诱导期**泼尼松/地塞米松叠加培门冬酶**（门冬酶抑制胰岛素合成，激素诱发外周胰岛素抵抗）导致 10%–20% 患儿出现一过性类固醇高血糖（空腹 `≥7.0` 或随机 `≥11.1 mmol/L` 需饮食控糖/短效胰岛素干预，停激素后多完全逆转）；辅注 ≥10 岁青少年髋/膝关节 MRI 筛查**激素性骨坏死（Osteonecrosis, ON）** | `curve` |
| **组 8** | `immune_pjp_vaccine` | 8. 免疫重建、PJP 预防与疫苗补种 | `SERUM_IGG`<br>`ALC` | 血清免疫球蛋白 G 浓度<br>外周血淋巴细胞绝对值 | IgG<br>ALC | `g/L`<br>`×10⁹/L` | **血清 IgG**：儿童正常 `5.5–14.5 g/L`（`<4.0 g/L` 伴感染或双抗/CAR-T 后 B 细胞缺失期需予 IVIG `400 mg/kg` 替代）；**ALC**：正常 `1.20–4.00 ×10⁹/L`（化疗及维持期常 `<0.8 ×10⁹/L`，必须每周连服 3 天 SMZ-TMP 预防肺孢子菌肺炎 PJP 至停化疗后 3 个月；**停化疗满 3–6 个月且 ALC/IgG 达标方可补种灭活疫苗，满 6–12 个月方可评估补种麻腮风/水痘减毒活疫苗**） | `curve` |
| **组 9** | `growth_cardiac_survivorship` | 9. 儿童生长发育与心脏远期随访 | `HEIGHT_SDS`<br>`BMI_SDS`<br>`ECHO_LVEF`<br>`LANSKY_SCORE` | 身高年龄标准差积分（Z 值）<br>体重指数年龄标准差积分（Z 值）<br>超声心动图左心室射血分数<br>Lansky 儿童游戏体能评分 | Height SDS<br>BMI SDS<br>LVEF<br>Lansky | `SD`<br>`SD`<br>`%`<br>`分` (0–100) | **身高 SDS**：`-2.00 ~ +2.00 SD`（维持期结疗后出现追赶生长）；**BMI SDS**：`-2.00 ~ +1.00 SD`（激素期常一过性升至 `+1.5 ~ +2.2 SD` 向心性肥胖，需控钠控糖防代谢综合征）；**LVEF**：正常 `≥55%–60%`（核算柔红霉素+多柔比星等量累积剂量：LR `60 mg/m²`，IR/HR `120–240 mg/m²`，`<50%` 或降幅 `>10%` 警惕蒽环心肌病）；**Lansky 评分**：`90–100 分` 正常返校游戏学习 | `curve` |

---

### 3.2 九大分组临床精要与双档案 5 点纵向趋势 / 离散散点完整示例数据

以下提供全部 9 大分组、26 项指标在两位代表性儿童 ALL 演示患儿中的 **5 个关键纵向随访节点**完整数据，供 `@pedall-builder` 直接写入 `lib/db.mjs` SQLite 种子与 `prototypes/v0.1/demo-data.js`：
- **档案 A（林小满 · 5 岁女童 · 妈妈代记）**：`ETV6::RUNX1` B-ALL · CCCG-ALL-2020 低危组（LR）· 携带 **`NUDT15 *1/*3` 杂合突变**，目前处于**口服 6-MP + MTX 维持期第 6 个月**（5 个时间点：`2025-11-15` 初诊基线 → `2025-12-30` EOI d46 诱导结束 → `2026-03-18` HD-MTX `3 g/m²` 巩固期 → `2026-06-10` 再诱导结束进入维持期 → `2026-11-20` 维持期第 6 个月居家随访）。
- **档案 B（陈知行 · 11 岁男童 · 爸爸代记）**：`iAMP21` 伴 `IKZF1` 缺失 B-ALL · 初诊 `WBC 68.5 ×10⁹/L` 且 `CNS2` · 中高危组（IR/HR），经历培门冬酶 2 级过敏切换欧文氏菌门冬酶、HD-MTX `5 g/m²` 强化与 **COG AALL1731 贝林妥欧单抗（Blinatumomab）2 周期巩固清零 MRD**，目前刚转入维持治疗早期（5 个时间点：`2026-02-08` 初诊基线 → `2026-03-25` EOI d46 评估 → `2026-05-20` HD-MTX `5 g/m²` 巩固期 → `2026-08-15` 贝林妥欧单抗 2 周期巩固后 → `2026-11-22` 延迟强化后维持早期）。

---

#### 分组 1：诱导/巩固骨髓 MRD 与形态学（`mrd_bm_response`）—— **含离散散点 `MRD_TIMEPOINT_GRADE` (`chartMode: 'dots'`)**
- **临床意义**：骨髓微小残留病（MRD，采用 8–10 色多参数流式细胞术或 IG/TR 克隆重排 PCR/NGS 检测，标准阴性阈值为 **`<0.01%` 即 `<10⁻⁴`**，NGS 可达 `<10⁻⁶`）是儿童 ALL 最独立的预后决定因素。传统显微镜形态学“完全缓解”（`BM_BLAST_PCT < 5.0%`）体内仍可能潜伏高达 `10⁸–10¹⁰` 个白血病细胞，唯有 d15/d19 快速下降且 EOI d33/d46 达到 `<0.01%`（`MRD_TIMEPOINT_GRADE = 0 级`）才代表真性深度缓解；若 EOI 仍 `≥0.01%`（`1–3 级`），B-ALL 穿插贝林妥欧单抗可将超过 85%–90% 的残留病灶转化为 NGS 阴性。
- **5 点示例数据**：
  - **档案 A（林小满 · 5 岁 · `ETV6::RUNX1` LR · 诱导早期极速清零）**：
    - `2025-11-15`（初诊骨穿基线）：`PED_MRD_PCT = 84.00 %` · `BM_BLAST_PCT = 84.0 %` · `MRD_TIMEPOINT_GRADE = 3 级`
    - `2025-12-03`（CCCG 诱导 d19 关键骨穿）：`PED_MRD_PCT = 0.03 %`（`<0.1%` 达 LR 标准）· `BM_BLAST_PCT = 1.5 %`（M1）· `MRD_TIMEPOINT_GRADE = 1 级`
    - `2025-12-30`（EOI d46 诱导结束骨穿）：`PED_MRD_PCT = 0.00 %`（流式 `<0.01%` 阴性）· `BM_BLAST_PCT = 1.0 %` · `MRD_TIMEPOINT_GRADE = 0 级`
    - `2026-06-10`（再诱导结束转维持前骨穿）：`PED_MRD_PCT = 0.00 %`（IG/TR NGS `<10⁻⁶` 深度阴性）· `BM_BLAST_PCT = 1.2 %` · `MRD_TIMEPOINT_GRADE = 0 级`
    - `2026-11-20`（维持期第 6 个月复评）：`PED_MRD_PCT = 0.00 %` · `BM_BLAST_PCT = 1.0 %` · `MRD_TIMEPOINT_GRADE = 0 级`
  - **档案 B（陈知行 · 11 岁 · `iAMP21` IR/HR · EOI 低残留 `0.04%`，经贝林妥欧单抗清零至 `0.00%`）**：
    - `2026-02-08`（初诊骨穿基线）：`PED_MRD_PCT = 91.50 %` · `BM_BLAST_PCT = 91.5 %` · `MRD_TIMEPOINT_GRADE = 3 级`
    - `2026-02-26`（诱导 d19 骨穿）：`PED_MRD_PCT = 0.45 %`（中度残留 `0.1%–<1.0%`）· `BM_BLAST_PCT = 2.5 %` · `MRD_TIMEPOINT_GRADE = 2 级`
    - `2026-03-25`（EOI d46 诱导结束骨穿）：`PED_MRD_PCT = 0.04 %`（形态学 M1 `1.8%`，但流式 MRD 仍 `≥0.01%` 阳性，决定巩固后联用贝林妥欧单抗）· `BM_BLAST_PCT = 1.8 %` · `MRD_TIMEPOINT_GRADE = 1 级`
    - `2026-08-15`（贝林妥欧单抗巩固后骨穿）：`PED_MRD_PCT = 0.00 %`（流式与 IG/TR NGS `<10⁻⁶` 彻底转阴！）· `BM_BLAST_PCT = 1.0 %` · `MRD_TIMEPOINT_GRADE = 0 级`
    - `2026-11-22`（延迟强化结束进入维持期）：`PED_MRD_PCT = 0.00 %` · `BM_BLAST_PCT = 1.0 %` · `MRD_TIMEPOINT_GRADE = 0 级`

#### 分组 2：维持期 6-MP/MTX 靶向 WBC/ANC 窗口（`maintenance_wbc_anc`）—— **含 `TPMT / NUDT15` 调量说明**
- **临床意义**：长达 1.5–2 年的口服 6-MP + MTX 维持期是清除残余白血病休眠干细胞、防止中晚期复发的基石。
  - **靶向轻度骨髓抑制窗口**：与普通人希望白细胞在 `4.0–10.0 ×10⁹/L` 完全不同，儿童 ALL 维持期的**治疗目标窗口为 `WBC 2.0–3.0 ×10⁹/L`、`ANC 0.50–1.50 ×10⁹/L`、`PLT ≥ 50 ×10⁹/L`**！若白细胞长期偏高（`>3.5 ×10⁹/L`），提示药物暴露不足、复发风险成倍上升；若过低（`ANC < 0.50 ×10⁹/L` 或 `PLT < 50 ×10⁹/L`），则易发重症感染需临时停药。
  - **`NUDT15` 与 `TPMT` 药物基因组学铁律（中国/东亚患儿必查！）**：欧美白人巯嘌呤不耐受主要由 `TPMT` 突变引起，但在**中国及东亚儿童中，`NUDT15`（尤其 `c.415C>T` p.R139C，`*3` 等位基因）突变携带率高达 15%–22%**（远高于 `TPMT` 的 <2%）！`NUDT15` 编码核苷二磷酸水解酶，失活会导致活性毒性产物 `6-TGTP` 在造血干细胞 DNA 中急剧蓄积：
    - **野生型（`NUDT15 *1/*1` 且 `TPMT *1/*1`）**：按 100% 标准起始剂量（6-MP `50 mg/m²/d`）给药；
    - **杂合突变中等代谢型（如 `NUDT15 *1/*3`）**：起始剂量下调至标准量的 **50%–60%（约 `25–30 mg/m²/d`）** 再按 ANC 滴定；
    - **纯合或复合杂合慢代谢型（如 `NUDT15 *3/*3`）**：若误用全量会在 2 周内发生致命性全血细胞耗竭与全秃！起始剂量**必须大幅下调至标准量的 5%–10%（约 `2.5–5 mg/m²/d` 或隔日微量给药）**！
- **5 点示例数据**：
  - **档案 A（林小满 · 携带 `NUDT15 *1/*3` 杂合突变，维持期以 60% 剂量 `30 mg/m²/d` 精准锁定靶向窗口）**：
    - `2025-11-15`（初诊基线）：`WBC_COUNT = 14.20 ×10⁹/L` · `ANC = 0.65 ×10⁹/L` · `PLT = 42 ×10⁹/L` · `HB = 78 g/L`
    - `2025-12-30`（EOI d46 骨髓造血恢复）：`WBC_COUNT = 4.50 ×10⁹/L` · `ANC = 2.10 ×10⁹/L` · `PLT = 235 ×10⁹/L` · `HB = 112 g/L`
    - `2026-03-18`（HD-MTX 巩固间歇期）：`WBC_COUNT = 3.20 ×10⁹/L` · `ANC = 1.45 ×10⁹/L` · `PLT = 188 ×10⁹/L` · `HB = 115 g/L`
    - `2026-06-10`（启动维持期后 2 周，依 `NUDT15 *1/*3` 予 6-MP `30 mg/m²/d`）：`WBC_COUNT = 2.65 ×10⁹/L` · `ANC = 1.05 ×10⁹/L` · `PLT = 162 ×10⁹/L` · `HB = 118 g/L`
    - `2026-11-20`（维持期第 6 个月，稳居 `WBC 2.0–3.0` / `ANC 0.5–1.5` 黄金靶窗）：`WBC_COUNT = 2.42 ×10⁹/L` · `ANC = 0.92 ×10⁹/L` · `PLT = 176 ×10⁹/L` · `HB = 124 g/L`
  - **档案 B（陈知行 · `NUDT15 *1/*1` & `TPMT *1/*1` 野生型 · 初诊高白细胞 `68.5`，目前足量维持稳入靶窗）**：
    - `2026-02-08`（初诊高白细胞基线）：`WBC_COUNT = 68.50 ×10⁹/L`（`≥50` NCI 高危）· `ANC = 1.20 ×10⁹/L` · `PLT = 28 ×10⁹/L` · `HB = 84 g/L`
    - `2026-03-25`（EOI d46 恢复期）：`WBC_COUNT = 3.90 ×10⁹/L` · `ANC = 1.80 ×10⁹/L` · `PLT = 195 ×10⁹/L` · `HB = 108 g/L`
    - `2026-05-20`（HD-MTX `5 g/m²` 巩固恢复）：`WBC_COUNT = 3.10 ×10⁹/L` · `ANC = 1.38 ×10⁹/L` · `PLT = 165 ×10⁹/L` · `HB = 110 g/L`
    - `2026-08-15`（贝林妥欧单抗无骨髓抑制巩固期）：`WBC_COUNT = 4.60 ×10⁹/L` · `ANC = 2.45 ×10⁹/L` · `PLT = 240 ×10⁹/L` · `HB = 122 g/L`
    - `2026-11-22`（维持早期足量 6-MP `50 mg/m²/d` + MTX `20 mg/m²/wk` 达标）：`WBC_COUNT = 2.58 ×10⁹/L` · `ANC = 1.12 ×10⁹/L` · `PLT = 158 ×10⁹/L` · `HB = 119 g/L`

#### 分组 3：培门冬酶（PEG-Asp）凝血、血脂与过敏监测（`peg_asp_toxicity`）—— **含离散散点 `ASP_ALLERGY_GRADE` (`chartMode: 'dots'`)**
- **临床意义**：培门冬酶（PEG-Asparaginase）通过耗竭血浆天冬酰胺“饿死”缺乏天冬酰胺合成酶的白血病细胞，门冬暴露不足会直接导致儿童 ALL 复发率上升。但它同时抑制肝脏合成凝血与抗凝蛋白（纤维蛋白原 `FIBRINOGEN` 与抗凝血酶 III `AT3_PCT` 同步下降，**高凝血栓风险甚至大于出血风险，需高度警惕头痛/抽搐提示的颅内硬脑膜静脉窦血栓 CVST！**）、抑制脂蛋白脂肪酶导致重度高甘油三酯血症（`TRIGLYCERIDES` 飙升）并可诱发致命性急性坏死性胰腺炎（`SERUM_AMYLASE` / 脂肪酶 `>3×ULN`）。
  - **门冬过敏与静默失活（Silent Inactivation，`ASP_ALLERGY_GRADE` 离散 0–3 级）**：在巩固/再诱导再次注射培门冬酶时，10%–15% 患儿产生抗 PEG/门冬中和抗体，表现为临床超敏反应（荨麻疹、喘息、低血压）或无症状但给药后 7 天血清门冬酰胺酶活性 `<0.1 IU/mL`（静默失活，`ASP_ALLERGY_GRADE = 2 级`）；**一旦发生临床过敏或静默失活，严禁直接弃用门冬类药物，必须切换为无交叉免疫原性的欧文氏菌门冬酰胺酶（Erwinia Chrysanthemi Asparaginase）完成足量疗程！**
- **5 点示例数据**：
  - **档案 A（林小满 · 诱导期一过性低纤维蛋白原 `1.12 g/L` 与轻度高脂，严格清淡低脂饮食后平稳，全程无门冬过敏 `0 级`）**：
    - `2025-11-15`（首剂培门冬酶前基线）：`FIBRINOGEN = 2.85 g/L` · `AT3_PCT = 96 %` · `TRIGLYCERIDES = 1.05 mmol/L` · `SERUM_AMYLASE = 52 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2025-11-28`（诱导首剂 PEG-Asp 后第 8 天低谷）：`FIBRINOGEN = 1.12 g/L`（轻度低纤，密切观察未出血）· `AT3_PCT = 64 %` · `TRIGLYCERIDES = 3.85 mmol/L`（启动严格无油低脂餐）· `SERUM_AMYLASE = 68 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2025-12-30`（EOI d46 恢复期）：`FIBRINOGEN = 2.40 g/L` · `AT3_PCT = 88 %` · `TRIGLYCERIDES = 1.42 mmol/L` · `SERUM_AMYLASE = 58 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2026-05-18`（再诱导 PEG-Asp 后第 7 天，酶活性 `0.38 IU/mL` 充足）：`FIBRINOGEN = 1.35 g/L` · `AT3_PCT = 70 %` · `TRIGLYCERIDES = 2.40 mmol/L` · `SERUM_AMYLASE = 64 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2026-11-20`（维持期无门冬暴露）：`FIBRINOGEN = 2.92 g/L` · `AT3_PCT = 98 %` · `TRIGLYCERIDES = 0.98 mmol/L` · `SERUM_AMYLASE = 50 U/L` · `ASP_ALLERGY_GRADE = 0 级`
  - **档案 B（陈知行 · 第 3 剂培门冬酶出现 CTCAE 2 级荨麻疹伴门冬酶活性失活 `<0.02 IU/mL`，及时换用欧文氏菌门冬酶保住全疗程疗效）**：
    - `2026-02-08`（初诊基线）：`FIBRINOGEN = 3.10 g/L` · `AT3_PCT = 94 %` · `TRIGLYCERIDES = 1.18 mmol/L` · `SERUM_AMYLASE = 56 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2026-02-22`（诱导首剂 PEG-Asp 后低谷，输注冷沉淀 4U 预防血栓/出血）：`FIBRINOGEN = 0.88 g/L` · `AT3_PCT = 55 %` · `TRIGLYCERIDES = 4.92 mmol/L` · `SERUM_AMYLASE = 76 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2026-04-08`（早期强化第 3 剂 PEG-Asp 输注 15 分钟出现全身风团瘙痒，测酶活性 `<0.02 IU/mL` 失活）：`FIBRINOGEN = 2.55 g/L` · `AT3_PCT = 86 %` · `TRIGLYCERIDES = 1.65 mmol/L` · `SERUM_AMYLASE = 62 U/L` · `ASP_ALLERGY_GRADE = 2 级`（立即停 PEG-Asp，切换为欧文氏菌门冬酰胺酶 `25,000 IU/m²` q48h × 6 剂完成替代！）
    - `2026-09-18`（延迟强化全程改用欧文氏菌门冬酰胺酶，耐受良好无过敏，酶活性达标 `0.26 IU/mL`）：`FIBRINOGEN = 1.48 g/L` · `AT3_PCT = 72 %` · `TRIGLYCERIDES = 2.80 mmol/L` · `SERUM_AMYLASE = 69 U/L` · `ASP_ALLERGY_GRADE = 0 级`
    - `2026-11-22`（转入维持早期）：`FIBRINOGEN = 2.95 g/L` · `AT3_PCT = 95 %` · `TRIGLYCERIDES = 1.12 mmol/L` · `SERUM_AMYLASE = 54 U/L` · `ASP_ALLERGY_GRADE = 0 级`

#### 分组 4：大剂量甲氨蝶呤（HD-MTX 2–5 g/m²）排泄与解救（`hd_mtx_elimination`）
- **临床意义**：儿童 ALL 巩固期共进行 4 轮 24 小时持续静脉滴注 HD-MTX（低危 `2–3 g/m²`，中/高危及 T-ALL `5 g/m²`），前 10% 剂量在 0.5h 内负荷快滴，剩余 90% 维持 23.5h 泵入以穿透血脑屏障与睾丸血睾屏障。
  - 输注前至出仓必须保持充分水化（`2500–3000 mL/m²/d`）及碳酸氢钠碱化尿液（**每次排尿试纸测尿 `pH 7.0–8.0`**），开机后 36h–42h 整点按时启动亚叶酸钙解救，并严密监测 **48h MTX 血药浓度（安全目标 `<0.40–0.50 μmol/L`）** 与 **血清肌酐 `SERUM_CREATININE`**，直至 72h（或更晚）浓度 `<0.10–0.20 μmol/L` 出仓。
- **5 点示例数据**：
  - **档案 A（林小满 · 4 轮 HD-MTX `3 g/m²` 全部顺畅排泄出仓）**：
    - `2026-02-05`（第 1 轮 HD-MTX `3 g/m²` 48h 监测）：`MTX_48H_CONC = 0.32 μmol/L`（72h `0.08 μmol/L` 按时出仓）· `SERUM_CREATININE = 30 μmol/L`
    - `2026-02-20`（第 2 轮 HD-MTX `3 g/m²` 48h 监测）：`MTX_48H_CONC = 0.25 μmol/L` · `SERUM_CREATININE = 28 μmol/L`
    - `2026-03-05`（第 3 轮 HD-MTX `3 g/m²` 48h 监测）：`MTX_48H_CONC = 0.21 μmol/L` · `SERUM_CREATININE = 29 μmol/L`
    - `2026-03-18`（第 4 轮 HD-MTX `3 g/m²` 48h 监测）：`MTX_48H_CONC = 0.18 μmol/L` · `SERUM_CREATININE = 28 μmol/L`
    - `2026-11-20`（维持期肾功复查，非大剂量输注期）：`MTX_48H_CONC = 0.00 μmol/L` · `SERUM_CREATININE = 29 μmol/L`
  - **档案 B（陈知行 · 4 轮强化 HD-MTX `5 g/m²`，第 1 轮出现 48h `0.86 μmol/L` 轻度排泄延迟，经上调亚叶酸钙安全化解）**：
    - `2026-04-22`（第 1 轮 HD-MTX `5 g/m²` 48h 监测）：`MTX_48H_CONC = 0.86 μmol/L`（高于 0.50 警戒线，血肌酐由基线 42 轻升至 `58 μmol/L`；立即将亚叶酸钙上调至 `30 mg/m²` q6h、水化提至 `3500 mL/m²/d`，96h 降至 `0.09 μmol/L` 安全出仓）· `SERUM_CREATININE = 58 μmol/L`
    - `2026-05-06`（第 2 轮 HD-MTX `5 g/m²` 48h，提前强化碱化）：`MTX_48H_CONC = 0.36 μmol/L` · `SERUM_CREATININE = 44 μmol/L`
    - `2026-05-20`（第 3 轮 HD-MTX `5 g/m²` 48h）：`MTX_48H_CONC = 0.29 μmol/L` · `SERUM_CREATININE = 43 μmol/L`
    - `2026-06-04`（第 4 轮 HD-MTX `5 g/m²` 48h）：`MTX_48H_CONC = 0.24 μmol/L` · `SERUM_CREATININE = 42 μmol/L`
    - `2026-11-22`（维持早期肾功复查）：`MTX_48H_CONC = 0.00 μmol/L` · `SERUM_CREATININE = 43 μmol/L`

#### 分组 5：中枢白血病预防与三联鞘注（IT）（`cns_it_prophylaxis`）—— **离散散点 `CSF_CNS_GRADE` (`chartMode: 'dots'`)**
- **临床意义**：中枢神经系统是白血病细胞逃避全身化疗的头号“庇护所”。CCCG-ALL-2020 已全面淘汰全颅脑预防性放疗，改用贯穿全疗程 **16–24 次按年龄定量的三联鞘内注射（TIT：甲氨蝶呤 + 阿糖胞苷 + 地塞米松）**。
  - **首次诊断性腰穿防创伤铁律**：首诊尤其高白细胞患儿，必须在血小板输注提升至 **`≥50–100 ×10⁹/L`** 且由经验丰富的高年资医师镇静下完成首次腰穿+同步鞘注，极力避免**外伤性腰穿（Traumatic Lumbar Puncture, `TLP+`，CSF RBC `≥10/μL` 将外周血原始细胞带入蛛网膜下腔，等同于 CNS2 风险需加密鞘注！）**。鞘注后去枕平卧（或臀部微抬高）1–2 小时促进药物向脑室弥散并减少低颅压头痛。
- **5 点离散散点示例数据**：
  - **档案 A（林小满 · 全程无创腰穿，累计已完成 13 次三联鞘注均为 CNS1 `1 级`）**：
    - `2025-11-16`、`2025-12-30`、`2026-03-18`、`2026-06-10`、`2026-11-20`：`CSF_CNS_GRADE` 5 点均为 `1 级`（CNS1 阴性，CSF WBC `0–1/μL`，涂片未见原始幼稚细胞）
  - **档案 B（陈知行 · 初诊 `CNS2` `2 级`，诱导加密三联鞘注后第 2 针起转阴并持续维持 `CNS1` `1 级`）**：
    - `2026-02-09`（首诊镇静下首次诊断性腰穿）：`CSF_CNS_GRADE = 2 级`（**CNS2**：CSF WBC `3/μL`、RBC `0/μL`，离心甩片见 2 个淋系原始细胞，诱导期三联鞘注加密至每周 1 次共 5 次）
    - `2026-02-16`（诱导第 2 次腰穿鞘注复查）：`CSF_CNS_GRADE = 1 级`（CNS1 快速转阴！）
    - `2026-03-25`（EOI d46 腰穿鞘注）：`CSF_CNS_GRADE = 1 级`（CNS1）
    - `2026-05-20`（HD-MTX 巩固期鞘注）：`CSF_CNS_GRADE = 1 级`（CNS1）
    - `2026-11-22`（维持早期第 18 次三联鞘注）：`CSF_CNS_GRADE = 1 级`（CNS1 持续零残留）

#### 分组 6：维持期药物性肝损与巯嘌呤代谢（`hepatic_thiopurine_metab`）
- **临床意义**：
  1. **维持期高转氨酶 vs 高直接胆红素的临床关键区分**：超过 50% 的儿童 ALL 在 6-MP + MTX 维持期会出现无症状性 `ALT`/`AST` 升高（`80–300 U/L`）。国际 COG 与 CCCG 指南反复强调：**只要患儿无乏力呕吐黄疸且直接胆红素 `DBIL` 正常（`<17–25 μmol/L`），即使 ALT 升至 5–10×ULN 也不应盲目频繁停用 6-MP/MTX（频繁因轻度肝酶停药已被证实显著增加骨髓复发率！）**；反之，一旦出现 **`DBIL` 明显升高、凝血延长或血小板不明原因骤降**，需高度警惕巯嘌呤相关胆汁淤积或肝窦阻塞综合征（SOS/VOD），必须立即停药复诊！
  2. **红细胞 `RBC_6TGN` 治疗药物监测（TDM）**：6-MP 体内经 HPRT 酶转化为抗白血病活性代谢物 **`6-TGN`**（理想窗口 **`235–450 pmol/8×10⁸ RBC`**），另一旁路经 TPMT 甲基化生成肝毒性产物 `6-MMPN`。测定 `RBC_6TGN` 可客观鉴别“药量不够”、“漏服依从性差”与“代谢旁路偏移”。
- **5 点示例数据**：
  - **档案 A（林小满 · 维持期 `RBC_6TGN` 稳居 `295–328` 理想治疗窗，虽出现单纯无症状 ALT `118 U/L` 但 `DBIL 4.2 μmol/L` 正常，坚持不停化疗平稳回落）**：
    - `2025-11-15`（初诊基线）：`ALT = 22 U/L` · `AST = 28 U/L` · `DBIL = 3.1 μmol/L` · `RBC_6TGN = 0 pmol/8×10⁸ RBC`
    - `2026-03-18`（HD-MTX 巩固后一过性肝酶波动）：`ALT = 96 U/L` · `AST = 64 U/L` · `DBIL = 4.5 μmol/L` · `RBC_6TGN = 165 pmol/8×10⁸ RBC`
    - `2026-06-10`（维持期满 2 周）：`ALT = 48 U/L` · `AST = 39 U/L` · `DBIL = 3.6 μmol/L` · `RBC_6TGN = 268 pmol/8×10⁸ RBC`
    - `2026-09-05`（维持期第 3 个月单纯转氨酶升高，DBIL 正常，主诊医嘱不停 6-MP 辅以双环醇/复方甘草酸苷）：`ALT = 118 U/L` · `AST = 76 U/L` · `DBIL = 4.2 μmol/L` · `RBC_6TGN = 328 pmol/8×10⁸ RBC`
    - `2026-11-20`（维持期第 6 个月）：`ALT = 62 U/L` · `AST = 45 U/L` · `DBIL = 3.8 μmol/L` · `RBC_6TGN = 310 pmol/8×10⁸ RBC`
  - **档案 B（陈知行 · 化疗强化期肝功波动与维持早期 `6-TGN` 达标）**：
    - `2026-02-08`（初诊基线）：`ALT = 26 U/L` · `AST = 34 U/L` · `DBIL = 3.8 μmol/L` · `RBC_6TGN = 0 pmol/8×10⁸ RBC`
    - `2026-03-25`（诱导末门冬+激素期）：`ALT = 84 U/L` · `AST = 58 U/L` · `DBIL = 6.2 μmol/L` · `RBC_6TGN = 0 pmol/8×10⁸ RBC`
    - `2026-05-20`（HD-MTX `5 g/m²` 巩固期）：`ALT = 132 U/L` · `AST = 88 U/L` · `DBIL = 5.4 μmol/L` · `RBC_6TGN = 142 pmol/8×10⁸ RBC`
    - `2026-08-15`（贝林妥欧单抗巩固期肝功完全正常）：`ALT = 29 U/L` · `AST = 27 U/L` · `DBIL = 3.5 μmol/L` · `RBC_6TGN = 0 pmol/8×10⁸ RBC`
    - `2026-11-22`（维持早期足量 6-MP 满 4 周）：`ALT = 55 U/L` · `AST = 42 U/L` · `DBIL = 4.0 μmol/L` · `RBC_6TGN = 285 pmol/8×10⁸ RBC`

#### 分组 7：激素/门冬相关骨坏死与血糖监测（`steroid_on_glucose`）
- **临床意义**：
  1. **激素+门冬类固醇糖尿病防线**：诱导与再诱导期间，大剂量地塞米松/泼尼松促糖异生并诱发外周胰岛素抵抗，而培门冬酶直接减少胰岛 β 细胞合成胰岛素，二者叠加极易引起高血糖（`FASTING_GLUCOSE ≥ 7.0 mmol/L` 或餐后 `≥11.1 mmol/L`），高血糖又会增加深部真菌与细菌感染率。
  2. **青少年激素性骨坏死（Osteonecrosis / AVN）筛查红线**：**≥10 岁青春期患儿（如档案 B 11 岁陈知行）**骨骼快速生长期骨骺血供脆弱，暴露于地塞米松+门冬酶高脂高凝微环境后，股骨头、膝关节股骨远端/胫骨近端无菌性骨坏死发生率可达 10%–15%！再诱导采用**地塞米松“用 7 天、停 7 天、再用 7 天”间歇给药法**可降低一半骨坏死率；一旦患儿诉腹股沟、大腿内侧或膝关节隐痛跛行，必须立即行**双髋+双膝平扫 MRI**（X 线早期完全漏诊！）以防关节面塌陷。
- **5 点示例数据**：
  - **档案 A（林小满 · 5 岁学龄前骨坏死低危，诱导期血糖轻度波动 `6.4 mmol/L` 后全程正常）**：
    - `2025-11-15`（基线）：`FASTING_GLUCOSE = 4.6 mmol/L`
    - `2025-11-28`（VDLP 泼尼松+门冬峰值期）：`FASTING_GLUCOSE = 6.4 mmol/L`（轻度空腹糖受损，控制甜食果汁后恢复）
    - `2026-03-18`（巩固期）：`FASTING_GLUCOSE = 4.8 mmol/L`
    - `2026-05-18`（再诱导地塞米松脉冲期）：`FASTING_GLUCOSE = 5.9 mmol/L`
    - `2026-11-20`（维持期）：`FASTING_GLUCOSE = 4.7 mmol/L`
  - **档案 B（陈知行 · 11 岁青春期男童 · 诱导地塞米松+门冬期出现类固醇高血糖 `8.9 mmol/L`，低碳水饮食+餐前短效胰岛素干预逆转；延迟强化采用 d1–7/d15–21 间歇地塞米松并复查双髋双膝 MRI 无骨坏死）**：
    - `2026-02-08`（基线）：`FASTING_GLUCOSE = 4.9 mmol/L`
    - `2026-02-22`（VDLD 地塞米松 `8 mg/m²` + PEG-Asp 叠加期）：`FASTING_GLUCOSE = 8.9 mmol/L`（餐后达 `14.2 mmol/L`，短期内分泌科会诊予门冬胰岛素调控，停激素后第 5 天完全停用胰岛素）
    - `2026-05-20`（巩固期无激素）：`FASTING_GLUCOSE = 4.8 mmol/L`
    - `2026-09-18`（延迟强化间歇地塞米松期，提前控糖）：`FASTING_GLUCOSE = 6.5 mmol/L`（同步双髋双膝 MRI 筛查阴性，无骨髓水肿及骨坏死）
    - `2026-11-22`（维持早期）：`FASTING_GLUCOSE = 4.9 mmol/L`

#### 分组 8：免疫重建、PJP 预防与疫苗补种（`immune_pjp_vaccine`）
- **临床意义**：贯穿 2–2.5 年化疗及双抗/CAR-T 治疗期间，患儿细胞免疫（`ALC` T 淋巴细胞）与体液免疫（`SERUM_IGG` B 细胞抗体）均处于显著受抑状态：
  1. **耶氏肺孢子菌肺炎（PJP）铁律预防**：从诱导期至维持结束停药后 3 个月，**必须每周固定连续 3 天口服复方磺胺甲噁唑（SMZ-TMP `25 mg/kg/d` 分 2 次）**（唯一例外：HD-MTX 输注当周暂停磺胺以防竞争抑制 MTX 肾排泄，出仓后立即恢复）。
  2. **双抗/CAR-T 后低丙种球蛋白血症**：接受贝林妥欧单抗或 Tisagenlecleucel CAR-T 的患儿因正常 CD19+ B 细胞同步清除，需每月监测 `SERUM_IGG`，`<4.0 g/L` 时定期输注静注人免疫球蛋白（IVIG `400 mg/kg`）。
  3. **疫苗停打与结疗补种路线图**：整个化疗及维持期（含停药后 6 个月内）**绝对禁止接种任何减毒活疫苗**（卡介苗、麻腮风、水痘、乙脑减毒、口服轮状病毒等；流感季推荐患儿及同住家庭成员接种灭活流感疫苗，若患儿接触水痘患者需 72–96h 内急予水痘带状疱疹免疫球蛋白或阿昔洛韦暴露后预防！）；全部结疗满 3–6 个月且 `ALC ≥ 1.0 ×10⁹/L`、`IgG` 正常后，按儿童血液肿瘤疫苗门诊指南依次重测抗体滴度并补种灭活疫苗与减毒活疫苗。
- **5 点示例数据**：
  - **档案 A（林小满 · 维持期轻度淋巴细胞减少，坚持每周五六日服 SMZ-TMP，IgG 维持安全线以上）**：
    - `2025-11-15`（初诊基线）：`SERUM_IGG = 8.20 g/L` · `ALC = 2.80 ×10⁹/L`
    - `2025-12-30`（诱导结束）：`SERUM_IGG = 5.60 g/L` · `ALC = 0.95 ×10⁹/L`
    - `2026-03-18`（HD-MTX 巩固期）：`SERUM_IGG = 5.10 g/L` · `ALC = 0.78 ×10⁹/L`
    - `2026-06-10`（再诱导结束）：`SERUM_IGG = 4.85 g/L` · `ALC = 0.68 ×10⁹/L`
    - `2026-11-20`（维持期第 6 个月）：`SERUM_IGG = 6.40 g/L` · `ALC = 0.85 ×10⁹/L`
  - **档案 B（陈知行 · 接受 2 周期贝林妥欧单抗后 `SERUM_IGG` 一度降至 `3.65 g/L`，予 IVIG 替代护航零重症感染）**：
    - `2026-02-08`（基线）：`SERUM_IGG = 10.40 g/L` · `ALC = 3.10 ×10⁹/L`
    - `2026-03-25`（EOI d46）：`SERUM_IGG = 6.80 g/L` · `ALC = 0.92 ×10⁹/L`
    - `2026-05-20`（HD-MTX 巩固期）：`SERUM_IGG = 5.90 g/L` · `ALC = 0.75 ×10⁹/L`
    - `2026-08-15`（贝林妥欧单抗 2 周期巩固后 CD19+ B 细胞排空期）：`SERUM_IGG = 3.65 g/L`（`<4.0 g/L`，予 IVIG `400 mg/kg` 静脉补充 2 次）· `ALC = 1.15 ×10⁹/L`（T 细胞扩增良好）
    - `2026-11-22`（维持早期）：`SERUM_IGG = 5.80 g/L` · `ALC = 0.88 ×10⁹/L`

#### 分组 9：儿童生长发育与心脏远期随访（`growth_cardiac_survivorship`）
- **临床意义**：治愈儿童 ALL 的终极目标是让孩子拥有与健康同龄人无异的 70 年人生质量：
  1. **心脏远期随访（`ECHO_LVEF`）**：严格登记蒽环类药物（柔红霉素 + 多柔比星等量换算）终生累积剂量——CCCG-ALL-2020 低危组已将累积量降至仅 `60 mg/m²`，中高危组约 `120–210 mg/m²`（高危组输注前可联用**右雷佐生 Dexrazoxane** 螯合铁自由基保护幼年心肌），定期复查超声心动图 `LVEF` 与心肌应变。
  2. **身高追赶与激素性肥胖管理（`HEIGHT_SDS` & `BMI_SDS`）**：诱导与脉冲激素期患儿食欲亢进（“库欣满月脸”），`BMI_SDS` 常快速蹿升而线性生长速度（`HEIGHT_SDS`）暂时放缓；进入低强度维持期与停药后，指导均衡高蛋白高钙饮食、补充维生素 D3 并恢复适度户外运动，`BMI_SDS` 逐步回落且身高迎来追赶生长，`LANSKY_SCORE` 达 `90–100 分` 即可在血象稳定期佩戴口罩重返幼儿园/中小学。
- **5 点示例数据**：
  - **档案 A（林小满 · 5 岁女童 · 柔红霉素累积仅 `60 mg/m²` 封顶，`LVEF 66%`，现已重返幼儿园大班 `Lansky 100 分`）**：
    - `2025-11-15`（初诊基线，4 岁半）：`HEIGHT_SDS = +0.10 SD` · `BMI_SDS = -0.20 SD` · `ECHO_LVEF = 67 %` · `LANSKY_SCORE = 60 分`（骨痛发热倦怠）
    - `2025-12-30`（VDLP 激素诱导后满月脸期）：`HEIGHT_SDS = +0.05 SD` · `BMI_SDS = +1.35 SD` · `ECHO_LVEF = 66 %` · `LANSKY_SCORE = 80 分`
    - `2026-03-18`（巩固期）：`HEIGHT_SDS = -0.05 SD` · `BMI_SDS = +0.85 SD` · `ECHO_LVEF = 66 %` · `LANSKY_SCORE = 90 分`
    - `2026-06-10`（再诱导结束）：`HEIGHT_SDS = -0.10 SD` · `BMI_SDS = +1.15 SD` · `ECHO_LVEF = 65 %` · `LANSKY_SCORE = 90 分`
    - `2026-11-20`（维持期第 6 个月，身高稳步追赶、体脂回落）：`HEIGHT_SDS = +0.08 SD` · `BMI_SDS = +0.35 SD` · `ECHO_LVEF = 66 %` · `LANSKY_SCORE = 100 分`（半日返园游戏学习）
  - **档案 B（陈知行 · 11 岁男童 · 蒽环累积 `180 mg/m²` 配合右雷佐生护心，`LVEF 63%`，转入维持期恢复学业 `Lansky 90 分`）**：
    - `2026-02-08`（初诊基线）：`HEIGHT_SDS = +0.25 SD` · `BMI_SDS = +0.10 SD` · `ECHO_LVEF = 65 %` · `LANSKY_SCORE = 60 分`
    - `2026-03-25`（VDLD 四药诱导结束）：`HEIGHT_SDS = +0.20 SD` · `BMI_SDS = +1.55 SD` · `ECHO_LVEF = 64 %` · `LANSKY_SCORE = 80 分`
    - `2026-05-20`（HD-MTX 巩固期）：`HEIGHT_SDS = +0.15 SD` · `BMI_SDS = +0.95 SD` · `ECHO_LVEF = 64 %` · `LANSKY_SCORE = 80 分`
    - `2026-08-15`（贝林妥欧单抗免细胞毒巩固期，体能极佳）：`HEIGHT_SDS = +0.18 SD` · `BMI_SDS = +0.55 SD` · `ECHO_LVEF = 64 %` · `LANSKY_SCORE = 90 分`
    - `2026-11-22`（延迟强化结束转维持早期）：`HEIGHT_SDS = +0.16 SD` · `BMI_SDS = +0.72 SD` · `ECHO_LVEF = 63 %` · `LANSKY_SCORE = 90 分`

---

## 4. 真实儿童急性淋巴细胞白血病代表性治疗方案库

供 `treatment_courses` 表、一图秀顶部治疗泳道及新增治疗 `<dialog>` 弹窗预设选择使用：

| 方案类别 (`courseKind`) | 代表性方案名称 | 适用人群与临床阶段 | 核心药物组成与给药时序 | 家长代记与临床护航重点 |
|---|---|---|---|---|
| `cccg_vdlp_cat_induction` | **CCCG-ALL-2020 诱导缓解（VDLP / VDLD）+ 早期强化（CAT）方案** | 初诊儿童 B-ALL（LR / IR / HR）及 T-ALL 一线第 1–10 周 | • **诱导（d1–35）**：泼尼松预试验 d1–4 → 地塞米松 `6–8 mg/m²` 或泼尼松 `60 mg/m²` + VCR `1.5 mg/m²` qw×4 + 柔红霉素 `25 mg/m²` ×2–4（LR 仅 2 次）+ 培门冬酶 `2000 IU/m²` d6 & d26 + 三联鞘注（CNS2/3 加密）；<br>• **CAT 强化（d36–63）**：环磷酰胺 `1000 mg/m²` + 阿糖胞苷 `75 mg/m²`×4d×2 组 + 口服 6-MP + 鞘注 | 首周无钾水化+别嘌醇/拉布立酶防 TLS；门冬期间严格**低脂饮食**并查 FIB/AT-III/淀粉酶/空腹血糖；盯紧 **d19 与 d46 骨髓流式 MRD** |
| `hd_mtx_triple_it_consol` | **大剂量甲氨蝶呤（HD-MTX 2–5 g/m²）巩固 + 三联鞘注（TIT）方案（4 轮）** | 诱导及早期强化达完全缓解后的全身与中枢巩固阶段（每 14 天 1 轮，共 8 周） | • **HD-MTX**：LR 采用 `2–3 g/m²`，IR/HR 及所有 T-ALL 采用 `5 g/m²`（10% 0.5h 快滴，90% 23.5h 持续泵入）；<br>• **亚叶酸钙解救**：36h/42h 起 `15 mg/m²` q6h IV，依 **24h/48h/72h MTX 血药浓度**动态调整直至 `<0.1–0.2 μmol/L`；<br>• 同步每晚口服 6-MP `25 mg/m²/d` + 每轮 d1 **三联鞘注（MTX+Ara-C+Dex）** | 输注前必测**尿 `pH 7.0–8.0`**；前 48h 严禁联用 PPI（奥美拉唑）、布洛芬、青霉素及当周 SMZ-TMP；亚叶酸钙漱口液预防口腔黏膜溃疡 |
| `cog_aall1731_blinatumomab` | **COG AALL1731 贝林妥欧单抗（Blinatumomab）28 天持续输注免疫巩固方案** | 新诊断中高危特征 B-ALL、EOI MRD 阳性（`≥0.01%`）清零，或化疗重度感染/门冬胰腺炎不耐受桥接（1–2 周期） | • **贝林妥欧单抗（CD19×CD3 BiTE 双抗）**：第 1 周期 d1–7 爬坡 `5 μg/m²/d`（防高肿瘤负荷 CRS），随后 `15 μg/m²/d`（体重 ≥45 kg 固定 `28 μg/d`）通过便携微量输液泵 **24 小时×28 天持续静脉输注**，休 14 天；<br>• 每周期 d1 & d29 三联鞘注预防中枢髓外逃逸 | 前 3 天及爬坡日住院监测**细胞因子释放综合征（CRS，备妥珠单抗）**与**神经毒性（ICANS：书写/对指试验、有无嗜睡震颤）**；无骨髓抑制与脱发黏膜炎；每月查 `SERUM_IGG` 必要时补 IVIG |
| `reinduction_vdlp_cat` | **延迟强化 / 再诱导方案（VDLP + CAT 再循环，间歇地塞米松法）** | 巩固结束后的关键防复发强化阶段（约 6–8 周） | • **地塞米松脉冲** `8–10 mg/m²/d`（**d1–7 及 d15–21 间歇给药，中间停 7 天保护儿童骨骺防骨坏死**）+ VCR qw×3 + 多柔比星/柔红霉素 + 培门冬酶（若既往 PEG-Asp 过敏/静默失活，换用**欧文氏菌门冬酰胺酶 `25,000 IU/m²` q48h×6 剂**）+ CTX / Ara-C / 6-MP + 鞘注 | **培门冬酶再暴露过敏高发期**（备肾上腺素并检测给药后 d7 血清门冬酶活性排查静默失活）；≥10 岁青少年关注髋膝隐痛行 MRI 筛查骨坏死 |
| `oral_6mp_mtx_maintenance` | **6-巯嘌呤（6-MP）+ 甲氨蝶呤（MTX）精准滴定长期居家维持方案（1.5–2 年）** | 完成全部强化模块后直至总疗程满 2–2.5 年（Ph+ / ABL-class Ph-like ALL 全程联用**达沙替尼 `60 mg/m²/d`**） | • **6-MP**：标准起始 `50 mg/m²/d` 每晚睡前空腹顿服（禁与牛奶同服；**`NUDT15 *1/*3` 杂合者起始减至 50%–60%，`*3/*3` 纯合者减至 5%–10%**）；<br>• **MTX**：`20 mg/m²/wk` 每周固定 1 天口服；<br>• **SMZ-TMP**：每周连服 3 天预防 PJP | 每 1–2 周复查血常规，动态滴定使 **WBC 保持在 `2.0–3.0 ×10⁹/L`、ANC 保持在 `0.5–1.5 ×10⁹/L`**；每 4–8 周查肝肾功与 `RBC_6TGN`（`235–450 pmol/8×10⁸ RBC`），单纯转氨酶轻中度升高而 `DBIL` 正常时不轻易停药 |
| `tisagenlecleucel_cart_salvage` | **Tisagenlecleucel（CTL019）自体 CD19 CAR-T 或 CD19/CD22 双靶点 CAR-T 细胞挽救治疗** | 原发难治、二次及以上复发、造血干细胞移植后复发，或双抗后仍持续 MRD 阳性的儿童/青少年 B-ALL | • 外周血单采 T 细胞制备 CAR-T → **FC 清淋预处理**（氟达拉滨 `30 mg/m²/d`×4d + 环磷酰胺 `500 mg/m²/d`×2d）→ **单次静脉回输 Tisagenlecleucel**（体重 ≤50 kg 按 `0.2–5.0 × 10⁶ CAR+ T/kg`）或 CD19/CD22 双靶点 CAR-T | 回输后 d1–14 严密监护 **CRS（IL-6/铁蛋白飙升、高热低血压，及时用妥珠单抗±激素）** 与 **ICANS**；远期追踪外周血 CAR 拷贝数持久性与 **CD19+ B 细胞再生障碍（B-cell aplasia 作为体内 CAR-T 持续存活的功能标志，期间每月补 IVIG！）** |

---

## 5. 精准临床试验快照与粗筛入排匹配规则（6 项真实儿童 ALL 试验 + 硬性排除规则）

### 5.1 六项真实儿童急性淋巴细胞白血病临床试验快照（供 `TRIAL_SAMPLES` 与 SQLite 种子对齐）

| 序号 | NCT 编号 | 中文标题与英文原题 | 适应症 (`conditions`) | 干预方案 (`interventions`) | 分期与类型 | 中国中心 | 核心入排关注点 |
|---:|---|---|---|---|---|---|---|
| **1** | `NCT03914625` | **贝林妥欧单抗（Blinatumomab）联合标准化疗治疗新诊断标危及中高危特征儿童前体 B 细胞急性淋巴细胞白血病（B-ALL）的国际多中心随机 III 期临床研究（COG AALL1731）**<br>*A Phase 3 Trial Investigating Blinatumomab (IND# 117467, NSC# 765986) in Combination With Chemotherapy in Patients With Newly Diagnosed Standard Risk or Down Syndrome B-Lymphoblastic Leukemia (B-ALL) and the Treatment of Patients With Localized B-Lymphoblastic Lymphoma* | `Pediatric B-Lymphoblastic Leukemia (B-ALL)`、`Standard Risk ALL`、`Intermediate Risk B-ALL`、`MRD Positive B-ALL` | `Blinatumomab (15 mcg/m²/day × 28 days × 2 cycles) + Standard Chemotherapy` vs `Standard Chemotherapy Alone` | `PHASE3` · `INTERVENTIONAL` | 国际儿童肿瘤协作组 (`hasChinaSite: false`) | **入组**：`≥1 岁且 <10 岁` 新诊断 NCI 标危儿童 B-ALL（初诊 `WBC < 50×10⁹/L`），根据遗传学（`ETV6::RUNX1`/超二倍体 vs 中性/不利特征如 `iAMP21`）及 d8 外周血/d29 EOI 流式 MRD 分配进入单独化疗或化疗联合 2 周期贝林妥欧单抗无化疗毒性巩固；`healthyVolunteers: false` |
| **2** | `NCT04684147` | **中国儿童急性淋巴细胞白血病协作组（CCCG-ALL-2020）基于 d19/d46 MRD 动态危险度分层、NUDT15 指导巯嘌呤个体化给药与低危减毒脉冲治疗的全国多中心前瞻性研究**<br>*Chinese Children's Cancer Group ALL-2020 (CCCG-ALL-2020) Risk-Stratified and MRD-Directed Multicenter Study for Newly Diagnosed Pediatric Acute Lymphoblastic Leukemia* | `Pediatric Acute Lymphoblastic Leukemia`、`Childhood B-ALL`、`Childhood T-ALL`、`ETV6::RUNX1`、`BCR::ABL1`、`NUDT15 Polymorphism` | `CCCG-ALL-2020 Risk-Adapted Regimen (VDLP -> CAT -> HD-MTX 3-5 g/m² + Triple IT -> Re-induction -> NUDT15-Guided 6-MP/MTX Maintenance; Dasatinib for Ph+ ALL)` | `PHASE3` · `INTERVENTIONAL` | **中国多中心（20+ 家国家及省市级儿童医学中心）** (`hasChinaSite: true`) | **入组**：1 个月至 `<18 岁` 新确诊儿童 B-ALL 或 T-ALL，完成骨髓流式、融合基因/RNA-seq 及 `NUDT15`/`TPMT` 基因分型，按 LR / IR / HR 接受无颅脑放疗全周期治疗与 d19/d46 MRD 动态调整；`healthyVolunteers: false` |
| **3** | `NCT03117751` | **基于全基因组/转录组分子分型与药敏分析联合精准靶向与免疫治疗（达沙替尼 / 芦可替尼 / 贝林妥欧单抗）治疗新诊断儿童与青少年急性淋巴细胞白血病的 II/III 期研究（Total Therapy XVII）**<br>*Total Therapy XVII for Newly Diagnosed Patients With Acute Lymphoblastic Leukemia and Lymphoma* | `Pediatric Acute Lymphoblastic Leukemia`、`BCR::ABL1-Like (Ph-Like) ALL`、`Ph+ ALL`、`KMT2A Rearranged ALL`、`T-Cell ALL` | `Genomic-Directed Risk Therapy`、`Dasatinib (for BCR::ABL1 & ABL-class Ph-like)`、`Ruxolitinib (for CRLF2/JAK-STAT)`、`Blinatumomab (for Persistent MRD)` | `PHASE2`/`PHASE3` · `INTERVENTIONAL` | 国际顶尖儿童肿瘤中心 (`hasChinaSite: false`) | **入组**：1–18 岁新诊断儿童 B-ALL 或 T-ALL，通过快速 RNA-seq 识别 `ABL1`/`ABL2`/`PDGFRB`/`CSF1R` 融合（加用达沙替尼）或 `CRLF2`/`JAK2`/`EPOR` 激活（加用芦可替尼），并对 EOI MRD `≥0.01%` 患儿联用贝林妥欧单抗清零 |
| **4** | `NCT02435849` | **自体抗 CD19 嵌合抗原受体 T 细胞（Tisagenlecleucel / CTL019）治疗复发或难治性儿童及年轻成人 B 细胞急性淋巴细胞白血病的全球多中心 II 期注册临床研究（ELIANA）**<br>*Determine Efficacy and Safety of CTL019 in Pediatric Patients With Relapsed and Refractory B-cell Acute Lymphoblastic Leukemia (ELIANA)* | `Relapsed/Refractory Pediatric B-Cell Acute Lymphoblastic Leukemia`、`Post-HSCT Relapsed B-ALL`、`CD19+ Pediatric ALL` | `Tisagenlecleucel (CTL019 Autologous Anti-CD19 CAR-T Cell Single Infusion after Fludarabine/Cyclophosphamide Lymphodepletion)` | `PHASE2` · `INTERVENTIONAL` | 国际多中心 (`hasChinaSite: false`) | **入组**：筛查时年龄 `3–21 岁` 的原发难治、≥2 次骨髓复发或异基因造血干细胞移植后复发的 `CD19+` B-ALL 患者，骨髓淋系原始细胞 `≥5%`，Lansky/KPS `≥50 分`，LVEF `≥45%`；排除孤立髓外复发或活动性失控感染 |
| **5** | `NCT05658640` | **自体 CD19/CD22 双靶点嵌合抗原受体 T 细胞（CD19/CD22 CAR-T）治疗复发/难治性（含 CNS2/CNS3 中枢或睾丸髓外复发）儿童 B 细胞急性淋巴细胞白血病的中国 I/II 期临床研究**<br>*Phase I/II Clinical Study of Autologous CD19/CD22 Dual-Targeted CAR-T Cells in Pediatric Patients With Relapsed or Refractory B-Cell Acute Lymphoblastic Leukemia (Including Extramedullary CNS/Testicular Relapse)* | `Relapsed/Refractory Pediatric B-ALL`、`CNS Relapsed ALL`、`Testicular Relapsed ALL`、`CD19/CD22 Positive Leukemia` | `Autologous CD19/CD22 Bispecific or Co-infused CAR-T Cells` | `PHASE1`/`PHASE2` · `INTERVENTIONAL` | **中国多中心** (`hasChinaSite: true`) | **入组**：1–18 岁复发/难治或持续 MRD 阳性儿童 B-ALL（含经三联鞘注控制后的 CNS2/CNS3 中枢复发或睾丸复发，以及既往单靶 CD19 双抗/CAR-T 后预防 CD19 抗原丢失复发），流式证实表达 `CD19` 及/或 `CD22`；`healthyVolunteers: false` |
| **6** | `NCT05912452` | **中国儿童急性淋巴细胞白血病维持期 NUDT15/TPMT 指导巯嘌呤（6-TGN）精准监测、培门冬酶凝血/过敏管理及结疗后免疫重建与心脏生长远期生存质量前瞻性队列研究**<br>*Prospective Cohort Study on NUDT15-Guided Thiopurine Metabolite (6-TGN) Monitoring, PEG-Asparaginase Safety, Immune Reconstitution, and Long-Term Survivorship in Chinese Children With ALL* | `Pediatric Acute Lymphoblastic Leukemia`、`6-Mercaptopurine Maintenance`、`NUDT15 Variant`、`PEG-Asparaginase Allergy`、`Childhood Cancer Survivorship` | `Observational Tracking (WBC/ANC Window, RBC 6-TGN, HD-MTX 48h PK, Asparaginase Activity, Serum IgG, Echo LVEF & Height/BMI SDS)` | `N/A` · `OBSERVATIONAL` | **中国多中心** (`hasChinaSite: true`) | **入组**：0–18 岁正在接受一线化疗、1.5–2 年口服维持治疗或结疗后随访的儿童 ALL 患者，纵向采集 `WBC/ANC` 窗口达标率、红细胞 `6-TGN`、门冬酶过敏转换、结疗疫苗补种及心脏/骨坏死远期安全性数据 |

---

### 5.2 临床试验粗筛纯函数规范（`public/trial-match.js` & `prototypes/v0.1/trial-match.js`）

`@pedall-builder` 实现 `trial-match.js` 时，必须挂载到 `globalThis.TRIAL_MATCH`（并同时挂载 `globalThis.PedAllTrialMatch`），严格满足以下 **6 条红线契约**（对齐 `test/trial-match.test.mjs` ESM 单元测试）：

1. **疾病相关性正则（硬性条件 `hard: true`）**：
   ```js
   var RELEVANT = /acute\s+lymphoblastic\s+leuk(?:emia|aemia)|lymphoblastic\s+leuk(?:emia|aemia)|pediatric\s+all\b|childhood\s+all\b|\bb[-\s]?all\b|\bt[-\s]?all\b|etp[-\s]?all|ph[-\s]?like\s+all|bcr::?abl1|etv6::?runx1|kmt2a|iamp21|tcf3::?pbx1|cccg[-\s]?all|aall1731|blinatumomab|tisagenlecleucel|ctl019|nudt15|6[-\s]?mercaptopurine|peg[-\s]?asparaginase|急性淋巴细胞白血病|儿童白血病|前体\s*b\s*细胞|前体\s*t\s*细胞|淋系白血病|贝林妥欧|培门冬酶|巯嘌呤/i
   ```
   若 `!facts.isPedAllSpecific && !RELEVANT.test(haystack)`，该硬性条目判 `state: '✕', hard: true`。
2. **受试人群红线（健康志愿者 / 预防性疫苗硬性排除 `hard: true`）**：
   - 当 `facts.healthyVolunteers === true`，或标题/适应症命中 `/healthy\s+(volunteer|participant|female|male|adult|child|infant|subject|women|men)s?|健康(人群|志愿者|受试者|儿童|婴幼儿)/i`，或命中预防性疫苗研究（`/vaccin|疫苗/i` 且含 `/immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|routine\s+immunization|免疫原性|预防性/i` 且不含 `/therapeutic|treatment of|leukemia|leukaemia|lymphoblastic|治疗性|白血病治疗/i`）时：
   - 必须推入硬性失败项 `{ state: '✕', hard: true, label: '受试人群为儿童急性淋巴细胞白血病患者（非健康人群 / 预防性疫苗试验）', ... }`；
   - **`TRIAL_MATCH.score(...)` 必须直接返回 `{ pct: 0, tier: '硬性条件不满足', ok: 0, matched: 0, ... }`**！
3. **研究类型（`prefs.type`）与地区偏好（`prefs.region === 'china'`）**：
   - 对照 `INTERVENTIONAL` / `OBSERVATIONAL` 与 `facts.hasChinaSite`。
4. **儿童 ALL 分子亚型与阶段精准偏好（`prefs.subtype`）**：
   - `'pedall_newly_lr_ir'`：匹配初诊标危/中危一线分层与 CCCG-ALL-2020 / COG AALL1731 贝林妥欧单抗巩固（`newly\s+diagnosed|standard\s+risk|intermediate\s+risk|cccg[-\s]?all|aall1731|etv6|hyperdiploid|blinatumomab|初诊|标危|低危|中危`）；
   - `'pedall_ph_phlike_hr'`：匹配 `BCR::ABL1`（Ph+）、Ph-like、`KMT2A`、`iAMP21` 或 T-ALL 高危靶向联合（`bcr::?abl|ph\+|ph[-\s]?like|dasatinib|ruxolitinib|kmt2a|iamp21|t[-\s]?all|total\s+therapy|达沙替尼|芦可替尼|高危`）；
   - `'pedall_relapsed_cart'`：匹配复发/难治、CNS/睾丸髓外复发及 Tisagenlecleucel / CD19-CD22 CAR-T（`relapsed|refractory|car[-\s]?t|tisagenlecleucel|ctl019|cd19|cd22|extramedullary|cns\s+relapse|复发|难治`）；
   - `'pedall_maintenance_survivorship'`：匹配维持期 `NUDT15`/6-MP/`6-TGN` 监测与远期生存质量队列（`maintenance|nudt15|tpmt|6[-\s]?tgn|6[-\s]?mercaptopurine|asparaginase|survivorship|维持|巯嘌呤|远期`）。
5. **待确认项（`state: '?'`）与分母规则**：
   - 实时招募与入排资格始终推入 `state: '?'`（不进已对照分母 `checked`）；
   - 已对照项 `checked < 2` 且无硬性失败时，返回 `pct: null, tier: '需补充信息'`。
6. **`score` 函数双调用签名兼容**：
   - 同时支持 `TRIAL_MATCH.score(facts, prefs)` 与 `TRIAL_MATCH.score(TRIAL_MATCH.items(facts, prefs))`，返回 `{ items, pct, tier, ok, matched, m, checked, unknown, reason, note }`。

---

## 6. SQLite 专属临床表建议与双演示患儿档案（供 `schema/schema.sql` 与 `lib/db.mjs` 落地）

### 6.1 儿童 ALL 专属临床事实表建议（严守 0 判读列、全库约 23–25 张表，`0001_initial.sql` 与 `schema.sql` 逐字节同源）

除家族公共底座表（`subjects`、`section_titles`、`metric_defs`、`metric_group_titles`、`lab_results`、`treatment_courses`、`med_adherence`、`symptoms`、`feelings_logs`、`questions`、`viewpoints`、`source_documents`、`import_candidates`、`trials_cache`、`trial_matches` 等）外，建议建立儿童 ALL 专属临床事实表（全部列名严禁出现 `risk_level_calc`、`is_eligible`、`grade_eval` 等判读词，统一用 `*_text` / `*_verbatim` 原话照录）：
1. `pedall_diagnosis_genetics`：首诊免疫分型（B-ALL / T-ALL 流式原话）、融合基因/染色体核型/FISH/RNA-seq 原话（`ETV6::RUNX1`、`iAMP21`、`BCR::ABL1`、`KMT2A` 等）、CCCG/COG 危险度分层病历原话、初诊最高 WBC 与 CNS/睾丸状态原话、**`NUDT15` 与 `TPMT` 药物基因组检测原话**。
2. `mrd_bm_assessments`：纵向骨髓穿刺节点记录（`baseline` / `d15_d19` / `eoi_d33_d46` / `post_blina_tp2` / `pre_maint`），记录骨髓原始细胞百分比、流式/NGS MRD 测量值、离散等级节点与骨髓室报告原话。
3. `it_cns_procedures`：腰椎穿刺与三联鞘内注射（IT）专表，记录操作日期、MTX/Ara-C/Dex 毫克数、脑脊液 WBC/RBC（是否无创腰穿）、涂片结果与 CNS 状态原话。
4. `hd_mtx_pk_courses`（或合入 `treatment_courses` + `lab_results`）：大剂量甲氨蝶呤轮次、剂量（`3 g/m²` vs `5 g/m²`）、尿 pH 达标区间、24h/48h/72h MTX 浓度与亚叶酸钙解救次数记录。

---

### 6.2 双演示患儿档案完整设定

1. **档案 A：`profile-a` · 林小满（5 岁女童 · 模拟档案 A · 妈妈代记）**
   - **侧栏标签 (`tag`)**：`B-ALL（ETV6::RUNX1 阳性）· CCCG-ALL-2020 低危组（LR）· NUDT15 *1/*3 维持期`
   - **顶部客观摘要 (`headline`)**：`4 岁半初诊前体 B 细胞 ALL（WBC 14.2×10⁹/L，CNS1，FISH t(12;21) ETV6::RUNX1 89% 阳性）；CCCG-ALL-2020 低危方案诱导 d19 MRD 0.03%、d46 EOI MRD <0.01% 清零，顺畅完成 4 轮 HD-MTX 3g/m² 与再诱导；因携带 NUDT15 c.415C>T（*1/*3）杂合突变，现以 6-MP 30 mg/m²/d（60% 量）+ MTX 维持第 6 个月，WBC 2.42 / ANC 0.92 稳居靶窗，已半日返园。`
   - **看板 4 张核心快捷指标卡 (`dashKeys`)**：`['PED_MRD_PCT', 'ANC', 'MTX_48H_CONC', 'RBC_6TGN']`
   - **医生行动计划原话 (`actionPlan`)**：`【门诊随访原话照录】1）维持期继续每晚睡前空腹口服 6-巯嘌呤（按 NUDT15 *1/*3 杂合型维持 30 mg/m²/d，禁与牛奶/乳制品同服，前后空腹 ≥1–2h）+ 每周五口服甲氨蝶呤 20 mg/m²；2）每 1–2 周复查血常规，目标将 WBC 控制在 2.0–3.0×10⁹/L、ANC 控制在 0.5–1.5×10⁹/L（若 ANC <0.5 或 PLT <50 立即暂停口服化疗并联系主诊组）；3）每周五、六、日连服 3 天复方磺胺甲噁唑（SMZ-TMP）预防肺孢子菌肺炎；4）单纯 ALT 轻度升高但直接胆红素（DBIL）正常时切勿自行停化疗；5）在院及停药满 6–12 个月前严禁接种麻腮风、水痘等减毒活疫苗。`

2. **档案 B：`profile-b` · 陈知行（11 岁男童 · 模拟档案 B · 爸爸代记）**
   - **侧栏标签 (`tag`)**：`B-ALL（iAMP21 + IKZF1 缺失 · 初诊 CNS2）· 中高危组（IR/HR）· 贝林妥欧单抗清零转维持`
   - **顶部客观摘要 (`headline`)**：`11 岁初诊高白细胞 B-ALL（WBC 68.5×10⁹/L，CNS2，FISH 证实 iAMP21 扩增伴 IKZF1 缺失，NUDT15/TPMT 野生型）；加密三联鞘注第 2 针起持续 CNS1，因第 3 剂培门冬酶 2 级临床过敏伴酶失活切换欧文氏菌门冬酶；针对 EOI d46 低水平 MRD（0.04%），完成 HD-MTX 5g/m²×4 后穿插 2 周期贝林妥欧单抗（AALL1731 方案）实现 NGS MRD <10⁻⁶ 深度清零，双髋双膝 MRI 无骨坏死，现已顺利转入 6-MP/MTX 维持早期。`
   - **看板 4 张核心快捷指标卡 (`dashKeys`)**：`['PED_MRD_PCT', 'ANC', 'FIBRINOGEN', 'ECHO_LVEF']`
   - **医生行动计划原话 (`actionPlan`)**：`【出院与维持随访原话照录】1）目前已进入口服维持治疗早期（NUDT15/TPMT 野生型，足量 6-MP 50 mg/m²/d 睡前空腹服 + 每周口服 MTX 20 mg/m²），每周复查血常规锚定 WBC 2.0–3.0×10⁹/L、ANC 0.5–1.5×10⁹/L；2）既往培门冬酶（PEG-Asp）2 级临床超敏反应伴酶活性失活已记入过敏警示栏，后续已由欧文氏菌门冬酰胺酶圆满替代完毕；3）贝林妥欧单抗巩固后每月复查血清 IgG，若 <4.0 g/L 安排日间输注丙种球蛋白（IVIG），坚持每周 3 天口服 SMZ-TMP 防 PJP；4）青春期大龄儿童若出现腹股沟、大腿或膝关节酸痛跛行，随时复查双髋双膝平扫 MRI 排查迟发性骨坏死。`
