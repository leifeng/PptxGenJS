---
phase: 04-api
plan: 01
subsystem: api
tags: [pptxgenjs, animation, ooxml, timing, typescript, error-contract]

# Dependency graph
requires:
  - phase: 03-xml
    provides: 动画引擎「解析 / 渲染 / 拼装」三步拆分（prepareEffects / renderEffectSegments / renderTimingEnvelope）、模板库与效果注册表、公开类型 AnimationConfig / AnimationDirection、逐字双写约定（D-16）
provides:
  - "公开类型 `AnimationEntry { elId, config }`（`src/core-interfaces.ts` 与 `types/index.d.ts` 逐字一致）"
  - "整页动画引擎入口 `buildPageAnimationTiming(host, entries, api?)` 与 `preparePageEffects(host, entries, api?)` —— 一棵 `<p:timing>`、触发树跨条目、计数器跨条目、逐条目解析 spid"
  - "错误契约的 api 名显式下传机制（`engineError` / `triggerError` 增加 api 参数）：整页入口 `ERROR: addAnimation() error: …`，旧入口 `ERROR: genXmlAnimation() error: …`，注册表原因原样上抛"
  - "`AnimationConfig` 的 5 个新可选字段（direction / repeatCount / autoReverse / accelerate / decelerate）+ `extensions?: Record<string, unknown>`，以及「未识别扩展字段静默忽略」（D-17）"
  - "动画库 barrel 再导出整页入口（写盘侧可直接调用）"
affects: [04-02 写盘注入, 04-03 方向落地, 04-04 扩展参数落地, src/slide.ts, src/gen-xml.ts]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 16698
  tasks: 4
  commits: 6

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "api 名显式下传：错误前缀由调用方逐层传下去，不做字符串替换"
    - "新入口承载真实现，旧入口退化成薄包装（输出逐字节不变）"

key-files:
  created: []
  modified:
    - src/core-interfaces.ts
    - types/index.d.ts
    - src/animations/engine.ts
    - src/animations/trigger.ts
    - src/animations/index.ts
    - tests/animation-engine.test.cjs
    - tests/animation-templates.test.cjs

key-decisions:
  - "错误前缀靠参数下传（engineError(reason, api) / triggerError(reason, api)），不做事后字符串替换 —— 字符串替换会把注册表的 `ERROR: resolveEffect() error: …` 也改成 addAnimation()，与 D3-04「注册表原因原样上抛」冲突"
  - "整页入口默认 api 名 = addAnimation，旧入口显式传 genXmlAnimation —— 旧调用的报错文案一个字都不动"
  - "AnimationEntry 放 src/core-interfaces.ts 与 AnimationConfig 同居；engine.ts 只 `import type`（core-interfaces.ts 没有运行时导出，不构成循环依赖）"
  - "preparePageEffects 是唯一的整页实现，prepareEffects 委托它 —— 两条路径共用一套解析逻辑，不会分叉"
  - "grpId 由 preparePageEffects 跨条目连续分配，cTn@id 计数器由 buildPageAnimationTiming 建（{next:3}）后传给 renderEffectSegments —— 页内唯一且文档顺序递增"
  - "extensions 本阶段只是类型占位，引擎完全不读它 —— 已知键的读取留给 04-04，本阶段只保证未识别字段静默忽略（D-17）"

patterns-established:
  - "整页入口 + 旧入口薄包装：新功能写在新入口，旧入口只做参数改写，输出逐字节不变"
  - "回归指纹用 sha256 钉住：改动前把旧入口的 XML 与 prepared 序列化结果存成指纹，改动后逐字比对"
  - "公开类型双写用「文本块逐字比对」断言，而不是靠人肉同步"

requirements-completed: ["GEN-03"]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "公开类型 AnimationEntry（elId + config）在 src/core-interfaces.ts 与 types/index.d.ts 两处逐字一致地声明"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：AnimationEntry 在两处类型文件里逐字一致"
        status: pass
    human_judgment: false
  - id: D2
    description: "AnimationConfig 新增 direction / repeatCount / autoReverse / accelerate / decelerate / extensions 六个可选字段，两处类型定义逐字一致"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：AnimationConfig 的成员在两处类型文件里逐字一致"
        status: pass
    human_judgment: false
  - id: D3
    description: "引擎新增整页入口 buildPageAnimationTiming(host, entries)：整页条目汇成一棵 <p:timing>，触发树跨条目规划，grpId 与 cTn@id 跨条目连续，每个条目各自解析 spid"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：整页只产出一棵 <p:timing> / 04-01：每个条目各自解析自己的 spid / 04-01：grpId 跨条目连续编号 / 04-01：cTn@id 在文档顺序上严格递增（跨条目续号）"
        status: pass
    human_judgment: false
  - id: D4
    description: "旧入口 buildAnimationTiming / prepareEffects 保留签名与行为，输出与改动前逐字节相同（5 组 sha256 黄金指纹）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：旧入口 buildAnimationTiming 的输出逐字节不变（single/nested/combo/three/twoTargetsSameCall）"
        status: pass
    human_judgment: false
  - id: D5
    description: "错误契约按调用方走：整页入口前缀 `ERROR: addAnimation() error: …`，旧入口仍为 `ERROR: genXmlAnimation() error: …`，原因文本逐字相同，注册表错误原样上抛"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：整页入口的 spid 错误前缀是 addAnimation() / 04-01：旧入口的 spid 错误前缀仍是 genXmlAnimation() / 04-01：注册表错误原样上抛（不被改写成 addAnimation()）"
        status: pass
    human_judgment: false
  - id: D6
    description: "动画库 barrel（src/animations/index.ts）再导出 buildPageAnimationTiming / preparePageEffects，写盘侧可直接调用引擎整页拼装面"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：barrel 再导出 buildPageAnimationTiming"
        status: pass
    human_judgment: false
  - id: D7
    description: "未识别的 extensions 字段静默忽略（D-17）：不抛错、不记 warning、不影响输出；新增的 5 个标量字段本阶段只加类型不落地，引擎照常工作"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-engine.test.cjs#04-01：未识别的 extensions 字段被忽略（输出逐字节相同） / 04-01：新增的标量字段不抛错（方向/重复/加减速本阶段不落地）"
        status: pass
    human_judgment: false

# Metrics
duration: 46min
completed: 2026-11-18
status: complete
---

# Phase 04 Plan 01: 幻灯片动画 API、写盘注入与扩展参数 —— 引擎侧整页入口与公开类型

**整页动画引擎入口落地：写盘侧现在可以把本页所有动画条目交给 `buildPageAnimationTiming` 汇成一棵 `<p:timing>`，旧入口输出逐字节不变。**

## Performance

- **Duration:** 46 min
- **Started:** 2026-11-18T16:29:00+08:00
- **Completed:** 2026-11-18T17:15:00+08:00
- **Tasks:** 4
- **Files modified:** 7

## Accomplishments

- **公开类型 `AnimationEntry` 双写落地**：`src/core-interfaces.ts` 与 `types/index.d.ts` 各一份**逐字一致**的 `AnimationEntry { elId: string; config: AnimationConfig }`；`AnimationConfig` 同时补上 `direction` / `repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `extensions` 六个可选字段（两侧同样逐字一致）。
- **整页引擎入口落地**：新增 `buildPageAnimationTiming(host, entries, api?)` 与 `preparePageEffects(host, entries, api?)` —— 整页条目按顺序渲染成**一棵** `<p:timing>`；触发树**跨条目**规划（`meantime` / `auto` 挂到前一个组的拥有者下，哪怕那一条在别的条目里）；`grpId` 与 `cTn@id` 计数器**跨条目连续**（页内唯一、文档顺序递增）；每个条目**各自**解析自己的 `spid`。
- **旧入口退化成薄包装、输出逐字节不变**：`buildAnimationTiming(host, elId, config)` 与 `prepareEffects(host, elId, configs)` 签名与行为保留，内部转成「全部条目同一个 elId」的整页调用；改动前录下的 5 组 sha256 黄金指纹（XML + `prepared` 序列化）改动后**逐字相同**。
- **错误契约随调用方走**：api 名作为可选参数逐层下传（`engineError` / `triggerError` / `planTriggerTree` / `resolveTargetSpid` / `templateMetaFor` / `resolveEffectConfig` / `validateAnimationConfig` / `preparePageEffects` / `buildPageAnimationTiming` …），整页入口前缀是 `ERROR: addAnimation() error: …`、旧入口仍是 `ERROR: genXmlAnimation() error: …`，**原因文本逐字不变**；注册表抛出的 `ERROR: resolveEffect() error: …` 原样上抛，不被改写。
- **扩展参数口径钉住（D-17）**：`config.extensions` 本阶段只是类型占位，引擎完全不读它 —— 未识别的扩展字段不抛错、不记 warning、不影响输出；新增的 5 个标量字段本阶段只加类型不落地（方向落地属 04-03，加减速/重复次数属 04-04）。

## Task Commits

Each task was committed atomically:

1. **Task 1: 公开 AnimationEntry 类型并扩展 AnimationConfig 字段** - `923bb54d` (feat)
2. **Task 2: 新增整页动画入口 buildPageAnimationTiming** - `04d87ced` (feat)
3. **Task 3: 动画库 barrel 再导出整页动画入口** - `8a8b56ba` (feat)
4. **Task 4: 锁定扩展参数忽略口径（未识别 extensions 字段静默忽略）** - `de8cb6a6` (feat)

外加两个不在计划内的提交（见「Deviations from Plan」）：

- `00fe0d95` (fix) —— 修掉 04-01 引入的 `tests/animation-templates.test.cjs` 回归
- `12030ec5` (test) —— 补强 `cTn@id` 跨条目递增断言

## Files Created/Modified

- `src/core-interfaces.ts` - 新增 `AnimationEntry`；`AnimationConfig` 新增 6 个可选字段（两份类型文件逐字一致）
- `types/index.d.ts` - 同一批公开类型的镜像声明（缩进 2/4，内容逐字一致）
- `src/animations/engine.ts` - 新增 `preparePageEffects` / `buildPageAnimationTiming`；`engineError` 与各解析函数加可选 api 名并逐层下传；旧入口改成薄包装
- `src/animations/trigger.ts` - `triggerError` / `planTriggerTree` / `splitParLayers` / `replaceChildTnLstContent` 增加可选 api 名并往下传
- `src/animations/index.ts` - barrel 再导出 `buildPageAnimationTiming` / `preparePageEffects` / `prepareEffects`
- `tests/animation-engine.test.cjs` - 新增「公开类型双写」「整页动画入口」「barrel 导出」「扩展参数口径」四组断言（249 → 299 checks）
- `tests/animation-templates.test.cjs` - 双写断言的数量改跟 `KNOWN_NAMES` 走（修复本次引入的回归）

## Decisions Made

- **api 名显式下传，不做字符串替换**：错误前缀由调用方逐层传下去。理由：事后把 `genXmlAnimation()` 替换成 `addAnimation()` 会把注册表的 `ERROR: resolveEffect() error: …` 一并改写，与 D3-04「注册表原因原样上抛」冲突。
- **整页入口默认 api = `addAnimation`，旧入口显式传 `genXmlAnimation`**：旧调用的报错文案一个字都不动（D3-04）。
- **`AnimationEntry` 放 `src/core-interfaces.ts`**：与 `AnimationConfig` 同居；`engine.ts` 只 `import type` —— `core-interfaces.ts` 没有任何运行时导出，不会形成循环依赖。
- **`preparePageEffects` 是唯一的整页实现**：`prepareEffects` 委托它，两条路径共用一套解析逻辑，不会分叉。
- **计数器归属**：`grpId` 由 `preparePageEffects` 跨条目连续分配；`cTn@id` 计数器由 `buildPageAnimationTiming` 建（`{next:3}`）后传给 `renderEffectSegments` —— 旧入口单次调用仍从 3 起，跨条目续号。
- **`extensions` 本阶段只占位**：引擎完全不读它（D-17）；已知键由 04-04 读取。

## Deviations from Plan

### Auto-fixed Issues

**1. Regression - 公开类型双写断言的数量写死了 6**
- **Found during:** Task 1 提交后的全量回归（`node tests/run-all.cjs`）
- **Issue:** `tests/animation-templates.test.cjs` 的双写断言把动画类型名数量写死成 `6`。04-01 新增公开类型 `AnimationEntry` 后，该文件的正则多匹配一个名字，断言变成 `got 7 expected 6`，回归变红。
- **Fix:** 把 `KNOWN_NAMES` 提到文件作用域并加入 `AnimationEntry`，断言数量改用 `KNOWN_NAMES.length`（不再写死数字）。这正是 04-02 计划「口径决定 7」预告的改法，在 04-01 里提前落地。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` → `ALL ANIMATION TEMPLATE TESTS PASS`；`node tests/run-all.cjs` → `11 files / 0 failed`
- **Committed in:** `00fe0d95`（独立提交）

> 该文件**不在** 04-01 的 `files_modified` 列表里 —— 它是为修复本次引入的失败而额外改的一个文件，没有其它改动。

---

**Total deviations:** 1 auto-fixed (1 regression)
**Impact on plan:** 计划内的 4 个任务全部按原样完成；唯一额外改动是修一个由 Task 1 引入的回归断言，范围仅限断言里的数量写法，未触及任何生产代码。

## Issues Encountered

- **PLAN.md 里没有显式 `<task>` 块**（`tasks: 4` 是 front-matter 的估算字段，正文 grep 不到 task 段落）。4 个任务按 artifacts / truths / 「口径决定」推导出来：① 公开类型双写 + 字段扩展；② 整页引擎入口 + api 名下传 + 旧入口薄包装；③ barrel 再导出；④ 扩展参数忽略口径。
- **旧入口「改动前」的输出必须先存指纹**：改动前用临时脚本把 5 组用例的 XML 与 `prepared` 序列化结果录成 sha256 黄金值，写进测试当回归护栏；否则「逐字节不变」无法证明。
- **新写的一条断言一开始是错的**：首个 `trigger: 'auto'` 的错误文案里，那对双引号是 JS 字符串的定界符、**不属于**消息本身；测试期望值误把它写进了期望文本，导致 1 条 FAIL。改成不含引号的原文后全绿 —— 引擎行为自始至终没变。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **04-02（写盘注入）可以直接开工**：`buildPageAnimationTiming(host, entries, api?)` / `preparePageEffects(host, entries, api?)` 已就位，`host` 只读 `_slideObjects`；`AnimationEntry` 类型已在 `src/core-interfaces.ts` 导出，收集区字段 `_animationEntries?: AnimationEntry[]` 可直接挂到 `PresSlide` 上。写盘时找不到 elId 的报错前缀走 `addAnimation()`，原因文本与 Phase 3 的 spid 文案一致。
- **04-03（方向落地）**：本阶段**没有**把 `config.direction` 传进 `resolveEffect`（注册表调用仍是 `{ type, params }`），也没有落地方向 —— 按计划留给 04-03。
- **04-04（扩展参数落地）**：`config.extensions` 本阶段只占位、引擎不读；`resolveExtendedBehavior` / `applyBehaviorAttributes` 由 04-04 在 `engine.ts` 里新增。04-04 的错误前缀可直接复用本阶段引入的 api 名下传机制。
- **无遗留阻塞**：全量测试 11 files / 0 failed，`tsc --noEmit` 干净。

---
*Phase: 04-api*
*Completed: 2026-11-18*
