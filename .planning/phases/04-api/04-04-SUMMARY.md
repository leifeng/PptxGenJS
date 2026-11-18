---
phase: 04-api
plan: 04
subsystem: api
tags: [pptxgenjs, animation, ooxml, timing, timing-curve, accel, decel, autorev, repeatcount, extensions, typescript]

# Dependency graph
requires:
  - phase: 04-api
    plan: 01
    provides: 引擎入口 `buildPageAnimationTiming(host, entries, api?)` / `preparePageEffects(host, entries, api?)`、`PreparedEffect`（含 `warnings` 通道）、api 名下传的错误契约、`AnimationConfig` 的扩展字段声明、`prepareEffects` 输出的冻结哈希（不许加字段）
  - phase: 04-api
    plan: 02
    provides: 公开 API `slide.addAnimation(elId, config): this`、收集区 `slide._animationEntries`、写盘期 `<p:timing>` 注入、警告回填 `slide.getAnimationWarnings()`
  - phase: 04-api
    plan: 03
    provides: `resolveDirectionKey(config)`（顶层 `direction` 优先、`extensions.effectOptions.direction` 兜底）、`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `rewriteMotionPath`
  - phase: 03-xml
    provides: 模板库 `getTemplateByPresetKey()`（168 张模板，`__DUR__` 在 `<p:cBhvr>` 层 cTn）、逐字双写约定（D-16）、注册表的 `assertDirection`
provides:
  - "`AnimationConfig` 六个扩展字段落地：`repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `extensions`（+ 既有的 `direction`），`src/core-interfaces.ts` 与 `types/index.d.ts` 逐字双写"
  - "`pickExtension(config, key)`：统一的扩展参数取值口 —— 顶层字段优先，其次 `config.extensions[key]`；`extensions` 不是普通对象时当作没给"
  - "`resolveExtendedBehavior(config, api)`：把 `repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `easing` 归一成 `ExtendedBehaviorSpec`（accel/decel 已折算成 0–100000 的百分比），非法值在产出任何 XML 之前抛错"
  - "`EASING_CURVES`：`linear`/`easeIn`/`easeOut`/`easeInOut`/`swing` ⇒ `(accel, decel)` 的映射表（`swing` 按计划修正为 50000+50000）"
  - "`applyBehaviorAttributes(segment, spec, api, warnings?)`：把 `repeatCount` 写进效果级（带 `presetID`）的 `<p:cTn>`（`N*1000`，`p:ST_TLTime` 千分之一），把 `accel`/`decel`/`autoRev` 写进每个计时行为的 `<p:cBhvr>` 层 `<p:cTn>`（那层才有 `dur`）；`0` ⇒ 清掉该属性并保留模板原生曲线的语义"
  - "`BEHAVIOR_ATTR_TARGET = 'behavior'`：落层由常量决定；整段没有带 `dur` 的计时行为时回退到效果级并产出一条 warning"
  - "PRM-04：`extensions` 里的未识别键（`originalEffect` / `originalTrigger` / `originalOrder` / `effectOptions` / `sound` / `rewind` / `bounceEnd` / `restart` / `afterEffect` / `repeatDuration`）静默忽略 —— 不抛错、不 warning、渲染结果逐字节不变"
affects: [04-05 汇总/文档, Phase 5 COM 验证（repeatCount 单位、cBhvr 层 accel/decel 合成、autoRev 语义、清曲线后的观感）, src/animations/engine.ts, tests/animation-extended.test.cjs]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 11464
  tasks: 4
  commits: 6

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "落层由常量决定、且只写一层：`BEHAVIOR_ATTR_TARGET` 选 `repeatCount` 与 accel/decel/autoRev 各自的家，写两层会双重复合（计划对 D-14 的修正）"
    - "属性插入三纪律：只动开始标签、同名属性替换不重复（幂等）、自闭合标签插在 `/` 之前"
    - "扩展参数不进 `PreparedEffect`：用模块级 `WeakMap<PreparedEffect, ExtendedBehaviorSpec>` 旁挂，既保住 04-01 的逐字节冻结哈希，又让渲染期能按效果取到 spec"
    - "「没给参数 ⇒ 一个字节都不动」：`applyBehaviorAttributes` 在空 spec 上原样返回，模板原生曲线因此默认保留"
    - "回退必留痕：找不到带 `dur` 的计时行为时回退到效果级 cTn，并向 `effect.warnings` 追加一条去重后的 warning"

key-files:
  created:
    - tests/animation-extended.test.cjs
  modified:
    - src/animations/engine.ts
    - src/core-interfaces.ts
    - types/index.d.ts
    - .planning/phases/04-api/04-04-PLAN.md

key-decisions:
  - "落层按计划的修正执行（不是 D-14 原文）：`repeatCount` 在带 `presetID` 的效果级 cTn（它管「这一段播几遍」），`accel`/`decel`/`autoRev` 在 `<p:cBhvr>` 层 cTn（`accel`/`decel` 是 `dur` 的百分比，而效果级 cTn 没有 `dur`）。真实样本里 `autoRev` 22/22、`accel`/`decel` 全部在 cBhvr 层，行为 par 层 0 次"
  - "`swing` ⇒ `accel=50000` **且** `decel=50000`（计划对 D-16 的修正）：旧值 `decel=30000` 在全部样本里从未出现，且与 `easeOut` 同形，无法区分"
  - "`repeatCount` 单位按 `p:ST_TLTime` 千分之一换算：API 语义「含首次的总次数」⇒ `repeatCount=\"N*1000\"`（N=3 ⇒ 3000；N=1 也照写 1000，不省略）。无样本先例，登记 Phase 5 COM 验证"
  - "`accel`/`decel` 为 0 一律**不写属性**并清掉模板自带的值（`linear` 就是靠这条把模板原生曲线抹平的）；`autoRev` 只写 `\"1\"`，没有 `autoRev=\"0\"` 这种写法"
  - "跳过 `dur=\"1\"` 的瞬时行为：`<p:set>` 的可见性写入没有曲线可言，真实样本从不在那层写 `accel`/`autoRev`；不跳过就会把 accel 撒到可见性写入上（`entr:22:4` 里两者并存）"
  - "`direction` 保留 `AnimationDirection` 联合而不是计划口径决定 6 写的 `string`：`tests/animation-engine.test.cjs:1688` 把成员签名逐字钉死（见 Deviations 1）"
  - "扩展参数用 WeakMap 旁挂而不加进 `PreparedEffect`：`tests/animation-engine.test.cjs:1826` 用 `sha256(JSON.stringify(prepareEffects(...)))` 钉死输出逐字节不变（见 Deviations 2）"

patterns-established:
  - "属性落层三问：这个属性管的是「整段播几遍」（效果级）还是「一段曲线长什么样」（`<p:cBhvr>` 层的 `dur` 上下文）"
  - "写 OOXML 百分比属性的口径：API 用 0–1 浮点或布尔，OOXML 用 0–100000 的整数，`Math.round(v * 100000)` 在 `resolveExtendedBehavior` 里一次性折算，渲染层不再管单位"
  - "「不给参数就别动模板」是默认语义：`hasCurve: false` + 无 `repeatCount`/`autoReverse` ⇒ 原样返回，模板自带曲线（53/168 张模板自带 accel/decel）得以保留"
  - "回退要写 warning、要在同一次渲染里去重：`entr:1:0` 等 9 张没有 `__DUR__` 的模板走的是这条路径"

requirements-completed: ["PRM-03", "PRM-04"]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "`AnimationConfig` 六个扩展字段公开（`repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `extensions` / `direction`），`src/core-interfaces.ts` 与 `types/index.d.ts` 逐字双写、带中文 JSDoc"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs#AnnotationEntry/AnimationConfig 双写与成员清单（EXPECTED_CONFIG_MEMBERS：direction / repeatCount / autoReverse / accelerate / decelerate / extensions）→ ALL PASS: 299/299"
        status: pass
    human_judgment: false
  - id: D2
    description: "`pickExtension(config, key)` 统一取值口：顶层优先、`extensions[key]` 兜底、`extensions` 非普通对象（`null` / 字符串 / 数组 / 数字）视同未给；`false` 也算「给了」"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 1：pickExtension（8 项）+ 组 6：extensions=null / 'x' / [] / 42 视同未给"
        status: pass
    human_judgment: false
  - id: D3
    description: "`resolveExtendedBehavior(config, api)` 归一取值：`accelerate`/`decelerate` 布尔或 0–1 ⇒ 0–100000；`easing` 按 `EASING_CURVES` 映射（`linear` 两端 0、`easeIn` accel=50000、`easeOut` decel=50000、`easeInOut` 25000+25000、`swing` 50000+50000）；显式 `accelerate`/`decelerate` 压过 `easing`"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 2：EASING_CURVES + BEHAVIOR_ATTR_TARGET + 组 3：取值语义（18 项）"
        status: pass
    human_judgment: false
  - id: D4
    description: "输入校验（`ERROR: addAnimation() error: ` 前缀）：`accelerate`/`decelerate` 非布尔非数值或越界、`repeatCount` 非 ≥1 整数全部抛错，文案与计划逐字一致"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 4：校验文案（6 项 expectThrow：'50%' / 1.5 / -0.1 / repeatCount 0 / 1.5 / '3'）"
        status: pass
    human_judgment: false
  - id: D5
    description: "`applyBehaviorAttributes` 落层与单位：`repeatCount` 落在带 `presetID` 的效果级 `<p:cTn>` 上并换算成 `N*1000`；`accel`/`decel`/`autoRev` 落在每个计时行为的 `<p:cBhvr>` 层 `<p:cTn>` 上；`<p:set>` 的 `dur=\"1\"` 不写；自闭合标签仍自闭合；同段两次结果逐字节相同"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 5：属性落层（真模板 entr:22:4 / emph:34:0：repeatCount=3000、accel=50000 的自闭合标签、autoRev 只 1 处、swing 双端、easeIn/easeOut 单端、linear 清模板曲线、幂等、空 spec 原样返回）"
        status: pass
    human_judgment: false
  - id: D6
    description: "找不到带 `dur` 的计时行为时（9 张无 `__DUR__` 的模板，如 `entr:1:0`）不崩：`accel`/`decel`/`autoRev` 回退到效果级 cTn，并产出一条去重的 warning"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 5：回退（entr:1:0 + accelerate:true ⇒ 效果级带 accel=\"50000\"，warnings 里含「回退」）"
        status: pass
    human_judgment: false
  - id: D7
    description: "PRM-04：带 10 个未识别 `extensions` 键的配置与不带 `extensions` 的同一配置，渲染出的 `<p:timing>` 逐字符相同、`warnings` 相同、不抛错、也不偷偷写属性"
    requirement: "PRM-04"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 6：PRM-04（逐字节相同 / warnings 相同 / 不写 accel·repeatCount·autoRev）"
        status: pass
    human_judgment: false
  - id: D8
    description: "`extensions` 里的已知键与写在顶层等价、顶层优先；`extensions.effectOptions.direction` 的既有兜底不回归（`fadeIn` + right ⇒ 与顶层 `direction:'right'` 逐字节相同）"
    requirement: "PRM-04"
    verification:
      - kind: unit
        ref: "tests/animation-extended.test.cjs#组 6：已知键等价 / 顶层优先 / effectOptions.direction 兜底"
        status: pass
    human_judgment: false
  - id: D9
    description: "回归：全量测试 13 files / 0 failed、`tsc --noEmit` 干净、5 个 Phase 3 测试文件与 4 个 wave 1–3 测试文件逐字节未改"
    requirement: "PRM-03"
    verification:
      - kind: unit
        ref: "node tests/run-all.cjs → 13 files / 0 failed；./node_modules/.bin/tsc --noEmit -p tsconfig.json → 无输出；git diff --exit-code -- <9 个既有测试文件> → 空"
        status: pass
    human_judgment: false
  - id: D10
    description: "PowerPoint 里的真实观感：`repeatCount=\"N*1000\"` 实际播放次数、cBhvr 层 accel/decel 的曲线合成、`autoRev=\"1\"` 在 cBhvr 层的语义、清掉模板原生曲线后是否仍与内置效果观感一致"
    verification: []
    human_judgment: true
    rationale: "四项都只能在 PowerPoint 里用 COM 打开/播放才能判定，仓库里的断言只能证明写出的 OOXML 字节形态正确（属性名、取值、落层、单位换算）；计划已把它们登记为 Phase 5 的 COM 验证项，四个取值在真实样本里都没有先例可对照（`repeatCount` 在 547 个 p:cTn 的样本里出现 0 次）"

# Metrics
duration: 18min
completed: 2026-11-18
status: complete
---

# Phase 04 Plan 04: 扩展参数落地 —— repeatCount / accel / decel / autoRev 真正写进行为树

**`repeatCount` 落进带 `presetID` 的效果级 `<p:cTn>` 并换算成 `N*1000`（`p:ST_TLTime` 千分之一），`accel`/`decel`/`autoRev` 落进每个计时行为的 `<p:cBhvr>` 层 `<p:cTn>`；`easing` 按修正后的表映射（`swing` ⇒ 50000+50000），`linear` 会清掉模板原生曲线，不给参数则一个字节都不动；`extensions` 里 10 个未识别键静默忽略 —— 渲染结果逐字节不变、无 warning。**

## Performance

- **Duration:** 18 min
- **Started:** 2026-11-18T18:36:00+08:00
- **Completed:** 2026-11-18T18:54:00+08:00
- **Tasks:** 4（另加 Task 0 格式债 + 1 个 T1 收尾修正 + 摘要提交）
- **Files modified:** 3（另新增 1 个测试文件、1 个计划文件）

## Accomplishments

- **落层按计划的修正执行**（PRM-03，修正 D-14）：`repeatCount` 写进带 `presetID` 的**效果级** `<p:cTn>`（它管「这一段播几遍」），`accel`/`decel`/`autoRev` 写进**每个计时行为**的 `<p:cBhvr>` 层 `<p:cTn>`（那层才有 `dur`，而 `accel`/`decel` 是时长的百分比）。只写一层 —— 写两层会双重复合。落层由 `BEHAVIOR_ATTR_TARGET = 'behavior'` 决定。
- **单位换算有断言兜底**：API 的「含首次总播放次数」⇒ `repeatCount="N*1000"`（`N=3` ⇒ `3000`，`N=1` 也照写 `1000` 而不省略）。真实样本里 `repeatCount` 出现 0 次，这条口径已登记 Phase 5 用 COM 复核。
- **`easing` 表按修正后的值落地**（修正 D-16）：`linear` ⇒ 两端都不写**并清掉模板自带值**、`easeIn` ⇒ `accel=50000`、`easeOut` ⇒ `decel=50000`、`easeInOut` ⇒ `25000+25000`、`swing` ⇒ `50000+50000`（旧 D-16 的 `decel=30000` 废弃：全样本从未出现，且与 `easeOut` 同形无法区分）。
- **显式曲线接管、默认不碰模板**：既无 `easing` 也无 `accelerate`/`decelerate` ⇒ 一个字节都不动（`emph:34:0` 这类自带 `accel="50000" decel="50000" autoRev="1"` 的模板原样保留）；一旦给了值，未指定的那一端写 0（= 不写该属性）并移除模板该端原值。`accelerate`/`decelerate` 优先于 `easing`。
- **插入机制扛住三类坑**：只重写开始标签；同名属性替换不重复（同段连跑两次逐字节相同）；**自闭合标签**的属性插在 `/` 之前（`<p:cTn id="4" dur="500" accel="50000"/>`），否则会拼出畸形标签。
- **回退不崩、留痕不吵**：9 张没有 `__DUR__` 的模板（`entr:1:0` / `entr:11:0` / `emph:2:0` / `emph:5:1` / `emph:15:0` / `emph:16:0` / `emph:18:0` / `emph:20:0` / `emph:31:0`）整段没有计时行为 ⇒ 回退到效果级 cTn 并向 `effect.warnings` 追加一条去重后的 warning，不抛错。
- **PRM-04 静默忽略**：`extensions` 里 10 个未识别键（`originalEffect` / `originalTrigger` / `originalOrder` / `effectOptions` / `sound` / `rewind` / `bounceEnd` / `restart` / `afterEffect` / `repeatDuration`）与不带 `extensions` 的同一配置渲染结果**逐字符相同**、`warnings` 相同；`extensions` 本身是 `null` / `'x'` / `[]` / `42` 时视同未给；四个已知键写进 `extensions` 与写顶层等价、顶层优先。
- **新测试文件 `tests/animation-extended.test.cjs`**（76 项断言全绿，被 `tests/run-all.cjs` 自动发现 ⇒ 13 个文件）：取值口、映射表、校验文案、六类落层（真模板探针 `entr:22:4` 的「`<p:set>` 瞬时 cBhvr + `animEffect` 计时 cBhvr + 行为 par」三层对照）、回退、幂等、PRM-04。

## Task Commits

Each task was committed atomically:

1. **Task 0: 给 04-04-PLAN.md 补 `<tasks>` 块** - `58a4fcfa` (docs)
2. **Task 1: 公开类型定稿 —— `AnimationConfig` 六字段与计划口径一致** - `49d930c8` (feat)
3. **Task 1 收尾：`direction` 保持 `AnimationDirection` 联合** - `97de3dd2` (fix)
4. **Task 2: 扩展参数读取与校验 —— `pickExtension` / `resolveExtendedBehavior` / easing 映射表** - `eac5fd55` (feat)
5. **Task 3: 扩展参数写入行为树 —— repeatCount 落效果级，accel/decel/autoRev 落 cBhvr 层** - `f6db95cf` (feat)
6. **Task 4: PRM-04 收口 —— 未知 extensions 键静默忽略、已知键与顶层等价** - `580378eb` (test)

**Plan metadata:** 本摘要提交（docs）

_Note: Task 0 是补格式债（计划原本只有 front-matter 的 `tasks: 4`，正文没有 `<tasks>` 块），抄的是 `03-04-PLAN.md:203+` 的标签结构。Task 1 的两次提交是同一件事：先是计划口径的 `extensions` 等字段，随后按冻结测试把 `direction` 的联合类型改回来（见 Deviations 1）。_

## Files Created/Modified

- `src/animations/engine.ts` - 新增 `EASING_CURVES`（easing ⇒ `{accel, decel}`）、`BEHAVIOR_ATTR_TARGET`（落层常量，默认 `'behavior'`）、`pickExtension()`（顶层优先的取值口）、`ExtendedBehaviorSpec`、`describeValue()`（错误文案取值格式化，引号自己拼）、`resolveCurveValue()`（布尔/0–1 ⇒ 0–100000）、`resolveExtendedBehavior()`（归一 + 校验）、`rewriteCtnAttributes()`（开始标签属性改写：替换/插入/删除 + 自闭合处理）、`effectCtnStart()`、`behaviorCtnStarts()`（跳过 `dur="1"` 的瞬时行为）、`applyBehaviorAttributes()`（落层 + 单位 + 清除 + 回退 warning）、`behaviorByEffect` / `EMPTY_BEHAVIOR` / `behaviorOfEffect()`（WeakMap 旁挂）；`preparePageEffects()` 在解析阶段调用 `resolveExtendedBehavior` 并登记；`renderEffectSegments()` 在 token 回填之后对 owner 段、combo 段、嵌套段各调一次 `applyBehaviorAttributes`
- `src/core-interfaces.ts` - `AnimationConfig` 五个新字段 + `direction` 的 JSDoc 与类型（`repeatCount?: number` / `autoReverse?: boolean` / `accelerate?: boolean \| number` / `decelerate?: boolean \| number` / `extensions?: Record<string, unknown>`）
- `types/index.d.ts` - 同上，逐字镜像
- `tests/animation-extended.test.cjs` - **新增**：组 1（`pickExtension`）/ 组 2（映射表与落层常量）/ 组 3（取值语义）/ 组 4（校验文案）/ 组 5（真模板落层、单位、清除、回退、幂等）/ 组 6（PRM-04 与已知键等价），共 76 项断言全绿
- `.planning/phases/04-api/04-04-PLAN.md` - 补 `<tasks>` 块（Task 0 格式债）

## Decisions Made

- **落层按计划的修正（不是 D-14 原文）**：`repeatCount` 在效果级 cTn，`accel`/`decel`/`autoRev` 在 `<p:cBhvr>` 层 cTn。依据是样本 + 模板库双重实测：`autoRev="1"` 22/22、`accel`/`decel` 全部出现在 cBhvr 层，行为 par 层 0 次（168 张模板同结论）；而效果级 cTn 没有 `dur`，`accel`/`decel` 作为「时长百分比」写在那里没有语义。
- **`swing` ⇒ `accel=50000` 且 `decel=50000`**：真实样本里唯一同时带两端的 cTn 是 `<p:cTn id="543" dur="250" accel="50000" decel="50000" autoRev="1" fill="hold">`（emph presetID=34 / headShake），`30000` 在全样本里 0 次。
- **`repeatCount` 按 `p:ST_TLTime` 千分之一换算**：`p:cTn/@repeatCount` 的默认值是 1000（= 播 1 次），API 语义是「含首次的总次数」⇒ `N*1000`。`N=1` 也显式写 `1000`，避免「省略即默认」这种隐式依赖。
- **`0` = 不写属性 + 清模板值**：`accel`/`decel` 取 0 时删属性（`linear` 靠这条抹平模板原生曲线）；`easing` 给定时未指定的那一端也按 0 处理，保证「API 值赢」而不是「API 只覆盖给到的那一端」。
- **跳过 `dur="1"` 的瞬时行为**：`<p:set>`（切可见性）的 cBhvr 里 `dur="1"`，没有曲线可言；真实样本从不在那层写 `accel`/`autoRev`。这条同时定义了回退的触发条件（`entr:1:0` 只有 `<p:set>` ⇒ 回退 + warning）。
- **扩展参数不进 `PreparedEffect`**：用 `WeakMap` 旁挂。`tests/animation-engine.test.cjs:1826` 用 `sha256(JSON.stringify(prepareEffects(...)))` 钉死 5 个用例的输出逐字节不变，加字段就破约；`WeakMap` 不参与 `JSON.stringify`。
- **`direction` 保留 `AnimationDirection`**：计划口径决定 6 写的是 `direction?: string`，但 `tests/animation-engine.test.cjs:1688` 的 `EXPECTED_CONFIG_MEMBERS` 逐字钉死 `direction?: AnimationDirection;`。联合类型仍覆盖全部合法方向 key，运行时校验本就在注册表的 `assertDirection`（见 Deviations 1）。

## Deviations from Plan

### Auto-fixed Issues

**1. Missing critical - 计划口径决定 6 的 `direction?: string` 会打红冻结测试**
- **Found during:** Task 1（公开类型定稿）
- **Issue:** 计划要求 `direction?: string;`，但 `tests/animation-engine.test.cjs:1688-1701` 的 `EXPECTED_CONFIG_MEMBERS` 与成员清单断言把 `direction?: AnimationDirection;` 逐字钉死（该文件是 Phase 3/wave 1 的冻结测试，硬约束不允许改）。
- **Fix:** 保留 `direction?: AnimationDirection;`（仍是 string 联合、覆盖 `DIRECTION_PRESET_MAP` 里的全部方向 key），只把 JSDoc 改成与计划一致的「写法 A：顶层优先于 `extensions.effectOptions.direction`」。其余五个字段与计划逐字一致。
- **Files modified:** `src/core-interfaces.ts`, `types/index.d.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 299/299
- **Committed in:** `49d930c8`（Task 1）+ `97de3dd2`（收尾修正）

---

**2. Missing critical - 扩展参数不能挂进 `PreparedEffect`（冻结哈希）**
- **Found during:** Task 2（读取与校验）
- **Issue:** 最自然的做法是给 `PreparedEffect` 加一个 `behavior` 字段，但 `tests/animation-engine.test.cjs:1826-1833` 用 `sha256(JSON.stringify(prepareEffects(...)))` 钉死 5 个用例的输出逐字节不变 —— 多一个字段哈希立刻变。
- **Fix:** 改成模块级 `const behaviorByEffect = new WeakMap<PreparedEffect, ExtendedBehaviorSpec>()`，`preparePageEffects` 在 `prepared.push(...)` 之后登记，渲染期用 `behaviorOfEffect(owner)` 取（没登记过 ⇒ `EMPTY_BEHAVIOR = { hasCurve: false }`）。`WeakMap` 不参与序列化，哈希不变；效果对象被回收时条目自动消失。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → 299/299（含 5 个哈希用例）全绿
- **Committed in:** `eac5fd55`（Task 2）

---

**3. Missing critical - 「找不到带 `dur` 的 cBhvr」这条回退规则需要先把 `dur="1"` 的瞬时行为排除掉**
- **Found during:** Task 3（属性写入与落层）设计
- **Issue:** 计划只说「某段找不到带 `dur` 的 `<p:cBhvr>` cTn 时回退到效果级」。但 `entr:22:4` 这类模板里 `<p:set>`（切可见性）的 cBhvr **也有** `dur="1"`：照字面实现会把 `accel`/`decel`/`autoRev` 写到可见性写入上（真实样本从没这么写过），并且永远不会触发回退 —— 而 `entr:1:0` 恰恰是「只有 `<p:set>`」的形态。
- **Fix:** `behaviorCtnStarts()` 跳过 `dur="1"` 的瞬时行为，只认「有 `dur` 且不是 `1`」的计时行为；于是「只剩瞬时行为」的模板自然走回退分支并产出 warning。测试用 `entr:22:4`（两者并存）与 `entr:1:0`（只有瞬时）两张真模板分别钉死两条路径。
- **Files modified:** `src/animations/engine.ts`, `tests/animation-extended.test.cjs`
- **Verification:** `node tests/animation-extended.test.cjs` → 组 5 的「`<p:set>` 不被写 accel」与「回退 + warning」断言全绿（76/76）
- **Committed in:** `f6db95cf`（Task 3）

---

**Total deviations:** 3 auto-fixed (3 missing-critical)
**Impact on plan:** 三处都只改「实现手段」不改「口径与范围」：落层、取值表、单位换算、清除语义、回退规则全部按计划的修正版落地；两处是为保住 04-01 的逐字节冻结契约（`PreparedEffect` 不加字段、`direction` 不改字面量），一处是把「找不到带 dur 的 cBhvr」这条规则落到具体判据上（排除 `dur="1"` 的瞬时行为）。

## Issues Encountered

- **计划的 `<tasks>` 块缺失**（与 04-01 / 04-02 / 04-03 同一个格式缺口）：先补块（4 个 `<task type="auto">`）再执行，单独提交 `58a4fcfa`。
- **T1 的第一次提交只落了计划口径，`direction` 的还原留在工作树**：`49d930c8` 提交的是 `direction?: string`，随后按冻结测试改成 `AnimationDirection` 时没当场提交，直到 T2 之后才发现 `git status` 里还挂着两个类型文件 ⇒ 立刻单独补一个 `97de3dd2`。两次提交都只碰 `src/core-interfaces.ts` / `types/index.d.ts`（各 `14 +/-` 与 `2 +/-`）。
- **`escapeForMessage` 不会给字符串加引号**：计划要求错误文案里出现 `收到 "50%"。`（带双引号），而 `escapeForMessage` 只做 XML 转义 ⇒ 新增 `describeValue()` 自己拼引号，测试逐字比对含引号的文案。
- **模板自带曲线的「火山」问题**：53/168 张模板自带 `accel`/`decel`（`emph:34:0` 的 `accel="50000" decel="50000" autoRev="1"` 就是其中之一），所以「不给曲线参数 ⇒ 不动模板」必须是默认语义，否则所有自带曲线的效果都会被静默改观感。测试正反两面都钉了：不给 ⇒ 仍恰好 1 处 50000；给 `linear` ⇒ 全段 0 处。
- **改 `src/*.ts` 之后要看 `git diff --numstat`**：本仓库 `src/*.ts` 行尾 CRLF / LF 混用，被编辑工具整文件改写行尾时 diff 会伪装成全文件重写（04-02 在 `src/gen-xml.ts` 上踩过一次）。本次每个提交前都核对过：引擎 `199/1`（T2）、`236/7`（T3），类型文件 `2/2`，测试文件纯新增；`src/animations/engine.ts` 全文 CRLF 计数 0（纯 LF），没有翻行尾。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **PRM-03 / PRM-04 的代码路径完整**：`slide.addAnimation(elId, { repeatCount, autoReverse, accelerate, decelerate, easing, extensions })` 现在会真的改变写盘产物；不给这些字段时产物与 04-03 逐字节相同（04-01 的冻结哈希 + 本次测试的空 spec 断言双重保证）。
- **登记给 Phase 5 的 4 条 COM 验证项**（只能靠 PowerPoint 判定，已在 D10 标为 `human_judgment: true`）：① `repeatCount="N*1000"` 的实际播放次数；② 效果级 cTn 没有 `dur` 时，`accel`/`decel` 写在 `<p:cBhvr>` 层能否正确合成曲线；③ `autoRev="1"` 在 cBhvr 层的语义（22/22 样本都在这层，但语义只在 COM 里能读出）；④ 清掉模板自带 `accel`/`decel` 之后（`linear`）观感是否仍与 PowerPoint 内置效果一致。
- **`BEHAVIOR_ATTR_TARGET` 是留给调试的开关**：改成 `'effect'` 会把三个属性全部退回效果级，便于与真实样本对照；正常路径不要改。
- **无遗留阻塞**：全量测试 13 files / 0 failed，`tsc --noEmit` 干净，5 个 Phase 3 测试文件与 4 个 wave 1–3 测试文件逐字节未改。

## Self-Check: PASSED

- 计划内的 4 个实现任务（+ Task 0 格式债 + T1 收尾）全部落在本计划的 `files_modified` 列表内（`src/animations/engine.ts` / `src/core-interfaces.ts` / `types/index.d.ts` / `tests/animation-extended.test.cjs` / `04-04-PLAN.md`）；`git status` 里只剩执行前就存在的无关改动与未跟踪垃圾（未提交、未修改）。全程没有 `git add -A` / `git add .` / `git commit -a`。
- `.planning/STATE.md` 与 `.planning/ROADMAP.md` **未触碰**。
- 5 个 Phase 3 测试文件（engine / combo-group / exit-visibility / fill-polarity / seq-conditions）与 4 个 wave 1–3 测试文件（direction / api / templates / registry）**逐字节未改**（`git diff --exit-code` 为空）且全绿。
- 计划的 `must_haves.artifacts` 全部满足：`src/animations/engine.ts` 导出 `applyBehaviorAttributes` / `resolveExtendedBehavior` 且含 `autoRev` / `repeatCount` / `accel` / `decel` 字面量；`tests/animation-extended.test.cjs` 含 `repeatCount` / `autoRev`。
- 验证命令的真实输出：`node tests/animation-extended.test.cjs` → `ALL ANIMATION EXTENDED TESTS PASS: 76/76 checks passed`；`node tests/animation-engine.test.cjs` → `ALL PASS: 299/299 checks passed`；`node tests/animation-api.test.cjs` → `ALL ANIMATION API TESTS PASS`；`node tests/animation-direction.test.cjs` → `ALL PASS: 168/168 checks passed`；`node tests/run-all.cjs` → `13 files / 0 failed`；`./node_modules/.bin/tsc --noEmit -p tsconfig.json` → 无输出（exit 0）。

---
*Phase: 04-api*
*Completed: 2026-11-18*
