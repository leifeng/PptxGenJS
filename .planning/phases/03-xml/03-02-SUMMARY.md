---
phase: 03-xml
plan: "02"
subsystem: core
tags: [pptx, ooxml, animation, timing-tree, chain-scaling, hidden-delay, bldlst]

# Dependency graph
requires:
  - phase: 03-xml
    provides: "03-01 生成的模板记录（9 个占位符 + segments / chainLength / hiddenDelay）"
provides:
  - "按整链跨度缩放的引擎：duration 是整条链的总跨度，渲染后链跨度精确等于用户给的 duration"
  - "模板级最小可满足时长 D_min 判定（低于它抛点名错且不产出任何 XML）"
  - "退场隐藏时刻按「起点 delay + 渲染后链长 - 1ms」重算（靠 __HIDEDELAY__ 占位符认出隐藏点）"
  - "默认不输出 <p:bldLst> / <p:bldP> 的内部布尔开关（buildPageAnimationTiming 第 4 个参数）"
  - "退役面清理：多模板兄弟段分支、整链结束标记通道、方向面五个函数"
  - "校验层 R2 改成条件式：缺省不判违规，存在时仍做双向覆盖校验"
affects: [03-03, 03-04, 03-05, phase-4, phase-5]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 15386
  tasks: 3
  commits: 3

# Commits (#3968) — measured, never narrated.
commits: 3
plan_head_before: 82969c8305ecd57e6c48d59bc3cb443e93e631a5
plan_head_after: a32843a69972ae9385b163107ba39461bd7d20cb

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "整链缩放四步优先级：按比例取整 → 0ms 抬到 1ms → 差额由链终点段吸收 → 链跨度精确等于用户 duration"
    - "缩放状态挂在 WeakMap 上（scaleByEffect / behaviorByEffect），不进 PreparedEffect 的序列化形态"
    - "引擎不解析模板 XML：分段与隐藏时刻只来自模板记录的 segments 与占位符名"

key-files:
  created: []
  modified:
    - src/animations/engine.ts
    - src/animations/trigger.ts
    - src/animations/validate.ts
    - .planning/phases/03-xml/03-VALIDATION.md

key-decisions:
  - "D_min 的下界按「链终点段 newDur ≥ 1ms」判定，并在任何除法结果落到输出之前抛错 —— 契约在数学上无解时必须拒绝，而不是返回一条跨度 ≠ 用户 duration 的 XML"
  - "缩放结果与扩展参数一样挂在 WeakMap 上，不进 PreparedEffect —— 04-01 的黄金指纹钉死了序列化形态，多一个字段就破约"
  - "renderTimingEnvelope 的第三参数默认 false：默认形态与 buildPageAnimationTiming 的默认一致（缺省即不输出 <p:bldLst>）"
  - "「缺省即不校验」的理由文本由 AnimationValidationRuleResult 新增的可选 note 字段承载 —— 结果类型原本没有承载位，note 是纯增量、不影响其它规则的判定"

patterns-established:
  - "链跨度（SPAN）口径：chainLength = max(该段原始起始延时 + 该段原始 dur)，在含并行兄弟段的模板上小于各段 dur 之和，单段模板则相等"
  - "链终点段的确定判据：newDelay + newDur 最大者，并列时取文档顺序靠后的一段（后写覆盖先写）"
  - "隐藏时刻由模板里的 __HIDEDELAY__ 占位符认出，不靠 XML 结构猜测"

requirements-completed: [GEN-01, GEN-04, GEN-05, TRG-01, TRG-02, TRG-03, PRM-01]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "duration 是整条链的总跨度：引擎按语料比例缩放每一段，渲染后链跨度精确等于用户给的 duration，且没有 0ms 段；低于模板级 D_min 时抛点名错且不产出任何 XML"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
      - kind: other
        ref: "node scripts/gen-animation-templates.cjs --check"
        status: pass
    human_judgment: true
    rationale: "L-G 行为门（链跨度缩放、D_min 边界、零链拒绝）的运行期断言按 03-02-PLAN 的分工落在 03-04 的引擎套件；本计划交付的是引擎实现与两道自动化门。"
  - id: D2
    description: "退场隐藏时刻按「效果起点 delay + 渲染后链长 - 1ms」重算（delay=0/duration=500 ⇒ 499，delay=1000/duration=2000 ⇒ 2999），语料字面 699 不再进入输出"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
      - kind: other
        ref: "node scripts/gen-animation-templates.cjs --check"
        status: pass
    human_judgment: true
    rationale: "隐藏时刻的运行期断言按 03-02-PLAN 的分工落在 03-04 的 exit-visibility 套件与 03-05 的 animation-exit 套件；真实 PowerPoint 的可见性实测由 Phase 5 负责。"
  - id: D3
    description: "默认输出不含 <p:bldLst> 与 <p:bldP>；内部开关置真时 bldP 与该页 grpId 集合双向覆盖；grpId 按效果段从 0 起递增且页内唯一"
    requirement: GEN-05
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: true
    rationale: "默认无 bldLst 与 grpId 页内唯一的运行期断言由 03-04 的 engine / animation-seq-conditions 套件落成；开关本身在 Phase 4 才对外暴露。"
  - id: D4
    description: "cTn@id 在页内两两不同且效果相关的 id 从 3 起连续递增（tmRoot=1 / mainSeq=2 固定占掉）"
    requirement: GEN-04
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: true
    rationale: "cTn id 唯一性的运行期断言由 03-04 的 engine / animation-seq-conditions 套件落成。"
  - id: D5
    description: "触发语义与首效果规则一字未变（click → clickEffect、meantime → withEffect、auto → afterEffect；首个 auto 抛「本页没有可依附的前一个触发源」）；with / after 效果仍嵌进最近 click 组拥有者的中层 childTnLst"
    requirement: TRG-01
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: true
    rationale: "触发语义的运行期断言由 03-04 的 animation-seq-conditions 套件落成；本计划只清理了触发层的旧口径注释，没有改任何函数签名或映射。"
  - id: D6
    description: "引擎一次收全部效果、不提供 append 构建器、不同时给两种入口（genXmlAnimation 单目标旧入口与 addAnimation 整页入口并存但各自单一职责）"
    requirement: GEN-01
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: true
    rationale: "公开面与一次性收全部效果的断言由 03-03 的契约守卫与 03-04 的 animation-api 套件落成。"

# Metrics
duration: 34min
completed: 2026-11-30
status: complete
---

# Phase 3 Plan 2: 引擎层改造（整链缩放 + 隐藏时刻重算 + 默认无 bldLst） Summary

**duration 变成整条链的总跨度（逐段按语料比例缩放、渲染后链跨度精确等于用户给的 duration），退场隐藏时刻按链终点重算（499 / 2999），默认输出里不再有 `<p:bldLst>`，多模板兄弟段分支与方向面这些退役的死路径全部删干净。**

## Performance

- **Duration:** 34 min
- **Started:** 2026-11-30T03:22:13Z
- **Completed:** 2026-11-30T03:56:05Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- **整链缩放落地**：新增纯函数 `scaleChain`，按「① 按比例取整 → ② 0ms 抬到 1ms → ③ 差额由链终点段吸收 → ④ 链跨度精确等于用户 duration」四步优先级实现；缩放输入只有模板记录的 `segments` / `chainLength`，引擎**不在运行期解析模板 XML**（D3-27）。
- **D_min 边界落地**：`computeMinDuration` 给出每条模板的最小可满足时长（实测 `emphasis_teeter` = 3ms、`entrance_bounce` = 7ms、其余 101 条 = 1ms）；低于它就抛以 `ERROR: genXmlAnimation() error: ` 开头、点名该效果键并给出最小可满足时长的错，**一个片段都不产出**。零链模板 `entrance_appear` 走独立分支：只接受显式的原生 1ms。
- **隐藏时刻重算落地**：`__HIDEDELAY__` 占位符换成「效果起点 delay + 渲染后链长 − 1ms」；delay=0/duration=500 ⇒ 499，delay=1000/duration=2000 ⇒ 2999，语料伪影 699 不再进入输出。
- **默认无 bldLst**：`buildPageAnimationTiming` 新增第 4 个内部布尔参数（默认 `false`），`renderTimingEnvelope` 同步；开关打开时每个效果段恰一条 `<p:bldP>`，与该页 grpId 集合双向覆盖；grpId 仍按效果段从 0 起递增、页内唯一。
- **退役面清空**：多模板兄弟段分支（`comboSegments` / 兄弟段通道）、整链结束标记通道与 `maxLiteralDelay`、`TemplateValues.endDelay`、方向面五个函数全部删除；`engine.ts` 里不再出现「组合体 / combo」「整链结束标记名」「方向面函数名」「fxMotionPathLine」以及 168 / 117 / 119 / entr:1:0 这几个过期数字。
- **校验层对齐新形态**：R2 改成条件式 —— 页内没有 `<p:bldLst>` 时判**不适用**（并给出「缺省即不校验」的理由文本），存在时仍做双向覆盖校验并指认不匹配的 grpId。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · engine.ts：duration 缩放整条链 + 隐藏时刻重算 + 默认无 `<p:bldLst>`** - `637d0ff3` (feat)
2. **Task 2: trigger.ts：清理退役口径注释，触发语义与首效果规则保持不变** - `d1d6d98d` (docs)
3. **Task 3: validate.ts：`<p:bldLst>` 缺省时 R2 判为不适用（D3-33 / D3-34）** - `a32843a6` (feat)

**Plan metadata:** 见本计划末尾的元数据提交（SUMMARY / STATE / ROADMAP）

_Note: TDD tasks may have multiple commits (test → feat → refactor)_

## Files Created/Modified

- `src/animations/engine.ts` — 引擎层主体：新增按段缩放与 D_min 判定的纯函数、隐藏时刻重算、`<p:bldLst>` 内部开关；删除退役的多模板兄弟段分支与方向面；旧口径注释与过期数字全部改写。
- `src/animations/trigger.ts` — 触发层：语义与函数签名一字未动，只把头部决策清单补到新口径（D3-19/D3-23 退役、D3-35 grpId 口径、D3-33/D3-34 默认无 bldLst）。
- `src/animations/validate.ts` — 校验层：R2 标题与修复提示改成 D3-34 新口径、na 时给出理由文本（新增可选 `note` 字段）、清掉已退役的「一个效果名占多段」注释。
- `.planning/phases/03-xml/03-VALIDATION.md` — 只改本计划自己的行：03-02 的三条 layer citations（与各任务 `<layers>` 逐字一致）+ D3-25/D3-28、D3-30/D3-31、D3-33/D3-34 四行的可执行命令与判红条件；状态列、勾选框、`Approval: pending` 与 `nyquist_compliant` 一律未动。

## Decisions Made

- **D_min 的下界按「链终点段 newDur ≥ 1ms」判定，且在任何除法结果落到输出之前就拒绝。** 「渲染后链跨度精确等于用户 duration」不是对任意 duration 都成立的不变式 —— 时长小到链终点段被取整成 0ms 时差额无处可放，契约在数学上无解。此时必须抛错拒绝，而不是返回一条跨度 ≠ 用户 duration 的 XML。
- **缩放结果挂在 WeakMap 上，不进 `PreparedEffect`。** 04-01 的黄金指纹（sha256）钉死了 `prepareEffects` 的序列化形态，多一个字段就破约；`scaleByEffect` 与既有的 `behaviorByEffect` 同构，效果对象被回收时条目自动消失。
- **`renderTimingEnvelope` 的第三参数默认 `false`。** 计划只规定了 `buildPageAnimationTiming` 的默认值为 `false`；让内层函数的默认值与之保持一致，「缺省即不输出 `<p:bldLst>`」这条口径才不会被绕过。
- **「缺省即不校验」的理由文本由 `AnimationValidationRuleResult` 新增的可选 `note` 字段承载。** 计划要求结论里给出理由文本，但结果类型原本没有承载位；`note` 是纯增量（只在 `status === 'na'` 时给），不影响其它规则的判定，也不改既有字段的含义。
- **链终点段的并列判据固定为「取文档顺序靠后的一段」。** 语料里存在多段同刻收束（`entrance_bounce` 的尾部若干段落在同一刻度上），判据不写死就会出现两种都「看起来成立」的实现，断言也判不红。
- **`deriveFillForEffect` 的 `family` 形参保留但不再参与推导。** D3-36 之后 fill 不再按家族推导，但函数是导出面的一部分，签名保持不变；未显式给 fill 时返回 `undefined`，`rewriteInnerFill` 原样返回片段，一个字符都不改。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] 清理 validate.ts 里已退役的「一个效果名占多段」注释**
- **Found during:** Task 3（validate.ts 的 R2 条件式）
- **Issue:** Task 3 的 `<action>` 只点名了 R2 的判定，但 validate.ts 里还留着三处按旧口径写的注释（`segmentCount` 的「组合体 = 2」、R7 的修复提示「组合体一个效果占两段」、R7 的注释「组合体算 2」）。计划的成功标准明确要求「旧口径注释全部改写」，留着会让下一波按旧口径读文档。
- **Fix:** 三处注释改写成新口径（「一个实例键恒定占 1 段」），**判定逻辑一律没动**。
- **Files modified:** src/animations/validate.ts
- **Verification:** `npx tsc --noEmit -p tsconfig.json` 退出 0；`node tests/run-all.cjs` 仍是 17 files / 16 failed（与计划记录的既有基线一致）。
- **Committed in:** a32843a6（任务 3 的提交里）

**2. [Rule 3 - Blocking] 删除方向面退役后残留的未用类型 import**
- **Found during:** Task 1（engine.ts 的退役面清理）
- **Issue:** `AnimationDirection` 的 import 在方向面五个函数删除后已无人使用 —— 留着就是一个指向已退役面的悬空引用。
- **Fix:** 从 `src/core-interfaces` 的类型 import 列表里去掉它。
- **Files modified:** src/animations/engine.ts
- **Verification:** `npx tsc --noEmit -p tsconfig.json` 退出 0，stdout 无 error TS 行。
- **Committed in:** 637d0ff3（任务 1 的提交里）

---

**Total deviations:** 2 auto-fixed (1 missing critical, 1 blocking)
**Impact on plan:** 两处都属于「旧口径清干净」这同一个目标，没有引入新功能、没有扩大范围。判定逻辑与触发语义一字未动。

## Issues Encountered

- **既有测试套件的 `<p:bldP>` 断言现在会红 —— 这是 D3-33 的预期结果，不是回归。** `tests/animation-engine.test.cjs` 的 SC3 断言写着「`<p:bldP spid="2" grpId="0" animBg="1"/>` 存在」「`</p:tnLst>` 之后紧跟 `<p:bldLst>`」，而 D3-33 明确推翻了 D3-07（「每效果一条 p:bldP」）。计划把测试套件的断言改写划归 03-03 / 03-04，本计划不碰套件。
- **套件基线未变**：`node tests/run-all.cjs` 在本计划前后都是 **17 files / 16 failed**（计划「观察项」里记录的既有基线），失败的 16 个文件集合也没有变化 —— 没有新增失败。
- **量链跨度的测量方法**：第一次跑行为断言时，把 `<p:cBhvr>` 层的 `dur` 与 `<p:cond>` 的 `delay` 分成两次正则扫描再按下标配对，量出来的链跨度是错的（`entrance_bounce@1000` 量成 917）。改成「同一个 `<p:cBhvr>` 块内的 `dur` 与 `delay` 配对」之后，102 条非零链模板在 duration=1000 时链跨度全部精确等于 1000 —— 实现本身没问题，是量法有问题。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **03-03（契约守卫与公开面）可以直接接上**：引擎的导出面没有新增也没有删除公开符号，只删掉了内部的五个方向面函数；`buildPageAnimationTiming` 与 `renderTimingEnvelope` 各多了一个**可选**布尔参数，既有调用方不受影响。
- **03-04（引擎套件）有明确的断言清单可落**：链跨度精确等于用户 duration（断言落在链跨度上，不落在各段时长之和上）、D_min 三段（= D_min 成功 / < D_min 抛点名错 / D_min = 1 的普通模板 duration = 1 成功）、零链拒绝（缺省 duration → 「duration 必填」；显式 ≠ 1 → 「只接受原生 1ms」；显式 = 1 → 原生 1ms）、隐藏时刻 499 / 2999、默认无 `<p:bldLst>`、开关置真时 bldP 与 grpId 双向覆盖、cTn id 从 3 起连续、grpId 页内唯一。
- **03-05（COM 实测）需要知道的两件事**：输出的 `<p:timing>` 里现在**没有** `<p:bldLst>`（真实 PowerPoint 的形状级动画 104/104 页也没有），隐藏时刻是重算出来的 499 / 2999 而不是语料字面值。
- **Phase 4（写盘与公开 API）**：`<p:bldLst>` 开关目前是引擎内部的布尔参数，Phase 4 才对外暴露；扩展参数（accel / decel / easing）与方向面的最终形态由 03-03 落。

---
*Phase: 03-xml*
*Completed: 2026-11-30*

## Self-Check: PASSED

- `src/animations/engine.ts` — FOUND
- `src/animations/trigger.ts` — FOUND
- `src/animations/validate.ts` — FOUND
- `.planning/phases/03-xml/03-VALIDATION.md` — FOUND
- `.planning/phases/03-xml/03-02-SUMMARY.md` — FOUND
- `637d0ff3`（任务 1）— 在 HEAD 的历史里（ancestor）
- `d1d6d98d`（任务 2）— 在 HEAD 的历史里（ancestor）
- `a32843a6`（任务 3）— 在 HEAD 的历史里（ancestor）
- `3fe19768`（SUMMARY 提交）— 在 HEAD 的历史里（ancestor）
- `git status --short -- src/animations/` 为空（引擎层没有未提交的改动）
