---
phase: 04-api
plan: "03"
subsystem: docs-types
tags: [pptx, animation, public-types, dual-write, jsdoc, route-a, type-ignored, docs-caliber]

# Dependency graph
requires:
  - phase: 04-api
    provides: "04-01 已让库内对 config.type 不读、不验、不透传（族恒由 presetClass 决定）；04-02 已拆掉写盘期方向读取路径"
provides:
  - "两份公开类型镜像（src/core-interfaces.ts / types/index.d.ts）的 ResolveOptions.type 与 AnimationConfig.type 注释改到路线 A 口径，且逐字一致"
  - "两份镜像的 addAnimation JSDoc 不再把家族一致列进「调用即校验」清单，改为注明 type 被容忍但不生效"
  - "src/slide.ts 的 addAnimation JSDoc 同步同一口径；实现体零改动"
  - "scripts/assert-animation-templates.cjs 的七码对照注释与 AC-05 / AC-32 / AC-34 / AC-35 指向改到路线 A 事实（七码仍各一处）"
  - ".planning/PROJECT.md 参数面行改成「type 容忍但不生效 / params 面永久关闭」，旧「家族一致 / params 白名单」口径清零"
affects: [04-04, phase-4, upstream-pptist-react]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 1383
  tasks: 3
  commits: 3

# Commits (#3968) — measured, never narrated.
commits: 3
plan_head_before: 4bf96f60
plan_head_after: 5861646e

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "公开类型镜像改注释时字段与索引签名一律保留：注释可以说「容忍」，已发布的类型面不许在文档轮里消失（否则上游 TS 用户直接赋值从容忍变编译错）"
    - "两份镜像同一次提交改完，靠双写断言 + 旧措辞计数归零两条闸门同时兜住「只改一侧」与「改漏一侧」"
    - "错误码定义与 throw 点解耦后的文档口径：码留在对照表、指向描述写「定义保留、已无 throw 点」"

key-files:
  created:
    - .planning/phases/04-api/04-03-SUMMARY.md
  modified:
    - src/core-interfaces.ts
    - types/index.d.ts
    - src/slide.ts
    - scripts/assert-animation-templates.cjs
    - .planning/PROJECT.md

key-decisions:
  - "ResolveOptions.type 与 AnimationConfig.type 字段都保留，只在注释里说「容忍但不生效」：删字段/收窄类型属另一次决策"
  - "两份镜像的注释正文逐字相同、仅缩进相差 2 格（types 侧整体多 2 格），双写事实不被注释轮打破"
  - "PROJECT.md 只改参数面那一行，其它行（含上游契约段、决策表）不动"
  - "模板守卫的 E-ANIM-103 / E-ANIM-107 两行不删，只把指向描述改成「定义保留、已无 throw 点」，七码对照表结构零 churn"

patterns-established:
  - "文档口径轮的自检公式：旧措辞计数 == 0（Expected effect family / has to match the resolved family / type 与家族 / 与家族一致）+ 保留项计数 == HEAD 基线（type?: 各 2 处、[key: string]: unknown; 各 1 处、E-ANIM-103 与 E-ANIM-107 各 1 处）"

requirements-completed: [PRM-02, PRM-04]

coverage:
  - id: D1
    description: "两份公开类型镜像的 ResolveOptions.type 与 AnimationConfig.type 注释都写明「容忍但不生效、族恒由 presetClass 决定、传错不抛错不告警」，且两份逐字一致"
    requirement: PRM-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（双写断言四个问题列表全空，exit 0）"
        status: pass
      - kind: integration
        ref: "grep: 'Expected effect family' / 'has to match the resolved family' 在两份镜像各 0 处；type?: 声明各 2 处、[key: string]: unknown; 各 1 处"
        status: pass
    human_judgment: false
  - id: D2
    description: "两份镜像的 addAnimation JSDoc 把「调用即校验」清单收成实际校验项，并注明 type 不在其列"
    requirement: PRM-02
    verification:
      - kind: unit
        ref: "node tests/animation-api.test.cjs（exit 0，ALL ANIMATION API TESTS PASS）"
        status: pass
      - kind: unit
        ref: "./node_modules/.bin/tsc --noEmit -p tsconfig.json（exit 0）"
        status: pass
    human_judgment: false
  - id: D3
    description: "src/slide.ts 的 addAnimation JSDoc 去掉家族一致性项并注明 type 被容忍；实现体零改动"
    requirement: PRM-02
    verification:
      - kind: unit
        ref: "node tests/animation-api.test.cjs（调用即验行为不变，exit 0）"
        status: pass
      - kind: integration
        ref: "grep 'type 与家族' src/slide.ts → 0 处；git diff 仅 JSDoc 段 +7/-2"
        status: pass
    human_judgment: false
  - id: D4
    description: "模板守卫的七码对照注释与 AC-05 / AC-32 / AC-34 / AC-35 指向改到路线 A 事实，七码在该注释块内仍各一处，三道探针全绿"
    requirement: PRM-02
    verification:
      - kind: integration
        ref: "node scripts/assert-animation-templates.cjs --all → OK: 103 template(s) passed assertions（exit 0）"
        status: pass
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check → OK: --check wrote nothing（exit 0）"
        status: pass
    human_judgment: false
  - id: D5
    description: "PROJECT.md 参数面行改成「type 容忍但不生效 / params 面永久关闭（任何键都被拒，白名单为空）」，旧口径清零且 duration 必填与 fill 定点覆写仍在"
    requirement: PRM-04
    verification:
      - kind: integration
        ref: "grep '与家族一致' .planning/PROJECT.md → 0 处；该行仍含 duration 必填 / params / fill 定点覆写"
        status: pass
    human_judgment: false

# Metrics
duration: 18min
completed: 2026-12-01
status: complete
---

# Phase 04: 幻灯片动画 API、写盘注入与扩展参数 Summary（计划 04-03）

**「库内不采信 type」现在在公开类型注释、JSDoc、守卫注释表与项目文档四处与代码行为同口径：六处旧「家族一致」断言清零，字段与索引签名一个都没少，零行为改动。**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-12-01T14:32:52Z
- **Completed:** 2026-12-01T14:50:00Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- 两份公开类型镜像的 `ResolveOptions.type` / `AnimationConfig.type` 注释改成「容忍但不生效（D-19 / D-21 路线 A）：族恒由 `presetClass` 决定、不读不校验不透传、传错不抛错不告警、字段保留只为上游赋值不报编译错」，正文逐字相同（types 侧仅多 2 格缩进）。
- 三处 `addAnimation` JSDoc（core-interfaces 的 PresSlide、types 的 Slide、`src/slide.ts` 的 Slide 实现）把「调用即校验」清单收成真实校验项（效果名 / 参数键与取值 / duration / delay / trigger / easing / fill），并显式写「`type` 不在校验项之列」。
- 模板守卫的 R5 段落（AC-05 / AC-32 / AC-34 / AC-35）与七码对照表改到路线 A：守卫顺序 `direction → params`、族由 `presetClass` 换算但不再有 type 一致性校验、E-ANIM-103 / E-ANIM-107「定义保留、已无 throw 点」；七码在该注释块内仍各恰好一处。
- `.planning/PROJECT.md` 参数面行换成「`duration` 必填 / `delay` / `type` 容忍但不生效 / `easing` 只收数值型 accel·decel / `params` 面永久关闭（白名单为空）/ `fill` 定点覆写」，D3-38 的口径回到文档面。
- 全量回归 `node tests/run-all.cjs` 17 files / 0 failed，`tsc --noEmit` 干净，模板守卫 103 条断言与生成物幂等闸门全绿。

## Task Commits

Each task was committed atomically:

1. **Task 1: 两份公开类型镜像的 type 注释与 addAnimation JSDoc 同步改到路线 A 口径** - `dbe540e7` (docs)
2. **Task 2: slide.ts 的 addAnimation JSDoc 与 PROJECT.md 参数面行改到现行口径** - `70985374` (docs)
3. **Task 3: 模板守卫的七码对照注释与四个 AC 指向改到路线 A 事实** - `5861646e` (docs)

**Plan metadata:** 本文件提交（docs: complete plan）

## Files Created/Modified

- `src/core-interfaces.ts` — ResolveOptions.type / AnimationConfig.type 注释改成「容忍但不生效」，PresSlide 的 addAnimation JSDoc 去掉家族一致性项并补 type 说明；字段与索引签名未动
- `types/index.d.ts` — 与上行同内容（多 2 格缩进），Slide 的 addAnimation JSDoc 同步（英文段去掉 `type` vs. effect family）
- `src/slide.ts` — addAnimation JSDoc 的「调用即校验」清单去掉家族一致性项并补 type 说明；实现体零改动
- `scripts/assert-animation-templates.cjs` — R5 段落四行改到路线 A（顺序 direction → params、type 不再校验），七码对照表 E-ANIM-103 / E-ANIM-107 改「定义保留、已无 throw 点」；可执行代码零改动
- `.planning/PROJECT.md` — 参数面那一行改成现行口径

## Decisions Made

- **两份镜像注释正文逐字相同、只差缩进**：D-16 的双写事实不因注释轮被打破；双写断言（declared / fields / apiLeaks）仍全空。
- **字段保留优先于注释诚实**：`type?: ...` 与 `[key: string]: unknown;` 一个都没删 —— 注释可以说「不生效」，已发布类型面不能在文档轮里消失。
- **七码表不 churn**：E-ANIM-103 / E-ANIM-107 保留行位与码值，只改指向描述，避免错误契约出现第二份真相（与 04-01「定义保留、throw 点退役」一致）。
- **PROJECT.md 最小改动**：只改参数面那一行，上游契约段与决策表不动。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 04-04 的上游数组回归可以直接用带 `type` 的载荷跑：公开注释已与「不抛错」的行为一致，调用方不必再剥掉上游字段。
- 04-01 登记的三处旧口径（`src/core-interfaces.ts:2186`、`:2230`、`src/slide.ts:302`）全部关闭；本计划未发现新的旧口径站点（`src/bld/core-interfaces.d.ts` 是构建产物，不在本阶段 files_modified 范围）。
- 无阻塞项；本计划零行为改动，回归基线与 04-02 退出时一致（17 files / 0 failed）。

---
*Phase: 04-api*
*Completed: 2026-12-01*

## Self-Check: PASSED

- **must_haves.truths**
  1. PRM-02 / D-19 路线 A 的公开类型注释与代码行为一致（backstop）—— PASS。两份镜像的 `ResolveOptions.type` / `AnimationConfig.type` 都写明「容忍但不生效、族恒由 `presetClass` 决定、传错既不抛错也不告警」；`grep 'Expected effect family'` 与 `grep 'has to match the resolved family'` 在两份镜像各 0 处；`node tests/animation-templates.test.cjs` exit 0，双写四个问题列表全空。
  2. 两份镜像仍逐字同步且 `type?: 'in' | 'out' | 'attention' | 'path'` 都保留 —— PASS。`grep -Fc` 实测两份各 2 处 `type?:` 声明、各 1 处 `[key: string]: unknown;`；'addAnimation' 仍同时出现在两份（apiLeaks = 两份路径）。
  3. `AnimationConfig` 的索引签名 `[key: string]: unknown;` 逐字保留 —— PASS。两份镜像各 1 处（gate4 / gate5）。
  4. `src/slide.ts` 与 `src/core-interfaces.ts` 的 `addAnimation` JSDoc 不再把家族一致性当作「调用即校验」的一项 —— PASS。`grep 'type 与家族' src/slide.ts` = 0；core-interfaces PresSlide JSDoc 改成「`type` 不在校验项之列」+ 路线 A 说明；types 侧 Slide JSDoc 同步。
  5. 守卫的七码对照注释块仍含 E-ANIM-101..107 各一处，且 AC-05 / AC-32 / AC-34 / AC-35 指向改到路线 A —— PASS。注释块内 101–107 各 1 处；文件整体 `grep -Fc 'E-ANIM-103'` = 1、`'E-ANIM-107'` = 1（E-ANIM-105 文件整体为 2 处，属预期）；`node scripts/assert-animation-templates.cjs --all` → OK: 103 template(s) passed assertions。
  6. `.planning/PROJECT.md` 参数面行不再声称家族一致校验、也不再声称 params 白名单 —— PASS。`grep '与家族一致'` = 0；该行写明「`type` 容忍但不生效（族恒由 `presetClass` 决定）」与「`params` 面永久关闭（任何键都被拒，白名单为空）」，且 `duration` 必填 / `fill` 定点覆写仍在。
- **prohibitions**
  - 未窄化公开类型面：`type?:` 与索引签名计数与 HEAD 基线相同（2 / 1），零删除。
  - 未只改一份镜像：两份在同一次提交 `dbe540e7` 里改完，双写断言绿。
- **plan-level verification**：`node tests/animation-templates.test.cjs` OK、`node tests/animation-api.test.cjs` OK、`node scripts/assert-animation-templates.cjs --all` 103/103、`node scripts/gen-animation-templates.cjs --check` wrote nothing、`tsc --noEmit` exit 0、`node tests/run-all.cjs` 17 files / 0 failed。

