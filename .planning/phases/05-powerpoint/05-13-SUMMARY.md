---
phase: 05-powerpoint
plan: 13
type: execute
wave: 12
depends_on:
  - 05-12
status: complete
started: 2026-12-03T05:24:18Z
completed: 2026-12-03T05:52:57Z
requirements_completed:
  - VLD-01
  - VLD-02
  - VLD-03
subsystems:
  - planning-docs
  - verification
tags:
  - baseline-refresh
  - uat-rejudgement
  - docs-only
key-files:
  - .planning/PROJECT.md
  - .planning/ROADMAP.md
  - .planning/REQUIREMENTS.md
  - .planning/STATE.md
  - .planning/phases/03-xml/03-UAT.md
  - .planning/phases/03-xml/03-VERIFICATION.md
  - .planning/phases/04-api/04-VERIFICATION.md
  - .planning/phases/05-powerpoint/05-VERIFICATION.md
  - .planning/phases/05-powerpoint/05-VALIDATION.md
  - .planning/phases/05-powerpoint/05-CONTEXT.md
  - .planning/phases/05-powerpoint/deferred-items.md
patterns:
  - 库容口径只从 scripts/gen-animation-templates.cjs 的导出常量取（103 条 / entr 56 / emph 22 / exit 24 / path 1）
  - demo 基线只从共享模块 demos/node/demo_animation_baseline.cjs 取（108 页 / 111 效果）
  - 外部文档口径（animation-format.md 的 117 个效果名）保留出处、明确不作回归基准
  - 历史记录保留原文 + 行内标「已作废」，不改写
  - 人工 UAT 项只登记 + 给 1)/2)/3) 编号步骤，不写「已通过」
affects: [05-VERIFICATION, 05-VALIDATION, 03-UAT, deferred-items]
provides:
  - 四份活规划文档的现行库容 / demo 基线口径
  - 9 项 Phase 3 pending UAT 的逐条归属
  - 6 条带验收步骤的人工 UAT 登记
---

# Phase 05 Plan 13: 静态校验、PowerPoint 实测与回归测试 — 规划文档基线刷新、Phase 3 九项 UAT 重判定与人工 UAT 登记 Summary

**把作废的库容 / demo 基线刷成当前事实（103 条模板 / 103 个实例键 / 104 页语料 / 108 页 / 111 效果），给 Phase 3 的 9 项 pending UAT 逐条定归属，并把 6 条真需要人眼的项登记成带编号验收步骤的人工 UAT —— 本轮零运行时代码改动。**

## Performance

- **Duration:** 29 min
- **Started:** 2026-12-03T05:24:18Z
- **Completed:** 2026-12-03T05:52:57Z
- **Tasks:** 4
- **Files modified:** 11

## Accomplishments

- **四份活规划文档的库容与 demo 基线刷成当前事实**：PROJECT.md / ROADMAP.md / REQUIREMENTS.md / STATE.md 里的「168 条模板」「122 页 / 134 效果」逐行处理 —— 要么改成现行的 103 条 / 103 个实例键 / 104 页语料与 108 页 / 111 效果，要么保留原文并在**该行本身**标「历史基线，已作废」。两条 grep 闸门从改前的 **19 处（168）+ 6 处（122/134）未豁免命中降到 0**。
- **117 的外部出处保留并逐处标注「不作回归基准」**：它是 `animation-format.md` 的效果名数，与库内 103 个实例键不是一套口径（D5-02）。VLD-03 的需求原文改成「103 个实例键全部可查」，**判定标准没有放宽**。
- **Phase 3 的 9 项 pending UAT 逐条重判定**：`result:` 字段只用四个 token —— 3 项 `machine-verified` / 4 项 `machine-verifiable` / 2 项 `retired`（第 7、9 项，组合体已退役 ⇒ N/A）；`result: [pending]` 字面出现 **0 次**，Summary 的 `pending: 0`，`[retired]` 恰好 **2 次**。每项都写明由哪个测试文件与断言兜住。
- **6 条人工 UAT 项登记成带验收步骤的清单**：05-VALIDATION.md 的 Manual-Only Verifications 表仍是 6 行 4 格，每条 Test Instructions 单元格改写成 `1)` / `2)` / `3)` 三个编号步骤（用哪份产物 / 在 PowerPoint 里做什么 / 看什么判什么）—— **保持未完成状态**，本轮不做放映级验收。
- **STATE.md 已知限制段的两条历史结论按本轮实测更正**：accel/decel 从「COM 读回限制」改成「COM **只读得出效果级 cTn 上的曲线**，cBhvr 层读回恒为 0 —— 是读回限制不是引擎缺陷」；harness 族判定从「EffectType 数值区间启发式」改成「已退役，改按产物 XML 的 `presetClass` 读族（D5-16）」。
- **Phase 5 自身的四份验证文档刷成本轮实测基线**：05-VERIFICATION.md 加「2026-12-02 第二轮刷新」段（旧基线逐个标注作废）；05-VALIDATION.md 的命令表与 Per-Task 映射按实跑值刷新（占位行换成 17 行 05-09-T1..05-13-T4）；05-CONTEXT.md 加「第二轮落地结果」段（D5-01..D5-18 逐条落点）；deferred-items.md 加「第二轮收口」段。
- **零越界**：本轮的 git diff 只含 `.planning/**` 下的 11 个文件，`src/` `tests/` `scripts/` `demos/` 一个都没出现。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · 四份活规划文档的库容与 demo 基线刷新（103 条 / 103 键 / 108 页 / 111 效果）** - `ec7ac37a` (docs)
2. **Task 2: Phase 3 的 9 项 pending UAT 逐条重判定 + 人工 UAT 登记（带验收步骤）** - `b037367d` (docs)
3. **Task 3: Phase 5 自身的验证报告与验证策略基线刷新** - `1e6721f1` (docs)
4. **Task 4: 全量回归 + 文档回写自检 + 覆盖审计** - `2f8dd8aa` (docs)

**Plan metadata:** `2f8dd8aa` (docs: complete plan)

_Note: TDD tasks may have multiple commits (test → feat → refactor)_
## 实测基线对照表（Task 1 第一步的三条命令 —— 文档里每一个数字都必须对上其中一条）

| 文档里写的数 | 取自哪条命令的哪段输出 | 实测输出（2026-12-03 实跑） |
|---|---|---|
| 库容 **103 条模板 / 103 个实例键**（entr 56 / emph 22 / exit 24 / path 1） | `node -e "const m=require('./scripts/gen-animation-templates.cjs');console.log(JSON.stringify({counts:m.LIBRARY_COUNTS,total:m.EXPECTED_LIBRARY_TOTAL,pages:m.EXPECTED_CORPUS_PAGES}))"` | `{"counts":{"entr":56,"emph":22,"exit":24,"path":1},"total":103,"pages":104}` |
| 语料 **104 页** | 同上（`EXPECTED_CORPUS_PAGES`） | `"pages":104` |
| demo 基线 **108 页 / 111 效果** | `node -e "const b=require('./demos/node/demo_animation_baseline.cjs');console.log(JSON.stringify(b))"` | `{"EFFECT_COUNT":103,"SCENARIO_PAGE_COUNT":5,"SCENARIO_EFFECT_COUNT":8,"EXPECTED_PAGE_COUNT":108,"EXPECTED_EFFECT_TOTAL":111}` |
| demo 实跑页数 / 效果数 | `node demos/node/demo_animation.js <仓外临时路径>` | 「共 108 页，0 条规则未通过，共 111 个动画效果」+「页数：108（基线 5 + 103 = 108）」+「效果总数：111（基线 103 + 8 = 111）」 |
| 注册表 **103 个实例键** | `node -e "const m=require('./src/animations/MANIFEST.json');console.log(Object.keys(m.templates).length)"` | `103` |
| **117** | 外部文档 `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` 的效果名数 —— 保留出处，**不作回归基准**（D5-02） | 不由本仓命令产出；因此不与上面任何一条同口径 |

## 覆盖审计（Task 4 第三步）

| 来源 | 条目 | 落点 | 状态 |
|---|---|---|---|
| **GOAL** | Phase 5「静态校验、PowerPoint 实测与回归测试」 | 05-09 / 05-10 / 05-11 / 05-12 / 05-13 五个计划 | COVERED |
| **REQ** | VLD-01（静态校验清单 + WR 三条 + 零链断言） | 05-10（门控退役 + 零链断言）、05-11（WR-01/02/03）、05-13 Task 2（结构面的机器化归属） | COVERED |
| **REQ** | VLD-02（COM 实测 + 族判定 + accel/decel） | 05-12（D5-15 / D5-16 / D5-14）、05-13 Task 1（STATE.md 已知限制段更正）+ Task 3（验证策略刷新） | COVERED |
| **REQ** | VLD-03（回归入 npm test + 模板库完整性 + 三种触发 + 编号唯一性） | 05-09 / 05-10、05-13 Task 1（VLD-03 表述改成「103 个实例键全部可查」，判定标准不放宽） | COVERED |
| **RESEARCH** | D5-01 库容口径全刷成 103 | 05-13 Task 1（PROJECT / ROADMAP / REQUIREMENTS / STATE 四份文档） | COVERED |
| **RESEARCH** | D5-02 117 不作回归基准 | 05-13 Task 1（四处 + 尾注） | COVERED |
| **RESEARCH** | D5-03 单一真相源 | 05-09 Task 1（共享基线模块）+ 05-13 Task 1 / Task 3（文档注明来源） | COVERED |
| **RESEARCH** | D5-04 两份语料分别标注 | 05-13 Task 3（05-VALIDATION.md） | COVERED |
| **RESEARCH** | D5-05 / D5-06 / D5-07 / D5-08 / D5-09 | 05-09 / 05-10 | COVERED |
| **RESEARCH** | D5-10 / D5-11 / D5-12（零链口径与回归断言） | 05-09 / 05-10 Task 3 | COVERED |
| **RESEARCH** | D5-13 门控原则 | 05-10 Task 1 / Task 2 | COVERED |
| **RESEARCH** | D5-14 / D5-15 / D5-16 | 05-12 Task 1..T3 | COVERED |
| **RESEARCH** | D5-17 阶段收口 + 9 项 UAT 重判 | **05-13 Task 2** | COVERED |
| **RESEARCH** | D5-18 三条 code review warning | 05-11 + 05-13 Task 3（deferred-items 收口段） | COVERED |
| **CONTEXT** | 05-CONTEXT.md「Implementation Decisions」段一字未改 | 05-13 Task 3（只追加「第二轮落地结果」段） | COVERED |
| **CONTEXT** | 05-CONTEXT.md「Specific Ideas」段（规划轮的观测事实） | 05-13 Task 3（保留原文 + 在新段里说明那些问题本轮全修掉了） | COVERED |
| **CONTEXT** | 05-RESEARCH.md § Baseline Refresh Surface B 的逐文件行号表 | 05-13 Task 1（按该表逐行改，不扩大范围） | COVERED |
| **CONTEXT** | 05-RESEARCH.md § Phase 3 的九项 pending UAT 逐条重判定 | 05-13 Task 2（直接照该表改 03-UAT.md） | COVERED |
| **CONTEXT** | 05-VALIDATION.md § 本轮可直接复用的验证命令（14 条） | 05-13 Task 3（其中 5 条已变命令的期望值更新成本轮实跑值；另新增 `--full` 一行） | COVERED |

**特别确认的四条**（计划点名）：

- VLD-01 落在 **05-10 / 05-11** ✔
- VLD-02 落在 **05-12** ✔
- VLD-03 落在 **05-09 / 05-10** ✔
- D5-17 落在**本计划 Task 2** ✔

## Files Created/Modified

- `.planning/PROJECT.md` — 库容刷成 103 条 / 103 个实例键；demo 基线刷成 108 页 / 111 效果（注明来自共享基线模块）；117 保留为外部文档口径并逐处标注不作回归基准；首轮 168 / 122 / 134 逐行标「历史基线，已作废」
- `.planning/ROADMAP.md` — Phase 5 的 SC3 改成「103 条模板 + 103 个实例键全部可查」；VLD-02 / VLD-03 的证据行刷成当前口径；Phase 2 历史段与 v1.1 补充决策段按计划处理（历史行保留原文 + 行末加括注豁免）；Progress 表与 Wave 12 勾选更新
- `.planning/REQUIREMENTS.md` — TPL-02 / TPL-05 的模板数刷成 103；VLD-03 的需求原文改成「103 个实例键全部可查」且判定标准未放宽；首段与 Out-of-Scope 的 117 保留并补说明；尾注加本轮口径修订
- `.planning/STATE.md` — 各阶段位置的基线刷成当前事实；**已知限制段的 accel/decel 与族判定两条按本轮实测更正**；新增「Phase 5 第二轮完成后的位置」记录本轮五个计划做了什么 + 实测基线；Current Position / Operator Next Steps / frontmatter 同步
- `.planning/phases/03-xml/03-UAT.md` — 9 项 pending 逐条重判定（result 只用四个 token、写明兜住它的断言）；Summary 计数按归属改写（`pending: 0`）；新增归属口径说明
- `.planning/phases/03-xml/03-VERIFICATION.md` — 新增一行「已由 Phase 5 实测修订：新口径是……」，历史内容一字未删
- `.planning/phases/04-api/04-VERIFICATION.md` — 新增一行「已由 Phase 5 实测修订：新口径是……」（accel/decel 读回限制 + 族判定退役），历史内容一字未删
- `.planning/phases/05-powerpoint/05-VERIFICATION.md` — 顶部加「2026-12-02 第二轮刷新」段：旧基线逐个标注作废、本轮实测基线带取数命令、本轮五个计划做了什么、两条被改写的口径
- `.planning/phases/05-powerpoint/05-VALIDATION.md` — Test Infrastructure 表、命令表（14 条 + 新增 `--full` 一行）、Sampling Rate（加强）、Per-Task Verification Map（占位行换成 17 行 05-09-T1..05-13-T4）全部按本轮实跑刷新
- `.planning/phases/05-powerpoint/05-CONTEXT.md` — 新增「2026-12-02 第二轮落地结果」段：D5-01..D5-18 逐条落点表 + 两条被改写口径的旧→新对照 + 首轮基线一律作废声明；Implementation Decisions 一字未改
- `.planning/phases/05-powerpoint/deferred-items.md` — 新增「2026-12-02 第二轮收口」段：WR 三条 closed（带处置结论与兜住它的断言）、两条 eslint 债 open + 实测计数；原五条登记项的原始记录一字未改
## Decisions Made

- **历史行按计划区分两种处理**：ROADMAP.md 的 v1.1 补充决策段那一行「库内模板总数 168 条」**行末加括注**（它是当时的决策记录，且同段其余条目仍属现行口径，不能整段标作废），其余历史行只加**段落级**说明 —— 与计划 action 里写的方式一致。
- **闸门豁免词必须写在那一行本身**：计划点名「闸门是逐行判的」，所以每条历史行都自带「已作废 / 历史 / D-19 / 旧口径」之一，而不是只写在同段落的别处。改前实测 19 处（168）+ 6 处（122/134）未豁免命中，改后降到 0。
- **117 在每一处当前用法的行上补「外部文档口径 / 不作回归基准」**：Task 4 的文档回写自检发现 6 处 117 仍可能被读成当前库容量（PROJECT.md 的 What This Is 与 Key Decisions 行、REQUIREMENTS.md 的 TPL-02、ROADMAP.md 的 v1.1 决策行、STATE.md 的两条决策表行）—— 逐条补齐，而不是只靠文首的一段总说明。
- **9 项 UAT 的 `manual_uat` 计数记 0**：第 1 / 4 / 5 项各拆成「机器面 + 人眼面」两半，归属记在机器面，人眼面在 05-VALIDATION.md 的 Manual-Only 段单独登记 —— 一个交付物只归一处，避免同一项在两处重复计完成度。
- **05-VALIDATION.md 的命令表把带门控的两条形态划掉而非删表**：`ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 在 05-10 已从代码里彻底删除，表里保留这两行并划掉、注明「门控已从代码里彻底删除，常态跑即等价」—— 留下「曾经有过什么门控」的脉络，同时不让它们看起来还是待办。
- **本轮不改任何运行时代码**：Task 3 只刷新文档；Task 4 的全量回归 / tsc / `gen:animations:check` 是取证，不是修复 —— 三个都已是绿的（17 files / 0 failed、exit 0、exit 0）。

## Deviations from Plan

None - plan executed exactly as written

（无自动修复项。唯一需要偏离的是**执行顺序**：计划的 Task 3 第一步要求跑 COM 实测取断言数，而 COM 套件需要真实 PowerPoint、单次约 4 分钟 —— 我把它放到后台跑（`PPTX_TEST_COM_RUN=1` 与 `--full` 各一次），实测得 **186 条断言 / 0 失败** 与 **192 条断言 / 0 失败**，写进 05-VALIDATION.md 的命令表与 05-VERIFICATION.md 的刷新段。这不改变任何交付物，只影响等待方式。）

## Issues Encountered

- **首版 03-UAT.md 的 Summary 计数写错**：我先填了 `machine_verifiable: 3`，复核时发现实际是 4 项（第 1 / 2 / 4 / 5 项都是 machine-verifiable）⇒ 改回 4。计数由 `grep -c "^result: \[machine-verifiable\]"` 复核为 3 / 4 / 2 / 0，与 Summary 一致。
- **首版 04-VERIFICATION.md 的修订行尾部多了一个 `**`**：写入时把 markdown 粗体标记多打了一次 ⇒ 单独一次编辑去掉。
- **Task 4 的自检发现 6 处 117 缺标注**：见上面的 Decisions。补齐后重新跑了两条 grep 闸门，仍是 0 未豁免命中。
- **ROADMAP.md 有一处编辑锚点没匹配上**：计划说的「L192」与实际的 VLD-02 约束行（现行 L194）不是同一行，第一次编辑因此报了 `old_string was not found`；按实际行内容重新定位后成功，没有改错行。

## User Setup Required

None - no external service configuration required.

（本轮的 6 条人工 UAT 项**不是** user setup —— 它们是**待签核的验收项**，登记在 `.planning/phases/05-powerpoint/05-VALIDATION.md` 的 Manual-Only Verifications 段，各带 `1)` / `2)` / `3)` 三个编号步骤，等 `/gsd-verify-work 5` 阶段签核时由人来做。本轮**保持它们未完成状态**，没有把任何一条写成「已通过」。）

## Next Phase Readiness

- **Phase 5 第二轮 13/13 计划已执行完** —— 05-09…05-13 的决策（D5-01..D5-18）全部有落点，验证策略与验证报告都刷成本轮实测基线。
- **下一步是 `/gsd-verify-work 5`**：阶段验证报告需要刷新；6 条人工 UAT 项在 05-VALIDATION.md 已登记带步骤，等人眼签核。
- **遗留（明确不在本计划范围）**：两条 eslint 存量债（`src/animations/registry.ts` 13 problems / 10 errors / 3 warnings；`src/gen-xml.ts` + `src/slide.ts` 45 problems / 7 errors / 38 warnings；三文件合计 58 problems / 17 errors / 41 warnings）保持 open —— 属另一个计划的范围，且 `Object.hasOwn` 一族与仓库 tsconfig 的 `lib` 冲突，需先动 tsconfig（架构级决定）。
- **阶段 UAT 待办**：放映观感、WPS / Impress 兼容性、accel-decel 节奏、autoRev 真实倒放、退场终态可见性观感、强调族段落构建观感 —— 6 条全部已登记步骤、保持未完成。

## Self-Check: PASSED

**逐条验收结果：**

| # | 验收项 | 结果 |
|---|---|---|
| 1 | 四份文档里不再有把 168 当作**当前**库容的表述 | ✔ 闸门 0 未豁免命中 |
| 2 | 168 闸门改前 19 处 → 改后 0，打印 `OK no stale 168 asserted as current` | ✔ 改前实测 19（PROJECT.md 55/67/120/141/156/159/192/193/194、ROADMAP.md 50/146/170/210、STATE.md 69/77/82/155/269/335），改后 0 |
| 3 | 闸门逐行判：豁免词写在那一行本身 | ✔ 19 行逐行自带豁免词 |
| 4 | ROADMAP.md 那一行按 action 的方式**行末加括注**、不改写成 103 | ✔ 该行仍是「库内模板总数 168 条」+ 行末括注「（历史基线，已作废；现行口径见 02-CONTEXT.md：103 条 / 104 页）」 |
| 5 | 四份文档里不再有把 122 / 134 当作**当前** demo 基线的表述 | ✔ 闸门 0 未豁免命中 |
| 6 | 122/134 闸门改前 6 处 → 改后 0，打印 `OK no stale demo baseline asserted as current` | ✔ 改前实测 6（PROJECT.md 66/191、ROADMAP.md 169、STATE.md 82/98/330），改后 0 |
| 7 | 117 仍出现在外部文档出处处，且带「不作回归基准」的说明 | ✔ 13 处 117 全部标注（Task 4 自检补齐 6 处） |
| 8 | ROADMAP 的 SC3 与 VLD-02 / VLD-03 证据行刷成当前口径 | ✔ |
| 9 | REQUIREMENTS 的 VLD-03 改成「103 个实例键全部可查」，判定标准未放宽 | ✔ 「少一条模板 / 触发结构写错 / 编号出现重复 ⇒ npm test 必须失败」原文保留 |
| 10 | STATE.md 已知限制段的 accel/decel 与族判定两条按本轮实测更正 | ✔ |
| 11 | 本轮写的每一个数字都能对上 Task 1 第一步三条命令的输出 | ✔ 见上面的「实测基线对照表」 |
| 12 | 改动只发生在 `.planning/**` 下这四份文件 | ✔ `git diff --name-only 8d6906d9..HEAD` 全是 `.planning/**` |
| 13 | 03-UAT.md 9 项都有终态 result，机器化的写明兜住它的断言 | ✔ 闸门打印 `OK 9 items re-judged: 0 pending, 2 retired` |
| 14 | `result: [pending]` 字面出现 0 次 | ✔ `grep -c` ⇒ 0 |
| 15 | 03-UAT.md Summary 的 `pending:` 是 0 | ✔ |
| 16 | `[retired]` 恰好 2 次（第 7、9 项） | ✔ `grep -o` ⇒ 2 |
| 17 | 05-VALIDATION.md 的 Manual-Only 表仍是 6 行 4 格，每条都有 1)/2)/3) | ✔ 闸门打印 `OK 6 manual UAT items each carry 3 numbered steps` |
| 18 | 6 条人工 UAT 项的 Requirement 列仍是 VLD-01 / VLD-02，Why Manual 点到机器限制 | ✔ |
| 19 | 03-VERIFICATION.md 与 04-VERIFICATION.md 各加一行修订说明，历史内容未被删改 | ✔ 各 1 行，两份的 43/43 与 27/27 结论均未动 |
| 20 | 人工 UAT 项没有被写成「已通过」 | ✔ 全部保持未完成状态 |
| 21 | 05-VALIDATION.md 的每个期望值都等于本轮实跑输出 | ✔ 53 / 837 / 61 / 186 / 192 / 17 files 全部实跑取得 |
| 22 | 05-VALIDATION.md 的 Per-Task 映射不再是占位，填有 05-09-T1..05-13-T4 | ✔ 闸门打印 `OK per-task map filled` |
| 23 | 05-VERIFICATION.md 顶部有「2026-12-02 第二轮刷新」段，旧基线带作废标注 | ✔ |
| 24 | 05-CONTEXT.md 有「第二轮落地结果」段，逐条列出 D5-01..D5-18 的落点 | ✔ |
| 25 | deferred-items.md 状态准确，末尾有本轮收口段 | ✔ |
| 26 | 四份文档各自带上本轮的刷新标记 | ✔ 闸门打印 `OK 4 Phase 5 docs carry this round refresh markers` |
| 27 | 四份文档逐字都不再等于规划轮基线 5078a78a | ✔ 闸门打印 `OK 4/4 Phase 5 docs differ from the planning-round base 5078a78` |
| 28 | `node tests/run-all.cjs` 退出码 0，failed 计数 0 | ✔ `17 files / 0 failed` |
| 29 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` 退出码 0 | ✔ |
| 30 | `node scripts/gen-animation-templates.cjs --check` 退出码 0 | ✔ |
| 31 | `git status --porcelain -- .planning/archive .planning/phases/05-powerpoint/05-0[1-8]-PLAN.md ...` 输出为空 | ✔（历史归档与首轮计划 / 总结零改动） |
| 32 | 本轮的 git diff 只含 `.planning/**` 下的文件 | ✔ 11 个文件，零代码文件 |
| 33 | SUMMARY 含覆盖审计表：VLD-01/02/03 与 D5-01..D5-18 每条都有落点 | ✔ 见上面的覆盖审计表 |

**已知残留（本轮不属我的、也不动的）：** `.planning/config.json`（规划轮之前就脏）、`demos/node/demo.js`（早于本计划基线就被改过，计划 Task 4 明确列为「已知的规划轮残留脏文件」）。两者**未被提交、未被回退、未被 stash**。

---

*Phase: 05-powerpoint*
*Completed: 2026-12-03*