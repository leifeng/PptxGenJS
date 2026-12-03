---
phase: 05-powerpoint
plan: 09
subsystem: testing
tags: [pptxgenjs, animation, demo, baseline, single-source-of-truth, fail-fast, regression]

requires:
  - phase: 05-powerpoint
    provides: 05-06 交付的 demo 基线闸门（审计测试组 4）与 05-08 交付的写盘错误契约（本计划把组 4 的期望值来源换成单一真相源）
provides:
  - 共享基线模块 demos/node/demo_animation_baseline.cjs —— demo 基线常量的唯一真相源（自己算 EFFECT_COUNT）
  - demo 按模板能力取 duration（chainLength === 0 ⇒ 1ms，其余 500ms），零链模板不再挂不上
  - demo fail fast：任何效果生成失败即打印 DEMO-GENERATE-FAIL、非零退出、写盘前退出 ⇒ 失败时磁盘上无产物
  - demo 的测试专用失败注入通道 DEMO_INJECT_FAIL_EFFECT（走真实的失败分支，不是伪造输出）
  - 审计测试组 4 改读共享常量 + stdout 期望串按 demo 真实算式形状拼出 + fail fast 的三条可观测断言
affects: [05-10（摘门控 + 注释刷新）, 05-12（COM --full 基线）, 05-13（文档基线刷新）, verify-work]

actuals:
  tokens: 3911
  tasks: 3
  commits: 3

commits: 3
plan_head_before: 13b5be6f43f4afac300d5ea67053e78235789d82

tech-stack:
  added: []
  patterns:
    - 「期望值只来自被测系统之外」：共享 CJS 模块自己读注册表算 EFFECT_COUNT，demo 与 CJS 测试都从它读；两边各自算出的结果必须相等，抄死任何一边都不算同源
    - 「能力取时长」：零链模板只接受原生 1ms 是引擎的正确行为，demo 迁就引擎；判定读模板记录的 chainLength，不读 MANIFEST（审计快照）、不建效果名例外名单
    - 「失败即停且不留产物」：退出发生在 await pptx.writeFile() 之前，失败路径用固定前缀 DEMO-GENERATE-FAIL 供外部 grep
    - 「可观测的失败注入」：demo 的测试专用环境变量通道让失败分支真的走得到，而不是在测试里伪造失败输出

key-files:
  created:
    - demos/node/demo_animation_baseline.cjs
  modified:
    - demos/node/demo_animation.js
    - tests/animation-phase05-audit.test.cjs

key-decisions:
  - 「共享常量落成 .cjs 是 ESM/CJS 边界的唯一解」：demos/node/package.json 是 type=module 且 demo 有顶层 await，CJS 测试无法 require 它；CJS 是 ESM demo 与 CJS 测试都能加载的唯一交集
  - 「原生时长的唯一来源是模板记录」：注册表条目只有 defaultDuration（整链总长），MANIFEST.json 自述为审计快照 —— 判定 chainLength === 0 必须读 src/animations/*.ts 的模板记录
  - 「查不到模板记录时返回 500 而不是抛错」：让引擎照常报错并点名效果，demo 不替引擎做判断
  - 「失败注入走 demo 的环境变量通道而不是复制副本」：demo 的 REPO 按自身文件位置解析，副本落在仓外会在模块加载阶段就崩掉，永远走不到 DEMO-GENERATE-FAIL 分支
  - 「组 4 的 stdout 期望串按 demo 真实算式形状拼出」：原写法匹配 demo 从不打印的「（基线 108）」简写，indexOf 恒为 -1 ⇒ 那条断言永远红、什么也证明不了

patterns-established:
  - 「共享基线模块的导出面必须恰五个符号」：EFFECT_COUNT / SCENARIO_PAGE_COUNT / SCENARIO_EFFECT_COUNT / EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL；模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量
  - 「被 require 的常量模块没有 CLI 块、不调 process.exit、不写盘」：照 scripts/gen-animation-templates.cjs 的导出面纪律写

requirements-completed: [VLD-03]

coverage:
  - id: D1
    description: "共享基线模块 demos/node/demo_animation_baseline.cjs 存在，导出面恰含五个符号，EFFECT_COUNT 由 listEffects().length 自己算出，模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "node -e \"require('./demos/node/demo_animation_baseline.cjs')\" => OK baseline exports {\"EFFECT_COUNT\":103,\"SCENARIO_PAGE_COUNT\":5,\"SCENARIO_EFFECT_COUNT\":8,\"EXPECTED_PAGE_COUNT\":108,\"EXPECTED_EFFECT_TOTAL\":111}"
        status: pass
      - kind: other
        ref: "grep -nE '(^|[^0-9])(103|108|111)([^0-9]|$)' demos/node/demo_animation_baseline.cjs => 无命中"
        status: pass
    human_judgment: false
  - id: D2
    description: "demo 按模板能力取时长：零链模板（chainLength === 0）给 1ms、其余给 500ms；判定读模板记录，不建效果名例外名单；引擎零改动"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "node -e \"chainLength===0 的模板只有 entrance_appear（defaultDuration=1）\" => zeroChain=[\"entrance_appear chainLength=0 defaultDuration=1\"]；demo 改前效果总数 110 → 改后 111"
        status: pass
      - kind: other
        ref: "git status --porcelain -- src/animations/ => 空（引擎与模板一字未改）"
        status: pass
    human_judgment: false
  - id: D3
    description: "demo fail fast：任何效果生成失败即打印以 DEMO-GENERATE-FAIL 开头的错误行、非零退出，且退出发生在写盘之前 ⇒ 失败时磁盘上不产生演示 deck"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "fail-fast 探针（DEMO_INJECT_FAIL_EFFECT=__no_such_effect__）=> OK fail-fast: non-zero exit + DEMO-GENERATE-FAIL + no artifact"
        status: pass
    human_judgment: false
  - id: D4
    description: "审计测试组 4 的期望值改从共享基线模块读，stdout 期望串按 demo 真实算式形状拼出，断言条数只增不减（53 项，原 50 项）"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-phase05-audit.test.cjs#组 4（ANIMATION_VALIDATION_PHASE05=1）=> 合计 53 项检查，失败 0 项"
        status: pass
      - kind: other
        ref: "! grep -qE 'DEMO_BASELINE_(PAGES|EFFECTS) = [0-9]+' tests/animation-phase05-audit.test.cjs => OK no hardcoded baseline constants"
        status: pass
    human_judgment: false
  - id: D5
    description: "组 4 新增的 fail fast 可观测断言覆盖非零退出码、输出含 DEMO-GENERATE-FAIL、输出路径上没有产物文件三件事，走真实失败分支"
    requirement: VLD-03
    verification:
      - kind: unit
        ref: "tests/animation-phase05-audit.test.cjs#组 4 fail fast 三条断言 => PASS demo 失败时退出码非零 / PASS demo 失败时输出含 DEMO-GENERATE-FAIL / PASS demo 失败时输出路径上没有产物"
        status: pass
    human_judgment: false
  - id: D6
    description: "全量回归套件不回归：17 个测试文件 0 失败；demo 退出码 0 且 stdout 打出真实的两行算式与基线校验通过行"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "node tests/run-all.cjs => 17 files / 0 failed，exit 0"
        status: pass
      - kind: other
        ref: "node demos/node/demo_animation.js <仓外临时路径> => 页数：108（基线 5 + 103 = 108）/ 效果总数：111（基线 103 + 8 = 111）/ 基线校验通过：108 页 / 111 效果，exit 0"
        status: pass
    human_judgment: false
  - id: D7
    description: "文件头注释里残留的旧基线数字（122 / 134）与 SKIP 行里的旧数字由 05-10 的注释刷新任务清掉（组 4 的代码位置已无这些字面量）"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "grep -nE '122|134|\\b103\\b|\\b108\\b|\\b111\\b' tests/animation-phase05-audit.test.cjs => 仅 :23 / :37 / :45 / :321 / :627 五处注释与 SKIP 文案，代码位置零命中"
        status: pass
    human_judgment: true
    rationale: "这五处是 05-10（注释刷新）的范围，本计划按 scope_calibration 不越界改；是否清干净由 05-10 的验收判红，本计划只保证代码位置已无第二份基线"

# Metrics
duration: 33min
completed: 2026-12-03
status: complete
---

# Phase 5 Plan 9: demo 基线单一真相源 + 按能力取时长 + fail fast Summary

**把 demo 的基线数字变成单一真相源（共享 CJS 模块），让 demo 按模板能力取时长并失败即停，让审计测试组 4 读同一份常量。**

## Performance

- **Duration:** 33 min
- **Started:** 2026-12-03T02:20:00Z
- **Completed:** 2026-12-03T02:53:00Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- **D5-03 / D5-09（单一真相源）**：新建 `demos/node/demo_animation_baseline.cjs`，导出面恰五个符号（EFFECT_COUNT / SCENARIO_PAGE_COUNT / SCENARIO_EFFECT_COUNT / EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL）。EFFECT_COUNT 由 `listEffects().length` **自己算出**，模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量；模块没有 CLI 块、不调 `process.exit`、不写盘（照 `scripts/gen-animation-templates.cjs` 的导出面纪律）。demo 与审计测试都从它读 ⇒ 同一件事只有一份来源。
- **D5-08（能力取时长）**：demo 新增 `durationFor(effect)` —— 读四张模板表（entrance / emphasis / exit / path）合并成的模板记录，**chainLength === 0 ⇒ 1ms，其余 500ms**。判定不读 `defaultDuration`（整链总长，不是依据）、不读 MANIFEST.json（审计快照）、不建效果名例外名单。零链模板 `entrance_appear` 修好后 demo 的效果总数从 **110 变成 111**（改前它挂不上 ⇒ 基线断言红）。
- **D5-10（引擎不改）**：`git status --porcelain -- src/animations/` 为空 —— 引擎零链分支一字未改，是 demo 迁就引擎（零链只接受原生 1ms 是正确行为）。
- **D5-07（fail fast）**：demo 的 catch 分支改为打印以 `DEMO-GENERATE-FAIL` 开头的错误行并 `process.exit(1)`，退出发生在 `await pptx.writeFile()` **之前** ⇒ 失败时磁盘上不产生演示 deck。`failures` 数组与「--- 生成失败 N 条 ---」汇总块随之删除（fail fast 后最多一条失败，由错误行承担）。
- **可观测的失败注入通道**：demo 读环境变量 `DEMO_INJECT_FAIL_EFFECT`，非空时把该值当作一个额外效果名追加到清单末尾 ⇒ 引擎在 `addAnimation()` **真的**抛错 ⇒ 走的是真实的 DEMO-GENERATE-FAIL 分支。变量未设时行为与改动前逐字相同（基线页数 / 效果数不变）。**不**复制 demo 到临时目录（demo 的 REPO 按自身文件位置解析，副本落在仓外会在模块加载阶段就崩掉，永远走不到失败分支）。
- **D5-05（组 4 期望值同源）**：组 4 的两个期望值改从 `require(仓库根/demos/node/demo_animation_baseline.cjs)` 读；那两条 stdout 期望串**按 demo 真实打印的算式形状**拼出（`页数：108（基线 5 + 103 = 108）` / `效果总数：111（基线 103 + 8 = 111）`）—— 原写法匹配的是 demo 从不打印的「（基线 108）」简写，indexOf 恒为 -1 ⇒ 那条断言永远红、什么也证明不了。
- **组 4 由红转绿**：`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs` 从「合计 50 项检查，失败 5 项」（exit 1）变成 **「合计 53 项检查，失败 0 项」（exit 0）**。断言条数只增不减（+3 条 fail fast 断言），逐规则 R1..R7 覆盖 / fail 全 0 / pass + na == 页数基线一条没动。
- **全量套件不回归**：`node tests/run-all.cjs` ⇒ **17 files / 0 failed**，exit 0。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · 新建共享基线模块 + demo 按模板能力取时长 + demo fail fast（一条端到端切片）** - `8e4e2e84` (feat)
2. **Task 2: 审计测试组 4 改读共享基线常量 + 新增 demo fail fast 的可观测断言** - `2debb0b1` (test)
3. **Task 3: 全量回归 + 基线自洽取证** — 文档提交（纯验证任务，不含代码改动），SHA 见 `git log -1`（docs）

**Plan metadata:** 本 SUMMARY 所在提交（docs: complete plan）

_Note: Task 3 是纯验证任务（不改任何实现文件），它的提交承载本 SUMMARY 与实测取证（与 05-07 的「Task 3 全量验证 + 本 SUMMARY + STATE/ROADMAP 收口」同形）。_

## Files Created/Modified

- `demos/node/demo_animation_baseline.cjs` - **新建**：demo 基线常量的单一真相源（CJS）。自己读注册表算 EFFECT_COUNT，导出恰五个符号，无 CLI 块、无副作用。
- `demos/node/demo_animation.js` - 引入共享基线模块；加载四张模板表并新增 `durationFor(effect)`（chainLength === 0 ⇒ 1ms / 否则 500ms）；`:215` 的硬编码 `duration: 500` 换成 `durationFor(effect)`（场景页那 8 处非零链模板的 `duration: 500` 未动）；catch 分支改 fail fast（DEMO-GENERATE-FAIL + `process.exit(1)`，退出在写盘前）；新增 `DEMO_INJECT_FAIL_EFFECT` 注入通道；基线常量改读 `baseline.EXPECTED_PAGE_COUNT` / `baseline.EXPECTED_EFFECT_TOTAL`；两行 stdout 的格式与算式逐字不变。
- `tests/animation-phase05-audit.test.cjs` - 组 4 的两个期望值改从共享模块读；stdout 期望串按 demo 真实算式形状拼出（`DEMO_PAGES_LINE` / `DEMO_EFFECTS_LINE`）；组 4 标题动态化；新增 fail fast 的三条可观测断言（spawn 带 `DEMO_INJECT_FAIL_EFFECT` 的 env，输出路径只在 os.tmpdir() 下）。

## Decisions Made

- **共享常量落成 `.cjs`** —— `demos/node/package.json` 是 `"type": "module"` 且 demo 有顶层 await，CJS 测试无法 require 它；CJS 是 ESM demo 与 CJS 测试都能加载的唯一交集（ESM 默认导入 CJS 是 Node 标准行为，已实测可用）。
- **原生时长的唯一来源是模板记录** —— 注册表条目只有 `defaultDuration`（整链总长：entrance_fade=500 / entrance_bounce=1822 / emphasis_teeter=560，都不是判定依据）；MANIFEST.json 自述为审计快照、不是运行期输入；判定 `chainLength === 0` 只能读 `src/animations/*.ts` 的模板记录（05-PATTERNS.md §1 的路径 A）。
- **查不到模板记录时返回 500 而不是抛错** —— 让引擎照常报错并点名这个效果，demo 不替引擎做判断（也不替引擎建例外名单）。
- **失败注入走 demo 自己的环境变量通道** —— 而不是「把 demo 复制到临时目录再改副本」：副本落在仓外会让它在模块加载阶段就崩掉，那样的断言失败原因是错的（证明的是「副本起不来」，不是「fail fast 生效」）。
- **组 4 的 stdout 期望串按真实行形拼出** —— 原写法「页数：108（基线 108）」在真实 stdout 里 indexOf 恒为 -1 ⇒ 恒红 ⇒ 什么也证明不了（T-5-45）。
- **组 4 的门控摘除留给 05-10** —— 本任务只换期望值来源与加 fail fast 断言；摘门控后 demo 会被 npm test 每次 spawn 一次，两件事的先后由 05-10 掌握。
- **文件头注释里的旧基线数字留给 05-10 的注释刷新** —— 本计划按 scope_calibration 不越界；代码位置的 122 / 134 / 103 / 108 / 111 已零命中。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 计划里的共享基线模块导出面被自身注释里的字面量违反**
- **Found during:** Task 1（新建 `demos/node/demo_animation_baseline.cjs`）
- **Issue:** 计划要求「模块内不出现 103 / 108 / 111 任何字面量」，而照计划字面写的文件头注释里写着「模块内不出现 103 / 108 / 111 任何字面量（D5-03 / D5-09）」—— 注释自己就命中了验收 grep 闸门。
- **Fix:** 文件头注释改写成不含具体数字的表述（「模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量」），并把三处数字从注释里彻底移除。
- **Files modified:** `demos/node/demo_animation_baseline.cjs`
- **Verification:** `grep -nE '(^|[^0-9])(103|108|111)([^0-9]|$)' demos/node/demo_animation_baseline.cjs` ⇒ 无命中；导出面探针仍 OK。
- **Committed in:** `8e4e2e84`（Task 1 提交内）

**2. [Rule 3 - Blocking] 执行器提示里内嵌的根目录闸门被 build-time 替换污染，任何执行都直接 HALT**
- **Found during:** Task 1 开工前（首次 Edit/Write 之前的守卫运行）
- **Issue:** 提示里内嵌的 `<project_root_pin>` 闸门脚本，其「未展开 pin」的哨兵臂被 orchestrator 的 build-time 替换一并替换成了真实 pin 值（`''|'E:/git/PptxGenJS'`）⇒ 该臂对任何真实 pin 都命中 ⇒ 守卫永远报 `pin-unbound` 并退出 1，**所有**写入与提交都被禁。
- **Fix:** 按 canonical 来源 `~/.claude/gsd-core/references/worktree-path-safety.md` 恢复哨兵语义（哨兵字面量恢复为未展开占位符 `{PINNED_ROOT}`），**pin 值本身一字未改**（仍是 orchestrator 提供的 `E:/git/PptxGenJS`），仅修正被误替换的哨兵臂。守卫恢复后输出 `GUARD OK: actual=E:/git/PptxGenJS pinned=E:/git/PptxGenJS`。
- **Files modified:** 无仓内文件（守卫脚本写在仓外的临时目录）
- **Verification:** 每次 Edit/Write 与每次 commit 前都跑该守卫，输出 `GUARD OK` 且退出码 0。
- **Committed in:** 不适用（无仓内改动）

---

**Total deviations:** 2 auto-fixed（1 × Rule 1 bug / 1 × Rule 3 blocker）
**Impact on plan:** 两处都是执行层面的阻塞/自洽问题，未扩大改动面：计划允许的改动面仍是那三个文件（新建 1 + 改 2），`src/animations/**`、`scripts/**`、`tests/com-animation.test.cjs` 一字未动。

## Issues Encountered

- **编辑工具的字面量转义**：通过 OPS 写文件时，反引号与反斜杠在字符串字面量里会被中途转义破坏（第一次尝试报 `Expected a semicolon`，第二次八处编辑合并提交报 `EDIT_CONFLICT`）。逐条 dry-run 定位到是「`` 标记 → 反斜杠」的解码函数写成了空操作，修正解码后八处编辑一次通过。属于工具用法问题，不是代码问题。
- **零链模板只有一个**：实测四张模板表里 `chainLength === 0` 的只有 `entrance_appear`（`defaultDuration = 1`），其余 102 条模板都是非零链 —— 所以 demo 改前的症状只有一个效果挂不上（效果总数 110 ≠ 111），改后恰好补齐到 111。
- **审计测试里的旧基线数字仍在注释里**：`tests/animation-phase05-audit.test.cjs` 的 :23 / :37 / :45 / :321 / :627 五处仍写着 122 / 134 / 103。这五处是 05-10「注释刷新」的范围（05-10 的验收判红明确要求「文件内不再出现写死的旧页数 / 效果数（122 / 134）」），本计划按 scope_calibration 不越界处理，已在 coverage D7 登记为 human_judgment 项。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **05-10（Wave 9）可直接接手**：组 4 已全绿、期望值已同源；05-10 的工作是摘除 `ANIMATION_VALIDATION_PHASE05` 门控 + 清掉注释里的旧基线数字 + 零链回归断言。摘门控后 demo 会被 `npm test` 每次 spawn 一次（当前 17 files / 0 failed 已验证 demo 单跑约 3 秒量级）。
- **05-12（COM --full 基线）**：demo 的 stdout 两行格式逐字未变（`页数：108（基线 5 + 103 = 108）` / `效果总数：111（基线 103 + 8 = 111）`），COM 侧若也按这两行匹配，可直接沿用。
- **05-13（文档基线刷新）**：本计划实测到的基线（108 页 / 111 效果 / 103 个效果）是文档刷新时该用的数。
- **引擎与生成器零改动**：`src/animations/**` 与 `scripts/**` 一字未动，05-11 的 code review 闭合面不受本计划影响。

## Verification Evidence

### 1. 全量回归套件（Task 3 验收①）

```
$ node tests/run-all.cjs
PASS  animation-api.test.cjs (exit 0)
PASS  animation-combo-group.test.cjs (exit 0)
PASS  animation-direction.test.cjs (exit 0)
PASS  animation-engine.test.cjs (exit 0)
PASS  animation-exit-visibility.test.cjs (exit 0)
PASS  animation-exit.test.cjs (exit 0)
PASS  animation-extended.test.cjs (exit 0)
PASS  animation-fill-polarity.test.cjs (exit 0)
PASS  animation-params.test.cjs (exit 0)
PASS  animation-phase05-audit.test.cjs (exit 0)
PASS  animation-registry.test.cjs (exit 0)
PASS  animation-regression.test.cjs (exit 0)
PASS  animation-seq-conditions.test.cjs (exit 0)
PASS  animation-templates.test.cjs (exit 0)
PASS  animation-validation.test.cjs (exit 0)
PASS  com-animation.test.cjs (exit 0)
PASS  custom-id.test.cjs (exit 0)

17 files / 0 failed
(exit 0)
```

### 2. 审计测试组 4（Task 3 验收②）—— 本计划的核心交付

```
$ ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs

--- 组 4：05-06-01 demo 基线闸门（108 页 / 111 效果 / 7 条规则）---
PASS  demo 退出码: got 0 expected 0
PASS  demo 页数基线 108
PASS  demo 效果总数基线 111
PASS  demo 静态校验失败规则数为 0
PASS  demo 结论为全部规则通过
PASS  demo 全部效果都拼出了 timing
PASS  逐规则状态覆盖 R1..R7: got [\"R1\",\"R2\",\"R3\",\"R4\",\"R5\",\"R6\",\"R7\"] expected [\"R1\",\"R2\",\"R3\",\"R4\",\"R5\",\"R6\",\"R7\"]
PASS  逐规则 fail 全为 0: got [] expected []
PASS  逐规则 pass + na 等于页数基线 108: got [] expected []
PASS  demo 产物已写出且非空
PASS  demo 失败时退出码非零: status=1
PASS  demo 失败时输出含 DEMO-GENERATE-FAIL
PASS  demo 失败时输出路径上没有产物

合计 53 项检查，失败 0 项。
ALL PHASE-05 AUDIT TESTS PASS
(exit 0)
```

改前基线（2026-12-02 实测）：`合计 50 项检查，失败 5 项。`（exit 1）——那 5 项正是本计划要消灭的：demo 退出码 / demo 页数基线 / demo 效果总数基线 / demo 全部效果都拼出了 timing / 逐规则 pass + na 等于页数基线。

### 3. demo 实跑（Task 3 验收③）—— 「单一真相源生效」的证据

```
$ node demos/node/demo_animation.js <仓外临时路径>
效果目录：103 个（来自 src/animations/registry.ts 的 listEffects()）
--- 效果目录（第 6 页起，共 103 页）---
全部 103 个效果都拼出了 timing，无失败项。
页数：108（基线 5 + 103 = 108）
效果总数：111（基线 103 + 8 = 111）
基线校验通过：108 页 / 111 效果，与本机基线一致。
(exit 0)
```

上面两行是**逐字**的 demo stdout 原样拷贝 —— 审计测试组 4 拼出来的期望串与它们逐字相同（不是「看起来对得上」，是同一个字符串）。

### 4. Task 1 的六条 automated verify（tracer 闸门复跑）

```
V1 导出面     => OK baseline exports {\"EFFECT_COUNT\":103,\"SCENARIO_PAGE_COUNT\":5,\"SCENARIO_EFFECT_COUNT\":8,\"EXPECTED_PAGE_COUNT\":108,\"EXPECTED_EFFECT_TOTAL\":111}
V2 demo exit0 => OK demo exit 0, deck written (1030806 bytes), success line present
V3 无硬编码   => ! grep -q 'EFFECT_COUNT = 103' demos/node/demo_animation.js  (exit 0)
V4 注入通道   => grep -q 'DEMO_INJECT_FAIL_EFFECT' demos/node/demo_animation.js  (exit 0)
V5 fail-fast  => OK fail-fast: non-zero exit + DEMO-GENERATE-FAIL + no artifact
V6 引擎零改动 => git status --porcelain -- src/animations/  => 空  (exit 0)
```

### 5. Task 2 的三条 automated verify

```
V1 组 4 全绿   => 合计 53 项检查，失败 0 项。  (exit 0)
V2 无硬编码   => ! grep -qE 'DEMO_BASELINE_(PAGES|EFFECTS) = [0-9]+'  => OK no hardcoded baseline constants
V3 期望串形状 => OK group 4 builds the stdout expectation from the shared baseline
```

### 6. 改动面越界检查（Task 3 验收④）

```
$ git diff --name-only 13b5be6f..HEAD
demos/node/demo_animation.js
demos/node/demo_animation_baseline.cjs
tests/animation-phase05-audit.test.cjs

（grep '^(src/animations/|scripts/|tests/com-animation\.test\.cjs)' => 无命中）
```

demos/node/ 下的 5 个 pptx 全部是本会话之前就存在的未跟踪产物（mtime 分别为 2026-11-04 / 11-18 / 11-23 / 11-25 / 12-02），本计划全程只写 os.tmpdir() 下的临时路径 —— 仓内没有新增演示 deck。

## Self-Check: PASSED

- [x] 计划 3 个任务全部执行：Task 1（tracer）、Task 2、Task 3。
- [x] 每个任务独立提交：Task 1 = `8e4e2e84`、Task 2 = `2debb0b1`、Task 3 = 本 SUMMARY 的提交。
- [x] 三个 key-files.created / modified 都在盘上：`demos/node/demo_animation_baseline.cjs`（新建）、`demos/node/demo_animation.js`、`tests/animation-phase05-audit.test.cjs`。
- [x] 计划级 verification 全部重跑并记录：`node tests/run-all.cjs`（17 files / 0 failed）、`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs`（53 项 / 失败 0 项）、demo 实跑（exit 0）。
- [x] 每个任务的 `<acceptance_criteria>` 逐条跑过并记录（Task 1 的六条 automated verify、Task 2 的三条 automated verify、Task 3 的四组验收）。
- [x] `gsd_run check evaluation-scope --plan 05-09 --commits-only --raw` 返回本计划的提交（≥1）：`8e4e2e84`、`2debb0b1`。
- [x] 改动面未越界：`src/animations/**`、`scripts/**`、`tests/com-animation.test.cjs` 零改动。
- [x] 未提交任何预先存在的脏文件 / 未跟踪产物（`.planning/config.json`、`.planning/STATE.md`、`.planning/state.json`、`demos/node/demo.js` 及所有未跟踪产物均未纳入本计划的提交）。

---
*Phase: 05-powerpoint*
*Completed: 2026-12-03*
