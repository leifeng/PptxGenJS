---
phase: 05-powerpoint
plan: 11
subsystem: testing
tags: [animation, validation-gate, error-contract, powerpoint, pptx, regression]

# Dependency graph
requires:
  - phase: 05-powerpoint
    provides: "05-08 的错误契约（写盘前缀统一、公开入口不抛、关闸门标已跳过）；05-10 的常态化回归闸门"
provides:
  - "WR-01 闭合：写盘路径按错误来源分流，非动画渲染失败不再被说成「动画时序渲染失败」"
  - "WR-02 闭合：关闸门时渲染失败如实判 ok=false，册级 summary 带上渲染错误计数"
  - "WR-03 闭合：校验上下文的注释与当前口径一致，方向面/参数面退役被三条断言钉住"
  - "deferred-items.md 里 WR-01/02/03 三条登记项 closed，两条 eslint 存量债计数更新为实测值"
affects: [05-powerpoint, error-contract, animation-validation, code-review, phase-06]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 6805
  tasks: 3
  commits: 3
plan_head_before: 0e3725e49fd9fb05ed44f404d170e271a7001d45
plan_head_after: bee6dd5d0043e0e5b76f8b93f8b3087b5f707f27

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "写盘错误按**来源**分流：动画渲染路径抛出的错误带可判别标记，catch 保留原位"
    - "skipped 与 ok 是两个独立维度：skipped 回答「有没有执行规则」，ok 回答「有没有渲染失败」"

key-files:
  created: []
  modified:
    - "src/gen-xml.ts"
    - "src/pptxgen.ts"
    - "tests/animation-validation.test.cjs"
    - ".planning/phases/05-powerpoint/deferred-items.md"

key-decisions:
  - "D5-18：WR-01/02/03 本轮修；两条 eslint 存量债本轮仍不修（属另一个计划，Object.hasOwn 一族与仓库 tsconfig 的 lib 冲突，动它属架构级决定）"
  - "WR-01 用**错误来源标记**分流而不是挪 catch：buildSlideValidationReport() 只做校验不渲染，把动画文案挪过去接不到任何动画错误"
  - "WR-03 的修法是「改正注释 + 断言退役」，不是恢复方向落地（方向面已在 Phase 4 物理退役）"
  - "错误前缀契约不变：写盘路径用 `ERROR: write() error: ` 前缀；引擎内部的 addAnimation() 前缀只留在 addAnimation() 自身"
  - "公开类型双写保持原样：src/core-interfaces.ts 与 types/index.d.ts 逐字一致，本轮不改语义注释 ⇒ 零改动"

patterns-established:
  - "可判别标记优先于消息匹配：分流依据是错误对象上的显式标记，不是 message 里有没有某个前缀"
  - "对照断言：修复某一侧文案时要同时钉住另一侧，防止分流把两边一起削掉"

requirements-completed: [VLD-01]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "WR-01：非动画渲染失败原样冒泡（仍带写盘前缀与页码），动画失败四层全留"
    requirement: VLD-01
    verification:
      - kind: unit
        ref: "tests/animation-validation.test.cjs#场景八第 8/9 条（05-11 WR-01）"
        status: pass
      - kind: integration
        ref: "node -e 探针（05-11 Task 1 verify）=> 'OK 非动画错误不带动画文案；动画失败保留前缀/页码/文案/原因'，exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "WR-02：关闸门 + 渲染失败时页级 ok=false + skipped=true + errors 非空；册级 summary 带渲染错误计数"
    requirement: VLD-01
    verification:
      - kind: unit
        ref: "tests/animation-validation.test.cjs#场景八第 10/11/12/13 条（05-11 WR-02）"
        status: pass
      - kind: integration
        ref: "node tests/animation-validation.test.cjs => 合计 837 项检查，失败 0 项（exit 0）"
        status: pass
    human_judgment: false
  - id: D3
    description: "WR-03：注释与当前口径一致；方向面/参数面退役被三条断言钉住（addAnimation 消息 + 注册表 E-ANIM-104 + params E-ANIM-105）"
    requirement: VLD-01
    verification:
      - kind: unit
        ref: "tests/animation-validation.test.cjs#场景八第 14 条（05-11 WR-03 三条退役断言）"
        status: pass
      - kind: integration
        ref: "node -e 探针（05-11 Task 3 verify）=> 'OK retirement contract: addAnimation(direction) throws without error.code, registry(direction) is E-ANIM-104, params is E-ANIM-105'，exit 0"
        status: pass
    human_judgment: false
    rationale: "注释更正靠人工审阅保证 —— 三条退役断言钉的是**行为**（退役契约），不能验证注释本身"

# Metrics
duration: 52min
completed: 2026-12-03
status: complete
---

# Phase 05 Plan 11: 三条 code review warning 闭合（WR-01 / WR-02 / WR-03） Summary

**写盘闸门与公开校验入口在三条边界上开始说实话：非动画渲染失败不再被套上「动画时序渲染失败」这层壳，关闸门时的渲染失败如实判为不通过，校验上下文的注释与当前口径对齐。**

## Performance

- **Duration:** 52 min
- **Started:** 2026-12-03T02:58:00Z
- **Completed:** 2026-12-03T03:53:49Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- **WR-01 闭合**：整页渲染的 catch 保留原位，改按错误的**来源**分流 —— 动画渲染路径抛出的错误带可判别标记，有标记 ⇒「写盘前缀 + 页码 + 动画时序渲染失败 + 原始原因」四层全留；无标记 ⇒「写盘前缀 + 页码 + 原始原因」三层，非动画失败不再被指错修复方向。
- **WR-02 闭合**：页级 `ok` 改为「errors 非空的反值」，`skipped` 与 `ok` 保持两个独立维度；册级 summary 的「跳过」分支也带上渲染错误计数（无错误时文案不漂移）。
- **WR-03 闭合**：`resolveAnimationContextEffect()` 的 JSDoc 改写成当前口径（无方向落地、组合体已退役 ⇒ 恒 1 段），并补三条退役断言钉住方向面与参数面已退役。
- **deferred-items.md 处置完成**：WR-01/02/03 三条标 closed 并各带处置结论；两条 eslint 存量债保持 open，计数更新为实测值（58 problems / 17 errors / 41 warnings）。
- **回归不回归**：806 → 837 项检查（新增 31 项），0 失败；全量 `node tests/run-all.cjs` 17 文件 / 0 失败；`tsc --noEmit` 退出码 0；eslint 三文件仍 exit 1（按计划明确不修）。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · WR-01 —— 非动画错误不再被改写成「动画时序渲染失败」** - `292b5661` (fix)
2. **Task 2: WR-02 —— 关闸门时渲染失败不再被折算成 ok=true** - `63a388d5` (fix)
3. **Task 3: WR-03 注释更正 + 方向面退役断言 + deferred-items.md 处置结论** - `bee6dd5d` (docs)

**Plan metadata:** `bee6dd5d` (docs: complete plan)

## Files Created/Modified

- `src/gen-xml.ts` - WR-01 的错误来源标记与分流（`buildSlideTimingXml()` / `markAnimationRenderFailure()` / `isAnimationRenderFailure()` / `makeXmlSlide()` 的 catch）、WR-02 的页级 `ok` 语义、WR-03 的 JSDoc 更正
- `src/pptxgen.ts` - WR-02 的册级 summary 错误计数联动（跳过分支与正常执行分支同一口径）
- `tests/animation-validation.test.cjs` - 场景八新增 11 组断言（WR-01 两条、WR-02 四条、WR-03 三条退役断言 + 两条载体检查）
- `.planning/phases/05-powerpoint/deferred-items.md` - 三条 WR 登记项 closed + 处置结论；两条 eslint 债的实测计数与不修理由

## Decisions Made

- **分流靠标记，不靠挪 catch**：`buildSlideValidationReport()` 只调用 `validateAnimationTiming()` 与 `applyAnimationValidation()`，**不渲染任何东西** —— 动画渲染发生在 `renderSlideXml()` 里（`buildSlideTimingXml()` → `buildPageAnimationTiming()` → 引擎）。把「动画时序渲染失败」的前缀挪到 `buildSlideValidationReport()` 外面包一层 catch，接不到任何动画渲染错误。
- **标记打在动画渲染路径的调用点上**（`src/gen-xml.ts` 一侧），**src/animations/ 一个字未改** —— 引擎 / 注册表 / 校验器保持只读。
- **不用「message 里有没有 addAnimation 前缀」做判据**：注册表自己抛的 `ERROR: resolveEffect() error: …` 在渲染期也会冒出来，前缀形态不唯一。
- **公开类型零改动**：`ok` 的语义变化只体现在实现上，`src/core-interfaces.ts` 与 `types/index.d.ts` 的字段形状与注释都保持原样（两处仍逐字一致，审计组 5 的双写断言保持绿）。
- **公开类型的语义注释不改**：计划明确「若不改注释，则本步零改动（更省事，推荐）」。

## Deviations from Plan

None - plan executed exactly as written.

---

**Total deviations:** 0 auto-fixed

**Impact on plan:** All three warnings closed as specified. The scope stayed inside the four allowed files; `src/animations/` was not touched.

## Issues Encountered

- **计划里的行号与当前代码有偏移**（如计划写 `src/gen-xml.ts:2274-2285`，实际 catch 在 2311-2331；计划写 `:2095-2103`，实际 JSDoc 在 2136-2144）：计划是按更早一版代码写的。全部按**符号定位**处理，不按行号硬套，落地内容与计划描述一致。
- **`git commit -m` 带多行正文在本次 shell 里静默失败**（第一次提交没有产生 commit，HEAD 仍是 `0e3725e4`）：改用 `git commit -F -` 从 stdin 读提交信息后成功。
- **一处注释在编辑时丢了 `//` 前缀**（`tests/animation-validation.test.cjs` 第 1385 行），导致该文件 SyntaxError：已修回并复跑通过。
- **引入了一处新的 eslint error**（`@typescript-eslint/no-base-to-string`，`String(error)` 对 unknown 触发）：改用 `animationRenderCause(error)` 取原因文本后消失；最终三文件计数与改动前完全一致（58 problems / 17 errors / 41 warnings）。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 5 的三条 code review warning 已全部闭合，`deferred-items.md` 里不再有 open 的 WR 条目（只剩两条明确归属另一个计划的 eslint 存量债）。
- 写盘错误契约现在按来源分流：动画失败与非动画失败各有各的文案，两侧都有会红的回归断言兜住。
- 公开校验入口的 `ok` 语义与公开类型契约一致（渲染失败恒为 false），关闸门时册级汇总也报得出错误计数。
- 遗留（不在本计划范围）：两条 eslint 存量债（registry.ts / gen-xml.ts+slide.ts）仍 open；阶段级 UAT（放映观感 / WPS-Impress 兼容 / Phase 3 的 9 项人工验证）待 `/gsd-verify-work 5`。

## Self-Check: PASSED

**Files exist:**

- FOUND: `.planning/phases/05-powerpoint/05-11-SUMMARY.md`
- FOUND: `src/gen-xml.ts`
- FOUND: `src/pptxgen.ts`
- FOUND: `tests/animation-validation.test.cjs`
- FOUND: `.planning/phases/05-powerpoint/deferred-items.md`

**Commits reachable from HEAD:**

- FOUND: `292b5661` (Task 1 — WR-01)
- FOUND: `63a388d5` (Task 2 — WR-02)
- FOUND: `bee6dd5d` (Task 3 — WR-03 + deferred-items)

**Measured commit count:** 3 (`git rev-list --count 0e3725e4..HEAD` = 3)

---

*Phase: 05-powerpoint*
*Completed: 2026-12-03*
