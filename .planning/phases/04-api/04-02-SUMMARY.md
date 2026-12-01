---
phase: 04-api
plan: "02"
subsystem: core
tags: [pptx, ooxml, animation, prm-04, write-time-context, silence-degradation, r6, r7]

# Dependency graph
requires:
  - phase: 04-api (04-01)
    provides: "写盘期 `resolveEffect` 选项只剩 `params`（`type` 已摘）；E-ANIM-104 / E-ANIM-105 的调用期拒绝段原样保留"
  - phase: 03-xml
    provides: "`buildAnimationValidationContext` / R6 / R7 的既有形状与 `makeXmlSlide` 单一写盘汇合点"
provides:
  - "写盘期不再有任何读取 `extensions.effectOptions.direction` 的路径：`readAnimationDirection` 整函数删除，`resolveAnimationContextEffect` 的 `resolveEffect` 选项只剩 `params`"
  - "带未知 `extensions` 键的页面写盘期 ctx 保持完整（`effects.length === 1`），R6 / R7 仍是 `pass` 而不是静默变 `na`"
  - "可执行回归：`tests/animation-extended.test.cjs` 第 7 节 16 项断言（改前实测 11 条 FAIL，全部指向「ctx 降级」）"
affects: [04-03, 04-04, phase-4]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 2090
  tasks: 2
  commits: 2

# Commits (#3968) — measured, never narrated.
commits: 2
plan_head_before: a9c7f5cf6bf780f2008992c96c6400260f9243af
plan_head_after: 7d155f87ebd195f89d8963f113fb8e03cceb241f

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "写盘期只读「渲染必需」的配置面：`resolveEffect` 的选项对象现在只剩 `params`，任何已退役键（direction / type）都不留读取路径"
    - "退化兜底保留、伪失败来源消除：`buildAnimationValidationContext` 的整页 ctx 退化分支原样保留（对真解析失败仍正确），只切断「退役键伪造解析失败」这一条假阳性"
    - "静默降级必须用 ctx 形状断言钉死：断言 `effects.length`、逐字段 ctx 相等、R6/R7 的 `pass`（并显式断言 `!== 'na'`），而不是只跑测试看退出码"

key-files:
  created: []
  modified:
    - src/gen-xml.ts
    - tests/animation-extended.test.cjs

key-decisions:
  - "只删「读取」，不动「拒绝」：顶层 `direction` 在调用期已被 `validateAnimationConfig` 恒抛（E-ANIM-104），写盘期拿不到带 direction 的配置，因此写盘期不需要第二条拒绝路径"
  - "`buildAnimationValidationContext` 的整页 ctx 退化分支与降级 warning 文案逐字保留 —— 它对未知效果名 / 未知 presetKey 仍是正确行为，本计划只消除伪失败来源"
  - "新增断言做成「缺数组也不崩」的取值式写法（`ctx.effects || []`），让改动前的源码跑出 11 条具名 FAIL 而不是 TypeError —— 静默降级的证据必须可读"
  - "R6 / R7 的证据必须走 `makeXmlSlide()`：单独调 `buildAnimationValidationContext()` 时这两条规则天然是 `na`（`buildRenderFailureReport` 就用 `''` 当 XML），只有整页 XML 与 ctx 同时在场才成立"

patterns-established:
  - "「静默降级」类回归一律断言 ctx 形状 + 规则状态，并显式断言 `status !== 'na'`；只断言「不抛错」会把退化的页面判绿"
  - "非空洞验证的可复现步骤：`git show HEAD~1:src/gen-xml.ts > src/gen-xml.ts` → 跑断言（应红）→ `git checkout -- src/gen-xml.ts` 恢复"

requirements-completed: [PRM-04, PRM-02]

coverage:
  - id: D1
    description: "写盘期不再读取 `extensions.effectOptions.direction`：`readAnimationDirection` 定义与调用点均为 0 处，`resolveEffect` 选项只剩 `params`"
    requirement: PRM-04
    verification:
      - kind: unit
        ref: "grep 计数（readAnimationDirection / AnimationDirection / AnimationConfig 均为 0；AnimationEntry 为 2）+ ./node_modules/.bin/tsc --noEmit -p tsconfig.json（exit 0）"
        status: pass
    human_judgment: false
  - id: D2
    description: "带未知 `extensions` 键（含退役 direction）的页面写盘期 ctx 保持完整：effects.length = 1、presetClass = entr、trigger = click、segmentCount = 1、无降级 warning、与干净页面 ctx 逐字段相同"
    requirement: PRM-04
    verification:
      - kind: unit
        ref: "node tests/animation-extended.test.cjs 第 7 节（8 项 ctx 形状/警告/相等断言）"
        status: pass
    human_judgment: false
  - id: D3
    description: "R6 / R7 在带未知 `extensions` 键的页面上是 `pass` 而不是 `na`：`validateAnimationTiming(makeXmlSlide(slide), ctx)` 两条规则均为 `pass`（显式 `!== 'na'`）、`report.ok === true`、`makeXmlSlide()` 不抛错"
    requirement: PRM-02
    verification:
      - kind: integration
        ref: "node tests/animation-extended.test.cjs 第 7 节（R6 / R7 / ok / 不抛错共 5 项断言）"
        status: pass
    human_judgment: false
  - id: D4
    description: "SC5 逐字节口径不受影响：未调用 `addAnimation` 的页面仍一个字节都不变，已有页面的写盘字节与退役键无关"
    requirement: PRM-04
    verification:
      - kind: integration
        ref: "node tests/animation-api.test.cjs（5 份 SC5 黄金样本 + legacyAnimation 逐字节比较，79 项 PASS）"
        status: pass
    human_judgment: false

# Metrics
duration: 12min
completed: 2026-12-01
status: complete
---

# Phase 04: 幻灯片动画 API、写盘注入与扩展参数 Summary（计划 04-02）

**写盘期那条「活着的」方向读取路径被整条拆除：带未知 `extensions` 键的页面 ctx 不再退化成只剩 `pageNumber`，R6 / R7 从静默 `na` 恢复为 `pass`，并被 16 项可执行断言钉死。**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-12-01T14:23:31Z
- **Completed:** 2026-12-01T14:36:00Z
- **Tasks:** 2（均为 auto）
- **Files modified:** 2

## Accomplishments

- `src/gen-xml.ts` 的 `readAnimationDirection` 整函数（含 JSDoc 与嵌套 `extensions.effectOptions` 读取）删除，`resolveAnimationContextEffect` 里 `resolveEffect` 的 `direction` 键删除 —— 写盘期的 `resolveEffect` 选项现在只剩 `params` 一个键（`type` 由 04-01 摘掉）。
- 两个随之成为死码的 `import type`（`AnimationConfig` / `AnimationDirection`）移除；`AnimationEntry` 保留（导入 1 处 + 形参 1 处，计数仍为 2）；`tsc --noEmit` 退出码 0。
- `tests/animation-extended.test.cjs` 新增第 7 节（16 项断言）：写盘期 `buildAnimationValidationContext` 在未知 `extensions` 键下 `effects.length` 仍为 1、`presetClass`/`trigger`/`segmentCount` 不变、降级 warning 消失、两页 ctx 逐字段相同、两页写盘字节相同，并断言 `validateAnimationTiming(makeXmlSlide(slide), ctx)` 的 R6 / R7 均为 `pass`（显式 `!== 'na'`）与 `report.ok === true`。
- **静默退化被实跑证明存在**：改前源码下同一节断言跑出 11 条具名 FAIL（`effects.length` 得 0、ctx 只剩 `{"pageNumber":1}`、R6/R7 得 `na`、降级 warning 在场），而 `makeXmlSlide()` 竟然照样不抛错 —— 这正是「静默变 na」的形状。
- 兜底逻辑未动：`buildAnimationValidationContext` 的 `unresolved > 0` 整页退化分支与那段「有 N 条动画配置无法解析」文案逐字保留（对真解析失败仍正确）。

## Task Commits

Each task was committed atomically:

1. **Task 1: 删除写盘期的方向读取函数、它的调用点与两个死码导入** - `b6149ff6` (feat)
2. **Task 2: 在 extended 套件补写盘期 ctx 不降级的回归断言** - `7d155f87` (test)

**Plan metadata:** 本文件提交（docs: complete plan）

## Files Created/Modified

- `src/gen-xml.ts` — 删除 `readAnimationDirection`（含 JSDoc 与嵌套读取）+ `resolveAnimationContextEffect` 里的 `direction` 键 + `AnimationConfig` / `AnimationDirection` 两个 `import type`；调用点注释改成完整口径（D-19 路线 A 的 `type`、D-13/D-17 的未知 extensions、D-11 的方向面退役）。`buildAnimationValidationContext` 与 `makeXmlSlide` 的注入位置、短路、文案一律未动。
- `tests/animation-extended.test.cjs` — 文件头补第 5 条口径；顶部补 `genXmlModule` / `validateModule` / `SlideClass` 三个模块装载；新增第 7 节（写盘期 ctx 形状 8 项 + R6/R7/ok/不抛错 5 项 + 两页字节相等 1 项 + 干净页面 2 项，共 16 项）。既有 68 项断言一字未改。

## Decisions Made

- **只删「读取」，不动「拒绝」**：顶层 `direction` 在调用期已被 `validateAnimationConfig` 恒抛（E-ANIM-104），写盘期拿不到带 direction 的配置，因此无需第二条拒绝路径；`E-ANIM-104 / E-ANIM-105` 与其守卫顺序完整保留（`animation-direction` 套件与 registry 守卫全绿）。
- **退化兜底保留**：`buildAnimationValidationContext` 的整页退化分支只对「真解析失败」有价值，本计划切断的是「退役键伪造解析失败」这条假阳性来源（计划口径决定 1）。
- **断言写成「缺数组也不崩」**：`(unknownWrite.ctx.effects || [])` / `(unknownEffects[0] || {})` 让改前源码给出 11 条具名 FAIL 而不是 TypeError —— 静默降级的证据要可读。
- **R6 / R7 的证据必须走写盘路径**：单独调 `buildAnimationValidationContext()` 时这两条天然 `na`（`buildRenderFailureReport` 就用 `''` 当 XML），只有整页 XML 与 ctx 同时在场才成立，所以用 `makeXmlSlide()` 产出再喂 `validateAnimationTiming`。

## Deviations from Plan

None - plan executed exactly as written.

（唯一的实现细节自由：回归断言的取值式写法 `ctx.effects || []` 是为了让「改前跑出 11 条具名 FAIL」这条非空洞验证可读，不改变断言意图。非空洞验证本身用 `git show HEAD~1:src/gen-xml.ts` 临时回滚源码、跑断言见红、再 `git checkout -- src/gen-xml.ts` 恢复，工作树最终干净。）

## Issues Encountered

None。Task 1 的三处编辑（导入 / 整函数 / 调用点）一次命中；Task 2 首次跑出 TypeError（改前源码下 `ctx.effects` 为 undefined），改成取值式断言后复跑即得 11 条具名 FAIL，随后恢复源码、复跑 84/84 通过。

## Verification Results

| 命令 | 结果 |
|---|---|
| `node tests/animation-extended.test.cjs` | exit 0 · **84/84**（HEAD 基线 68，+16） |
| `node tests/animation-api.test.cjs` | exit 0 · 79 PASS / 0 FAIL（含 SC5 五份黄金样本） |
| `node tests/animation-validation.test.cjs` | exit 0 · 209 项 / 失败 0 |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | exit 0 |
| `node scripts/assert-registry-contract.cjs` | exit 0 · `OK: registry contract guard passed (exports=7, tracked key=exit_fade)` |
| `node tests/run-all.cjs` | exit 0 · 17 files / 0 failed |
| `grep -c 'readAnimationDirection'` @ src/gen-xml.ts | 0（HEAD 2） |
| `grep -c 'AnimationDirection' / 'AnimationConfig'` @ src/gen-xml.ts | 0 / 0（HEAD 4 / 2） |
| `grep -c -F 'AnimationEntry'` @ src/gen-xml.ts | 2（HEAD 2，导入 + 形参） |
| 改前源码（`git show HEAD~1:src/gen-xml.ts`）跑 extended 第 7 节 | exit 1 · **11 条 FAIL**（ctx 降级 / R6 na / R7 na / 降级 warning / ctx 不等） |
| 改后实跑探针（写盘期 ctx + `makeXmlSlide` + `validateAnimationTiming`） | 干净页面与带 extensions 页面：`effects.length=1`、`R6=pass`、`R7=pass`、`ok=true`、无 warning |

## User Setup Required

None - 无新增依赖、无配置变更、无迁移步骤。

## Next Phase Readiness

- 04-04 的上游数组端到端回归现在具备前提：写盘期 ctx 不再因未知 `extensions` 键降级，带 extensions 的载荷可以照常写盘并保持 R6 / R7 有效。
- 04-03 的三处公开类型注释改写与本计划无交集（files_modified 只有 `src/gen-xml.ts` 与 `tests/animation-extended.test.cjs`）。
- 遗留（非本计划改动面）：`src/bld/**` 编译产物里仍残留旧口径；`src/gen-xml.ts` 的既有 eslint 债未动（eslint 在 HEAD 已有 62 个既有错误，计划明确不用它当闸门）。

## Self-Check: PASSED

- **must_haves.truths**
  1. PRM-04 写盘期要求成立（verification: backstop）—— PASS。带 `extensions.effectOptions.direction` 的配置：`buildAnimationValidationContext(slide).effects.length === 1`（改前实测 0），且不再写「有 N 条动画配置无法解析」的 warning。
  2. `readAnimationDirection` 整函数（含 JSDoc）与调用点已删除，写盘期方向键无任何读取路径 —— PASS（`grep -c` = 0，HEAD 2）。
  3. 两个 type 导入移除、`AnimationEntry` 保留、`tsc --noEmit` 退出码 0 —— PASS（0 / 0 / 0 / 2，tsc exit 0；不依赖 lint）。
  4. R6 / R7 在有未知 extensions 键的页面上恢复 `pass` 而不是 `na` —— PASS（`validateAnimationTiming(makeXmlSlide(slide), ctx)` 两条均 `pass`、显式 `!== 'na'`、`ok === true`）。
  5. SC5 逐字节不受影响 —— PASS（`tests/animation-api.test.cjs` 79 项全绿，5 份黄金样本逐字节断言未变）。
- **prohibitions**
  1. MUST NOT 让退役键触达解析器后又被静默吞掉（transparency）—— PASS。读取路径已物理删除；整页退化兜底保留但已有回归把「伪失败」与「真失败」区分开（改前 11 条具名 FAIL 即证据）。
- **acceptance_criteria**：两个任务逐条实跑通过（见 Verification Results 表）。Task 2 的「删除前会失败」一条已用临时回滚源码实测 11 条 FAIL，随后恢复并复跑 84/84。
- **未提交的脏文件**：`.planning/config.json`、`.planning/state.json`、`demos/node/*`、`05-RESEARCH.md`、`a.json`、`debug.log`、`probe-com.ps1` 等一律未 add、未删除；本计划创建的临时探针文件已删除。
