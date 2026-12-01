---
phase: 04-api
reviewed: 2026-12-01T15:20:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - scripts/assert-animation-templates.cjs
  - scripts/assert-registry-contract.cjs
  - src/animations/engine.ts
  - src/animations/registry.ts
  - src/core-interfaces.ts
  - src/gen-xml.ts
  - src/slide.ts
  - tests/animation-api.test.cjs
  - tests/animation-extended.test.cjs
  - tests/animation-params.test.cjs
  - tests/animation-registry.test.cjs
  - types/index.d.ts
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
  necessity: 0
status: issues_found
---
# Phase 04: Code Review Report

**Reviewed:** 2026-12-01T15:20:00Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

评审范围是 2026-12-01 这一轮的 4 个计划（04-01 type 退役 / 04-02 拆写盘期方向读取 / 04-03 文档与公开类型对齐 / 04-04 回归层）。文件集由 `check evaluation-scope --phase 04` 解析：12 个文件，`status: resolved`、`source: task-commits`，起点 `e8703b17`，闸门前的终点 `e5edf0e5`。不在范围的 `demos/node/*`、`specs/*`、`src/animations/*` 其余模块与生成物未评审。

主要结论（按本阶段四项固有风险）：

- **静默降级**：写盘期 ctx（`buildAnimationValidationContext`）不再因未知 `extensions` 键退化成只剩 `pageNumber`，R6/R7 从 `na` 恢复为 `pass`；04-02 的测试以「改前实测 0 条 effects」作非空洞依据，断言强度足够。唯一疑点在注释而不在行为（WR-01）。
- **错误契约**：七码表与守卫行为基本一致 —— 101/102/104/105/106 仍各有 throw 点，103/107 已无 throw 点且文档（`scripts/assert-animation-templates.cjs:342,346`）已显式标注。但公开类型对 `E-ANIM-104` 可达性的描述与 `addAnimation()` 实际抛出的错误不符（WR-03）；registry 残留的 103/107 与守卫镜像常量成为死定义（IN-01）。
- **XML 注入面**：调用方取值进 `<p:timing>` 前的校验齐全 —— `duration`/`delay` 有有限性 + `Number.isSafeInteger` + `MAX_TL_TIME` 上界（`src/animations/engine.ts:1186-1232`）；`easing` 只收 0–100000 整数；`repeatCount` 校验并拦 `×1000` 溢出；`trigger` 必须在 `NODE_TYPE_BY_TRIGGER` 内；`nodeType` 经 `escapeTemplateValue` 转义；`fill` 由 `deriveFillForEffect()` 白名单收口（非枚举值返回 `undefined`，进不了属性位）。无注入发现。
- **公开类型镜像**：对 `ResolveOptions` + `AnimationConfig` 两段做逐行机械比对（去掉 namespace 缩进）后 89 行全部逐字相同，仅各自指向对方的标题行按设计不同。本轮 04-03 的 type 注释改动在两份镜像里完全同步，未留下新的逐字不一致。

必要性（`category: necessity`）评审结论：无 necessity 发现（`necessity: 0`）。

## Warnings

### WR-01: gen-xml 注释把「写盘期没有读取路径」写成「调用期已全部拒绝」

**File:** `src/gen-xml.ts:2124-2126`
**Issue:** 04-02 删除 `readAnimationDirection()` 后新增的注释断言「任何到达渲染前的 `direction` 都已由调用期校验拒绝（E-ANIM-104），写盘期没有读取路径」。前半句不成立：调用期 `validateAnimationConfig()` 只检查顶层 `config.direction`（`src/animations/engine.ts:1175-1184`），没有任何一处检查 `extensions.effectOptions.direction`；写盘期现在也不读它，于是这条嵌套写法被**静默吞掉**，既不抛错也不告警。本轮 04-02 的新测试恰好把它钉成「未知扩展键静默忽略」（`tests/animation-extended.test.cjs:388-393` 传入 `{ effectOptions: { direction: 'right' } }`，断言 effects.length === 1 且零 warning）。结果：D3-38「方向绝不静默忽略」在嵌套写法上失效，而注释宣称的保证并不存在。
**Fix:** 把注释改成事实：「顶层 direction 由调用期拒绝；extensions.effectOptions.direction 已不再读取，按未知扩展键忽略（D-13 / D-17）」。若仍要 D3-38 的强约束，则在 validateAnimationConfig() 里对 extensions.effectOptions.direction 抛 E-ANIM-104，并同步翻面 04-02 的那条测试。

### WR-02: PROJECT.md 的「方向落地」行仍描述两条已退役的写法

**File:** `.planning/PROJECT.md:173`
**Issue:** 04-03 的文档对齐只改了同一张表的上一行（line 164「参数面」，已写成「type 容忍但不生效」）。Phase 4 交付表的「方向落地」仍写：写法 A（config.direction）换方向专属效果名；写法 B（params 方向变量）换 presetKey。当前代码两条都抛错 —— 顶层 direction 在 `src/animations/engine.ts:1175-1184` 抛，params 在 `src/animations/engine.ts:1269-1284` 抛（params 面 D3-38 已永久关闭）。同一份权威文档里相邻两行互相矛盾。
**Fix:** 把该行改成路线 A 的事实：方向已退役、折进实例键名（entrance_fade_from_bottom / exit_zoom_out_right），config.direction 与 params 都在渲染前被拒。

### WR-03: 公开类型声称 addAnimation() 抛 E-ANIM-104，该路径实际不带错误码

**File:** `src/core-interfaces.ts:2257-2263`、`types/index.d.ts:3077-3084`
**Issue:** 两份镜像的 direction 注释都写「运行时**恒抛错**（E-ANIM-104 / DIRECTION_REJECTED）—— validateAnimationConfig() 与注册表的 resolveEffect() 都会在任何渲染之前拒绝它」。实际分工是：slide.addAnimation() 走 validateAnimationEntries() → validateAnimationConfig() → engineError()，而 engineError() 只拼文案、不挂 error.code（`src/animations/engine.ts:310-312`）；E-ANIM-104 只在直接调用 resolveEffect(effect, { direction }) 时出现（`src/animations/registry.ts:568-580`），而引擎的调用期/写盘期路径都不再向注册表传 direction。按 error.code === 'E-ANIM-104' 分支的调用方在唯一公开入口上永远收不到该码。
**Fix:** 二者取一 —— 给 validateAnimationConfig() 的 direction 分支挂上 code = 'E-ANIM-104'（推荐，七码表才真正覆盖公开入口），或把两份镜像注释改成「抛错但不带 error.code」。

## Info

### IN-01: 103/107 已无 throw 点，其守卫镜像常量成为死定义

**File:** `src/animations/registry.ts:269-284`
**Issue:** ERROR_CODES 仍保留 TYPE_MISMATCH: 'E-ANIM-103' / INVALID_TYPE: 'E-ANIM-107'（注释已标「已无 throw 点」），但同块注释仍写「一个码对应一个错误站点」，这一不变量对两项已不成立。另一侧 `scripts/assert-registry-contract.cjs:74,78` 的 EXPECTED_ERROR_CODES 仍镜像这两个码，而 checkErrorContract 翻面后不再引用它们 —— 该文件 line 67-69 声明的「改了 registry.ts 的错误码表就必须红」的反向验证，对这两项已失效（其余五项仍覆盖）。
**Fix:** 二选一 —— 从两处删掉 103/107 并同步注释；或保留但把镜像常量改成显式标注「已退役、不在守卫范围内」的集合，避免读代码的人以为它们仍被守卫。

### IN-02: 契约守卫在真正的回归上会先崩成 TypeError，丢掉具名 FAIL

**File:** `scripts/assert-registry-contract.cjs:411-431`、`436-453`
**Issue:** 这两段把 resolveEffect() 放进 try/catch 记录「不该抛错」，但紧接着无条件解引用结果：check(..., ignoredInvalidTypeResult.presetKeys, ...)、ignoredInvalidTypeResult.templates.length、ignoredMismatchEntry.type。一旦回归真的发生（resolveEffect 抛错，正是这两条断言要抓的场景），结果为 null，守卫在第 425/430/451 行抛 TypeError 中断。退出码仍非 0（CI 仍会红），但最有用的「resolveEffect(非法 type) 不抛错」失败文案不会被打印。本轮 04-04 的 `tests/animation-params.test.cjs` 用 tryResolve() + 具名 FAIL 正确避开了同一模式，两处口径不一致。
**Fix:** 用可选链或先收集问题再统一断言，例如 check(..., ignoredInvalidTypeResult && ignoredInvalidTypeResult.presetKeys, ['exit_fade'])，与 tryResolve 的写法对齐。

---

_Reviewed: 2026-12-01T15:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
