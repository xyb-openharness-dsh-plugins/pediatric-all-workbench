# 小童白宝 PedAllPal · Schema Freeze Contract（儿童急性淋巴细胞白血病 · NCCN #60）

1. **同源镜像铁律**：`schema/0001_initial.sql` 与 `schema/schema.sql` 保持逐字节一致（CI 由 `test/schema.test.mjs` 校验 SHA-256）。
2. **迁移只增不改**：`0001_initial.sql` 一经冻结不再就地修改，后续变更须追加 `0002_*.sql` 并登记 `schema_migrations`。
3. **四条家族契约**：
   - `viewpoints` 恒不为结论（无 `is_conclusion` 列）；
   - 显式 `NULL ≠ 0`（未知日期/缺失数值写 `NULL`）；
   - 事实更正只新增版本（`ver` + `superseded_by`），不覆盖历史行；
   - 原始文件（`documents`）/ 导入候选（`import_candidates`）/ 核对事实 / 指标观测（`lab_results`）四层分表。
4. **0 判读列红线**：全库严禁出现 `risk_level_calc`、`is_eligible`、`grade_eval`、`stage_calc`、`is_conclusion` 等判读/推算列；免疫分型、融合基因、`NUDT15`/`TPMT` 基因型、CCCG/COG 危险度分层、MRD 与 CNS 状态均用 `*_text` / `*_verbatim` 原话照录。
5. **三出口私密隔离**：`feelings_logs` 默认 `is_private = 1`，所有业务表均含 `is_private` 列，看板/导出/AI 三出口共用 `lib/privacy.mjs` 的 `filterPublicRecords()` 强制过滤。

## 冻结校验账本
- `schema/0001_initial.sql` sha256: `8c31535bf5fb0d50f55a9ef8693183374a6428a21cd30d1b686a3cb6e09ed932`
