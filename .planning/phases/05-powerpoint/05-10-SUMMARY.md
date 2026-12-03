---
phase: 05-powerpoint
plan: 10
subsystem: testing
tags: [regression, gating, corpus, zero-chain, pptx, animation]

# Dependency graph
requires:
  - phase: 05-powerpoint
    provides: "05-03 的 84 份仓内真实语料夹具（42 整页 + 42 片段）、05-09 的共享 demo 基线模块（四张模板表 + 注册表自算）"
  - phase: 05-powerpoint
    provides: "05-01 的静态校验器 validateAnimationTiming（R1–R7 规则表）与 05-08 的错误契约"
provides:
  - "审计测试五组全部无条件执行：ANIMATION_VALIDATION_PHASE05 门控退役，组 1 / 组 2 之二 / 组 4 进 npm test 常态"
  - "42 页真实语料段无条件执行：ANIMATION_VALIDATION_CORPUS 门控退役，语料自检进 npm test 常态"
  - "零链按能力取时长的回归断言（按模板记录 chainLength === 0 判定，不写死效果名）"
  - "R7 注释的作废实测数字（134 = 134）已刷新成不含具体数字的当前口径"
affects: [05-11, 05-12, 05-13, phase-05-verification, npm-test]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
actuals:
  tokens: 3404
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "门控原则（D5-13）：只依赖仓内夹具的断言一律进 npm test 常态；只依赖外部环境的才门控（唯一保留的是 COM 套件）"
    - "零链判定按模板记录的 chainLength === 0 读，不写死效果名、不读 MANIFEST.json"

key-files:
  created: []
  modified:
    - tests/animation-phase05-audit.test.cjs
    - tests/animation-validation.test.cjs
    - src/animations/validate.ts

key-decisions:
  - "两处环境变量门控（ANIMATION_VALIDATION_PHASE05 / ANIMATION_VALIDATION_CORPUS）整体退役：它们的断言段只依赖仓内夹具（84 份语料 + 生成器 + demo 脚本），门控绿而检查红等于闸门形同虚设（D5-13）"
  - "COM 套件的门控语义一字未动：PPTX_TEST_COM_RUN 不设 ⇒ SKIPPED + 退出码 0；PPTX_TEST_COM_REQUIRED=1 且 COM 不可用 ⇒ 失败 —— 它真的依赖外部环境（本机装没装 Office）"
  - "零链回归断言落 tests/animation-validation.test.cjs（不新开测试文件，D5-12）；判定按四张模板表的 chainLength === 0 读，不写死效果名"
  - "R7 的 JSDoc 只改注释：VALIDATION_RULES 表、R1–R7 判定逻辑、pass/fail/na 状态机与返回值键集合一字未改（git diff 里 validate.ts 只有 1 行注释）"

patterns-established:
  - "摘门控只改「哪一段什么时候跑」，不改断言内容：42 页语料段的规则分布（整页 R1/R3/R4/R5 pass、R2/R6/R7 na；片段 R1/R2/R4/R5 pass、R3/R6/R7 na）摘门控前后逐字相同"
  - "期望值不抄快照：零链事实从**模板记录**读（chainLength / defaultDuration），不读 MANIFEST.json（审计快照，不是运行期数据源）"

requirements-completed: [VLD-01, VLD-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "审计测试的组 1（42 页真实语料夹具守门）/ 组 2 之二（期望清单同源产出）/ 组 4（demo 基线闸门）移出门控，默认路径无条件执行"
    requirement: VLD-03
    verification:
      - kind: integration
        ref: "node tests/animation-phase05-audit.test.cjs"
        status: pass
      - kind: other
        ref: "! grep -q 'ANIMATION_VALIDATION_PHASE05' tests/animation-phase05-audit.test.cjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "42 页真实语料段（42 整页 + 42 片段）无条件执行，ANIMATION_VALIDATION_CORPUS 门控退役"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs"
        status: pass
      - kind: other
        ref: "! grep -q 'ANIMATION_VALIDATION_CORPUS' tests/animation-validation.test.cjs"
        status: pass
    human_judgment: false
  - id: D3
    description: "零链按能力取时长的回归断言：非 1ms duration ⇒ 报错且点名该效果；1ms duration ⇒ 通过（判定按 chainLength === 0，引擎零改动）"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs (场景九之二：零链模板按能力取时长)"
        status: pass
      - kind: other
        ref: "git status --porcelain -- src/animations/engine.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "R7 注释的作废实测数字已刷新成当前口径；VALIDATION_RULES 表与返回值键集合未改"
    requirement: VLD-01
    verification:
      - kind: other
        ref: "git diff --numstat -- src/animations/validate.ts (1 insertion / 1 deletion, 0 non-comment lines)"
        status: pass
      - kind: other
        ref: "./node_modules/.bin/tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: false
  - id: D5
    description: "COM 套件门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ SKIPPED + 退出码 0"
    requirement: VLD-02
    verification:
      - kind: integration
        ref: "node tests/com-animation.test.cjs"
        status: pass
    human_judgment: false
  - id: D6
    description: "默认路径全量回归：17 个测试文件 / 0 失败，断言总数从 31 / 209 升到 53 / 806"
    requirement: VLD-03
    verification:
      - kind: integration
        ref: "node tests/run-all.cjs"
        status: pass
    human_judgment: false

# Metrics
duration: 22min
completed: 2026-12-03
status: complete
plan_head_before: 7526ff1bd310d0ce0d7ea4650107260226807c96
plan_head_after: 1edf4fa141935db8adeed64d9fc413c40f15d65c
---

# Phase 05 Plan 10: 静态校验门控退役与零链回归断言 Summary

**两处环境变量门控整体退役，只依赖仓内夹具的断言段全部进了 `npm test` 默认路径；零链「按能力取时长」的回归断言落地，校验规则表与引擎一字未改。**

## Performance

- **Duration:** 22 min
- **Started:** 2026-12-03T02:52:37Z
- **Completed:** 2026-12-03T03:00:14Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- **审计测试的五组全部无条件执行**（`tests/animation-phase05-audit.test.cjs`）：`ANIMATION_VALIDATION_PHASE05` 门控退役，组 1 / 组 2 之二 / 组 4 与组 2 结构契约 / 组 3 / 组 5 一起在默认路径里跑。断言总数 **31 → 53**，输出里不再有 SKIP 行。
- **42 页真实语料段无条件执行**（`tests/animation-validation.test.cjs`）：`ANIMATION_VALIDATION_CORPUS` 门控退役，`runRealCorpusChecks()` 默认就进断言计数。断言总数 **209 → 806**。语料段的规则分布摘门控前后**逐字相同**（整页 `R1/R3/R4/R5 = pass`、`R2/R6/R7 = na`；片段 `R1/R2/R4/R5 = pass`、`R3/R6/R7 = na`）—— **na 仍然不是 pass**。
- **零链按能力取时长的回归断言落地**（D5-12）：新增「场景九之二」，从四张模板表按 `chainLength === 0` 读出零链模板（**不写死效果名、不读 MANIFEST.json**），断言「非 1ms duration ⇒ 抛错且点名该效果」「1ms duration ⇒ 通过并渲染出带 presetID 的行为节点」两侧。**`src/animations/engine.ts` 零改动**（D5-10）。
- **R7 注释的作废数字已刷新**（`src/animations/validate.ts`）：那句写死的「实测 134 = 134」换成不含具体数字的当前口径。VALIDATION_RULES 表、R1–R7 判定逻辑、pass/fail/na 状态机与返回值键集合（ok / pageNumber / skipped / skipReason / rules / effects / errors）**一字未改** —— git diff 里 validate.ts 只有 1 行注释行。
- **COM 套件门控语义一字未动**：不设 `PPTX_TEST_COM_RUN` ⇒ 输出 `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1` 且退出码 0；`tests/com-animation.test.cjs` 与 `scripts/com-verify.ps1` 都不在本计划的 diff 里。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · 审计测试组 1 / 组 2 之二 / 组 4 移出环境变量门控** - `90610812` (test)
2. **Task 2: 42 页真实语料段转常态 + 零链按能力取时长的回归断言** - `81caaa1b` (test)
3. **Task 3: R7 注释的作废数字刷新 + 全量回归 + 门控语义不变的复核** - `1edf4fa1` (docs)

**Plan metadata:** 3 task commits（本计划无独立 metadata commit；SUMMARY 与 STATE / ROADMAP 更新在后续 commit 中）

## 实测基线（实施时重取，非抄旧数）

| 命令 | 摘门控前 | 本次实测 | 退出码 |
|------|---------|---------|-------|
| `node tests/animation-phase05-audit.test.cjs` | 合计 31 项检查，失败 0 项。 | **合计 53 项检查，失败 0 项。** | 0 |
| `node tests/animation-validation.test.cjs` | 合计 209 项检查，失败 0 项。 | **合计 806 项检查，失败 0 项。** | 0 |
| `node tests/run-all.cjs` | 17 files / 0 failed | **17 files / 0 failed** | 0 |
| `node tests/com-animation.test.cjs` | SKIPPED + 退出码 0 | **SKIPPED + 退出码 0**（语义未变） | 0 |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 干净 | **干净（0 条诊断）** | 0 |

> 摘门控前 209 → 摘门控后 806 的增量（+597）= 42 页语料段（592 项）+ 新增零链断言（5 项）。
> 语料段自身在旧版本里手动开门也是 801 项（209 + 592）⇒ **本计划没有增删任何既有断言**。

### 全量回归的逐文件断言总数（`node tests/run-all.cjs`，17 文件 / 0 失败）

| 测试文件 | 断言数 |
|---------|-------|
| animation-direction.test.cjs | 44/44 |
| animation-engine.test.cjs | 143/143 |
| animation-extended.test.cjs | 84/84 |
| animation-params.test.cjs | 191/191 |
| animation-phase05-audit.test.cjs | 53 项检查，失败 0 项 |
| animation-registry.test.cjs | 2007/2007 |
| animation-seq-conditions.test.cjs | 21/21 |
| animation-validation.test.cjs | 806 项检查，失败 0 项 |
| animation-api / animation-combo-group / animation-exit-visibility / animation-exit / animation-fill-polarity / animation-regression / animation-templates / com-animation / custom-id | 全部 PASS（30 / 23 / 26 / 58 / 61 checks 等） |

## Files Created/Modified

- `tests/animation-phase05-audit.test.cjs` — 删掉 `PHASE05_GATE` 常量与 `if (PHASE05_GATE) {...} else { SKIP }` 分发块，组 1 / 组 2 之二 / 组 4 改为无条件调用；文件头的「执行分层」段改写成 D5-13 口径；:23 / :37 / :45 三处写死的旧页数 / 效果数（122 / 134）改成读共享基线模块的动态措辞。
- `tests/animation-validation.test.cjs` — 删掉 `CORPUS_GATE` 常量与 SKIP 分发块，`runRealCorpusChecks()` 无条件执行；新增 `runZeroChainDurationChecks()`（场景九之二，D5-12）；文件头两处提到环境变量的注释改写成「已按 D5-13 转常态」。
- `src/animations/validate.ts` — 只改 R7 的 JSDoc 一行：作废的「实测 134 = 134」换成「两侧数的是同一批行为段」。

## Decisions Made

1. **门控退役判据用「只依赖仓内夹具」而不是「跑得快慢」**（D5-13）。组 1 的 84 份夹具、组 2 的期望清单与生成器、组 4 的 demo 脚本与共享基线模块全在仓内 ⇒ 三段无条件执行；COM 套件依赖本机 Office ⇒ 门控保留。判据落在依赖面上，不落在耗时上。
2. **零链模板的取法读四张模板表而不是 MANIFEST.json**：MANIFEST 是审计快照、不是运行期数据源（D5-12 / D-19 同源纪律）。判定字段是 `chainLength`（链的跨度口径），不是 `defaultDuration`（整链总长）—— 零链模板的 `defaultDuration` 恰好也是 1，但那是巧合，不能拿它当判据。
3. **零链断言落既有文件、不新开测试文件**（D5-12 落点二选一取 `tests/animation-validation.test.cjs`）：该文件已经是静态校验器的行为证据所在，零链「按能力取时长」正是校验面的一部分，与 R1–R7 注入段同处一室最自然。
4. **零链断言除了「抛不抛错」还钉了「错误消息点名该效果」与「1ms 真的渲染出带 presetID 的行为节点」**：只断言「抛错」会被一条与效果无关的报错蒙混过去（那种断言永远红或永远绿，都证明不了任何事）。

## Deviations from Plan

None — plan executed exactly as written.

**Total deviations:** 0 auto-fixed
**Impact on plan:** 无范围蔓延；三个任务的改动面严格落在计划许可的三处文件里。

## Issues Encountered

- **场景编号撞车（自行处置，非计划缺陷）**：把零链断言插进 `tests/animation-validation.test.cjs` 时，最初起名「场景八」，与既有的「场景八：42 页 + 42 片段真实语料自检」撞号。改用该文件既有的「之 N」分层写法，落点为「场景九之二：零链模板按能力取时长（D5-12）」，既有段落的编号与文案一字未动。
- **零链断言从顶层语句改为函数**：初版写在模块顶层（与该文件里场景一–场景六的写法一致），但它需要在 `runRuleInjectionChecks()` 之后、汇总之前跑 ⇒ 改成 `runZeroChainDurationChecks()` 并挂进 promise 链，与 `runRealCorpusChecks()` / `runRuleInjectionChecks()` 同一形态。断言内容与判定口径未变。

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- **05-11**（WR-01 / WR-02 / WR-03 三条 code review warning 闭合 + deferred-items 收口）可立即开工：本计划没有触碰 `src/slide.ts` / `src/gen-xml.ts`，那三条 warning 的落点原样在位。
- **05-12**（COM 族判定改读产物 XML + accel/decel 期望值重生 + `--full` 基线）可立即开工：COM 套件的门控语义与 `tests/com-animation.test.cjs` 均未被本计划改动。
- **05-13**（四份活规划文档基线刷新 + Phase 3 九项 UAT 重判定）可立即开工：本计划已把两个环境变量门控从代码里彻底删干净，文档刷新时不再需要提到它们。
- **注意（给 05-13）**：本计划把 `src/animations/validate.ts` 的 R7 注释刷新成「不含具体数字」的表述。若 05-13 要在文档里给出当前的效果总数基线，应从**共享基线模块**（`demos/node/demo_animation_baseline.cjs`）读，不要在代码注释里写死数字 —— 那正是本计划删掉的那个坑。
- **Phase 3 的九项 UAT 仍待人工签**：本计划只动静态校验侧的门控与断言，**没有任何一项需要真实 PowerPoint 的结论被改变**；放映观感 / WPS-Impress 兼容性等人工 UAT 项原样留给 `/gsd-verify-work 5`。

## Self-Check: PASSED

- [x] 三个任务全部执行并各自独立提交（`90610812` / `81caaa1b` / `1edf4fa1`）
- [x] 每个任务的 `<acceptance_criteria` 逐条跑过命令验证（见下）
- [x] 计划级 `<verification` 三条命令全部退出码 0
- [x] Task 1（tracer）的反馈门：`node tests/animation-phase05-audit.test.cjs` 重跑仍 53 项检查 / 0 失败 ⇒ 允许继续扩展任务
- [x] `git status --porcelain -- src/animations/engine.ts` 为空（引擎零改动，D5-10）
- [x] `git status --porcelain -- tests/com-animation.test.cjs scripts/com-verify.ps1` 为空（COM 套件未动）
- [x] `src/animations/validate.ts` 的 diff 只有 1 行注释，0 行非注释改动
- [x] 42 页语料段的规则分布摘门控前后逐字相同（`R1=pass:42, R2=na:42, …`）
- [x] 工作树卫生：只 stage 本计划所属文件；会话前已有的脏文件（`.planning/config.json` / `.planning/state.json` / `demos/node/demo.js`）与未跟踪产物一律未动；未使用 `git clean` / `git stash` / `git add .`

### 逐条验收结果

**Task 1**
- `tests/animation-phase05-audit.test.cjs` 不再读取 `ANIMATION_VALIDATION_PHASE05` → PASS（grep 0 命中）
- 默认路径输出无「SKIP 组 1 / 组 2 之二 / 组 4」行 → PASS（grep -c 'SKIP' = 0）
- 退出码 0，汇总行「失败 0 项」→ PASS（合计 53 项检查，失败 0 项。）
- 断言总数 > 31 → PASS（53 > 31，取自实跑输出）
- 组 2 结构契约 / 组 3 / 组 5 的调用位置与顺序未变 → PASS（diff 只删了 else 分支，调用顺序 group2Structure → group3 → group5 → group1 → group2SameSource → group4 不变）
- 组 1 的 `REAL_SAMPLES_SLIDES` / `REAL_SAMPLES_FRAGS` 读取与 na 语义未变 → PASS（这两行不在 diff 里）
- 文件内不再出现写死的旧页数 / 效果数 → PASS（grep '122|134' = 0 命中）

**Task 2**
- 不再读取 `ANIMATION_VALIDATION_CORPUS` → PASS（grep 0 命中）
- 默认路径无「SKIP 场景八：42 页 + 42 片段真实语料自检」行 → PASS（grep -c 'SKIP' = 0）
- 退出码 0，汇总行「失败 0 项」，断言总数 > 209 → PASS（合计 806 项检查，失败 0 项。）
- 零链断言覆盖两侧且按 `chainLength === 0` 判定 → PASS（5 条新断言全绿；判定读四张模板表）
- `src/animations/engine.ts` 不在 diff 里 → PASS（git status 为空）
- 语料段规则分布未改动（R2/R6/R7 仍判 na）→ PASS（摘门控前后逐字相同）

**Task 3**
- R7 注释不含写死实测数；VALIDATION_RULES 与返回值键集合未改 → PASS（1 行注释改动，0 行非注释改动；grep '134' = 0）
- `node tests/com-animation.test.cjs` 输出 SKIPPED 且退出码 0 → PASS
- git diff 不含 `tests/com-animation.test.cjs` 与 `scripts/com-verify.ps1` → PASS（git status 为空）
- `node tests/run-all.cjs` 退出码 0，failed 计数 0 → PASS（17 files / 0 failed）
- 两个套件的断言总数都高于摘门控前（31 / 209）→ PASS（53 / 806）
- `./node_modules/.bin/tsc --noEmit -p tsconfig.json` 退出码 0 → PASS（0 条诊断）

---
*Phase: 05-powerpoint*
*Completed: 2026-12-03*
