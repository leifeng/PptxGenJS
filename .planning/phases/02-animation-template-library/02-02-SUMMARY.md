---
phase: 02-animation-template-library
plan: "02"
subsystem: animations
tags: [animations, registry-contract, error-codes, error-grammar, effect-name-lists, compat-layer, presets, tpl-05, tpl-02]

requires:
  - phase: 02-animation-template-library/02-01
    provides: scripts/assert-registry-contract.cjs 的守卫骨架（运行时导出面断言 + 统一错误前缀）与 103 条占位符化模板、src/animations/MANIFEST.json
  - phase: 02-animation-template-library/02-03
    provides: scripts/gen-animation-templates.cjs --check 的三段 OK 文本与行序（本计划只把它当基线比对，一个字未改）
  - phase: 01-custom-id-support
    provides: v1.0 交付的字符串自定义 ID —— 模板占位符回填的前提

provides:
  - src/animations/registry.ts 的唯一错误出口 resolverError(api, reason, code?)：抛出的文本逐字为 ERROR: <api>() error: [<code>] <reason>，错误对象带 error.code
  - Object.freeze 固化的 ERROR_CODES 常量表：七个错误码 UNKNOWN_EFFECT / RESERVED_NAME / TYPE_MISMATCH / DIRECTION_REJECTED / PARAMS_REJECTED / UNKNOWN_PRESET_KEY / INVALID_TYPE
  - 七个错误站点各自的独立文案（未知名 / 保留名 / 非法 type / 族不符 / direction / params / 未知 presetKey），保留名文案点明原型链，非法 type 文案点明可用 type
  - 内部渲染函数 formatAvailableNames(label)：可用名清单按名字前缀分族渲染，第一行逐字为 label +「（共 103 个）：」
  - getEffectByPreset 的返回键清单一律按 JS 默认 sort() 升序（生成器的分表顺序不变）
  - 文件末尾的「非契约兼容层」区块：五个非契约兼容符号各带一条 @deprecated 标注，六个契约符号位置不动，运行时导出仍恰 11
  - scripts/assert-registry-contract.cjs 扩到八道闸门：导出面 / 错误契约与逐站点错误码 / D-12 五条边界 / 只读面不抛 / 可用名清单分族 / 兼容层 / 排序与未命中

affects: [02-04, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification]

actuals:
  tokens: 12290
  tasks: 3
  commits: 3

plan_head_before: 3d904aa1e982e8bd3f8f95feacc980dbc9097c06
plan_head_after: 334a2349ea29e3a35d65ea2914b7fbbc3343114d

tech-stack:
  added: []
  patterns:
    - '唯一错误出口：resolverError(api, reason, code?) 是注册表唯一的抛错出口，文本逐字为 ERROR: <api>() error: [<code>] <reason>'
    - 错误码固化在 Object.freeze 的 ERROR_CODES 常量表里，七个码不多不少；改错即变红
    - 可用名清单由单一渲染函数 formatAvailableNames 生成：分族轴取名字第一个下划线前的片段，族序按前缀字典序，族内按 JS 默认 sort()
    - 非契约兼容符号集中到文件末尾的「非契约兼容层」区块，各带一条 @deprecated 标注；物理删除推迟到 Phase 03/04/05

key-files:
  created:
    - .planning/phases/02-animation-template-library/02-02-SUMMARY.md
  modified:
    - src/animations/registry.ts
    - scripts/assert-registry-contract.cjs

key-decisions:
  - 保留名（__proto__ / constructor / prototype）单独占一个错误码 RESERVED_NAME，文案里点明「原型链」：它是原型防御，不是普通的未知名
  - 只读面一律不抛：查不到就是查不到（found=false），D-12 五条边界断言把这一点钉死
  - getEffectByPreset 的排序只改返回序，不动生成器的分表顺序：AC-57 仍成立
  - 五个非契约兼容符号不物理删除，只迁移到文件末尾的兼容层区块并加 @deprecated 标注：既有调用方（src/animations/engine.ts、src/animations/index.ts、src/slide.ts）还在用它们
  - 兼容层区块标题取「非契约兼容层（D-13 / D-16 / X-02）」：前半段逐字含计划要求的「非契约兼容层」，后半段是决策编号，便于守卫在源文本里唯一定位区块起点

patterns-established:
  - 错误文法：ERROR: <来源>() error: [<错误码>] <原因>；守卫脚本自身的错误前缀统一为 ERROR: assert-registry-contract.cjs() error:
  - 反向验证是交付物的一部分：改错即变红 → 字节还原 → 闸门复绿，git diff 为空才算数
  - 清单类文案由单一渲染函数生成，并由守卫逐字节比对（第一行、族头、族计数、展平序列）

requirements-completed: [TPL-05, TPL-02]

coverage:
  - id: D1
    description: 唯一错误出口 resolverError(api, reason, code?) 与 Object.freeze 固化的 ERROR_CODES 七个错误码
    requirement: TPL-05
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D2
    description: 七个错误站点各自的独立文案与 error.code 挂载（保留名点明原型链、非法 type 点明可用 type）
    requirement: TPL-05
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D3
    description: D-12 五条边界断言（direction 为 null 抛 / direction 为空串抛 / params 为 {} 不抛 / 缺省 params 不抛 / validateParamsForPresetKey('entrance_fade', {}) 返回空对象）与只读面不抛（getRegistryEntry('') 与 getRegistryEntry(123) 返回 undefined）
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D4
    description: 可用名清单分族渲染：第一行逐字「可用效果名（共 103 个）：」与「可用 presetKey（共 103 个）：」，第二行说明分族轴，四族各一行并标注条数（emphasis 14 / entrance 64 / exit 24 / path 1），展平序列与 listEffects() 逐项相同，被拒值经 escapeForMessage 转义
    requirement: TPL-05
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D5
    description: getEffectByPreset 的返回序升序（emph 6 返回 12 键且已排序、exit 2 已排序）与未命中语义（found=false、templateCount=0、presetKeys 为空）
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D6
    description: 文件末尾的「非契约兼容层」区块：五个非契约兼容符号各带一条 @deprecated 标注（全文件恰 5 处）、六个契约符号位置不动、运行时导出仍恰 11
    requirement: TPL-02
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D7
    description: 生成物与类型面未受影响：node scripts/gen-animation-templates.cjs --check 的三段 OK 文本与行序与 Wave 2 落地时逐字相同，npx tsc --noEmit -p tsconfig.json 退出码 0
    requirement: TPL-02
    verification:
      - kind: integration
        ref: 'node scripts/gen-animation-templates.cjs --check && npx tsc --noEmit -p tsconfig.json'
        status: pass
    human_judgment: false

# Metrics
duration: 15 min
completed: 2026-11-25
status: complete
---

# Phase 02 Plan 02: 效果命名映射面与错误契约收敛 Summary

**把注册表的抛错收敛成唯一带错误码的出口，把 103 条效果名的可用清单改成按名字前缀分族并逐字节固定，并把五个非契约兼容符号迁到文件末尾的兼容层。**

## Performance

- **Duration:** 约 15 min（生产提交从 2026-11-25 12:14:17 到 12:20:58 +0800）
- **Started:** 2026-11-25T12:14:17+08:00（以任务 1 的提交时刻为准）
- **Completed:** 2026-11-25T12:23:07+08:00
- **Tasks:** 3
- **Files modified:** 2（src/animations/registry.ts 851 行、scripts/assert-registry-contract.cjs 749 行），另新增本 SUMMARY
- **Tokens 估算:** 生产改动 25680 字符 ÷ 4 ≈ 6420，加本 SUMMARY 文档字符数 ÷ 4，合计约 12290（估算值；本环境无精确 token 计数器）

## Accomplishments

- **错误契约收敛到唯一出口：** `resolverError(api, reason, code?)` 是注册表唯一的抛错出口，抛出的文本逐字为 `ERROR: <api>() error: [<code>] <reason>`，并在错误对象上挂 `error.code`；`ERROR_CODES` 用 `Object.freeze` 固化，七个码不多不少（E-ANIM-101 至 E-ANIM-107）。
- **七个错误站点各有独立文案：** 未知名 / 保留名（文案点明原型链）/ 非法 type（文案点明可用 type）/ 族不符 / direction / params / 未知 presetKey，互不复用同一句式。
- **可用名清单分族：** 第一行逐字「可用效果名（共 103 个）：」与「可用 presetKey（共 103 个）：」，第二行说明分族轴，之后四族各一行并标注条数（emphasis 14 / entrance 64 / exit 24 / path 1，合计 103），展平后的完整序列与 `listEffects()` 逐项相同，被拒值回显经 `escapeForMessage` 转义。
- **排序与兼容层：** `getEffectByPreset` 的返回键清单一律升序；五个非契约兼容符号迁到文件末尾的「非契约兼容层」区块并各带一条 @deprecated 标注，六个契约符号位置不动，运行时导出仍恰 11。
- **守卫扩到八道闸门：** 导出面、错误契约与逐站点错误码、D-12 五条边界、只读面不抛、可用名清单分族、兼容层、排序与未命中，全部实测通过；反向验证实测变红并已字节还原。

## Task Commits

Each task was committed atomically:

1. **Task 1: 错误契约与错误码收敛** - `a81f93c0` (feat)
2. **Task 2: 可用名清单按名字前缀分族** - `9fa3f306` (feat)
3. **Task 3: 排序与兼容层迁移** - `334a2349` (feat)

**Plan metadata:** 本 SUMMARY 由 `docs(02-02): 记录计划 02-02 的执行摘要` 提交；该提交无法在自身内容里自引用，其 SHA 由最终汇报给出。

- `plan_head_before` = `3d904aa1e982e8bd3f8f95feacc980dbc9097c06`（docs(phase-02): update tracking after wave 2）
- `plan_head_after` = `334a2349ea29e3a35d65ea2914b7fbbc3343114d`（任务 3 提交）
- 本计划生产提交数 = 3（SUMMARY 自身的 docs 提交另计）

## 任务明细与实测证据

### Task 1 — 错误契约与错误码（src/animations/registry.ts + scripts/assert-registry-contract.cjs）

- 建了什么：`resolverError` 增加第三个可选参数 `code?: string`，抛出的文本逐字为 `ERROR: <api>() error: [<code>] <reason>`，并在错误对象上挂 `error.code`；新增 `Object.freeze` 的 `ERROR_CODES` 常量表（七个码：UNKNOWN_EFFECT=E-ANIM-101、RESERVED_NAME=E-ANIM-102、TYPE_MISMATCH=E-ANIM-103、DIRECTION_REJECTED=E-ANIM-104、PARAMS_REJECTED=E-ANIM-105、UNKNOWN_PRESET_KEY=E-ANIM-106、INVALID_TYPE=E-ANIM-107）；七个错误站点全部接码并各有独立文案；守卫脚本的错误前缀统一为 `ERROR: assert-registry-contract.cjs() error: `。
- 守卫新增：`EXPECTED_ERROR_CODES` 常量表比对、`captureError` / `checkErrorShape` / `checkErrorContract`（逐站点断言错误码与文案）、`checkD12Boundaries`（D-12 五条边界）、`checkReadOnlySurface`（只读面不抛，`getRegistryEntry('')` 与 `getRegistryEntry(123)` 返回 undefined）。
- <verify> 命令与实测：`node scripts/assert-registry-contract.cjs` → 退出码 0，stdout：`OK: registry contract guard passed (exports=11, tracked key=exit_fade)`
- <verify> 命令与实测：`npx tsc --noEmit -p tsconfig.json` → 退出码 0（stderr 只有 npm 的 unknown user config 警告）
- <verify> 命令与实测：`node scripts/gen-animation-templates.cjs --check` → 退出码 0，三段 OK 与基线逐字相同
- 提交：`a81f93c0`

### Task 2 — 可用名清单按名字前缀分族（src/animations/registry.ts + scripts/assert-registry-contract.cjs）

- 建了什么：新增内部渲染函数 `formatAvailableNames(label)` —— 第一行逐字为 `label + 「（共 103 个）：」`；第二行说明「按名字前缀分族（emphasis / entrance / exit / path），每族一行并标注条数。」；之后每族一行、缩进两空格，格式为「前缀 +（<族计数> 个）：+ 该族名称用顿号连接」。分族轴取名字第一个下划线前的片段（D-09 的 type 改为名字前缀），族序按前缀字典序，族内按 JS 默认 sort()（不用 localeCompare）。`unknownEffectError` 两个分支与 `getTemplateByPresetKey` 的抛错都改用它，被拒值回显仍走 `escapeForMessage`。
- 实测渲染（`resolveEffect('nope_not_real')` 的可用名段，逐字）：
  ```
  可用效果名（共 103 个）：
  按名字前缀分族（emphasis / entrance / exit / path），每族一行并标注条数。
    emphasis（14 个）：emphasis_blink、emphasis_grow_shrink_grow_both、…
    entrance（64 个）：entrance_appear、entrance_ascend、…
    exit（24 个）：exit_fade、exit_fly_bottom、…
    path（1 个）：path_right
  ```
- 守卫新增：`EXPECTED_NAME_FAMILIES`（emphasis 14 / entrance 64 / exit 24 / path 1）、`AVAILABLE_EFFECT_HEADER`、`AVAILABLE_PRESET_KEY_HEADER`、`AVAILABLE_LIST_DESCRIPTION`、`checkAvailableNameLists`（两条清单段的第一行与第二行逐字、四个族头与计数逐项、族行正则、展平 103 项与 `listEffects()` 逐项相同、被拒值回显含 &amp; / &lt; / &gt; 且不含未转义片段）。
- <verify> 命令与实测：三条命令串行全绿，退出码均为 0（guard 的 stdout 与 `gen-animation-templates.cjs --check` 的三段 OK 与基线逐字相同）
- 提交：`9fa3f306`

### Task 3 — 排序与兼容层迁移（src/animations/registry.ts + scripts/assert-registry-contract.cjs）

- 建了什么：`getEffectByPreset` 返回前对 `presetKeys` 用默认 `sort()` 升序（只改返回序，生成器的分表顺序一字不动）；五个非契约兼容符号（DIRECTION_PRESET_MAP / listParamsKeysForPresetKey / validateParamsForPresetKey / deriveDirectionFromParams / escapeTemplateValue）迁到文件末尾的「非契约兼容层」区块，各带一条 @deprecated 标注（全文件恰 5 处），文件头加一条指向该区块的指针注释；六个契约符号位置不动，运行时导出仍恰 11。
- 守卫新增：`COMPAT_LAYER_BLOCK_HEADER` 常量、`checkCompatLayer`（@deprecated 恰 5 处、文件头指针注释、五个兼容符号在区块内且各自 JSDoc 带弃用标注、六个契约符号在区块外、运行时导出仍恰 11）、`checkEffectByPresetOrdering`（emph 6 → found、12 键、templateCount 12、已排序；exit 2 已排序；未命中三例 found=false / templateCount=0 / presetKeys 为空）。
- <verify> 命令与实测：三条命令串行全绿，退出码均为 0；结构探针实测：区块标题在 registry.ts 源文本里出现 1 次、@deprecated 恰 5 处、五个兼容符号的下标全部大于区块起点、六个契约符号的下标全部小于区块起点、文件头指针注释存在。
- 提交：`334a2349`

### 反向验证（改错即变红 → 字节还原 → 复绿）

按计划要求做的反向验证：把 `ERROR_CODES.UNKNOWN_EFFECT` 临时改成 `'E-ANIM-999'`。

- 变红实测：`node scripts/assert-registry-contract.cjs` → **退出码 1**（stdout 为空），stderr：
  ```
  ERROR: assert-registry-contract.cjs() error: resolveEffect(unknown): 文案前缀是 ERROR: resolveEffect() error: [E-ANIM-101] : got "ERROR: resolveEffect() error: [E-ANIM-999] 未知效果名 \"nope_not_real\"（效果名大小写敏感；键名形如 entrance_fade、exit_zoom_out_bottom）。\n可用效果名（共 103 个）：\n按名字…(2515 chars)
  ```
- 还原：`git checkout -- src/animations/registry.ts` → 退出码 0；随后 `git status --porcelain -- src/animations/registry.ts scripts/assert-registry-contract.cjs` 输出为空、`git diff --stat -- src/animations/registry.ts scripts/assert-registry-contract.cjs` 输出为空（按字节还原）。
- 复绿：重跑 `node scripts/assert-registry-contract.cjs` → 退出码 0，stdout 回到 `OK: registry contract guard passed (exports=11, tracked key=exit_fade)`。
- 每次提交前都跑了编排器给的根目录引脚守卫，输出 `PIN OK: actual=E:/git/PptxGenJS pinned=E:/git/PptxGenJS branch=feat/wps-corpus-animation-library`，退出码 0。

## 计划 verification 三条命令的串行实测

| # | 命令 | 退出码 | 输出 |
|---|---|---|---|
| 1 | `node scripts/assert-registry-contract.cjs` | 0 | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` |
| 2 | `npx tsc --noEmit -p tsconfig.json` | 0 | 无 stdout（stderr 只有 npm 的 unknown user config 警告） |
| 3 | `node scripts/gen-animation-templates.cjs --check` | 0 | `OK: 5 generated file(s) match the committed sources:` + 五个文件名；`OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`；`OK: --check wrote nothing (mtime/size unchanged)` |

第 3 条的三段 OK 文本与行序与 Wave 2 落地时逐字相同（本计划一个字未改生成器）。三条命令串行执行，未并发。

## Files Created/Modified

- `src/animations/registry.ts`（修改，851 行）—— 唯一错误出口与 ERROR_CODES、可用名清单分族渲染、getEffectByPreset 升序、文件末尾的「非契约兼容层」区块（五个 @deprecated 符号）。
- `scripts/assert-registry-contract.cjs`（修改，749 行）—— 守卫扩到八道闸门：错误契约与逐站点错误码、D-12 五条边界、只读面不抛、可用名清单分族、兼容层、排序与未命中。
- `.planning/phases/02-animation-template-library/02-02-SUMMARY.md`（新增）—— 本文件。

## Decisions Made

- 保留名单独占一个错误码 RESERVED_NAME 且文案点明「原型链」：原型防御与普通未知名是两回事，混成一个码会丢掉诊断信息。
- 只读面一律不抛（found=false 而不是异常）：D-12 五条边界断言把「查不到就是查不到」钉死，`getRegistryEntry('')` 与 `getRegistryEntry(123)` 返回 undefined。
- `getEffectByPreset` 的排序只作用在返回副本上，生成器的分表顺序一字未动：AC-57 仍然成立。
- 五个非契约兼容符号不物理删除，只迁移到文件末尾的兼容层区块并加 @deprecated 标注：`src/animations/engine.ts`、`src/animations/index.ts`、`src/slide.ts` 还在 import 它们，删除时机留给 Phase 03/04/05（D-16）。
- 兼容层区块标题取「非契约兼容层（D-13 / D-16 / X-02）」：前半段逐字含计划要求的「非契约兼容层」，后半段是决策编号，便于守卫在源文本里唯一定位区块起点。

## Deviations from Plan

代码与命令层面：三个任务均按计划原文实现，未触发任何自动修复规则（无 Rule 1/2/3/4 的代码偏差）。以下三项是流程与记录层面的偏差：

### 1. 任务 2 顺手删掉了本次改造产生的死代码 listPresetKeys

- **发现于：** 任务 2 实施阶段。
- **问题：** 计划的清单改造让内部函数 `listPresetKeys()` 失去唯一调用方；它既非导出、也不在任何契约面里，留着就是本任务直接产生的死代码。
- **处理：** 删除该内部函数（本计划引入的直接后果，非无关清理）。
- **影响：** 只影响 registry.ts 内部，不改任何契约面、不改模板正文、不改运行时导出集。

### 2. 任务 2 的提交信息先写成半角形式，后用 amend 改成逐字中文

- **发现于：** 任务 2 提交后自查。
- **问题：** 提交信息里把「名字前缀分族」误写成了带下划线的半角形式，与仓库既有中文风格不一致。
- **处理：** `git commit --amend` 改为逐字中文后重新提交（当前 `9fa3f306` 即 amend 后的提交），内容未变。
- **影响：** 无代码影响；提交哈希为 amend 后的值。

### 3. 基线口径显式声明

- **说明：** 本 SUMMARY 的全部数字口径以本轮实测基线为准：103 条模板（entr 56 / emph 22 / exit 24 / path 1，页级 emph 23）、104 页 WPS 语料、registry.ts 11 个运行时导出（6 契约 + 5 非契约兼容）、可用名清单四族计数 14 / 64 / 24 / 1（合计 103）。

**Total deviations:** 3（均为流程与记录层面；0 处代码自动修复）
**Impact on plan:** 无范围蔓延、无行为偏离；两个交付文件与计划描述逐条对应。

## Issues Encountered

- 首次做任务 3 的兼容层迁移时，多行 `old_string` 未命中（源文件里是 `{Record<string,string>}`，我凭记忆写成了带空格的 `{Record<string, string>}`）。重读文件尾部拿到逐字原文后一次改成功，未产生半写状态。
- 一次编排器程序因为把复杂对象直接作为返回值而报「输出非无损 JSON」；该程序已把反向验证的副作用跑完并完成还原，随后用纯字符串返回重跑一遍并留下完整实测证据。
- 工作区里存在与本计划无关的既有脏文件（例如 .planning/config.json、.planning/state.json、demos/node/ 下的文件）。本计划严格只暂存自己声明的两个文件（逐个 `git add` 具体路径，未使用 `git add -A` 或 `git add .`），未触碰任何不属于本计划的文件。
- `npx tsc --noEmit -p tsconfig.json` 的 stderr 有 npm 的 unknown user config 警告，退出码仍为 0，不影响判定。
- `tests/` 下的动画测试文件在基线就是红的（仍用旧口径效果名），本计划不改 `tests/`，该既有红灯不作本计划的失败信号。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-04 及后续阶段可直接复用三道闸门：`node scripts/assert-registry-contract.cjs` 已是八道闸门的单点入口，退出码 0 且 stdout 仍是一行 `OK: registry contract guard passed (exports=11, tracked key=exit_fade)`。
- 错误文法已固化：注册表抛错逐字为 `ERROR: <api>() error: [<code>] <reason>`，守卫自身逐字为 `ERROR: assert-registry-contract.cjs() error: `；后续阶段新增错误点时按同一形状接入，并同步更新守卫的 `EXPECTED_ERROR_CODES`。
- 可用名清单的第一行与族行由 `formatAvailableNames` 单点生成：第一行逐字「可用效果名（共 103 个）：」/「可用 presetKey（共 103 个）：」，第二行说明分族轴，四族各一行并标注条数；后续阶段不要手写清单文案。
- 五个非契约兼容符号仍在文件末尾的兼容层区块（各带 @deprecated）；Phase 03/04/05 迁完调用方后再物理删除。
- 渲染保真度与退场动画语义仍不可由结构断言覆盖，按既有风险登记留给 Phase 05 的 COM 验证清单。

## Self-Check

- [x] 三个任务各有独立提交，可由 git log 查到
- [x] 三个任务各自的 verify 命令实测退出码 0，输出行已逐字记录
- [x] 反向验证实测退出码 1，并按字节还原（git diff 为空），闸门复绿
- [x] registry 运行时导出仍恰 11（6 契约 + 5 兼容），@deprecated 恰 5 处
- [x] 两条清单第一行逐字为「可用效果名（共 103 个）：」与「可用 presetKey（共 103 个）：」
- [x] 未改动 package.json、src/animations 下的生成物、tests/、specs/ 与 .planning 下的状态文件
- [x] SUMMARY 覆盖全部三个任务，含提交 SHA 与实测证据

## Self-Check: PASSED

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-25*
