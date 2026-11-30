---
phase: 03-xml
plan: "03"
subsystem: core
tags: [pptx, ooxml, animation, registry, instance-key, params-rejected, easing, public-types]

# Dependency graph
requires:
  - phase: 03-xml
    provides: "03-01 模板记录（source='corpus' + chainLength / segments / hiddenDelay）与 03-02 的整链缩放引擎"
provides:
  - "注册表运行时导出面收口为 7 个符号（6 契约 + escapeTemplateValue），四个兼容符号物理删除"
  - "params 面永久关闭：注册表 validateParams 与引擎 validateAnimationConfig 都在渲染前拒绝任何键（E-ANIM-105），空对象视同未给、零字节影响"
  - "getEffectByPreset().isCombo 改为「命中实例键数 > 1」（不再按行为节点计数）"
  - "easing 只接受数值型 { accel?, decel? }（千分比 0–100000），落在行为层 cTn 的同名数值属性；CSS 字符串面在引擎 / barrel / 公开类型里全部消失"
  - "两份公开类型镜像逐字同步：AnimationTemplate 新增 chainLength / segments / hiddenDelay 与 source 的 'corpus'，AnimationConfig.easing 改为数值对象"
affects: [03-04, 03-05, phase-4, phase-5]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 15759
  tasks: 3
  commits: 3

# Commits (#3968) — measured, never narrated.
commits: 3
plan_head_before: 1cd1312e51e7c237d31f6e8a068f482f2aabdfa8
plan_head_after: 5ce4ac5d8decd6046b791391ee458d0ce7048c70

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "实例键单入口：效果名与 presetKey 塌缩成同一查询形态，三元组只作注册表属性、作入参键即抛错并列出 103 个可用名"
    - "参数面关闭的分层拒绝：注册表 validateParams（效果名入口）与引擎 validateAnimationConfig 第 5 步（presetKey 入口）共用同一句 D3-38 定稿文案"
    - "easing 从「CSS 字符串 → 曲线表映射」改为「数值 accel/decel 直接落行为层 cTn」，explicit accelerate/decelerate 仍优先，缺省时模板自带值逐字节不变"

key-files:
  created: []
  modified:
    - src/animations/registry.ts
    - src/animations/index.ts
    - src/animations/engine.ts
    - src/core-interfaces.ts
    - types/index.d.ts
    - scripts/assert-registry-contract.cjs
    - scripts/gen-animation-templates.cjs
    - scripts/assert-animation-templates.cjs
    - .planning/phases/03-xml/03-VALIDATION.md

key-decisions:
  - "isCombo 按「命中实例键数 > 1」判定（D3-39），不再数行为节点：语义从「复合动画」收口为「一个效果名命中多个实例键」，与语料 1:1 映射一致"
  - "validateParams 只保留空对象放行，删除 DIRECTION_PARAM_KEYS / PARAM_VALUE_PATTERNS / paramsRulesForPresetKey 等整套白名单机制 —— 任何「透传」式放行路径都不得残留"
  - "easing 数值对象走 applyBehaviorAttributes 既有落点，不新增写入层；PreparedEffect.easing / AnimationBuildResult.easing 的公开类型同步改为 { accel?, decel? }"
  - "types/index.d.ts 的文件头不再自称「Field-for-field mirror」，改为「字段是 registry.ts 同名接口的子集」—— 公开面不必与内部面逐字段同构，自称必须与实际一致"
  - "03-VALIDATION.md 只改 03-03 的三行 citation 与 TPL-06 / D3-37·D3-38 / D3-39 三行 requirement，状态列 / 勾选框 / Approval / nyquist_compliant 一律不动"

patterns-established:
  - "契约守卫的导出面计数口径是 Object.keys(module)：纯类型 export 不产生运行时符号，不计入 7"
  - "移除符号用 REMOVED_SYMBOLS 逐个断言「不在导出面」，比只看数量更能锁住符号名集合"
  - "两份公开类型镜像用 awk 提取同名段 + sed 去缩进后 diff，逐字一致性可机械验证"

requirements-completed: [GEN-01, TPL-06, PRM-01]

# Metrics
metrics:
  duration: "约 10 分钟（617s）"
  completed: "2026-11-30"
status: complete
---

# Phase 03 Plan 03: 注册表单实例键入口 + params 面关闭 + easing 数值化 + 公开类型镜像 Summary

把对外查询面收口到实例键单入口（D3-39）、永久关闭 params 面（D3-38）、easing 改为数值 accel/decel（D3-37），并把两份公开类型镜像逐字同步到新口径；契约守卫从 exports=11 收到 exports=7 全绿。

## What Was Built

### 任务 1：registry.ts + index.ts 收口（type="tracer"）

- **删除四个非契约兼容符号**：`DIRECTION_PRESET_MAP`、`deriveDirectionFromParams`、`listParamsKeysForPresetKey`、`validateParamsForPresetKey`，只保留 `escapeTemplateValue`（`src/slide.ts` 仍在用）。
- **删除整套参数白名单机制**：`DIRECTION_PARAM_KEYS`、`PARAM_VALUE_PATTERNS`、`ParamRule`、`isDirectionParamKey`、`validateParamsCore`、`paramsRulesForPresetKey`、`countBehaviorNodes`、`comboPresetKeys`。
- **`validateParams` 只剩空对象放行**：任何键抛 `E-ANIM-105`，文案为 D3-38 定稿口径（含「库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）」）。
- **`getEffectByPreset().isCombo`** 改为 `presetKeys.length > 1`（命中实例键数 > 1），移除行为节点计数与 comboKeys 循环。
- **`src/animations/index.ts`** 的导出面收口到 6 个契约符号 + `escapeTemplateValue`；文件头补 D3-39 单入口与 D3-38 params 关闭两条口径。
- **契约守卫脚本同批改**：`EXPECTED_RUNTIME_EXPORT_COUNT = 7`，`COMPAT_SYMBOLS = ['escapeTemplateValue']`，新增 `REMOVED_SYMBOLS` 逐个断言「不在导出面」；`checkD12Boundaries` ⑤ 改成公共契约面断言（`resolveEffect('exit_fade', { params: { foo: '1' } })` 抛 E-ANIM-105、点名 `foo`、含「库内 103 条模板无参数面」）；`checkErrorContract` 增加同句断言；`checkCompatLayer` 的 @deprecated 计数 5→1。
- **生成/断言脚本注释同步**：`gen-animation-templates.cjs` 两处「恰 11 个」→「恰 7 个」；`assert-animation-templates.cjs` 的 R5 注释改为 D3-38 口径。

### 任务 2：engine.ts 的 easing / params / fill

- **删除 `EASING_VALUES` 与 `EASING_CURVES`** 两张表及注释块，并从 barrel 删掉 `EASING_VALUES` 导出。
- **`validateAnimationConfig` 第 4 步重写**：easing 只接受 `{ accel?, decel? }` 数值对象（有限非负整数 0–100000），字符串 / 数组 / 未知键 / 越界值都抛错并点名，文案含「easing 只接受数值型 accel / decel」。
- **`resolveExtendedBehavior`** 读取数值 easing 并落到 `applyBehaviorAttributes` 既有行为层 cTn 落点；显式 `accelerate` / `decelerate` 优先，缺省 easing 时模板自带 accel/decel 逐字节不变。
- **四处「万分比」注释全部改为「千分比（0–100000）」**，`PreparedEffect.easing` / `AnimationBuildResult.easing` 类型改为 `{ accel?: number; decel?: number }`。
- **第 5 步 params 校验**保持不变（任务 1 已定稿）：空对象放行、任何键抛 D3-38 文案。

### 任务 3：两份公开类型镜像逐字同步

- **`src/core-interfaces.ts` + `types/index.d.ts`**（awk+diff 机械验证逐字一致）：
  - `AnimationTemplate`：presetKey 改为实例键语义（三元组只是属性、不可作入参键）；`source` 联合类型加 `'corpus'`；新增 `chainLength` / `segments` / `hiddenDelay` 三个字段。
  - `EffectMapping.presetKeys`：实例键数组（语料 1:1 ⇒ 恒为长度 1）。
  - `AnimationConfig`：`easing?: { accel?: number; decel?: number }`、params 面永久关闭注释、fill 默认保留模板自带 hold。
  - `types/index.d.ts` 文件头去掉「Field-for-field mirror」，改为「字段是 registry.ts 同名接口的子集」。
- **`03-VALIDATION.md`**：只改 03-03 的三行 Plan→layer citation（与各任务 `<layers>` 逐字一致）与 TPL-06 / D3-37·D3-38 / D3-39 三行 requirement 的命令与判红条件；未改状态列 / 勾选框 / Approval / nyquist_compliant。

## Verification

最终一次性全绿（退出码 0）：

```
npx tsc --noEmit -p tsconfig.json          → No errors found
node scripts/assert-registry-contract.cjs   → OK: registry contract guard passed (exports=7, tracked key=exit_fade)
node scripts/gen-animation-templates.cjs --check → 5 files match; 103 templates; wrote nothing; registry export surface = 7; publish = [dist, types]
node scripts/assert-animation-templates.cjs --all → grpId negatives 3/3; 103 templates
```

**Tracer 反馈门（任务 1，type="tracer"）**：任务 1 提交后按交互模式（`human_verify_mode: end-of-phase`、仅 `<automated>` 验证）重跑自动化验证，全绿 → 记录 `⚡ Tracer verified end-to-end — expanding`，继续任务 2，未触发 checkpoints。

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- 9 个改动路径均已在 3 个任务提交中入库（`1cd1312..5ce4ac5`）。
- 三个提交哈希均存在于当前 HEAD 祖先链：895acb67 / ddc29837 / 5ce4ac5d。
- 最终验证四道门全部退出 0。
