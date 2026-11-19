---
phase: 05-powerpoint
plan: 05
subsystem: testing
tags: [powerpoint, animation, regression, fill-polarity, generator, templates]

# 依赖图
requires:
  - phase: 05-01
    provides: 静态校验器 validateAnimationTiming（R1–R7 规则表）与四族分类元数据
  - phase: 05-02
    provides: 写盘闸门 makeXmlSlide() 与公开校验入口
  - phase: 05-04
    provides: PowerShell COM harness（真实 PowerPoint 回读基线 122 页 / 134 效果）
  - phase: 02-03
    provides: scripts/derive-templates.cjs + scripts/gen-animation-templates.cjs（模板库唯一真相源链路）
provides:
  - 退场族模板本体 fill 极性回正（D-89：fill 原样保留来源模板取值 = hold），改动只走 scripts/ 生成器链路
  - scripts/gen-animation-templates.cjs 导出 LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL（库容断言的唯一真相源）
  - tests/animation-regression.test.cjs —— 库完整性 + 三种触发结构 + 编号唯一性 + 三条非空洞注入反例（46 项检查）
  - 退场模板终态可见性的结构性断言（终态画面留待 05-06 人工 / COM 确认）
affects: [05-06]

# 实测量（与计划 estimate 同量纲：chars/4 于实际 diff）
actuals:
  tokens: 70557
  tasks: 3
  commits: 9

tech-stack:
  added: []
  patterns:
    - 模板本体改动只走 scripts/derive-templates.cjs → scripts/gen-animation-templates.cjs，--check 逐字节幂等闸门兜底（D-35 / D-89）
    - 回归期望值取自被测系统之外（生成器常量 + 需求文档），不拿被测 API 自身长度当期望
    - 非空洞用「检测器返回错误码」实现：注入故障后断言检测器报出对应错误码

key-files:
  created:
    - tests/animation-regression.test.cjs
  modified:
    - scripts/derive-templates.cjs
    - scripts/gen-animation-templates.cjs
    - src/animations/exit.ts
    - tests/animation-engine.test.cjs

key-decisions:
  - "退场族模板本体的 fill 原样保留来源模板取值（D-89）：derive-templates.cjs 不再把 hold 改写成 remove；渲染期 rewriteInnerFill() 仍按家族推导覆写一次作兜底，于是「本体正确 + 渲染兜底不变」两层同时成立。"
  - "库容断言对着 scripts/gen-animation-templates.cjs 导出的 LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL，测试里不再抄第二份数字（D-19 单一真相源）。"
  - "117 个效果名的分族期望值取自 .planning/PROJECT.md:124（入场 58 / 退场 46 / 强调 12 / 路径 1），不取 listEffects() 自身长度 —— 否则少一个名字会自证通过。"
  - "非空洞用注入式反例 + 错误码断言实现，故障注入全部在内存副本上做：不写仓内文件、不改生成器。"
  - "prepareEffects 的 prepared 黄金指纹随 D-89 重基线（它带的是模板原文），渲染 xml 指纹逐字节未变 —— 这组对照就是「本体修好、渲染兜底没被绕过」的证据。"

patterns-established:
  - "模板库改动的唯一链路：scripts/derive-templates.cjs（派生规则）→ scripts/gen-animation-templates.cjs（发射 + --check 幂等闸门）→ src/animations/*.ts（生成物）"
  - "回归断言的期望值必须来自被测系统之外（生成器常量 / 需求文档），否则断言会自证"

requirements-completed: [VLD-03]

coverage:
  - id: D1
    description: "退场族模板本体 fill 极性回正为 hold（D-89），改动只走 scripts/ 生成器链路，重新生成逐字节幂等"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "npm run gen:animations:check → OK: 4 generated file(s) match the committed sources"
        status: pass
      - kind: other
        ref: "node -e "fill='remove' 计数于 src/animations/exit.ts == 0" → OK fill-polarity"
        status: pass
    human_judgment: false
  - id: D2
    description: "模板库完整性按精确数字进入 npm test：168 = 入场 88 + 强调 37 + 退场 42 + 路径 1（期望值取自生成器常量）"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-regression.test.cjs#库完整性（detectLibrary）"
        status: pass
    human_judgment: false
  - id: D3
    description: "117 个效果名全部可经 resolveEffect() 解析，分族计数按 .planning/PROJECT.md:124（58/46/12/1）断言且与 listEffects() 自证无关"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-regression.test.cjs#效果名可解析性（detectEffectNames）"
        status: pass
    human_judgment: false
  - id: D4
    description: "三种触发结构的拼接结构断言：click 是顶层行为节点，with/after 嵌在上一效果的中层 childTnLst 而非顶层 p:par，首个效果为 afterEffect 时构造侧报错"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-regression.test.cjs#触发结构（detectTriggerStructure）"
        status: pass
    human_judgment: false
  - id: D5
    description: "页内编号唯一性：所有 <p:cTn> id 互不重复、grpId 页内唯一且与 <p:bldP> 一一对应"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-regression.test.cjs#编号唯一性（detectIds）"
        status: pass
    human_judgment: false
  - id: D6
    description: "回归断言非空洞：少一条模板 / 触发结构写错 / 编号重复，三种注入故障都必须让检测器报错"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-regression.test.cjs#非空洞注入（E-LIB-COUNT+E-LIB-TOTAL / E-TRIG-DEPTH+E-TRIG-TOPLEVEL / E-ID-DUPLICATE）"
        status: pass
    human_judgment: false
  - id: D7
    description: "退场模板的终态可见性（形状放映后是否真的隐藏）需要真实 PowerPoint 播放确认"
    requirement: VLD-03
    verification: []
    human_judgment: true
    rationale: "D-68 定的口径是「结构断言 + 人工 UAT」：静态层能证明 fill=hold 与 appendTerminalHide 就位，证明不了 PowerPoint 放映后的终态画面；须在 05-06 的 COM / 人工环节确认。"

# Metrics
duration: 45min
completed: 2026-11-19
status: complete
---

# Phase 5 Plan 5: 静态校验、PowerPoint 实测与回归测试 Summary

**退场族模板本体 fill 极性回正（D-89），并把「库完整性 / 三种触发结构 / 编号唯一性」连同三条非空洞反例钉进 `npm test` 回归套件**

## Performance

- **Duration:** 45 min
- **Started:** 2026-11-19T11:47Z（19:47 +08:00）
- **Completed:** 2026-11-19T12:32Z（20:32 +08:00）
- **Tasks:** 3
- **Files modified:** 5（代码 / 测试）+ 3（规划文档）

## Accomplishments

- **退场族模板本体 fill 极性回正（D-89）**：`scripts/derive-templates.cjs` 里那段「把来源模板的 fill 改写成 `remove`」的分支被删除，`fill` 原样保留来源模板取值（= hold）；改动只走 `scripts/derive-templates.cjs → scripts/gen-animation-templates.cjs → src/animations/*.ts` 这条唯一真相源链路，`src/animations/exit.ts` 由 `npm run gen:animations` 重新生成（`fill="remove"` 出现次数 42 → **0**，退出模板仍是 42 条，库容仍是 168）。
- **幂等闸门通过**：`npm run gen:animations:check` 退出码 0，打印 `OK: 4 generated file(s) match the committed sources:`（emphasis / entrance / exit / path）—— 重新生成的产物与仓内文件逐字节相同，`src/animations/*.ts` 没有一处是人手改的。
- **库容断言有了唯一真相源**：`scripts/gen-animation-templates.cjs` 导出 `LIBRARY_COUNTS`（entr 88 / emph 37 / exit 42 / path 1）与 `EXPECTED_LIBRARY_TOTAL`（168），回归测试对着这两个常量断言，测试里不再抄第二份数字。
- **新的回归套件 `tests/animation-regression.test.cjs`（688 行 / 46 项检查）** 覆盖三块：① 库完整性（精确分族数字）；② 三种触发方式的拼接结构（click 顶层、with/after 挂在上一效果的中层 `childTnLst`、首个效果为 afterEffect 构造侧报错）；③ 页内编号唯一性（`cTn@id` 互不重复、`grpId` 页内唯一且与 `<p:bldP>` 一一对应）。
- **断言非空洞**：三条注入式反例 —— 少一条模板 / 触发结构写错 / 编号重复 —— 注入在**内存副本**上（不写仓内文件、不改生成器），每条都断言检测器报出对应错误码。
- **D-89 回归闸门**：`src/animations/exit.ts` 内 `fill="remove"` 计数必须为 0，且 42 条退出模板的内层 `cTn`（`presetClass="exit"`）逐条都是 `fill="hold"`。

## Task Commits

每个任务原子提交：

1. **Task 1: 退场族本体 fill 极性回正 + 重新生成 + 幂等闸门** — `f6935c85`（fix：`scripts/derive-templates.cjs`、`scripts/gen-animation-templates.cjs`、`src/animations/exit.ts`）
2. **Task 2 + Task 3 收尾: prepared 黄金指纹随 D-89 重基线** — `25195616`（test：`tests/animation-engine.test.cjs`）
3. **Task 2 + Task 3 主体: 新增动画回归测试** — `787a67d8`（test：`tests/animation-regression.test.cjs`，688 行 / 46 项检查）

_注：Task 2（回归文件主体）与 Task 3（非空洞注入段）落在同一个新文件里，按编排要求拆成两次提交；中间那次提交是 Task 1 触发的指纹重基线（见偏差 1）。_

## Files Created/Modified

- `scripts/derive-templates.cjs` — 派生规则：删掉「hold → remove」的改写分支，`fill` 原样保留（D-89）；头部说明与 `rewriteInnerCTn` 的 jsdoc 同步改成「原样保留来源模板的取值」，并在改动处留 D-89 决策注释
- `scripts/gen-animation-templates.cjs` — 导出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL`（库容唯一真相源）；生成逻辑一字未改
- `src/animations/exit.ts` — **生成物**：42 条退出模板的 `fill="remove"` → `fill="hold"`（由 `npm run gen:animations` 产出，未手改）
- `tests/animation-regression.test.cjs` — **新增**：库完整性 / 三种触发结构 / 编号唯一性 / 非空洞注入（46 项检查）
- `tests/animation-engine.test.cjs` — 三个含退场效果的 `prepared` 黄金指纹随 D-89 重基线（`xml` 指纹逐字节未变）；**该文件不在本计划 `files_modified` 内**（见偏差 1）
- `src/animations/MANIFEST.json` — **核查后未改动**：计划 `files_modified` 列了它，但仓内没有它的生成入口（Phase 2 的一次性导出产物，生成器在仓外）；清单不含模板正文、计数与改后库一致 ⇒ 不受 D-89 影响（见偏差 2）

## Decisions Made

- **D-89 的落地方式选「改派生规则、不改生成物」**：`fill` 极性是模板语义，属于派生层的事，所以只动 `scripts/derive-templates.cjs`；渲染期 `rewriteInnerFill()` 仍按家族推导覆写一次作兜底（四个家族都推 `hold`），于是本体修好之后**渲染输出一个字节都没变**（见「Issues Encountered」的指纹对照）。
- **期望值的出处写死在注释里**：库容取生成器常量、效果名分族取 `.planning/PROJECT.md:124`，两者都在被测系统之外；`listEffects()` 的长度**不得**当期望（自证）。
- **非空洞用「检测器返回错误码」而不是字符串匹配**：`detectLibrary() / detectEffectNames() / detectTriggerStructure() / detectIds()` 各自返回错误码数组，注入用例断言对应码出现，检测规则将来重构也不会因为文案变化而假绿。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `prepareEffects` 的 `prepared` 黄金指纹随 D-89 重基线（渲染 `xml` 指纹未变）**

- **Found during:** Task 1 提交后的全量回归（`node tests/run-all.cjs`）
- **Issue:** `tests/animation-engine.test.cjs` 的 04-01 组用 sha256 钉死「旧入口输出逐字节不变」。D-89 把退出模板本体从 `fill="remove"` 改回 `fill="hold"` 之后，三个含退场效果（`fadeOut`）的用例（nested / three / twoTargetsSameCall）的 **`prepared` 指纹**必然变化 —— 因为 `prepareEffects` 会把**模板原文**一并报出。渲染出的 **`xml` 指纹全部逐字节未变**（`rewriteInnerFill()` 四个家族都推 `hold`，早把模板本体极性盖住了），说明这不是渲染回归。
- **Fix:** 只换这三个 `prepared` 指纹（nested `cb9664c9…` → `4c2a6c1e…`、three `09f604bc…` → `831accf0…`、twoTargetsSameCall `d3d6d24f…` → `c6bb5574…`），并在 `GOLDEN_CASES` 上方加一段注释写明「xml 不变、prepared 变」这组对照的来龙去脉；**既有断言没有一条被删弱**。
- **Files modified:** `tests/animation-engine.test.cjs`（**不在计划 `files_modified` 内**）
- **Verification:** `node tests/animation-engine.test.cjs` → `ALL PASS: 299/299 checks passed`；`npm test` → 16 files / 0 failed
- **Committed in:** `25195616`

**2. [Rule 3 - 计划字面不符] 计划 `files_modified` 里的 `src/animations/MANIFEST.json` 在仓内没有生成入口 —— 核查后确认不受 D-89 影响，保持原样**

- **Found during:** Task 1
- **Issue:** 计划把 `src/animations/MANIFEST.json` 列进 `files_modified`，但实测 `scripts/gen-animation-templates.cjs` 只发射 4 个 `.ts`（entrance / emphasis / exit / path）；该清单是 Phase 2 的一次性导出产物（`generator` 字段写明 `one-shot export from src/animations/{entrance,emphasis,exit,path}.ts (plan 02-05 Task 1)`），按 Phase 2 的决定**生成脚本留在仓库外、仓库只入库产物**（STATE.md「技术决策记录」第 226 行），仓内因此没有可复跑的生成入口。
- **Fix:** **不改它**（也不凭空造一份）：核查确认该清单只登记元数据（`presetKey` / `presetClass` / `presetId` / `presetSubtype` / `source` / `hasGrpId` / `easing`），**不含模板正文**（全文 `fill="remove"` 0 处、`fill="hold"` 0 处），且 `counts` 仍是 168 = 88/37/42/1 —— D-89 只改模板正文里的 `fill` 属性、不动模板条数与分类，所以清单**没有因 D-89 变陈旧**，保持原样即可。
- **Files modified:** 无（核查后确认无需改动）
- **Verification:** `src/animations/MANIFEST.json` 全文 `fill="remove"` 计数 = 0、`fill="hold"` 计数 = 0、`counts.total` = 168、`counts.byPresetClass` = 88/37/42/1；`git ls-files` 确认该文件已入库（130 931 字节）
- **Committed in:** 无（未改动）；仅在 `.planning/WINDOWS.md` 与本 SUMMARY 留痕

---

**Total deviations:** 2（1 个 Rule 1 指纹重基线 + 1 个计划字面不符的核查记录 —— 核查后确认无需改动）
**Impact on plan:** 无范围蔓延。两条都服务于同一条红线：**回归套件必须绿，而且不能靠自证或弱化断言变绿**。

### 计划内条件动作的实际结果（无改动）

- **计划 Task 1(d)**：「若 05-01 的 R2 闸门（grpId ↔ bldLst）在仓内产物上失败，则经 `scripts/` 修复」。实测：全库**只有** `emph:1:2` / `emph:7:2` 两条强调模板没有 `grpId` 占位符；注册表里 **0 个**效果映射到这两个 presetKey（不可达），且 05-01 的规则 2 明确把「行为 par 无 grpId」判为**不参与判定**（05-RESEARCH Q1 已 RESOLVED）。因此 R2 在仓内产物上并不失败 ⇒ **无需改动**（若强行补上反而会改动两条派生件的语义）。改动后 `node tests/animation-validation.test.cjs` 745 项全绿。

## Issues Encountered

- **黄金指纹与 D-89 的正面冲突**（已按偏差 1 处置）：`prepareEffects` 报出的 `prepared` 里带模板原文，模板本体改了它必然动。这不是回归 —— 渲染 `xml` 指纹逐字节未变反而证明「本体修好、渲染兜底没被绕过」。
- **两个强调模板无 `grpId` 占位符**（见上）：先按「计划条件动作」核实是否构成 R2 失败，再决定不动 —— 避免把不可达的派生件当成缺陷去改。

## Carry-over to 05-06（跨计划未闭合项，务必保持可见）

- **R2 的双向覆盖在真实语料侧仍未闭合**：05-03 入库的 42 页真实语料里**零条 `<p:bldLst>`**，所以「grpId ↔ bldLst 双向覆盖」目前**只有合成页**给出双向证据（`tests/animation-regression.test.cjs` 的合成页覆盖双向；真实语料侧仍是单向 na）。不要因为 R2 在合成页上绿就当作已在真实语料上闭合 —— 05-06 收口时把这条继续挂在明处。
- **退场模板的终态可见性**（形状在放映后是否真的隐藏）静态层只能证明 `fill="hold"` 与 `appendTerminalHide` 就位，证明不了画面；按 D-68 走「结构断言 + 人工 UAT」，留给 05-06 的 COM / 人工环节。
- **D-40 库内缺口**（`(path,63)` / `(emph,35)` / `(exit,23)`）本计划按锁定决策**不修**，仍挂在 05-06。

## Verification Evidence（全部在提交后复跑）

| 命令 | 结果 |
|------|------|
| `npm run gen:animations:check` | exit 0 — `OK: 4 generated file(s) match the committed sources:` emphasis / entrance / exit / path（逐字节幂等） |
| `src/animations/MANIFEST.json` 核查 | `fill="remove"` 0 处 / `fill="hold"` 0 处（清单不含模板正文）· `counts` = 168 = 88/37/42/1 ⇒ 不受 D-89 影响，未改动 |
| `node -e "…fill='remove' 计数于 src/animations/exit.ts == 0"` | exit 0 — `OK fill-polarity`（原 42 → 0） |
| `node tests/animation-regression.test.cjs` | exit 0 — `ALL ANIMATION REGRESSION TESTS PASS (46 checks)` |
| `node tests/animation-engine.test.cjs` | exit 0 — `ALL PASS: 299/299 checks passed` |
| `node tests/animation-templates.test.cjs` | exit 0（模板库 168 条断言全绿） |
| `node tests/animation-exit.test.cjs` | exit 0 — `the library stores 88 + 37 + 42 + 1 = 168 templates: got 168 expected 168` |
| `node tests/animation-validation.test.cjs` | exit 0 — 745 项检查 0 失败 |
| `node tests/animation-fill-polarity.test.cjs` | exit 0 — 30/30 |
| `npm test` | exit 0 — `16 files / 0 failed`（新增文件被 tests/run-all.cjs 自动发现） |
| `tsc --noEmit` | exit 0 |

## Expected Values and Their Provenance（期望值出处表）

| 断言 | 期望值 | 出处（被测系统之外） |
|------|--------|----------------------|
| 库容总数 | 168 | `scripts/gen-animation-templates.cjs` 导出的 `EXPECTED_LIBRARY_TOTAL`（D-19） |
| 分族模板数 | 入场 88 / 强调 37 / 退场 42 / 路径 1 | 同上导出的 `LIBRARY_COUNTS`（D-19） |
| 效果名分族 | 入场 58 / 退场 46 / 强调 12 / 路径 1（合计 117） | `.planning/PROJECT.md:124`（需求文档；**不取** `listEffects()` 自身长度） |
| 退场模板数 | 42 | 生成器常量 |
| D-89 极性 | `src/animations/exit.ts` 内 `fill="remove"` 计数 = 0 | 本计划 must_haves / 决策 D-89 |
| 触发结构 | click 顶层行为节点；with/after 挂在上一效果的中层 `childTnLst`；首个 afterEffect 构造侧报错 | 计划 05-05 must_haves（TRG-01 / TRG-02 / TRG-03） |
| 编号唯一性 | 页内 `cTn@id` 互不重复、`grpId` 页内唯一且与 `<p:bldP>` 一一对应 | 计划 05-05 must_haves（GEN-03 / GEN-04） |

## User Setup Required

None - 无外部服务配置（本计划不需要账号、密钥或看板）。

## Next Phase Readiness

- VLD-03 的静态 / 回归面已闭合：46 项新断言 + 三条非空洞反例已进入 `npm test`，套件 16 文件全绿。
- **REQUIREMENTS.md 里的 VLD-01 / VLD-02 / VLD-03 勾选本计划故意没动**：共享 ID 闸门要求同阶段最后一个声明该 ID 的计划（05-06）收口时才可标记。
- 下一计划 05-06：demo 复测（122 页 / 134 效果基线由 05-04 建立，D-36）、03/04 的 VERIFICATION 刷新、PROJECT 硬规则修订；本 SUMMARY 的两条 carry-over（真实语料零 `bldLst`、退场终态可见性）请一并带入。

## Self-Check: PASSED

- 存在性：`tests/animation-regression.test.cjs` ✓（688 行 / 46 项检查）、`src/animations/exit.ts` ✓（42 条退出模板、`fill="remove"` 0 处）、`scripts/derive-templates.cjs` ✓（D-89 注释 3 处）、`scripts/gen-animation-templates.cjs` ✓（导出两个计数常量）
- 提交可达性：`f6935c85` / `25195616` / `787a67d8` 均在当前分支 HEAD 的祖先链上 ✓
- 本计划提交数（实测）：`git rev-list --count 84cd51e2..HEAD` = 9 = 任务提交 3（`f6935c85` / `25195616` / `787a67d8`）+ 文档提交 6（`452dcb18` SUMMARY · `2129b4e5` SUMMARY 核查修正 · `31b669ef` STATE+WINDOWS · `3b3681f9` ROADMAP · `e55f5dec` 实测量重测 · 本次实测量对齐提交）✓
- 实测量口径：`git diff 84cd51e2..HEAD | wc -c` = 281942 字符 ÷ 4 = 70486 tokens（与计划 estimate 同量纲，chars/4）✓
- 计划级验证命令全部通过（见上表）✓

---
*Phase: 05-powerpoint*
*Plan: 05*
*Completed: 2026-11-19*
