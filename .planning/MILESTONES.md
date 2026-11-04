# Milestones

## v1.0 自定义 ID 支持 (Shipped: 2026-11-04)

**Phases completed:** 1 phases, 1 plans, 0 tasks
**Closeout type:** `verified_closeout` —— 唯一阶段的 `phase_complete === true` 且 `verification_status === passed`（2026-11-04 复验，7/7 truths）
**Git range:** `ea7f1e96` → `26ef4248`（20 commits）
**Code delta:** `src/` + `types/` + `tests/` 共 12 文件，+975 / −715
**Timeline:** 2026-06-11 实施 → 2026-11-04 修复与复验

**Delivered:** 用户可为幻灯片上的形状 / 文本 / 图片 / 图表设置自定义字符串 ID，该 ID 出现在生成的 OOXML 中（`<p:cNvPr title="...">`），供后端定位元素并自行注入 PowerPoint 动画；`<p:cNvPr @id>` 恒为数字，生成的文件能被 PowerPoint 正常打开。

**Key accomplishments:**
- 形状、幻灯片、文本、图片、图表五类对象全部支持自定义 ID（`ShapeProps.id` / `PresSlide.id` / `TextProps.id` / `TextPropsOptions.id` / `ImageProps.id` / `IChartPropsBase.id`），src 与 `types/index.d.ts` 双份同步
- 修正了一处**自 2026-06-11 起就在产出不可用文件**的缺陷：自定义 ID 原先写入 `<p:cNvPr @id>`，而该属性按 ECMA-376 是 `ST_DrawingElementId`（unsignedInt），PowerPoint 会**拒绝打开整个文件**；现改由同元素的 `@title` 承载，`@id` 恒为数字
- 用真实 PowerPoint 15.0（COM 自动化）建立了产物可打开性验证手段 —— 同目录同构建仅改 ID 取值的三份对照 deck：无 ID ✅ / `"42"` ✅ / `"test"` ❌ `E_FAIL`
- 建立仓库首个回归测试套件 `tests/custom-id.test.cjs`（`npm test`，20 项断言，经非空洞验证：对修复前构建失败 9 项）
- 与修复前构建的差分回归：未使用自定义 ID 时 XML 部件逐字节相同（唯一差异为内嵌图表工作簿 `docProps/core.xml` 的毫秒级时间戳）

**Archived:**
- `milestones/v1.0-ROADMAP.md` —— 阶段详情、完成标准、设计决策
- `milestones/v1.0-REQUIREMENTS.md` —— 需求与交付范围（含已推迟的动画需求）
- `milestones/v1.0-phases/01-phase-1/` —— 阶段全过程文档（计划 / 摘要 / 验证 / UAT / 安全 / 评审 / 验证策略）

**Issues Resolved:**
- 自定义 ID 完全不生效（类型层 + 路由层双重缺口）
- 自定义 ID 生效但文件打不开（目的地层缺陷，影响已发布的 shape / image / chart 路径）
- 图片与图表的自定义 ID 被静默丢弃（`addImageDefinition` 逐字段重建 options）
- `types/index.d.ts` 无法表达幻灯片级自定义 ID（`PresSlide.id` 缺失）
- `01-VERIFICATION.md` 等阶段文档断言了错误契约 —— 归档前已全部对齐实际实现

**Issues Deferred:**
- 表格单元格级定位方案（表格整体只有一个 `<p:cNvPr>`，无单元格级锚点）
- 媒体（音 / 视频）自定义 ID（其 `@id` 锁定在预览图 `rId` 上）
- 表格 `<p:cNvPr @id>` 与形状 `idx + 2` 方案冲突（既有问题，与自定义 ID 无关）
- `types/index.d.ts` 的 `ObjectOptions` 既有 TS2320

**Technical Debt Incurred:**
- 仓库仍无通用测试框架与 CI 流水线 —— `tests/custom-id.test.cjs` 是 plain node 脚本，无法并行、无法出覆盖率
- `gulp build min cjs es bundle` 并发执行会产出陈旧 bundle（必须用 `gulp --series` 或 `yarn ship`）
- `rollup-plugin-typescript2` 的诊断缓存按文件自身内容哈希，依赖变更不失效 —— 已用 `clean: true` 关闭缓存

---
