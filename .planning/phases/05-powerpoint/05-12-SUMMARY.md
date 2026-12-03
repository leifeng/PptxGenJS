---
phase: 05-powerpoint
plan: 12
subsystem: testing
tags: [pptxgenjs, animation, powerpoint, com, pptx, xml, presetclass, regression, baseline]

# Dependency graph
requires:
  - phase: 05-powerpoint
    provides: "05-09 的共享基线模块 demos/node/demo_animation_baseline.cjs（D5-03 的单一真相源落点）；05-11 的写盘闸门与错误契约"
provides:
  - "COM harness 族判定改读**产物 XML** 的 presetClass（harness 自己解 pptx），EffectType 数值区间启发式整条退役（D5-16）"
  - "harness 每个 effect 条目带 presetClass 字段 + family 由它换算 + effectType 保留为原始读数"
  - "accel/decel 期望值按 COM 实测重生（cBhvr 层 0 / 效果级 path_right 0.5），caliberNotes 写明机器不可验证 ⇒ 转人工 UAT（D5-15）"
  - "--full 的三个基线改读共享常量与产物统计（D5-14）：页数 / 效果数读共享基线模块，triggerType 分布从 XML 与 COM 两侧统计比对"
  - "COM 套件的 10 条失败全部关闭：175 条断言 / 10 条失败 ⇒ 186 条断言 / 0 条失败（--full：192 条 / 0 条失败）"
affects: [05-powerpoint, phase-06, verify-work, uat]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 7982
  tasks: 4
  commits: 3

commits: 3
plan_head_before: 0ead244352e07af6c0c15b68bbe43fd68190ab49
plan_head_after: d66f68e5102212102c194429048f6294eafc3fce

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "「判据的来源要换，不要改被测物」：族判定从 COM 的 EffectType 数值启发式换成产物 XML 的 presetClass；accel/decel 从「配置说的」换成「COM 实测的」"
    - "「读 XML 这一步在 harness 里」：D5-16 命名的组件是 scripts/com-verify.ps1 —— harness 自己用 System.IO.Compression.ZipFile 解 pptx、按 presentation.xml 的 sldIdLst 取页序、按 slideN.xml 文档序读 presetClass；Node 侧只做比对，不算族"
    - "「读完即 Dispose」：zip 句柄在进入 COM 循环之前一次性读完并释放，不与被 COM 以只读方式打开的文件句柄互相干扰"
    - "「计数错位不静默硬配」：XML 的行为节点数与 COM 的效果数对不上时记 family-count-mismatch、family 记 unknown，绝不按位置硬配"

key-files:
  created: []
  modified:
    - "scripts/com-verify.ps1"
    - "tests/com-animation.test.cjs"
    - "tests/fixtures/com/generate-fixture.cjs"
    - "tests/fixtures/com/expected.json"

key-decisions:
  - "D5-16 落地：族判定改由 harness 自己解 pptx 读 slideN.xml 的 presetClass；EffectType 数值区间表（Get-EffectFamily）整条退役；Get-TriggerName 保留不变"
  - "族映射只做 4 项 class 名字 → 族名的换算（entr/emph/exit/path → in/attention/out/path），与 registry.ts 的 FAMILY_BY_CLASS 逐项一致；不新建第三份 presetClass+presetID 组合判定表"
  - "D5-15 落地：期望值 = COM 实测值（行为级 cBhvr 层曲线读回 0；效果级 path_right 读回 0.5）；cBhvr 层的项同时标 *MachineVerifiable: false ⇒ 转人工 UAT；引擎的 accel/decel 落层一字未改"
  - "D5-14 落地：--full 的页数 / 效果数读 demos/node/demo_animation_baseline.cjs；triggerType 分布从**产物 XML** 与 **COM 读数**两侧统计比对，不再抄数字"
  - "D5-13 门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ SKIPPED + 退出码 0；设 PPTX_TEST_COM_REQUIRED=1 且 COM 不可用 ⇒ 失败"
  - "D5-03 单一真相源：期望清单是生成物（--update 重生），不是手抄快照"

patterns-established:
  - "「来源断言 + 鉴别力断言」配对钉一个判据的换源：来源断言证明新字段真的存在且取值合法；鉴别力断言证明结果与旧启发式**不可能**同源"
  - "「先取证再改口径」：期望值按实测重生之前，先把每条失败逐条抄下来（页码 / 效果名 / 期望值 / COM 实测值）"

requirements-completed: [VLD-02]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "COM harness 的族判定改由**自己解被测 pptx** 读 ppt/slides/slideN.xml 的 presetClass（按 presentation.xml 的 sldIdLst 取页序、按 XML 文档序取行为节点）；Get-EffectFamily 的 EffectType 数值区间表整条退役；每个 effect 条目带非空 presetClass，family 由它换算，effectType 保留为原始读数"
    requirement: VLD-02
    verification:
      - kind: other
        ref: "node -e 探针（05-12 Task 1 verify）=> 'OK harness reads presetClass out of the pptx XML'，exit 0（要求 Get-EffectFamily 消失、presetClass 出现、ZipFile/OpenRead/ZipArchive 出现）"
        status: pass
      - kind: integration
        ref: "PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs => fixture p6e0(emphasis_blink) family: got attention expected attention；族判定那 1 条失败消失（175/10 ⇒ 193/9）"
        status: pass
      - kind: other
        ref: "RED 证明：回退 harness 后 26 条 presetClass 断言全红（presetClass=undefined）+ emphasis_blink family 判成 in ⇒ 两条新断言确实会红"
        status: pass
    human_judgment: false
  - id: D2
    description: "4 项 presetClass → 族名换算与 src/animations/registry.ts 的 FAMILY_BY_CLASS 逐项一致（entr→in / emph→attention / exit→out / path→path）；harness 里没有第三份 presetClass+presetID 组合判定表"
    requirement: VLD-02
    verification:
      - kind: other
        ref: "映射一致性探针 => registry = {entr:in,emph:attention,exit:out,path:path}；harness = 同；generator = 同 ⇒ OK: 4-item mapping item-for-item identical across registry / harness / generator"
        status: pass
      - kind: other
        ref: "grep presetID scripts/com-verify.ps1 => 仅 1 处命中，且在「这不是第三份族映射表」的注释里 ⇒ harness 无组合判定表"
        status: pass
    human_judgment: false
  - id: D3
    description: "accel/decel 期望值按 COM 实测重生：行为级（cBhvr 层）曲线的项读回 0 ⇒ 期望值 0 且标机器不可验证；效果级 path_right 期望 0.5 / 0.5 且保持可机读；caliberNotes 写明读回限制与转人工 UAT；src/animations/engine.ts 零改动"
    requirement: VLD-02
    verification:
      - kind: integration
        ref: "PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs => 186 条断言 / 0 条失败（改前 175 条 / 10 条失败：9 条 accel/decel + 1 条族判定）"
        status: pass
      - kind: other
        ref: "git status --porcelain -- src/animations/engine.ts => 空（引擎零改动）"
        status: pass
      - kind: other
        ref: "expected.json 逐路径 diff => 改动只落在 accelerate / decelerate / *MachineVerifiable / machineVerifiable / caliberNotes.accelerateDecelerate；页数、效果数、durationMs、trigger、family 未变"
        status: pass
    human_judgment: false
  - id: D4
    description: "--full 的三个基线改读共享常量与产物统计：页数 / 效果数读 demos/node/demo_animation_baseline.cjs 的 EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL；triggerType 分布从产物 XML 与 COM 两侧统计比对；文件里不再有 122 / 134 / click:123 这一组写死数字"
    requirement: VLD-02
    verification:
      - kind: other
        ref: "node -e 探针（05-12 Task 3 verify）=> OK --full baselines come from the shared module; old literals gone，exit 0"
        status: pass
      - kind: integration
        ref: "PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full => 192 条断言 / 0 条失败；full：总页数 got 108 expected 108 / 总效果数 got 111 expected 111 / triggerType 分布 got {click:109,with:2,after:0} expected {click:109,with:2,after:0}"
        status: pass
    human_judgment: false
  - id: D5
    description: "COM 套件的环境门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ 打印 SKIPPED 且退出码 0；设 PPTX_TEST_COM_RUN=1 ⇒ 进入真实 COM 路径"
    requirement: VLD-02
    verification:
      - kind: integration
        ref: "node tests/com-animation.test.cjs（不设 PPTX_TEST_COM_RUN）=> SKIPPED: 未设置 PPTX_TEST_COM_RUN=1，退出码 0"
        status: pass
      - kind: other
        ref: "git diff HEAD~3..HEAD -- tests/com-animation.test.cjs | grep PPTX_TEST_COM_REQUIRED => 无命中 ⇒ 门控分支一字未动"
        status: pass
    human_judgment: false
  - id: D6
    description: "全量回归不破：node tests/run-all.cjs 17 文件 / 0 失败；node scripts/gen-animation-templates.cjs --check 退出码 0；跑完没有残留 POWERPNT.EXE 进程"
    requirement: VLD-02
    verification:
      - kind: integration
        ref: "node tests/run-all.cjs => 17 files / 0 failed，退出码 0"
        status: pass
      - kind: other
        ref: "node scripts/gen-animation-templates.cjs --check => OK: 5 generated file(s) match the committed sources + OK: --check wrote nothing，退出码 0"
        status: pass
      - kind: other
        ref: "tasklist /FI IMAGENAME eq POWERPNT.EXE /NH => No tasks are running which match the specified criteria."
        status: pass
    human_judgment: false
  - id: D7
    description: "**人工 UAT 项**（本计划只登记，不做）：行为级 cBhvr 层曲线的真实播放节奏（accelerate / decelerate 是否真的按配置生效）—— COM 读不回这一层的曲线，机器不可验证，只能靠人眼在 PowerPoint 放映里看"
    requirement: VLD-02
    verification: []
    human_judgment: true
    rationale: "COM 的 Timing 只读得出效果级 cTn 上的曲线；行为级（<p:cBhvr> 层）的曲线读回来恒为 0 —— 这是 COM 的能力边界，不是实现缺陷。真实播放节奏必须由人在 PowerPoint 里放映观察，无法用任何机器断言替代"

# Metrics
duration: 63min
started: 2026-12-03T04:08:15Z
completed: 2026-12-03T05:09:11Z
tasks: 4
files modified: 4
status: complete
---

# Phase 05 Plan 12: 静态校验、PowerPoint 实测与回归测试 Summary

**族判定不再靠 EffectType 数值区间猜，改由 harness 自己解开被测 pptx 读产物 XML 的 presetClass；accel/decel 的期望值按 COM 实测重生；COM 套件的 10 条失败全部关闭（175 条断言 / 10 条失败 ⇒ 186 条断言 / 0 条失败）。**

## Performance

- **Duration:** 63 min
- **Started:** 2026-12-03T04:08:15Z
- **Completed:** 2026-12-03T05:09:11Z
- **Tasks:** 4
- **Files modified:** 4

## Accomplishments

- **族判定换源（D5-16）**：`scripts/com-verify.ps1` 里的 `Get-EffectFamily()` 数值区间表（0..51→in / 52..99→attention / 100..199→path）**整条退役**。新增 `Get-PptxSlideTimingClasses()`：harness 用 `System.IO.Compression.ZipFile` 打开被测 deck，按 `ppt/presentation.xml` 的 `sldIdLst`（经 rels 解析）取页序，逐页读 `ppt/slides/slideN.xml`，用正则取全部 `presetClass` 命中（**按 XML 文档序**，不按 presetID 排序），读完即 Dispose。族由 4 项 class→族名换算（`Get-FamilyFromPresetClass`）得出，与 `src/animations/registry.ts` 的 `FAMILY_BY_CLASS` 逐项一致。
- **证据留痕**：每个 effect 条目新增 `presetClass` 字段（`entr`/`emph`/`exit`/`path`），`family` 由它换算而来，`effectType` **保留为原始读数** —— 正是它证明族不是由数值区间推出来的。XML 行为节点数与 COM 效果数对不上时记 `family-count-mismatch`、族记 `unknown`，不按位置硬配。
- **accel/decel 按实测重生（D5-15）**：生成器的 `expect` 块新增**显式的实测覆盖值** —— 行为级（`<p:cBhvr>` 层）曲线的项期望 0 且标 `*MachineVerifiable: false`（转人工 UAT）；效果级的 `path_right` 期望 0.5 / 0.5 且保持可机读。`caliberNotes` 追加 `accelerateDecelerate` 条目写明读回限制。**`src/animations/engine.ts` 零改动**（读回限制是 COM 的能力边界，不是引擎缺陷）。
- **--full 基线改读共享常量（D5-14）**：页数 / 效果数改读 `demos/node/demo_animation_baseline.cjs` 的 `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`；triggerType 分布改由**产物 XML**（新增 `countXmlTriggers()`，逐页扫带 presetID 的行为节点取 `nodeType`）与**COM 读数**两侧统计比对。文件里 `122` / `134` / `click:123` 这组写死数字一个不剩。
- **回归不破**：`node tests/run-all.cjs` ⇒ 17 文件 / 0 失败；`node scripts/gen-animation-templates.cjs --check` ⇒ 退出码 0；跑完无残留 `POWERPNT.EXE`。

## 实测取证（本机有真实 PowerPoint 15，非 SKIPPED）

**基线（改动前，2026-12-03 实测）**：`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ **175 条断言 / 10 条失败**（9 条 accel/decel + 1 条族判定），与计划记载的基线逐条一致。10 条失败清单：

| # | 页 / 效果 | 断言 | 期望 | COM 实测 |
|---|---|---|---|---|
| 1 | p2 entrance_fade | Accelerate | 0.5 | 0 |
| 2 | p3 entrance_wipe_top | Decelerate | 0.5 | 0 |
| 3 | p6 emphasis_blink | family | attention | **in** |
| 4 | p7 path_right | Accelerate | 0 | **0.5** |
| 5 | p7 path_right | Decelerate | 0 | **0.5** |
| 6 | p8 entrance_bounce | Decelerate | 0.25 | 0 |
| 7 | p10 entrance_fade | Decelerate | 0.5 | 0 |
| 8 | p12 exit_fly_top | Decelerate | 0.25 | 0 |
| 9 | p13 exit_fly_left | Decelerate | 0.5 | 0 |
| 10 | p14 exit_fade | Accelerate | 0.5 | 0 |

**改动后（实机复测）**：

| 阶段 | 命令 | 结果 |
|---|---|---|
| Task 1 后 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | 193 条断言 / **9 条失败**（族判定那条消失） |
| Task 2 后 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | **186 条断言 / 0 条失败** |
| Task 3 后 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | **192 条断言 / 0 条失败** |
| Task 4 | `node tests/run-all.cjs` | **17 files / 0 failed**，exit 0 |
| Task 4 | `node tests/com-animation.test.cjs`（不设门控） | `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1`，exit 0 |
| Task 4 | `node scripts/gen-animation-templates.cjs --check` | exit 0，`OK: --check wrote nothing` |
| Task 4 | `tasklist /FI "IMAGENAME eq POWERPNT.EXE" /NH` | `No tasks are running which match the specified criteria.` |

**取证链（静态 + 实机双向）**：

- **族判定**：harness 实测读到 p6 的 `presetClass=emph` / `family=attention`，而同一项的 `effectType=0`（旧的 0..51 启发式会判成 `in`）⇒ 鉴别力成立。
- **accel/decel 的层**：逐页 dump fixture 的 slideN.xml 确认落层 —— p2/p3/p10/p13/p14 的曲线落在**行为级** cTn（`dur="450" accel="50000"` 挂在带 `dur` 的子 cTn 上）；p7 的 `path_right` 的曲线**直接写在效果级** cTn 上（`<p:cTn id="5" presetID="63" presetClass="path" ... accel="50000" decel="50000">`）。真实导出语料 `tests/fixtures/real-samples/slide30.xml` 同构（效果级 `accel="50000" decel="50000"`）⇒ 与 COM 的读数（行为级读 0、效果级读 0.5）完全对得上。**这是实机取证，不是静态推断。**
- **XML 与 COM 的逐项对齐**：demo deck（108 页 / 111 效果）逐页比对「XML 里的带 presetID 行为节点数」与「COM 读回的效果数」⇒ **108 页逐页一致，0 处错位**，证实 harness 按位置配对的前提成立。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · 族判定改读产物 XML 的 presetClass（数值区间启发式整条退役）** - `f59c2d7f` (fix)
2. **Task 2: accel/decel 期望值按实测重生 + caliberNotes 标注机器不可验证** - `2e127ce0` (fix)
3. **Task 3: --full 基线改读共享常量与产物统计** - `d66f68e5` (fix)

**Plan metadata:** `d66f68e5` (fix: Task 3 —— 最后一个任务提交；本 SUMMARY.md 另有一笔 docs 提交)

_Note: Task 4 是验证与取证任务，不产生文件改动；其结论已并入上面的「实测取证」表与 Task 3 的最终提交。_

## Files Created/Modified

- `scripts/com-verify.ps1` - 退役 `Get-EffectFamily()`；新增 `Get-FamilyFromPresetClass()`（4 项换算）、`Read-ZipEntryText()`、`Get-PptxSlideTimingClasses()`（自己解 pptx 读 presetClass）；effect 条目新增 `presetClass` 字段；页级新增 `errors` 数组；`effectType` 保留原样
- `tests/com-animation.test.cjs` - 新增两条会红断言（`presetClass` 字段存在且取值合法 / emphasis_blink 的 `family=attention` 而 `effectType=0`）；新增 `countXmlTriggers()`；--full 的三个基线改读共享常量与产物统计；`runFullCase` 改为 async；三处提旧基线的注释更新
- `tests/fixtures/com/generate-fixture.cjs` - `expect` 块新增 `accelerate` / `decelerate` 显式实测覆盖值（9 个页面）；`caliberNotes` 追加 `accelerateDecelerate` 条目；修正两处过期注释（原写「模板原生带加速曲线，实测 1」—— 实测模板里根本没有该曲线）
- `tests/fixtures/com/expected.json` - **生成物**（由 `node tests/fixtures/com/generate-fixture.cjs --update` 重生，非手改）

## Decisions Made

- **族判定的落点放在 harness 而不是 Node 测试**：D5-16 的原文是「由 harness 直接解 pptx 读 `ppt/slides/slideN.xml`」，Node 侧只做「XML 族 vs 期望清单族」的比对。harness 探针同时要求 `Get-EffectFamily` 消失、`presetClass` 出现、`ZipFile|OpenRead|ZipArchive` 出现 —— 三条一起把「族判定真的换了源」钉住。
- **族映射只做 4 项 class 名字 → 族名的换算**：本计划的 prohibition 针对的是「presetClass + presetID 的 103 条组合判定表」（仓内已有两份）。harness 里做的只是 D5-16 要求的那一步。三方一致性已实测：registry.ts / harness / generator 的 4 项逐条相同。
- **期望值重生采用「显式实测覆盖值」而非「整条转人工」**：D5-15 的直译是「数值按实测重生」为主、「机读标记」为辅。所以 `expect.accelerate` / `expect.decelerate` 是**显式的实测值**（行为级 0 / 效果级 0.5），同时 cBhvr 层的项标 `*MachineVerifiable: false` 让 `noteManual` 留痕、转人工 UAT；path_right 保持可机读（它读得到 0.5 / 0.5）。
- **`.planning/` 之外零新增依赖**：读 pptx 复用仓内已有的 `jszip`（Node 侧）与 .NET 自带的 `System.IO.Compression`（PowerShell 侧），供应链新增面为零。
- **`--full` 的 triggerType 分布改由 XML 与 COM 两侧统计比对**：XML 的 `clickEffect` / `withEffect` / `afterEffect` 与 COM 的 trigger 1 / 2 / 3 是同一分类的两套命名，两边统计出来的计数应当相等 —— 这是**双向**的交叉验证，比抄一个数字强。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `countXmlTriggers()` 漏了 `await`，返回 Promise 而非对象**

- **Found during:** Task 3（--full 基线改读共享常量与产物统计）
- **Issue:** 首次跑 --full 时该断言读到 `expected {}`（JSON.stringify 一个 Promise 得 `{}`），COM 侧统计的是 `{click:109,with:2,after:0}`。根因是助手函数是 async 但调用处没 await。
- **Fix:** 调用处改成 `await countXmlTriggers(deckPath)`；`runFullCase` 相应改为 async 并在 main 里 `await runFullCase(tempDir)`。
- **Files modified:** `tests/com-animation.test.cjs`
- **Verification:** 重跑 `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` ⇒ 192 条断言 / 0 条失败；triggerType 分布两侧均为 `{click:109,with:2,after:0}`。
- **Committed in:** `d66f68e5`（与 Task 3 同一提交）

**2. [Rule 1 - Bug] 两处过期注释声称「模板原生带加速曲线，实测 COM = 1」**

- **Found during:** Task 2（accel/decel 期望值按实测重生）
- **Issue:** 生成器里 p8 / p9 / p11 / p12 的注释写「模板自带加速曲线（实测 COM = 1），与配置无关」。实测与源码核对后：`entrance_zoom_in` 的模板里**根本没有** accel/decel；`entrance_bounce` / `exit_fly_top` 的模板自带的 decel 落在行为级 ⇒ COM 读回 0，不是 1。注释里的「1」是上一轮的错误读数。
- **Fix:** 注释按实测改写（说明模板里没有原生曲线 / 曲线落在行为级 ⇒ COM 读回 0），并把这些页的期望值按实测重生。
- **Files modified:** `tests/fixtures/com/generate-fixture.cjs`
- **Verification:** 逐页 dump fixture 的 slideN.xml 确认落层；COM 实测 p8/p11/p12 的 accelerate 读回 0；期望清单重生后该 9 条失败全部消失。
- **Committed in:** `2e127ce0`

---

**Total deviations:** 2 auto-fixed ([Rule 1 - Bug] ×2)

**Impact on plan:** 两个都是**实现层缺陷**（漏 await、过期注释），不改变任何计划决策、不扩大改动面 —— 改动文件仍严格限于计划声明的四处。

## Issues Encountered

- **计划基线与本机实测完全一致**：计划记载「175 条断言 / 10 条失败」，本机改动前实测逐条复现（10 条失败清单见上表）。族判定那条确实是 `emphasis_blink` 被判成 `in`，9 条 accel/decel 的期望值/实测值逐条对上 —— 没有出现「计划记载与实机不符」的情况。
- **`--full` 的 demo deck 页数是 108（不是计划里的 122）**：这正是 D5-14 要修的原因 —— 旧基线 122 / 134 是过期数字。共享基线模块 `EXPECTED_PAGE_COUNT=108` / `EXPECTED_EFFECT_TOTAL=111` 与本机实跑（108 页 / 111 效果）一致。
- **COM 门控的 `PPTX_TEST_COM_REQUIRED=1` 分支本机无法走到**：该分支只在「COM 不可用」时触发，而本机装了真实 PowerPoint 15 ⇒ 该分支**未被实机覆盖**。已通过「git diff 确认门控代码一字未动」来保证语义不变，并在本 SUMMARY 里如实标注。

## Known Stubs

None. 本计划未新增任何 stub / 占位 / 未接线的分支。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **VLD-02 的 COM 实测闸门现在是真能挡住问题的**：族判定读产物 XML（与静态校验清单同源同口径）、accel/decel 有明确的读回限制归属、--full 的基线不再有第二份数字。
- **人工 UAT 归属已明确登记**：行为级 cBhvr 层曲线的真实播放节奏、放映观感、WPS/Impress 兼容性、`autoRev` 真实倒放等仍属 D5-17 的人工项，本计划只登记不执行（见 coverage D7）。
- **05-13（文档基线刷新）可以接手**：仓内仍有过期的 122 / 134 表述散落在其它文档里，本计划只改了测试与 harness 里的三处。

## Threat Flags

None. 本计划未引入新的安全相关面（无新增网络端点、无新增鉴权路径、无 schema 变更）。读取 pptx 的 zip 解包走 .NET 自带的 `System.IO.Compression.ZipFile`，被测文件仍是**只读**打开（`ReadOnly=$true` / `WithWindow=$false`，打开前后比对长度与 mtime 防止被改写）。

## Self-Check: PASSED

- [x] 4 个计划声明的改动文件全部存在且已提交：`scripts/com-verify.ps1`、`tests/com-animation.test.cjs`、`tests/fixtures/com/generate-fixture.cjs`、`tests/fixtures/com/expected.json`
- [x] 3 个任务提交都存在于 HEAD 的祖先链：`f59c2d7f`、`2e127ce0`、`d66f68e5`
- [x] `commits: 3` 为**实测值**（3 个任务提交：`git rev-list --count 0ead2443..d66f68e5` = 3），非叙述值
- [x] `actuals.tokens: 7982` 按仓内既有口径算（`git diff` 的字符数 31928 ÷ 4，与 05-11 的 27220÷4=6805 同一算法）
- [x] `plan_head_before: 0ead244352e07af6c0c15b68bbe43fd68190ab49` / `plan_head_after: d66f68e5102212102c194429048f6294eafc3fce`
- [x] 10 条基线失败全部关闭：175 条 / 10 条失败 ⇒ 186 条 / 0 条失败；--full 192 条 / 0 条失败
- [x] COM 门控语义未动（git diff 无命中）
- [x] `src/animations/engine.ts` 零改动
- [x] 回归不破：17 files / 0 failed；gen:animations:check exit 0
- [x] 无残留 POWERPNT.EXE

---

*Phase: 05-powerpoint*
*Completed: 2026-12-03*
