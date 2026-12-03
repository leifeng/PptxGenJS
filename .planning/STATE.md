---
gsd_state_version: "1.0"
milestone: v1.1
milestone_name: 库内动画支持
current_phase: 05
current_phase_name: 静态校验、PowerPoint 实测与回归测试
status: executing
stopped_at: Completed 05-13-PLAN.md
last_updated: "2026-12-03T13:40:00.000Z"
last_activity: 2026-12-03
last_activity_desc: Phase 05 plan 05-13 complete — planning-doc baselines refreshed to 103 templates / 108 pages / 111 effects; 9 pending UAT items re-judged; 6 manual UAT items registered with steps
state_head: 8d6906d9
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 29
  completed_plans: 29
  percent: 100
---

# 项目状态

**最后更新:** 2026-11-27

## 当前状态

| 项目 | 状态 |
|------|------|
| 项目初始化 | ✅ 完成 |
| 需求文档 (REQUIREMENTS.md) | ✅ 完成（v1.1 共 21 条 v1 需求 + 追溯表） |
| 路线图 (ROADMAP.md) | ✅ 完成（v1.1 Phase 2-5） |
| 项目配置 (config.json) | ✅ 完成 |
| Phase 1 实施 | ✅ 完成（v1.0） |
| Phase 1 验证 | ✅ passed（2026-11-04 复验，7/7 truths） |
| v1.0 里程碑 | ✅ 完成 |
| v1.1 需求定义 | ✅ 完成（2026-11-04） |
| v1.1 路线图 | ✅ 完成（2026-11-04，Phase 2-5，21/21 需求映射） |
| v1.1 Phase 2 | ✅ 完成（2026-11-16，6/6 计划，验证 passed） |
| v1.1 Phase 3 | 🚧 重规划完成，待执行（2026-11-27：按 104 页 WPS 语料重建口径重规划为 6 个计划 / 6 个 wave；2026-11-17 的 4 计划轮已作废并归档至 `.planning/archive/phase-03-2026-11-17/`；旧阶段验证报告 human_needed / stale，随新一轮重签） |
| v1.1 Phase 4 | ✅ 完成（2026-11-18，4/4 计划，验证 passed 32/32 must-haves，SC1–SC5 全绿） |
| v1.1 Phase 5 | ✅ 8/8 计划完成（05-01 校验器 / 05-02 写盘闸门 / 05-03 真实语料 / 05-04 COM harness / 05-05 回归套件 / 05-06 收口回写 / 05-07 G-1 闭合 / 05-08 错误契约与 G-2 回填，2026-11-20；阶段 UAT 待 `/gsd-verify-work 5`） |

## 阶段进度

| Phase | 名称 | 状态 | 完成度 |
|-------|------|------|--------|
| 1 | 用户自定义 ID 支持 | ✅ 已完成 · 验证通过（v1.0） | 100% |
| 2 | 动画模板库与效果命名映射 | ✅ 已完成 · 验证通过（2026-11-26 缺口闭合后复验 22/22 must-haves） | 100% |
| 3 | XML 拼接引擎与触发时序 | 🚧 重规划完成，待执行（2026-11-27：6 个计划 / 6 个 wave，03-01 生成层 → 03-06 收口主验收门；旧轮 4 计划已归档） | 0% |
| 4 | 幻灯片动画 API、写盘注入与扩展参数 | ✅ 已完成 · 验证通过（2026-11-18，4/4 计划，32/32 must-haves） | 100% |
| 5 | 静态校验、PowerPoint 实测与回归测试 | ✅ 8/8 计划完成（05-01 … 05-08，阶段 UAT 待 verify-work） | 100% |

> 注：v1.0 期间曾列过 5 个占位阶段（入场/退场动画、强调动画、触发和计时、测试和文档），因当时范围收缩而取消；上表为 v1.1 的实际阶段结构。

## 已完成任务

- [x] 项目初始化 (gsd-new-project)
- [x] 需求调研和文档
- [x] 编写 REQUIREMENTS.md
- [x] 创建 ROADMAP.md
- [x] 初始化项目状态文件
- [x] Phase 1: 用户自定义 ID 支持（形状 / 幻灯片 / 文本 / 图片 / 图表）
- [x] 2026-11-04 调试：自定义 ID 未生效（会话 `custom-id-not-emitted`，根因三处）
- [x] 2026-11-04 修复：自定义 ID 改由 `<p:cNvPr title>` 承载，`@id` 保持数字
- [x] 2026-11-04 修复：图片 / 图表补齐自定义 ID 支持
- [x] 2026-11-04 补入首个回归测试套件（`tests/custom-id.test.cjs` + `npm test`）
- [x] 2026-11-04 归档 v1.0 里程碑（ROADMAP / REQUIREMENTS / 阶段文档）+ 复盘（`RETROSPECTIVE.md`）+ 标签 `v1.0`
- [x] 2026-11-04 定义 v1.1 需求（21 条：TPL×6 / GEN×5 / TRG×3 / PRM×4 / VLD×3）
- [x] 2026-11-04 创建 v1.1 路线图（Phase 2-5，需求 21/21 全覆盖，v1.0 历史原样保留）
- [x] 2026-11-16 Phase 2：动画模板库与效果命名映射（6 个计划 / 6 个 wave · **历史口径 168 条模板 / 117 名映射** · 验证 passed；现行库容 **103 条 / 104 页**，见下一条）
- [x] 2026-11-26 Phase 2 缺口闭合（`--gaps-only`）：02-05 把 `hasGrpId` 改成语料事实（只认内层 `<p:cTn>` 的唯一真相源，3 条负例全拒）+ 02-06 补「模板正文 ↔ 语料切片」逐键闸门（byte-equal 96 / grpId 注入 8，4 条反例全拒）；复验 passed 22/22 must-haves，基线为 103 条模板 / 104 页语料（旧的 168 / 117 口径作废）
- [x] 2026-11-17 Phase 3 计划 03-01（旧轮作废，已归档至 `.planning/archive/phase-03-2026-11-17/`）：XML 接缝与最小纵切（自定义 ID → 数字 spid → 模板占位符回填 → 完整 `<p:timing>`；引擎断言 63/63，全量 7 文件 / 0 失败）
- [x] 2026-11-17 Phase 3 计划 03-02（旧轮作废，已归档至 `.planning/archive/phase-03-2026-11-17/`）：多效果一次收全与 combo 展开（配置数组按顺序拼成一棵 timing · `<p:cTn>` id 由同一个计数器分配且不跨调用续接 · grpId 与 `<p:bldP>` 一一对应 · combo 展开成两段平级 par 共用一个 grpId 与一条 `<p:bldP>`；引擎断言 125/125，全量 7 文件 / 0 失败）
- [x] 2026-11-17 Phase 3 计划 03-03（旧轮作废，已归档至 `.planning/archive/phase-03-2026-11-17/`）：触发树规划与嵌套拼装（`planTriggerTree` 把触发词表规划成「组拥有者 + 嵌套子效果」树 · `splitParLayers` 深度感知地切出 outer/middle/inner 三层原文切片 · `meantime` / `auto` 只保留含 `presetID=` 的最内层行为 par 并嵌进触发源 click 效果中层 par 的 `<p:childTnLst>` · 页内首个 `auto` 在产出任何 XML 之前抛错；引擎断言 187/187，全量 7 文件 / 0 失败）
- [x] 2026-11-17 Phase 3 计划 03-04（旧轮作废，已归档至 `.planning/archive/phase-03-2026-11-17/`）：参数面与触发时序（`validateAnimationConfig` 一次校验 duration / delay / type / easing / params · `duration` 必填且报错带该模板默认时长 · `fill` 按 D3-13 推导并只改带 `presetID=` 那个 cTn 开始标签里的取值 · presetKey 入口的 params 白名单由注册表 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` 承接 · 效果名入口与 presetKey 入口产出的 XML 逐字符相同；引擎断言 222/222、注册表 1564/1564，全量 7 文件 / 0 失败）
- [x] 2026-11-18 Phase 4 计划 04-01：整页条目模型（公开类型 `AnimationEntry { elId, config }` + `AnimationConfig` 六字段 · 引擎新增 `buildPageAnimationTiming` / `preparePageEffects` 整页入口，旧 `buildAnimationTiming` / `prepareEffects` 降级为包装且逐字节不变 · api 名显式传参，不做字符串替换；引擎断言 299/299，全量 11 文件 / 0 失败）
- [x] 2026-11-18 Phase 4 计划 04-02：公开 API 与写盘注入（`slide.addAnimation(elId, config): this` 链式 + 调用即验（效果名 / type / 参数 / duration / delay / trigger / easing / fill）· 收集区 `_animationEntries` · `makeXmlSlide()` 在 `</p:clrMapOvr>` 之后插 `<p:timing>` · SC5「未调用 addAnimation 的页逐字节不变」用黄金样本比对钉死；全量 12 文件 / 0 失败）
- [x] 2026-11-18 Phase 4 计划 04-03：方向落地 PRM-02（写法 A `config.direction` → 方向专属效果名 · 写法 B `params` 方向变量 → 换 presetKey（`DIRECTION_PRESET_MAP` + `deriveDirectionFromParams`）· `fxMotionPathLine` 的 motion path 改写成直线 · 幅度类参数只校验不落地并逐条 warning；direction 168/168（**历史基线，已作废**；现行 103 条）、registry 1564/1564、engine 299/299）
- [x] 2026-11-18 Phase 4 计划 04-04：扩展参数 PRM-03/04（`pickExtension` 顶层优先、`config.extensions.*` 其次，未知键静默忽略 · `repeatCount` → 效果级 cTn 的 `repeatCount="N*1000"` · `accel` / `decel` / `autoRev` → 行为级 `<p:cBhvr>` 层 cTn · `easing` → `EASING_CURVES`（swing 取 accel+decel 50000）；extended 76/76）
- [x] 2026-11-18 Phase 4 完成与阶段验证：code review 8 条处置 7 修 1 延后（`4bd40d8d` / `42da9973` / `66bd80b3` / `42f3c0c7`）· Nyquist validation 5 个 gap 全补齐 · verifier 32/32 must-haves、SC1–SC5 全绿 · 回归闸门 10 个先前阶段测试文件全过；全量 **13 文件 / 0 失败**，`tsc --noEmit` 干净，`gen:animations:check` 一致
- [x] 2026-11-19 Phase 5 计划 05-03：42 页真实整页 XML 与 42 份行为片段逐字节入库（84 份 / 468475 字节，`scripts/copy-real-samples.cjs` 可复跑且自校验份数与字节）· 42 页逐页自检全绿（R1/R3/R4/R5 pass、R2/R6/R7 na、每页 1 个效果）· R1–R7 逐规则非空洞注入（每条目标规则 fail、其余六条仍 pass）；`tests/animation-validation.test.cjs` 530 → 759 行、检查项 114 → 745，`node tests/run-all.cjs` 14 文件 / 0 失败
- [x] 2026-11-19 Phase 5 计划 05-05：退场族模板本体 `fill` 极性回正（D-89 —— 派生器不再把来源模板的 hold 改写成 remove，42 条退出模板逐条 `fill="hold"`，由 `npm run gen:animations` 产出、`--check` 逐字节幂等）· 生成器导出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` 作为库容唯一真相源 · 新增 `tests/animation-regression.test.cjs`（688 行 / 46 项检查：库完整性 + 三种触发拼接结构 + 页内编号唯一性 + 三条非空洞反例）· prepared 黄金指纹重基线（渲染 `xml` 指纹逐字节未变）；`npm test` 16 文件 / 0 失败
- [x] 2026-12-03 Phase 5 计划 05-13：规划文档基线刷新 + Phase 3 九项 pending UAT 逐条重判定 + 6 条人工 UAT 项登记（带 1)/2)/3) 编号验收步骤）
  - 四份活规划文档的库容刷成 **103 条模板 / 103 个实例键 / 104 页语料**、demo 基线刷成 **108 页 / 111 效果**（读共享基线模块 `demos/node/demo_animation_baseline.cjs`）、117 保留为外部文档口径并标注不作回归基准、首轮 168 / 122 / 134 逐条标注已作废；
  - `03-UAT.md` 的 9 项 pending 全部有归属（3 machine-verified / 4 machine-verifiable / 2 retired；`result: [pending]` 字面 **0 次**、Summary `pending: 0`、`[retired]` 恰好 **2 次**）；6 条人工 UAT 项在 `05-VALIDATION.md` 各带三个编号步骤、**保持未完成状态**；
  - STATE.md 已知限制段的 accel/decel 与族判定两条按本轮实测更正；05-VERIFICATION / 05-VALIDATION / 05-CONTEXT / deferred-items 四份文档各带本轮刷新标记与实跑基线；
  - 本轮**只改 .planning/** 下的文档，零代码改动**；全量 17 文件 / 0 失败、`tsc --noEmit` 退出码 0、`gen:animations:check` 退出码 0、COM 186 条断言 / 0 失败（`--full` 192 条 / 0 失败）
- [x] 2026-11-20 Phase 5 计划 05-07：G-1 闭合 —— 库内 emph:1:2 / emph:7:2 缺 grpId 占位符 ⇒ 默认开启写盘闸门 R2 fail（修复前探针 166/168，第 9 / 35 页报 `ERROR: write() error: 第 9 页动画静态校验失败（1 项）`）；选方向 A（模板侧），由 `scripts/gen-animation-templates.cjs` 注入 `grpId="__GRPID__"` 后经 `npm run gen:animations` 重新生成（生成物零手改 · `gen:animations:check` 逐字节幂等 · 168 与族计数 88/37/42/1 不变 · `validate.ts` 的 R2 语义与文案未动）· 新增库级写盘闸门断言（真库 168/168 全绿 + 两条内存注入反例翻红、整库 write 1308066 bytes 不抛错）· 真机复测 `npm run test:com` 206 断言 0 失败、122 页 / 134 效果 / triggerType 1:123、2:11、3:0 未漂移、残留 POWERPNT.EXE 0；`npm test` 17 文件 / 0 失败 —— **本条是首轮历史记录**（当时的 168 / 122 / 134 基线**已作废**，现行口径 103 条 / 108 页 / 111 效果）

## 下一步行动

```
/gsd-execute-phase 3
```

Phase 3「XML 拼接引擎与触发时序」已于 2026-11-27 按 104 页 WPS 语料重建口径重规划为 **6 个计划 / 6 个 wave**（03-01 生成层 → 03-02 拼装层 → 03-03 公开面 → 03-04 核心行为套件 → 03-05 退役面套件 → 03-06 主验收门），规划门已全绿（计划结构校验 6/6、决策覆盖 39/39、失败方向校验 15/15、需求覆盖 9/9、事后缺口分析 48/48）。下一步执行 `/gsd-execute-phase 3`；旧轮（2026-11-17 的 4 计划轮）已作废并归档至 `.planning/archive/phase-03-2026-11-17/`，其阶段验证报告 `human_needed` / `stale`，随新一轮重签。

Phase 4「幻灯片动画 API、写盘注入与扩展参数」已 4/4 完成并通过阶段验证（32/32 must-haves，SC1–SC5 全绿）：`slide.addAnimation` 把 `<p:timing>` 写进 `slideX.xml`，方向两法与 repeatCount / autoReverse / accelerate / decelerate 均已落进行为树。

下一步进入 Phase 5「静态校验、PowerPoint 实测与回归测试」（VLD-01 / VLD-02 / VLD-03）：把静态校验清单变成「每条产物交付前必过」的闸门、在真实 PowerPoint 上 COM 实测并回读 `MainSequence` 效果数、把回归套件纳入 `npm test`。Phase 5 同时收口两批人工验证项 —— Phase 3 的 9 项（bldP 唯一性 / 触发衔接 / fill 极性 / 整体可播放性 …）与 Phase 4 的 6 项（repeatCount 实际播放次数 / autoRev 真实倒放 / accel-decel 观感 / 方向变体视觉一致性 / WPS-Impress 兼容性）。

Phase 3 的阶段复选框仍未打勾：工具闸门只认 `verification.status === passed`，而 Phase 3 的报告状态是 `human_needed`（9 项须由真实 PowerPoint 确认），且因 Phase 4 改动了它覆盖的源文件而变 `stale`。手工勾选等于伪造「验证通过」，故留待 `/gsd-execute-phase 03` 刷新报告。（2026-11-20 的 05-08 任务 1 已按 G-2 在 ROADMAP 勾选该行 —— 那是计划级进度回填，阶段验证报告仍是 `human_needed`，两者不冲突。）

**05-07 完成后的位置：** Phase 5 已 7/8（05-01 校验器 / 05-02 写盘闸门 / 05-03 真实语料与非空洞注入 / 05-04 COM harness / 05-05 回归套件与 D-89 极性回正 / 05-06 收口回写 / 05-07 G-1 闭合）。下一计划 05-08 是错误契约（write 错误前缀 / 公开校验入口 / 关闸门的汇总标注）。05-07 选定**方向 A（模板侧）**：由生成器给 emph:1:2 / emph:7:2 补 `grpId="__GRPID__"`，不改引擎产出逻辑 —— 依据是 D-35「违规来自库内模板本体时一并修模板、改动走唯一真相源」+ 计划 objective「闸门是对的，要修的是库内模板本体」+ 计划要求的「改坏模板 ⇒ 库级断言翻红」反例只在方向 A 下成立（方向 B 会让 `<p:bldLst>` 变空表，而空表本身就是 R2 的 fail）。输出形态与真实语料（42 页 / 0 条 bldP）不同，已按计划用 `npm run test:com` 真机复测兜底：206 断言 0 失败、122 页 / 134 效果 / triggerType 1:123、2:11、3:0 未漂移。（**历史基线，已作废**；现行口径见「当前状态」段）carry-over：真实语料 42 页零条 `<p:bldLst>` ⇒ R2 双向覆盖仍只有合成页证据；退场模板终态可见性（D-68）、强调族段落构建观感、库内模板带 grpId 后与真实语料的形态差异均留人工 UAT。VLD-01 / VLD-02 / VLD-03 已在 05-06 标记完成。

**05-08 完成后的位置：** Phase 5 计划 8/8 全绿，本阶段计划面已收口。05-08 闭合了三处错误契约偏差：写盘前缀统一为 `ERROR: write() error: ` + 页码 + 原始原因（WR-02）；`slide.validateAnimations()` / `pptx.validateAnimations()` 不再冒泡引擎异常，错误落进报告 `errors` 字段（WR-01）；册级报告补 `skipped` / `skipReason`，关闸门时显式写「已跳过」而不会读成「全部通过」（WR-03）；同时按 G-2 补齐 ROADMAP 的 Phase 3 完成标记（日期取 git log 有据的 2026-11-17）。证据：`npm test` 17 文件 / 0 失败、`node tests/animation-validation.test.cjs` 782 项 0 失败、`tsc --noEmit` 干净、类型双写比对一致。剩余：阶段级 UAT（放映观感 / WPS-Impress 兼容 / Phase 3 的 9 项人工验证）须 `/gsd-verify-work 5`，计划面不再有待办。

**Phase 5 第二轮完成后的位置（2026-12-03，05-09…05-13 五个计划）：** 第二轮把首轮作废的基线刷成当前事实并把三道闸门修回能挡住问题。**现行实测基线（2026-12-03 实跑，非抄旧数）：** 库容 **103 条模板 / 103 个实例键**（entr 56 / emph 22 / exit 24 / path 1，来自 104 页真实 WPS/Office 语料）；demo 基线 **108 页 / 111 效果**（读共享基线模块 `demos/node/demo_animation_baseline.cjs`）；回归套件 `node tests/run-all.cjs` **17 文件 / 0 失败**；`tests/animation-validation.test.cjs` **837 项检查 / 0 失败**；`tests/animation-phase05-audit.test.cjs` **53 项检查 / 0 失败**；`tests/animation-regression.test.cjs` **61 checks**；`node scripts/gen-animation-templates.cjs --check` 退出码 0（103 模板断言 entr=56,emph=22,exit=24,path=1）；COM 套件不设 `PPTX_TEST_COM_RUN` 时确定性 SKIP（退出码 0）。五个计划各自做了什么：05-09 demo 基线单一真相源（共享 CJS 模块）+ 按模板能力取时长 + fail fast；05-10 摘除 `ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 两个门控 + 零链回归断言落 `tests/animation-validation.test.cjs`；05-11 三条 code review warning（WR-01 / WR-02 / WR-03）闭合 + deferred-items 收口；05-12 COM 族判定改读产物 XML 的 `presetClass`（D5-16）、accel/decel 期望值按实测重生（D5-15）、`--full` 基线改读共享常量（D5-14）；05-13 四份活规划文档基线刷新 + Phase 3 的 9 项 pending UAT 逐条重判定 + 6 条人工 UAT 项登记带验收步骤。**首轮 05-01…05-08 的 168 / 117 / 122 / 134 基线一律作废**，不得被当作当前事实引用。

**Phase 5 阶段验证已通过（32/33 must-haves，2026-11-20）：** `05-VERIFICATION.md` 状态 `passed`，回归闸门 17 个测试文件 / 0 失败，COM 真机 206 断言 0 失败。v1.1 的计划面到此全部收口（4 个阶段 / 22 个计划），剩下的是阶段级 UAT 与里程碑归档：`/gsd-verify-work 5` → `/gsd-complete-milestone v1.1`。

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-02)
Retrospective: .planning/RETROSPECTIVE.md (v1.0, 2026-11-04)

**Core value:** 让用户用配置描述动画，库直接产出能放映的 `<p:timing>`。
**Current focus:** Phase 05 — 静态校验、PowerPoint 实测与回归测试

---

## 技术决策记录

| 决策 | 理由 | 状态 |
|------|------|------|
| 只做自定义 ID，动画效果交给后端 | 用户明确不需要库内实现动画效果（v1.0 范围，v1.1 已反转） | ✓ 生效（v1.0） |
| 自定义 ID 用用户指定的字符串 | 后端可用语义化 ID 定位元素 | ✓ 生效 |
| 自定义 ID 落在 `<p:cNvPr title>`，`<p:cNvPr id>` 恒为数字 | `@id` 是 `ST_DrawingElementId`，非数字值会让 PowerPoint 拒绝打开文件（实测） | ✓ 生效（原设计已修正） |
| 文本项级 ID 携带进形状 options 时复制 options 对象 | 不改动调用方对象，跨页复用不串 ID | ✓ 生效 |
| 图片 options 逐字段重建 → 显式透传 `id` | 否则 ID 在到达 XML 前被丢弃 | ✓ 生效 |
| `<p:cSld id>` 保持现状 | PowerPoint 容忍该属性 | ⚠️ 待复查 |
| 表格 / 媒体的 `@id` 方案不动 | 与自定义 ID 无关的既有问题 | — 待处理 |
| 模板库以样本 82 条为基线，退场 / 路径按传入文档补齐或派生 | 样本是真实 PowerPoint 产物；§4 效果目录共 117 个（入场 58 / 退场 46 / 强调 12 / 路径 1）—— **外部文档口径、不作回归基准** | ✓ 生效（v1.1） |
| 退场模板：按同族入场模板派生 + 特征校验兜底 | §4 含 46 个退场效果而样本无退场模板；exit 与 entrance 同构，COM 实测留待 Phase 5 确认 | ✓ 生效（v1.1） |
| 效果命名沿用传入文档 117 个效果名 + presetKey 直通 | 上游 JSON 直接给效果名；presetKey 直通覆盖无对应名的 PowerPoint 专属效果（117 是**外部文档口径**、不作回归基准） | ✓ 生效（v1.1） |
| 元素 id 用字符串自定义 ID，库内查表解析为数字 `spid` | 与上游 JSON 的 `elId` 对齐；v1.0 的锚点成为库自身的查表键 | ✓ 生效（v1.1） |
| 映射不到的效果名 → 报错并列出可用名 | 不静默降级、不跳过 | ✓ 生效（v1.1） |
| 公开入口定为 `slide.addAnimation(elId, config): this`，旧 `genXmlAnimation` 保留并标 `@deprecated` | 链式调用贴合 `addText` / `addShape` 风格；旧入口不删（Phase 3 的 5 份测试逐字节锁它的输出），只降级为「加入收集区 + 返回整页 timing」 | ✓ 生效（Phase 4） |
| `<p:timing>` 在 `makeXmlSlide()` 里、`</p:clrMapOvr>` 之后拼 | ECMA-376 `CT_Slide` 子元素顺序硬约束 `cSld → clrMapOvr → transition → timing → extLst`；`makeXmlSlide()` 是 `write()` / `writeFile()` / `stream()` 三条写盘路径的唯一汇合点 | ✓ 生效（Phase 4） |
| elId → spid 推迟到写盘，调用期只校验配置本身 | 调用期拿不到最终页面对象（元素可能后续才加入）；「配置非法」与「元素不存在」两类错误在各自时机抛出 | ✓ 生效（Phase 4） |
| 本页所有 `addAnimation` 汇成一条效果序列，写盘时一次交给引擎 | 同页多次调用必须合并成同一棵 timing（cTn@id / grpId 页内唯一）；引擎只保留「一次收全部」一个入口 | ✓ 生效（Phase 4） |
| 扩展参数落层：`repeatCount` 落效果级 cTn（写 `N*1000`），`accel` / `decel` / `autoRev` 落行为节点的 `<p:cBhvr>` 层 cTn | 行为级 cTn 没有 `dur`，百分比无从取基准；样本里 `autoRev="1"` 22/22 都在 cBhvr 层、效果级 0 次 | ✓ 生效（Phase 4） |
| `easing` 映射成 `accel` / `decel`（linear 不写 / easeIn 50000 / easeOut 50000 / easeInOut 25000+25000 / swing 50000+50000） | OOXML 没有 CSS inline style；`accel` ≡ CSS ease-in、`decel` ≡ CSS ease-out（ECMA-376 + VBA `Timing.Accelerate` / `Decelerate` 佐证） | ✓ 生效（Phase 4） |
| 方向两法分别落到「换效果名」与「换 presetKey」 | 写法 A（`config.direction`）换方向专属效果名；写法 B（`params` 方向变量）换模板 presetKey；幅度类变量只校验不落地并逐条 warning | ✓ 生效（Phase 4） |
| 未知 `extensions` 字段静默忽略 | 上游 JSON 会带 `originalEffect` / `sound` / `turningMode` 等本库不实现的键，抛错会让整页动画不可用 | ✓ 生效（Phase 4） |
| 退场模板本体的 `fill` 极性回正为「保留」（D-89） | 派生器曾把来源模板的 `fill="hold"` 逐条改写成 `fill="remove"`，而 ST_TLTimeFillState 的 remove = 丢弃终态，与「动画结束后元素保留」的语义相悖；改动落在派生层（`scripts/derive-templates.cjs`）而不是在生成物上手改，渲染期 `rewriteInnerFill()` 仍按家族推导兜底一次 | ✓ 生效（Phase 5） |
| 回归期望值只取「被测系统之外」的常量 | 库容取生成器导出的 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL`，效果名分族取 `.planning/PROJECT.md:124`；`listEffects()` 的长度不得当期望（自证即空转） | ✓ 生效（Phase 5） |
| 回归断言非空洞用「检测器返回错误码」而非字符串匹配 | 少一条模板 / 触发结构写错 / 编号重复三条反例都断言对应错误码出现，检测规则重构也不会因文案变化而假绿 | ✓ 生效（Phase 5） |
| G-1 修复选方向 A（模板侧补 grpId 占位符），不选方向 B（引擎不发 bldP） | D-35 明写「违规来自库内模板本体时一并修模板、改动必须走唯一真相源」；计划 objective 是「闸门是对的，要修的是库内模板本体」；方向 B 会让 `<p:bldLst>` 变成空表而空表本身就是 R2 的 fail（等于用另一条规则堵洞）；且计划要求的非空洞反例「改坏模板 ⇒ 库级断言翻红」只在方向 A 下成立 | ✓ 生效（Phase 5，05-07） |
| 校验内核与引擎解耦：纯函数 + 自带扫描器 + 只依赖注册表 | 校验器永不抛错、零第三方依赖、不 import 引擎（避免循环依赖）⇒ 同一份页面 XML 在写盘前与对外 API 上得到同一结论 | ✓ 生效（Phase 5） |
| 模板 `grpId` 事实只认语料内层 `<p:cTn>`，`hasGrpId` 是派生结论（02-05） | 注入器自证 + 库闸门「整段文本有没有 grpId」都能把错误模板判绿；改成读内层 cTn 的 `innerAttrs`、且 3 条负例全拒后，MANIFEST 的 95 真 / 8 假才可复核（D-08 十字段与 manifestVersion 2 不变） | ✓ 生效（Phase 2 缺口闭合，2026-11-26） |
| 库闸门逐键比对「模板正文 ↔ 语料切片」，计数从真相源推导（02-06） | 只比总分会让单键漂移漏网；`byte-equal = 切片总数 − GRP_ID_INJECTION_KEYS.length`、注入数 = 该表长度，4 条反例（单字节改写 / 注入键去掉占位符 / 未注入键多出占位符 / 占位符挪到中层 cTn）全拒 | ✓ 生效（Phase 2 缺口闭合，2026-11-26） |
| 写盘闸门落在 makeXmlSlide()，渲染与校验共用一次渲染结果 | makeXmlSlide 是 write / writeFile / stream 的唯一汇合点；页级入口与写盘入口共用 renderSlideXml()，杜绝两处结论不一致（D-15） | ✓ 生效（Phase 5） |
| 关闭闸门时规则一律记 na 并写明「已跳过」 | 「没查」与「查过且通过」必须可区分 —— 禁止把「无适用数据」报成 pass | ✓ 生效（Phase 5） |
| 写盘错误契约统一为 ERROR: write() error: + 页码 + 剥掉引擎前缀的原因 | 渲染 / 配置失败进报告 errors 字段，只在写盘出口抛；公开校验入口不冒泡引擎异常 | ✓ 生效（Phase 5，05-08） |

## 已知限制

- 表格不支持自定义 ID（无单元格级锚点）→ 表格元素暂无法作为动画目标
- 媒体（音 / 视频）不支持自定义 ID（`@id` 锁定在预览图 `rId`）→ 媒体元素暂无法作为动画目标
- 表格 `<p:cNvPr @id>` 与形状 `idx + 2` 方案冲突（既有问题）
- `types/index.d.ts` 的 `ObjectOptions` 存在既有 TS2320
- ~~样本只覆盖入场 52 + 强调 30：其余 87 条（退场 42 / 变体入场 30 / fx 7 / 强调 7 / 路径 1）都是按传入文档派生或新写的推导件 —— COM 已实测覆盖库内 109/168 条模板（其余 59 条为方向变体，只过静态闸门）~~ —— **该条是首轮历史记录，已作废**（2026-11 语料重建：库内不再区分「样本 / 派生」，103 个实例键全部来自 104 页真实 WPS/Office 语料，方向变体已折进实例键名，COM 的 demo deck 覆盖全部 103 条）；放映观感 / 退场终态隐藏时机 / flipInX·flipInY 近似 / WPS-Impress 兼容性仍是人工 UAT 项
- ⚠️ [Phase 5] 写盘前校验的整页渲染异常都被改写成「动画时序渲染失败」（非动画原因如非法超链接也会套用这条文案）—— code review 第 2 轮 WR-01，已登记 deferred-items.md，未修
- ⚠️ [Phase 5] 关闸门时的预检报告在渲染失败时仍记 ok=true，与写盘时的抛错不一致 —— code review 第 2 轮 WR-02，已登记 deferred-items.md，未修
- ⚠️ [Phase 5] 预检上下文未套用引擎的方向落地（DIRECTION_LANDINGS），与实际渲染的方向变体可能不一致 —— code review 第 2 轮 WR-03，已登记 deferred-items.md，未修
- ⚠️ [Phase 5 第二轮 / COM 实测] **COM 只读得出效果级 cTn 上的曲线；cBhvr 层的曲线读回恒为 0** —— 这是 COM 的**读回限制**，不是引擎缺陷（引擎落层与真实 PowerPoint 语料逐条一致）。期望值已按实测重生（行为级 cBhvr 层读回 0、效果级 `path_right` 读回 0.5），读不回来的项**标机器不可验证并转人工 UAT**（D5-15，05-12 实测落地；引擎零改动）
- ⚠️ [Phase 5 第二轮 / COM 实测] ~~`com-verify.ps1` 的族判定按 `EffectType` 数值区间启发式（0..51 → in / 52..99 → attention）~~ —— **该启发式已退役**：族判定改由 harness 自己解被测 pptx、读 `slideN.xml` 的 `presetClass`（D5-16，05-12 实测落地；4 项 class→族名换算与 `registry.ts` 的 `FAMILY_BY_CLASS` 逐项一致）

## 关键技术债

- 仓库此前无测试套件；v1.0 仅补入 1 个回归测试文件（v1.1 Phase 5 扩充）
- 仓库无通用测试框架与 CI 流水线 —— `tests/custom-id.test.cjs` 是 plain node 脚本，无法并行、无法出覆盖率
- `gulp build min cjs es bundle` 并发执行会产出陈旧 bundle —— 用 `gulp --series` 或 `yarn ship`
- `rollup-plugin-typescript2` 诊断缓存按文件自身内容哈希，依赖变更不失效 —— 已用 `clean: true` 关闭
- `src/*.ts` 行尾混用（CRLF / LF 并存，仓库无 `.gitattributes`）—— Phase 2 曾整文件改写 `src/core-enums.ts` 的行尾；统一策略属仓库级决策，Phase 2 未做全局归一（见 02-REVIEW.md WR-01）

## Current Position

Phase: 05 (静态校验、PowerPoint 实测与回归测试) — EXECUTING
Plan: 13 of 13 (05-13 done — Wave 12 complete)
Total Plans in Phase: 13
Status: All 13 plans executed — pending phase verification / UAT sign-off
Last activity: 2026-12-03 — 05-13 complete (四份活规划文档基线刷新 + Phase 3 九项 pending UAT 逐条重判定 + 6 条人工 UAT 项登记带验收步骤)
Last Activity Description: 05-13 delivered — D5-01 库容口径刷成 103 条模板 / 103 个实例键 / 104 页语料（PROJECT / ROADMAP / REQUIREMENTS / STATE 四份活文档逐行刷，首轮 168 与 demo 122/134 逐条标注已作废）；D5-02 117 保留为外部文档 animation-format.md 的效果名数、标注不作回归基准；D5-03 demo 基线刷成 108 页 / 111 效果并注明来自共享基线模块；D5-15 / D5-16 两条被本轮实测改写的旧结论在 STATE.md 已知限制段更正（COM 只读得出效果级 cTn 上的曲线、族判定改读产物 XML 的 presetClass）；D5-17 Phase 3 的 9 项 pending UAT 逐条重判定（6 项机器化 / 2 项 retired / 人眼部分转人工 UAT），6 条人工 UAT 项在 05-VALIDATION.md 各带 1)/2)/3) 三个编号验收步骤；本轮只改 .planning/** 下的文档，零代码改动；全量 17 文件 0 失败；gen:animations:check exit 0；tsc --noEmit 退出码 0

Progress: [████████████████████████] 29/29 plans ([██████████] 100%)

## Operator Next Steps

- `/gsd-verify-work 5` — **当前下一步**：Phase 5 第二轮 13/13 计划已执行完，阶段验证报告需刷新；6 条人工 UAT 项已在 `05-VALIDATION.md` 登记（带 1)/2)/3) 验收步骤），待人眼签核
- `/gsd-complete-milestone v1.1` — Phase 2-5 全部完成、Phase 4 UAT 28/28 通过并翻为 passed；Phase 5 第二轮 13/13 计划已执行完
- `/gsd-verify-work 5` — Phase 5 阶段 UAT 待签：放映观感、WPS / Impress 兼容性（需真实 PowerPoint）
- `/gsd-execute-phase 3` — Phase 3 已于 2026-11-30 完成（6/6 计划），无需再跑
- `/gsd-execute-phase 4` — 已完成（4/4 计划、UAT 28/28、验证 passed），无需再跑

## Session

**Last session:** 2026-12-03T05:52:57.000Z
**Stopped at:** Completed 05-13-PLAN.md
**Resume file:** None

## Performance Metrics

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 02 P01 | 32min | 3 tasks | 8 files |
| Phase 02 P02 | 70min | 2 tasks | 5 files |
| Phase 02 P03 | 80min | 3 tasks | 9 files |
| Phase 2 P04 | 22min | 3 tasks | 6 files |
| Phase 02 P05 | 14min | 3 tasks | 7 files |
| Phase 03 P01 | 147min | 3 tasks | 8 files |
| Phase 03 P02 | 15min | 3 tasks | 2 files |
| Phase 03 P03 | 27min | 3 tasks | 3 files |
| Phase 03 P04 | 23min | 3 tasks | 5 files |
| Phase 04 P01 | 46min | 4 tasks | 7 files |
| Phase 04 P02 | 56min | 5 tasks | 7 files |
| Phase 04 P03 | 31min | 4 tasks | 3 files |
| Phase 04 P04 | 18min | 4 tasks | 4 files |
| Phase 05 P01 | 20 min | 3 tasks | 4 files |
| Phase 05 P05-02 | 1h 17m | 3 tasks | 7 files |
| Phase 05 P04 | 50 min | 3 tasks | 5 files |
| Phase 05 P05 | 45 min | 3 tasks | 5 files |
| Phase 05 P06 | 31 min | 3 tasks | 9 files |
| Phase 05 P08 | 28 min | 3 tasks | 8 files |
| Phase 02 P02-05 | 40 min | 2 tasks | 3 files |
| Phase 02 P06 | 51 min | 2 tasks | 1 file |
| Phase 03 P01 | 32min | 2 tasks | 10 files |
| Phase 03 P02 | 34min | 3 tasks | 4 files |
| Phase 03 P03 | 617 | 3 tasks | 9 files |
| Phase 03 P04 | 38min | 3 tasks | 9 files |
| Phase 03-xml P05 | 1h 9m | 2 tasks | 8 files |
| Phase 03 P06 | 8 min | 2 tasks | 6 files |
| Phase 05 P10 | 22 min | 3 tasks | 3 files |
| Phase 05 P11 | 52min | 3 tasks | 4 files |
| Phase 05 P12 | 63min | 4 tasks | 4 files |
| Phase 05 P13 | 29 min | 4 tasks | 11 files |

## Decisions

- [Phase 02]: 模板库用生成脚本产出 + --check 逐字节幂等闸门：src/animations/*.ts 由 scripts/gen-animation-templates.cjs 说了算，人不手改。
- [Phase 02]: 抽取器用手写偏移扫描器而不是 XML 解析器（样本单行、无 CDATA/注释/p14:），避免引入 htmlparser2 这类 HTML 语义的依赖。
- [Phase 02]: 占位符化只改属性值不动属性顺序与写法，于是「逐字节可还原」可用通用属性级还原实现，测试不必复述抽取器规则。
- [Phase 02]: __DUR__ 只落在行为节点（p:anim/p:animEffect/p:animScale/p:animRot/p:animClr/p:animMotion）的 p:cBhvr/p:cTn 上，p:set 的时长保持字面值（OQ-08）。
- [Phase 02]: __DELAY__ 只替换中层与内层各一处 p:cond delay="0"，行为树里的 delay 保持原样（预设自身的时序数学）。
- [Phase 02]: 排除 entr:24:0 的理由写成断言 ⑤-b 并施加于每一条模板，抽取器与测试里都没有针对某个 presetKey 的跳过名单。
- [Phase 02]: 注册表用 Object.create(null) 构造，查找前显式拒绝 __proto__/constructor/prototype（T-02-01）。
- [Phase 02]: 未知效果名的错误信息只回显被拒的名字与全部可用名，不回显调用方参数值（T-02-04）。
- [Phase 02]: - 退场模板一律由 scripts/derive-templates.cjs 派生并经 scripts/gen-animation-templates.cjs 发射：生成器仍是唯一真相源，`--check` 逐字节比对三个生成文件且不写盘。
- 派生规则 = 内层 cTn 的 presetClass 改 exit、fill hold→remove、transition in→out、行为树反向（位移 / 缩放 / 旋转取反）、末尾追加 style.visibility→hidden 的终态 `<p:set>`（dur 字面 1，OQ-08）。
- presetKey 命名：exit:<同族基础模板的 presetID>:<递增 subtype>，同一 base 的多个变体按 EXIT_VARIANTS 表的顺序从 0 起编号（entr:10:0 → exit:10:0，与计划示例一致）。
- 样本库没有方向变体入场模板（那 30 条属于 02-03），于是派生器引入 flip / swap / scale 三个旋钮生成方向与幅度变体；旋钮只改取值，不改属性顺序与写法。
- 每条派生件带 source='derived' + sourcePresetKey，登记来源入场模板，供 Phase 5 的 COM 校验回溯（T-02-07）。
- 46 个退场效果名逐字取自 animation-format.md §4.2（D-18），逐条登记 note（与目录描述的差异）与 source（出处章节）；方向按 §5.3 / §9.1 映射。
- 确实做不到的映射（斜向支点、wheel 扇区数、lightSpeed 出射方向、bounceOut 原地收缩等）标 degraded:true 并写 degrade 文案，由 resolveEffect 在运行期推成 warning，绝不静默（D-11 / T-02-08）。
- 4 个 backOut* 记为 D-13 组合体：presetKeys = [位移模板, 弹跳模板]，不新增第三条模板体（42 条模板体 ↔ 46 个效果名）。 — 派生退场模板（42 条）与退场效果名映射（46 条）都由数据表驱动并可逐条回溯：EXIT_VARIANTS 表登记「来源入场模板 + 旋钮」，presetKey 按同族基础模板的 presetID 递增分配；任何一条映射都能顺着 sourcePresetKey 找到它的来源模板，为 Phase 5 的 COM 逐条实测留下审计路径。degraded + degrade + note 三件套让「做不到」的映射显式出声，而不是静默给出错误观感。
- [Phase 02]: 方向语义两套并存并互相印证：效果名后缀按文档 §9.2 读（水平 = 来源侧、纵向 = 移动方向、角落 = 起点角 / 支点角），注册表 direction 字段按 §5.1 记「元素移动方向」，测试里从模板几何反算向量做三方互校
- [Phase 02]: fade 家族纵向绑定按计划 OQ-12 定为 entr:42:1 = fadeInUp（#ppt_y+.1 → #ppt_y，起点在下、元素上移）、entr:42:2 = fadeInDown（#ppt_y-.1 → #ppt_y 纵向镜像）；水平同理 entr:40:1 = fadeInLeft、entr:40:2 = fadeInRight
- [Phase 02]: 方向落位的唯一证据是模板正文的 #ppt_x / #ppt_y from→to 相对偏移：测试从模板反算实际移动向量，与效果名后缀、条目 direction 三方比对，不做字符串拼接猜来源侧
- [Phase 02]: 8 个 …Big 长距变体用样本自身的相对因子写法（#ppt_x-2 / #ppt_x+2 / #ppt_y+2 / #ppt_y-2），不写固定像素；条目 note 明说这是对文档固定 2000px 的相对化近似，match 记 approx
- [Phase 02]: 新 presetKey 走工程命名 class:<同族基础模板 presetID>:<该 base 既有最大 subtype+1 起递增>（例 entr:40:1）；不是官方 PowerPoint presetKey，待 Phase 5 COM 实测
- [Phase 02]: flipInX / flipInY 用「旋转 ±90° + 单轴压扁到 2%」近似 3D 翻转（库内不生成 p:scene3d / p:sp3d），match=approx + degraded=true + degrade 文案 + 运行期 warning，绝不静默（D-11）
- [Phase 02]: fxPeek 写成独立模板（平移 + 打开裁剪窗口的近似），不降级复用 fxWipeIn；样本无同族件故取新工程 presetID 60
- [Phase 02]: fx 家族的角度与方向一律走 D-20 参数变量（directionEncoding=params + paramsRules），不因方向再派生新模板（D-10）
- [Phase 02]: lightSpeed 镜像变体按文档 §4.1 / §9.2 判为 lightSpeedInRight（样本 entr:34:0 起点在负 ppt_x 侧 ⇒ 元素右移 ⇒ 它本身就是 lightSpeedInLeft）；计划第 247 行的表述以验收口径「名字后缀必须与实际移动向量一致」为准
- [Phase 02]: 手写模板一律以「样本原始形态」交付，由生成器统一占位符化后过共享断言：派生件与手写件在断言面上与样本件完全同权，不放宽任何一条 D-03 不变量
- [Phase 02]: 117 条映射全部带 source（animation-format.md §4.x，D-18）与 note；「117 个效果名 ↔ 模板」本身是推导结论（文档里 preset / presetKey / entr: 出现 0 次），留待 Phase 5 COM 实测。
- [Phase 02]: 方向落地由 DIRECTION_LANDINGS 查表：方向 key 家族落到具体效果名（fadeIn+right→fadeInLeft 等 8 个家族），fx 家族落到 --ppt-reveal-pos / --ppt-strip-angle / --ppt-motion-* / --ppt-peek-* / --ppt-wipe-*；方向不改模板体、不引第七个占位符（D-09），解析器只做转发。
- [Phase 02]: fxWipeIn / fxWipeOut 强制写法 B：给 direction key 直接抛错，方向只能由 --ppt-wipe-* 参数表达（§5.2「两种写法只能选一种」，§8 第⑧项）。
- [Phase 02]: directionEncoding 三值化（key / params / none）：none 让「不声明方向」成为显式事实，注意力 12 条据此显式拒绝方向（§4.3），不再靠 undefined 隐式判断。
- [Phase 02]: 参数校验先形状后白名单后区间：未知键、非字符串、非法字符、形状不符、非有限数、越界各自抛错，错误文案统一 ERROR: <api>() error: … 并回列全部可用取值，绝不静默降级（D-11）。
- [Phase 02]: D-21 阶段边界写进 resolveEffect 文档注释：Phase 2 只承担 §8 的 ①（目录内且大小写敏感）②（type 与家族一致）⑦（参数键与字符串值）⑧（方向只写一种）；③elId ④id 唯一 ⑤时长≥1 ⑥delay≥0 ⑦触发/缓动/填充值属 Phase 3/4，不假装覆盖。
- [Phase 02]: MANIFEST.json 由注册表与四个模板模块在进程内推导生成（loadTsModule 转译 .ts，不依赖构建）；生成脚本留在仓库外，仓库只入库产物，--check 模式可字节复算，产物与 registry.ts 永远同源。
- [Phase 05]: Phase 3 的 ROADMAP 勾选取 git log 里有据的最后收口日期 2026-11-17（`369040d0` 03-04 收口 + `246c55f6` phase-03 验证报告），不取 `05-06-SUMMARY.md:128` 的 2026-11-19 —— 后者无提交支撑。
- [Phase 05]: 册级 `skipped` 的判定是「每一页都 skipped」，不是「有任意一页 skipped」；部分页未校验时用 summary 的「其中 K 页已跳过校验」如实标注，不让「部分未校验」读成「整册都在跑」。
- [Phase 05]: 「未执行任何规则」写在 summary 而不是 `skipReason`：两种跳过原因（关闸门 / 无 `<p:timing>`）复用同一句，`skipReason` 只描述原因，不重复措辞。
- [Phase 05]: 渲染 / 配置失败一律转成报告里的 `errors` 项（复用已有 `AnimationValidationViolation`，不新增公共类型），只在写盘出口抛，前缀 `ERROR: write() error: ` + 页码 + 剥掉引擎内部前缀后的原因。
- [Phase 05]: demo 基线数字只有一个来源：新建共享 CJS 模块 demos/node/demo_animation_baseline.cjs，EFFECT_COUNT 由 listEffects().length 自己算出；ESM demo 与 CJS 测试都从它读（CJS 是唯一交集），两边各自算出的结果必须相等（05-09）
- [Phase 05]: 「原生时长」只认库内模板记录的 chainLength === 0（零链 ⇒ 1ms，其余 500ms）—— 不读 MANIFEST.json（审计快照）、不读 defaultDuration（整链总长）、不建效果名例外名单；零链只接受 1ms 是引擎的正确行为，demo 迁就引擎、引擎零改动（05-09）
- [Phase 05]: demo 失败即停：打印固定前缀 DEMO-GENERATE-FAIL + 非零退出，且退出发生在 await pptx.writeFile() 之前 ⇒ 失败时磁盘上不产生演示 deck；失败注入走 demo 的测试专用环境变量通道 DEMO_INJECT_FAIL_EFFECT（走真实失败分支，不复制 demo 副本）（05-09）
- [Phase 05]: 回归断言的 stdout 期望串必须按被测程序真实打印的行形拼出（demo 打印的是「页数：108（基线 5 + 103 = 108）」这种算式，不是「（基线 108）」简写）—— 形状写错 ⇒ indexOf 恒 -1 ⇒ 断言永远红、什么也证明不了（05-09 / T-5-45）
- [Phase 02]: 清单的 easing 从模板 XML 的 accel/decel 推导（OOXML 十万分比 ÷100000 落到 0–1），115 条模板没有 accel/decel 记 null 而不是编 0；本阶段不开放缓动覆盖（D-23），清单只如实记录样本里已有的值。
- [Phase 02]: 用 hasGrpId 替代 hasAnimBg：<p:bldP> 住在 slide 级 <p:bldLst>、在 82 个 <p:par> 之外，且 grpId 已占位符化成 __GRPID__，库内数据还原不出「有没有 animBg」；<p:bldLst> 的再生留给 Phase 3。
- [Phase 02]: 公开类型双写只守「五个动画名两处都在 + 两侧都没有 addAnimation（D-16）」，不做整文件 diff（两文件本就有历史差异）；registry.ts 仍是唯一权威，src/animations/index.ts 是零逻辑 barrel（D-15）。
- [Phase 02]: tests/run-all.cjs 用 spawnSync(stdio:'inherit') 逐文件跑并聚合退出码，status===null（被信号杀掉）计为 1，绝不吞失败；头注释写明 npm test 依赖 npm run build（tests/custom-id.test.cjs 装载 dist/pptxgen.cjs.js，而 dist/ 被 gitignore）。
- [Phase 02]: 02-06：三份规划文档与库内产物同源 —— 117 个效果名 / 82 个容器 / 81 条入库样本 / 87 条新写 / 168 条总数（**历史口径，已作废**；现行 103 条 / 104 页）；02-VALIDATION 收口为 validated + nyquist_compliant + wave_0_complete，签核可 grep
- [Phase 03]: D3-24 收窄：扫描侧只匹配非空字符串 options.id —— 图片路径恒定写入 id: opt.id || ''，把 '' 当有效 ID 会让任意一张没有自定义 ID 的图片命中；调用方把 '' 作为 elId 传入时仍按无效 ID 抛错。
- [Phase 03]: 空配置 / effect 与 presetKey 双给 / 两者都不给，三种意图不明确的情况一律抛错，不返回空壳 <p:timing>（与 TPL-06「不静默」同精神）。
- [Phase 03]: 节点定位规则：唯一带 presetID= 的那个最内层 <p:cTn>，定位方式是找 presetID= 所在的那一段，绝不用「第一个 cTn」（外层 cTn 在最前面）。
- [Phase 03]: token 级替换、不注入属性：没有 __GRPID__ 的模板不会被塞进 grpId、没有 __DUR__ 的模板不会被塞进 dur，替换后不允许残留任何 __。
- [Phase 03]: __DELAY__ 按位置替换：以 presetID= 出现位置为界，之前的（中层 par）替换成 0，之后的（最内层行为 par）替换成配置的 delay（D3-14，总延迟 = 配置值，不做 2×）。
- [Phase 03]: 注册表的错误不重写：未知效果名 / 未知 presetKey 由注册表自己抛，引擎不 catch、不改写前缀（调用方看到的是 ERROR: resolveEffect() error:）。
- [Phase 03]: 公开形态定为 slide.genXmlAnimation(elId, config)（D3-01），返回 XML 字符串；降级 / 警告落到 slide 实例，由 getAnimationWarnings() 取出（D3-22）。
- [Phase 03]: 引擎只做 token 级替换、不重建任何 <p:cTn>：模板自带的 accel / decel / nodePh 属性必须原样保留（D3-17 / T-03-17）。
- [Phase 03]: fill 本计划不动：模板里 presetID= 那个 cTn 的 fill="hold" 原样保留，D3-13 的推导与覆写放在 03-04。
- [Phase 03]: 一个效果 → 若干段 par（共用同一个 grpId）+ 一条 <p:bldP>：combo 效果不被悄悄截断成第一段（D3-23 口径），03-02 补这条路径的断言。
- [Phase 03]: D3-08 落地：引擎只有「一次收全部」一个入口 —— 配置数组按顺序拼成一棵 <p:timing>，不导出任何 append / 增量构建器；断言里显式检查导出名里没有 append 式函数
- [Phase 03]: GEN-01 原子性落地为 Pattern A（validate-first-then-produce）：prepareEffects 先把全部效果解析成 PreparedEffect[]，任一效果解析失败整次抛错；解析全部通过后才开始渲染，因此不存在半棵 timing
- [Phase 03]: D3-06 落地：id 计数器收敛成调用内部的 IdCounter（{ next: 3 }），随参数传给 renderEffectSegments；不跨调用续接 —— 第二次调用 id 从头再来（单测固定）
- [Phase 03]: 取号顺序固定为「效果顺序 → 段顺序 → 模板内 __ID__ 出现顺序」；一个模板消耗几个 id 由它自己 __ID__ 的出现次数决定，不按模板类型猜个数（entr:10:0 消耗 5 个）
- [Phase 03]: D3-07 / GEN-05 落地：<p:bldP> 按效果计数 —— 每个效果恰好一条，属性顺序固定 spid → grpId → animBg="1"；combo 展开成两段 par 也只有一条
- [Phase 03]: grpId 在 prepareEffects 阶段按效果下标分配（0 起递增），与渲染解耦；模板里没有 __GRPID__ 的（emph:1:2 / emph:7:2）不注入 grpId 属性，但照样占用一个 grpId 编号并写进 <p:bldLst>
- [Phase 03]: D3-19 / D3-23 落地：combo 效果按 presetKey 顺序展开成若干段平级 par（顺序与 presetKeys 一致），各段共用同一个 grpId；每段各自连续取 id 号
- [Phase 03]: D3-17 守住：展开后的每一段 par 都来自模板原文，引擎只做 token 级替换，不重建任何 <p:cTn>
- [Phase 03]: D3-09 落地：嵌套的 with / after 效果只保留含 presetID= 的最内层行为 par —— 外层 cond delay="indefinite" 与中层 cond delay="0" 整段丢弃、不进 XML
- [Phase 03]: D3-06 细化：id 只对保留下来的节点分配 —— 嵌套效果只消耗它 inner 层的 __ID__（数量由模板自己决定，entr:10:0 是 3 个、exit:10:0 是 4 个，不是固定 3 个），被丢弃的 outer / middle 不占号；组拥有者仍消耗整份 5 个
- [Phase 03]: D3-11 落地：「前一个效果」= 配置数组前一个；meantime / auto 链式向上找最近的 click 组拥有者（不是最近的任意效果）；嵌套片段与其内层 par 平级、排在其后
- [Phase 03]: D3-12 落地：首个 meantime 按 click 渲染（kind 归一成 click、nodeType 落成 clickEffect）；只有首个 auto 才抛错，且在解析阶段就抛（早于目标解析），不产出任何 XML
- [Phase 03]: D3-10 守住：三种触发只靠 nodeType 区分，不发明 evt 条件；nodeType 只写在带 presetID= 的那个 cTn 上，外层 / 中层 cTn 一律不带
- [Phase 03]: 归属只由 planTriggerTree 决定（T-03-13）：引擎不重复推断「上一个效果是谁」，只消费触发树的形状；改归属规则只改一处
- [Phase 03]: 嵌套片段挂在组拥有者「最后一段模板」的中层 childTnLst —— 取号顺序 = 文档顺序，cTn@id 在整棵 timing 里天然单调递增；挂第一段会打乱文档顺序与 id 顺序的一致性
- [Phase 03]: splitParLayers 额外返回 ranges（各段在原文里的 start / end）：三层是嵌套的原文切片、拼接不等于原文，用 ranges 表达可复原关系（outer === 原文全文）
- [Phase 03]: 配对扫描判定闭合标签按第二个字符判断（token.charAt(1) === '/'），不能按首字符 '/' —— token 形如 </p:par> 时首字符是 '<'（03-03 实踩并修正）
- [Phase 03]: D3-13 落地：fill 的最终取值 = 显式 config.fill 优先，否则按家族推导（out / path ⇒ hold，in / attention ⇒ remove），并在带 presetID= 那个 cTn 的**开始标签**上定点覆写；模板本就没有 fill= 时不注入，子节点的 fill="hold" 一律保留 —— **注（05-05 / D-89）**：渲染期推导口径未变（四个家族都推 hold）；变的是模板本体：退场模板不再预置 fill="remove"，改由来源模板原样保留。
- [Phase 04]: `config.type` 退化为「容忍但不生效」的标签 —— 库内三处透传点（registry.resolveEffect / engine.resolveEffectConfig / gen-xml.resolveAnimationContextEffect）全部拆除，只退役**抛错站点**、保留 E-ANIM-103 / E-ANIM-107 的错误码定义与守卫期望表（错误契约零 churn）。
- [Phase 04]: 守卫顺序从 type → direction → params 收口为 direction → params；退役 type 后第一个抛的是 direction，属行为事实而非断言放宽。
- [Phase 04]: 写盘期只读「渲染必需」的配置面 —— `readAnimationDirection` 整函数删除（连同两个死码 import type），退役键不再有读取路径；`buildAnimationValidationContext` 的整页 ctx 退化兜底保留（对真解析失败仍正确），只切断「退役键伪造解析失败」这条假阳性。
- [Phase 04]: 公开类型注释可以改口径、字段不许在文档轮里消失；两份镜像（`src/core-interfaces.ts` / `types/index.d.ts`）必须同一次提交改完，靠双写断言（missingInSrc / missingInDts / apiLeaks / fieldsDiffer）兜底「只改一侧」。
- [Phase 04]: 上游 `animations[]` 六字段（id / elId / effect / type / duration / trigger）原样喂进 `addAnimation`：字段一个不剥、effect 一个不改写，断言直接比对 `config.effect`；跨家族的 `type` 也不抛错（族恒由 `presetClass` 换算）。
- [Phase 04]: 非空洞回归用「回滚 / 变异 → 具名 FAIL → 恢复」证明：断言必须同时覆盖收集区条数与写盘结构 / 属性 / 族 / id，并带一条对照灵敏度断言（两次产物确实不同字节），否则「逐字节相同」会拿两串天生相同的文本自证。
- [Phase 03]: D3-16 落地：duration 必填且必须是 ≥ 1 的整数毫秒值，缺失时报错并给出该模板的默认时长建议（duration 必填；fadeIn 默认可用 500ms。），不静默套默认值
- [Phase 03]: D3-18 落地：type 与家族一致 —— 效果名入口由注册表 resolveEffect 校验，presetKey 入口由引擎用 PRESET_CLASS_TO_TYPE[presetClass] 比对，不符即抛「type 与 presetKey 的家族不符」
- [Phase 03]: D3-20 落地：效果名入口与 presetKey 入口走同一条校验与渲染路径，同一效果的 XML 逐字符相同（单测固定）
- [Phase 03]: 家族映射只有一份：TYPE_TO_PRESET_CLASS / PRESET_CLASS_TO_TYPE 定义在 engine.ts 并从 barrel 导出，tests/animation-registry.test.cjs 删掉本地定义表改为 import；presetKey 入口的家族由 presetClass 反推
- [Phase 03]: presetKey 入口的 params 白名单由注册表推导：命中该 presetKey 的效果名的 paramsRules 之并集（无效果名命中时退回 D20_PARAMS_RULES 全库键之并集），引擎只调 listParamsKeysForPresetKey / validateParamsForPresetKey，不另抄键清单
- [Phase 03]: 校验集中在一处：duration / delay / type / easing / params 统一由 validateAnimationConfig 校验，resolveDuration / resolveDelay 退化成取值器（同一件事不判两遍）
- [Phase 03]: 错误契约前缀统一成引擎的：presetKey 入口的 params 校验失败时报 ERROR: genXmlAnimation() error:，注册表的原因文本逐字保留（注册表文案本身未被改写）
- [Phase 03]: 未知顶层键一律容忍：不报错、不透传，只在配置面上被忽略（id / groupId / extensions / originalEffect 等）
- [Phase 03]: ASSUMPTION（未验证）：fill 的推导与真实 PowerPoint 产物相反（样本 52/52 入场用 fill="hold"，42 条退场用 fill="remove"），本计划按 D3-13 实现，差异登记为 Phase 5 的 COM 实测项 —— 若实测相反，只改 deriveFillForEffect 的分支 —— **已由 05-05（D-89）澄清**：那 42 条退场模板是本仓派生的推导件（不是 PowerPoint 样本，样本只覆盖入场 52 + 强调 30）；「remove = 丢弃终态」与退场语义相悖，故派生器不再改写 fill，渲染期按家族推 hold。
- [Phase 05]: 校验器的模板库查询放在 registry.ts（getEffectByPreset），校验器只依赖 registry 加自带扫描器 —— 依赖面收窄到 D-03 允许的范围，也不依赖引擎
- [Phase 05]: 查表用 Set 快照而不是 Object.hasOwn —— 本仓库 tsconfig 的 lib 只到 es2015 / es2017.object，Object.hasOwn 编译不过（TS2550）
- [Phase 05]: 组合体判定取「模板正文里带 presetID 的行为节点 >= 2」或「命中组合体效果名的成员模板」两条线索的或 —— 组合体的两段来自两张模板
- [Phase 05]: expectedDuration 取最深层全部 cTn 的 delay+dur 最大值 —— p:set 的辅助 cTn(dur=1) 与 p:animEffect 的 cTn(dur=500) 同深度，只取第一个会把 500 读成 1
- [Phase 05]: 页面 XML 解析失败落成 R1 的 fail（fail-closed），其余规则 na —— 绝不把「解析不了」报成 pass 或静默跳过
- [Phase 05]: 写盘闸门落在 makeXmlSlide()，错误前缀固定为 ERROR: write() error: — makeXmlSlide 是 write / writeFile / stream 三条写盘路径的唯一汇合点（PROJECT.md 硬规则）；写盘接口就叫 write()，沿用既有错误契约可以与引擎的 ERROR: addAnimation() error: 区分开。
- [Phase 05]: 渲染与校验分离：页面 XML 只由 renderSlideXml() 拼一次 — 页级入口 slide.validateAnimations() 与写盘入口共用同一份渲染结果，两处结论不可能不一致（D-15）。
- [Phase 05]: 四个公开动画校验类型照运行时产物收紧（trigger 可空、targetSpid 为 string|null） — 05-01 内核 buildEffects() 产出的 trigger 可能是 null、targetSpid 是字符串 spid；照抄计划字面量会让公开类型撒谎并在 slide.ts 里逼出一次不安全强转。
- [Phase 05]: 关闭校验开关时规则状态一律写 na，skipReason 与警告都写明「已跳过」 — 计划禁止把「没有适用数据」报成 pass —— 「没查」与「查过且通过」必须可区分（T-5-03 的缓解口径）。
- [Phase 05]: 校验上下文按每条动画配置经注册表解析，解析不了的条目只告警不抛错，组合体按 2 段计 — 校验器永不抛错（沿用 05-01 的 D-01 / D-04）；组合体 2 段与内核的展开口径一致，否则正常的 combo 会被误判成段数不符。
- [Phase 05]: 加速/减速机读性按效果判定：combo 与 zoomIn 模板自带 PowerPoint 原生曲线（实测 accel 1 / 0.5，与配置无关），第 8/9/11/12 页关闭 accelerateMachineVerifiable 并转人工 UAT
- [Phase 05]: repeatCount 实测口径为 N（XML 写 N*1000，COM 读回 N），expected.json 保留 [N, N*1000] 双候选，口径待 05-05/05-06 正式收敛
- [Phase 05]: D-89 落地在派生层：scripts/derive-templates.cjs 不再把来源模板的 fill 改写成 remove（42 条退出模板逐条 fill="hold"），生成物只由 npm run gen:animations 产出、--check 逐字节幂等（D-35 不破例）。
- [Phase 05]: 库容断言的真相源放进生成器导出（LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL），测试不再抄第二份数字（D-19）。
- [Phase 05]: 效果名分族期望取 .planning/PROJECT.md:124（入场 58 / 退场 46 / 强调 12 / 路径 1），不取 listEffects() 自身长度 —— 拿被测系统自己的输出当期望等于自证。
- [Phase 05]: 回归非空洞用「检测器返回错误码 + 内存副本注入」：少一条模板 / 触发结构写错 / 编号重复三条反例都断言对应错误码出现，不写仓内文件、不改生成器。
- [Phase 05]: 门控原则落地（D5-13）：只依赖仓内夹具的断言段一律进 npm test 常态，只依赖外部环境的才门控 —— 审计测试的组 1 / 组 2 之二 / 组 4 与验证测试的 42 页语料段全部无条件执行（`ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 两个环境变量从代码里彻底删掉）；唯一保留门控的是 COM 套件（`PPTX_TEST_COM_RUN` / `PPTX_TEST_COM_REQUIRED` 语义一字未动）。摘门控只改「哪一段什么时候跑」：42 页语料段的规则分布与既有断言条数一字未改（审计 31 → 53 项、验证 209 → 806 项）。
- [Phase 05]: 零链「按能力取时长」的回归断言落 tests/animation-validation.test.cjs（不新开测试文件，D5-12）：零链模板从四张模板表按 `chainLength === 0` 读出（不写死效果名、不读 MANIFEST.json），断言「非 1ms duration ⇒ 报错且点名该效果」与「1ms duration ⇒ 通过」两侧；引擎零改动（D5-10），零链只接受 1ms 是正确行为。
- [Phase 05]: D-89 之后 prepareEffects 的 prepared 黄金指纹重基线（渲染 xml 指纹逐字节未变 —— 本体修好、渲染兜底没被绕过）。
- [Phase 05]: 基线断言写进 demo 脚本而非文档：页数 === 122、效果总数 === 134，模板漂移即非零退出（D-36 / D-37）—— **该口径已作废**：现行基线由共享基线模块 `demos/node/demo_animation_baseline.cjs` 导出（页数 === 108、效果总数 === 111），demo 与 CJS 测试都从它读（D5-03 / D5-09）
- [Phase 05]: 只改被推翻的那一条规则：PROJECT.md 仅动 grpId 硬规则两处（:190 / :152），历史原文与 :64 需求行、:106 决策表行全部保留（D-91 / T-5-12）
- [Phase 05]: 回写一律新增 Phase 5 实测修订小节、不改写旧口径原文；旧 121/132 与 82 行为/80 条 bldP 明确作废（D-85 / D-86 / D-87）
- [Phase 05]: 机器判不了的项一律留 UAT：放映观感、加减速节奏、行为级 autoRev 倒放、WPS / Impress 兼容性（D-88）
- [Phase 05]: VLD-01 / VLD-02 / VLD-03 在 05-06 标记完成：这三个 ID 到本计划才同时 ready（05-04 刻意不动）
- [Phase 05]: 05-07 之后库内 **103 条**模板全部带 `grpId="__GRPID__"`（首轮记的是 168 条，**历史口径，已作废**）⇒ 用到强调模板的页面会产出 `<p:bldP animBg="1"/>`，与真实语料（42 页 / 0 条 bldP）形态不同；差异与强调族段落构建观感留人工 UAT，R2 判据一字未动（05-07）
- [Phase 05]: 生成物只由 `npm run gen:animations` 产出、`gen:animations:check` 逐字节幂等兜底；`src/animations/MANIFEST.json` 是一次性导出产物、仓内无生成入口，其 `hasGrpId` 需随生成结果手工同步（05-07）
- [Phase 02]: hasGrpId 只记语料事实：extractTemplates 里改为 const hasGrpId = meta.hasGrpId，注入动作不再参与该布尔值；两条互斥 throw 把「95 条语料自带 + 8 条注入」锁死，名单与语料事实对不上时报出键名（02-05 / GAP-2 / T-02-44）
- [Phase 02]: 守卫生效范围 = 它实际读取的那一层：注入守卫（injectGrpIdPlaceholder）只看匹配到的内层 p:cTn 开标签，断言守卫（assertTemplate）只看内层 p:cTn 的属性表，整段 frag.indexOf 判定全部删除（02-05 / T-02-46）
- [Phase 02]: MANIFEST 不新增来源字段（守 D-08）：grpId 来源由「key 是否在 GRP_ID_INJECTION_KEYS 里」推导，说明写进 notes 恰好一条；probeManifestShapeAndOrder 把推导关系锁成三组断言（02-05 / T-02-45）
- [Phase 02]: 负例固定构造 + fail closed：三个负例用库内真实模板的变体（entrance_fly_top / entrance_bounce）造夹具，3/3 被拒才打印 OK 行；生成器不导出 8 键清单时断言立即报错而不是静默跳过（02-05 / T-02-47 / AR-02-07）
- [Phase 02]: 02-06: 计数一律从真相源推导（D-07）—— byte-equal 期望 = slices 总数 − GRP_ID_INJECTION_KEYS.length，injection-only 期望 = 清单长度，注入记录数 = 清单长度，语料原生记录数 = MANIFEST 总数 − 清单长度；compare-wps-corpus.cjs 不新增 95/96/104 字面期望。
- [Phase 02]: 02-06: 8 键注入白名单只有一处拼写 —— 常量只住在 scripts/gen-animation-templates.cjs，compare 透过 module.exports 读取并在非 8 键数组时 fail closed，src/ 与 scripts/ 不再有第二份清单。
- [Phase 02]: 02-06: MANIFEST 的 record.hasGrpId 视为待验证事实而非真相 —— compare 逐切片从语料重新推导（含 grpId=__GRPID__ 即为 true）后与 MANIFEST 比对，且注入/语料两类记录的计数与 D-08 十字段字段集在比较器侧交叉断言，不新增来源字段。
- [Phase 02]: 02-06: 闸门自检夹具全部从本次真实数据派生且构造不出来即 fail closed —— probeLibraryGateNegatives() 的 4 个反例（单字节改写 / 注入键缺占位符 / 非注入键多出占位符 / 占位符搬到中层 cTn）必须全部被拒；被跳过的自检等于没有自检。
- [Phase 03]: 链长一律取跨度口径 max(该段 delay + 该段 dur)：OQ-01 的「各段 dur 求和」读法作废（entrance_bounce 2000 vs 4994、emphasis_teeter 700 vs 630）
- [Phase 03]: defaultDuration 与 chainLength 并存互不覆盖：D3-26 锁定的 1822 / 560 / 1 是权威默认时长，其余 100 条等于自己的 chainLength
- [Phase 03]: 单段模板保留标量 __DUR__（引擎既有替换面不变形），多段模板用 __DUR_n__；段起始延时写 __DELAY_n__，且只在写了字面 <p:cond delay> 的段上出现
- [Phase 03]: 隐藏时刻占位符只落在「把形状置为 hidden 的那一条 <p:set>」上（24 条退场模板各一处，入场零处），该块其余属性逐字保留
- [Phase 03]: 守卫脚本从语料原文独立重算链段与跨度来对账，不复用生成器的采集实现（求和口径的实现必红）
- [Phase 03]: D_min 的下界按「链终点段 newDur ≥ 1ms」判定并在任何除法结果落到输出之前抛错：契约在数学上无解时必须拒绝，而不是返回跨度 ≠ 用户 duration 的 XML
- [Phase 03]: 缩放结果（scaleByEffect）与扩展参数（behaviorByEffect）一样挂在 WeakMap 上，不进 PreparedEffect —— 04-01 的 sha256 黄金指纹钉死了序列化形态
- [Phase 03]: renderTimingEnvelope 的第三参数默认 false，与 buildPageAnimationTiming 的默认一致 —— 「缺省即不输出 <p:bldLst>」这条口径不会被内层函数的默认值绕过
- [Phase 03]: 「缺省即不校验」的理由文本由 AnimationValidationRuleResult 新增的可选 note 字段承载 —— 纯增量，只在 status === 'na' 时给，不改其它规则的判定
- [Phase 03]: isCombo 按「命中实例键数 > 1」判定（D3-39），不再数行为节点
- [Phase 03]: validateParams 只保留空对象放行，删除整套参数白名单机制，任何透传式放行路径都不得残留
- [Phase 03]: easing 数值对象走 applyBehaviorAttributes 既有落点，PreparedEffect/AnimationBuildResult.easing 类型同步改为 { accel?, decel? }
- [Phase 03]: types/index.d.ts 文件头去掉 Field-for-field mirror，改为「字段是 registry.ts 同名接口的子集」
- [Phase 03]: 隐藏时刻按 delay + 渲染后链长 - 1 断言（499/2999），不再断言 __ENDDELAY__
- [Phase 03]: 整链跨度断言排除 visibility set；getEffectByPreset 按 presetClass+presetId 归组
- [Phase 03]: 空 params={} 逐字节等价；任何非空 params 键 E-ANIM-105；easing 只接受数值 accel/decel
- [Phase 03-xml]: 库容与语料数引用生成器导出常量（LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL / EXPECTED_CORPUS_PAGES），测试不重抄数字
- [Phase 03-xml]: 回归套件改为检测器 + 内存注入结构；写入门禁迁到 animation-validation，由 03-06 收口
- [Phase 03-xml]: validateAnimationConfig 在渲染前拒绝 direction，退役面不得静默忽略（D3-38）
- [Phase 03]: 两个 Phase 5 套件显式 SKIP 并 exit 0（断言体与 EXPECTED_SAMPLE_COUNT 保留），Phase 5 重新校准后恢复
- [Phase 03]: COM fixture 缓动只走 accelerate/decelerate 的 0–1 分数面，不用 CSS 字符串也不用 easing 千分比面
- [Phase 03]: 组合体退役：页 8/12/13 的 segments:2 拆成单段，expected.json 三页 effectCount 2→1、总效果 19→16
- [Phase 03]: PPTX_TEST_COM_RUN 未设即确定性 SKIP，短路点在 probeCom() 之前，主验收门不依赖本机 Office
- [Phase 05]: WR-01 用错误来源标记分流（动画渲染路径抛出的错误带可判别标记），catch 保留原位不挪动 —— buildSlideValidationReport() 只做校验不渲染，挪过去接不到任何动画错误
- [Phase 05]: WR-02 的 skipped 与 ok 是两个独立维度：skipped 回答「有没有执行规则」，ok 回答「有没有渲染失败」；册级 summary 的跳过分支也带渲染错误计数
- [Phase 05]: WR-03 的修法是改正注释 + 断言退役，不是恢复方向落地（方向面已在 Phase 4 物理退役）；三条退役断言钉行为不钉注释
- [Phase 05]: 公开类型双写保持原样（src/core-interfaces.ts 与 types/index.d.ts 逐字一致），本轮不改语义注释
- [Phase 05]: 两条 eslint 存量债本轮明确不修（属另一个计划；Object.hasOwn 一族与仓库 tsconfig 的 lib 冲突，属架构级决定），计数更新为实测值 58 problems / 17 errors / 41 warnings
- [Phase 05]: D5-16：族判定改由 harness 自己解被测 pptx 读 slideN.xml 的 presetClass，EffectType 数值区间启发式整条退役（05-12 实测落地）
- [Phase 05]: D5-15：accel/decel 期望值按 COM 实测重生（行为级 cBhvr 层读回 0、效果级 path_right 读回 0.5），cBhvr 层的项标机器不可验证转人工 UAT，引擎零改动（05-12 实测落地）
- [Phase 05]: D5-14：--full 的页数/效果数改读 demos/node/demo_animation_baseline.cjs，triggerType 分布改由产物 XML 与 COM 两侧统计比对（05-12 实测落地）
- [Phase 05]: D5-13：COM 套件的环境门控语义不变 —— 不设 PPTX_TEST_COM_RUN ⇒ SKIPPED + 退出码 0，REQUIRED=1 且 COM 不可用 ⇒ 失败（05-12 已复核，代码未动）
