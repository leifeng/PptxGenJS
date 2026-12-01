---
phase: 04-api
plan: 03
subsystem: api
tags: [pptxgenjs, animation, ooxml, timing, direction, preset, params, typescript]

# Dependency graph
requires:
  - phase: 04-api
    plan: 01
    provides: 引擎入口 `buildPageAnimationTiming(host, entries, api?)` / `preparePageEffects(host, entries, api?)`、`AnimationConfig` 的 `direction` / `params` / `extensions` 字段声明、api 名下传的错误契约
  - phase: 04-api
    plan: 02
    provides: 公开 API `slide.addAnimation(elId, config): this`、收集区 `slide._animationEntries`、写盘期 `<p:timing>` 注入、警告回填 `slide.getAnimationWarnings()`
  - phase: 03-xml
    provides: 效果注册表 `ANIMATION_REGISTRY` 与 `resolveEffect(effect, { type, params, direction })`、`DIRECTION_LANDINGS`（写法 A 的方向专属效果名 + 写法 B 的方向参数）、`DIRECTION_KEY_FORBIDDEN`、模板库 `getTemplateByPresetKey()`、逐字双写约定（D-16）
provides:
  - "注册表导出 `DIRECTION_PRESET_MAP`（效果 → 方向 → presetKey 的落地表）与 `deriveDirectionFromParams(effect, params)`（从方向参数反推方向，认不出返回 undefined）"
  - "写法 A 真正落地：`config.direction`（顶层）优先、`config.extensions.effectOptions.direction` 兜底，引擎把方向传给 `resolveEffect` ⇒ `fadeIn` + right ⇒ `fadeInLeft` 模板"
  - "写法 B 真正落地：反推出方向后按 `DIRECTION_PRESET_MAP` 换 presetKey（同时换模板正文）⇒ `fxWipeIn` right ⇒ `entr:29:0`（filter=wipe(right)）、`fxWipeOut` right ⇒ `exit:29:1`"
  - "写法 B 的不可表达一律 warning 不静默：没有对应方向的模板、方向变量在预设里不可表达、映射表里没有方向变体"
  - "`rewriteMotionPath()`：`fxMotionPathLine` 的 `<p:animMotion>` 的 `path` 属性改写成直线 `M 0 0 L dx dy`（D-11 ② 唯一允许的模板体改动）"
  - "幅度类参数只做取值校验并逐条 warning（D-12），不静默丢弃"
affects: [04-04 扩展参数落地, src/animations/registry.ts, src/animations/engine.ts, tests/animation-direction.test.cjs, 动画方向文档 §5.2]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 8213
  tasks: 4
  commits: 5

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "知识在注册表、渲染在引擎：注册表只提供「方向 → presetKey」的映射表与「参数 → 方向」的反推函数，引擎拿到 ResolveResult 之后才换模板（计划的「口径决定 3」）"
    - "换 presetKey 必须连模板正文一起换：只改 presetKeys[0] 而不改 templates[0]，写出来的 XML 仍是旧模板"
    - "换模板发生在 resolveEffectConfig 内部：这样下游的 templateMetaFor(presetKeys[0]) 取到的是新模板的 defaultDuration"
    - "改模板体只碰一个属性：motion path 改写只替换 `<p:animMotion>` 的 path 属性，origin / pathEditMode / ptsTypes 逐字保留"

key-files:
  created:
    - tests/animation-direction.test.cjs
  modified:
    - src/animations/registry.ts
    - src/animations/engine.ts
    - .planning/phases/04-api/04-03-PLAN.md

key-decisions:
  - "方向语义以注册表的 `DIRECTION_LANDINGS` 为唯一真相：引擎不做任何方向→效果名的换算，只负责把值传下去 ⇒ `fadeIn` + `direction:'right'` 落到 `fadeInLeft`（效果名后缀是「来源边」，direction 是「元素移动方向」），计划正文里写的 `fadeInRight` 是笔误"
  - "写法 B 的换模板在引擎里做，注册表只给知识：方向 → presetKey 的换算是知识（注册表），换模板是渲染动作（引擎）"
  - "`fxMotionPathLine` 的方向不换 presetKey（DIRECTION_IN_BODY_EFFECTS）：它的方向落进模板正文的 path 属性，换 presetKey 反而会丢掉 motion 节点"
  - "反推不出方向 ⇒ 不换模板、也不 warning：参数本来就��表达方向，warning 会是噪音"
  - "幅度 warning 覆盖 `--ppt-motion-distance` / `--ppt-motion-distance-y`，但**不**覆盖 `--ppt-motion-x` / `--ppt-motion-y`：后者是方向载体，真的落进了 path"
  - "改文件后先看 `git diff --numstat`：`src/*.ts` 行尾 CRLF/LF 混用，被编辑工具整文件改写行尾时 diff 会伪装成全文件重写（04-02 在 `src/gen-xml.ts` 上踩过一次）"

patterns-established:
  - "写法 A：config.direction（顶层）> config.extensions.effectOptions.direction（兜底）—— 单一取值口，引擎只透传"
  - "写法 B：参数 → 方向（deriveDirectionFromParams）→ presetKey（DIRECTION_PRESET_MAP）→ 模板正文（getTemplateByPresetKey），四步各司其职，任一步失败都降级成 warning 而不是抛错"
  - "方向类 warning 统一形态：`方向 \"X\" 在 OOXML 预设里没有对应模板（<效果> 可用方向：…），已按默认预设 <presetKey> 渲染。`"
  - "幅度类 warning 统一形态：`参数 \"<key>\" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。`"

requirements-completed: ["PRM-02"]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "写法 A：config.direction（顶层）生效，config.extensions.effectOptions.direction 兜底，引擎把方向透传给 resolveEffect ⇒ 由注册表的 DIRECTION_LANDINGS 换成方向专属效果名（fadeIn + right ⇒ fadeInLeft 模板）"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 7：写法 A —— 方向来源优先级与效果名替换（fadeIn+right ≡ fadeInLeft、fadeIn+left ≡ fadeInRight、effectOptions.direction up ≡ fadeInUp、顶层优先）"
        status: pass
    human_judgment: false
  - id: D2
    description: "写法 A 的互斥与合法性：fx* 家族（fxWipeIn / fxWipeOut）带 direction 时按文档 §5.2 抛错，原因文本沿用注册表现有文案；非法方向值由注册表 assertDirection 抛错"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 7：写法 A —— fxWipeIn 带方向报错（含「方向」「§5.2」「--ppt-wipe-」）/ 非法方向值报错（含「不合法」「可用方向」）"
        status: pass
    human_judgment: false
  - id: D3
    description: "注册表提供 DIRECTION_PRESET_MAP（效果 → 方向 → presetKey）与 deriveDirectionFromParams（wipe/peek 边为 100% 即方向、reveal-pos 反查、strip-angle 角度表、motion 符号；认不出返回 undefined）"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 6：注册表方向落地表与参数反推（映射表内容 + 每个 presetKey 都能被 getTemplateByPresetKey 取到 + 20 余条反推断言）"
        status: pass
    human_judgment: false
  - id: D4
    description: "写法 B：反推出方向后换 presetKey 且模板正文随之改变 —— fxWipeIn right ⇒ entr:29:0（filter=wipe(right)）、up ⇒ entr:12:4（wipe(up)）；fxWipeOut left ⇒ exit:29:0、right ⇒ exit:29:1"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 8：写法 B —— 方向参数换 presetKey（wipe(left:100%)⇒wipe(right) / wipe(bottom:100%)⇒wipe(up) / fxWipeOut right⇒presetSubtype=0+#ppt_x-1 / left⇒presetSubtype=1+#ppt_x+1）"
        status: pass
    human_judgment: false
  - id: D5
    description: "写法 B 没有对应模板 / 方向变量不可表达时一律 warning 不静默：fxWipeIn left、fxWipeOut down、fxPeek（无方向变体）、fxBlindsH 的 --ppt-reveal-pos"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 8：写法 B —— 无模板与不可表达时的 warning（逐字比对计划给定的四条文案 + 断言默认模板未变）"
        status: pass
    human_judgment: false
  - id: D6
    description: "fxMotionPathLine 的 --ppt-motion-x / --ppt-motion-y 落到 <p:animMotion> 的 path 属性（写成直线 M 0 0 L dx dy），只改 path，origin / pathEditMode / ptsTypes 逐字保留"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 9：动作路径 —— path 属性改写（rewriteMotionPath 单测 + 引擎级：原曲线消失、path 变成直线、direction:'right' 不再产生「没有方向变体」告警）"
        status: pass
    human_judgment: false
  - id: D7
    description: "幅度类参数（--ppt-slat / --ppt-bar-1..3 / --ppt-inset / --ppt-scale / --ppt-peek / --ppt-strip / --ppt-dissolve-levels / --ppt-motion-distance / --ppt-motion-distance-y）本阶段只校验不落地，并产出 warning（D-12）"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "tests/animation-direction.test.cjs#组 9：幅度参数只告警（逐字比对 `参数 \"--ppt-…\" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。`）"
        status: pass
    human_judgment: false
  - id: D8
    description: "回归：Phase 3 的 5 个动画测试文件（engine / combo-group / exit-visibility / fill-polarity / seq-conditions）逐字节未改且全绿；全量测试与类型检查干净"
    requirement: "PRM-02"
    verification:
      - kind: unit
        ref: "node tests/run-all.cjs —— 12 files / 0 failed（含 5 个 Phase 3 动画测试文件全部 PASS）；./node_modules/.bin/tsc --noEmit -p tsconfig.json → 无输出"
        status: pass
    human_judgment: false

# Metrics
duration: 31min
completed: 2026-11-18
status: complete
---

# Phase 04 Plan 03: 方向落地 —— 两种方向写法真正到达 OOXML

**动画 spec §5.2 的两种方向写法都真正落到了 OOXML：写法 A 的 `config.direction` 被引擎透传给注册表（`fadeIn` + right ⇒ `fadeInLeft` 模板），写法 B 的方向参数被反推成方向后换成对应的 presetKey（`fxWipeIn` right ⇒ `entr:29:0` / wipe(right)）；换不到模板的方向一律 warning 说明原因，不静默丢弃。**

## Performance

- **Duration:** 31 min
- **Started:** 2026-11-18T18:14:00+08:00
- **Completed:** 2026-11-18T18:45:00+08:00
- **Tasks:** 4（另加 1 个摘要提交）
- **Files modified:** 3（另新增 1 个测试文件、1 个计划文件）

## Accomplishments

- **写法 A 真正接上了**（PRM-02）：引擎新增 `resolveDirectionKey(config)` —— 顶层 `config.direction` 优先、`config.extensions.effectOptions.direction` 兜底（上游 JSON 契约把 direction 放在 effectOptions 里），把值透传给 `resolveEffect(effect, { type, params, direction })`；方向专属效果名由注册表的 `DIRECTION_LANDINGS` 决定（`fadeIn` + right ⇒ `fadeInLeft`）。
- **写法 A 的互斥与合法性保持不变**：`fxWipeIn` / `fxWipeOut` 带 `direction` 时按文档 §5.2 抛错（原因文本沿用注册表现有文案，含「§5.2」与「--ppt-wipe-」），非法方向值由注册表的 `assertDirection` 抛错；`presetKey` 分支静默忽略 direction（D-17）。
- **注册表给出方向知识**（`src/animations/registry.ts`）：新增导出 `DIRECTION_PRESET_MAP`（`fxWipeIn` down/up/right ⇒ `entr:22:4` / `entr:12:4` / `entr:29:0`；`fxWipeOut` up/left/right ⇒ `exit:22:0` / `exit:29:0` / `exit:29:1`）与 `deriveDirectionFromParams(effect, params)`（wipe/peek 边值为 100% 即方向、`--ppt-reveal-pos` 按家族反查、`--ppt-strip-angle` 角度表、motion 符号定方向；认不出返回 `undefined`）。
- **写法 B 真正换了模板**（`src/animations/engine.ts`）：`applyDirectionPreset()` 在 `resolveEffect` 之后把 `resolved.presetKeys[0]` 与 `resolved.templates[0]` 一起换成目标模板（只换 key 不换正文，写出来的还是旧模板）；换模板发生在 `resolveEffectConfig` 内部，下游 `templateMetaFor(presetKeys[0])` 因此拿到新模板的 `defaultDuration`。
- **不可表达一律 warning**：没有对应方向的模板（`fxWipeIn` left、`fxWipeOut` down）、方向变量在预设里不可表达（`--ppt-reveal-pos`）、家族没有方向变体（fxPeek / fxBlindsH / fxRandomBars / fxCheckerboard / fxStrips）都产出逐字对齐计划的 warning，并沿用默认模板渲染。
- **`fxMotionPathLine` 的方向进了模板正文**：新增导出 `rewriteMotionPath(xmlSegment, params)` —— 把 `<p:animMotion>` 的 `path` 换成直线 `M 0 0 L dx dy`（`var(--ppt-motion-distance)` ⇒ +0.25、`calc(var(--ppt-motion-distance) * -1)` ⇒ −0.25、`0px` ⇒ 0；y 轴同理），`origin="layout"` / `pathEditMode="relative"` / `ptsTypes=""` 逐字保留；这是 D-11 ② 允许的唯一模板体改动。
- **幅度参数不静默**（D-12）：`--ppt-slat` / `--ppt-bar-1..3` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` / `--ppt-motion-distance` / `--ppt-motion-distance-y` 只做取值校验，各出一条 `参数 "…" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。` 告警。
- **新测试文件 `tests/animation-direction.test.cjs`**（168 项断言全绿）：注册表映射与反推、写法 A 的优先级与等价性、写法 B 的换模板与四类 warning、motion path 改写。

## Task Commits

Each task was committed atomically:

1. **Task 0: 给 04-03-PLAN.md 补 `<tasks>` 块** - `1423e4f1` (docs)
2. **Task 1: 注册表提供方向落地表与参数反推方向** - `49daff44` (feat)
3. **Task 2: 引擎接线写法 A，config.direction 真正到达 resolveEffect** - `9028b708` (feat)
4. **Task 3: 写法 B 落地 —— fx 方向参数换 presetKey 并给出 warning** - `107119b0` (feat)
5. **Task 4: 动作路径方向落到 animMotion 的 path，幅度参数只告警** - `1fd014ed` (feat)

**Plan metadata:** 本摘要提交（docs）

_Note: Task 0 是补格式债（计划原本只有 front-matter 的 `tasks: 4`，正文没有 `<tasks>` 块），抄的是 `03-04-PLAN.md` 的标签结构。_

## Files Created/Modified

- `src/animations/registry.ts` - 新增导出 `DIRECTION_PRESET_MAP`（方向 → presetKey 落地表）、`deriveDirectionFromParams(effect, params)`（方向反推）；新增模块私有 `EDGE_DIRS`（wipe/peek 边 → 方向）、`STRIP_ANGLE_DIRS`（角度 → 角方向）、`deriveMotionDirection()`（motion 符号 → 方向）
- `src/animations/engine.ts` - 新增 `resolveDirectionKey()`（写法 A 取值口）、`applyDirectionPreset()`（写法 B 换模板 + warning）、`rewriteMotionPath()`（motion path 改写）、`appendAmplitudeWarnings()` / `AMPLITUDE_PARAM_KEYS`（幅度告警）、`hasMotionParams()` / `motionAxisValue()`；`resolveEffectConfig()` 把 direction 传给 `resolveEffect` 并在返回前执行换模板与告警
- `tests/animation-direction.test.cjs` - **新增**：组 6（注册表映射与反推）/ 组 7（写法 A）/ 组 8（写法 B 换 presetKey 与 warning）/ 组 9（motion path 与幅度告警），共 168 项断言全绿
- `.planning/phases/04-api/04-03-PLAN.md` - 补 `<tasks>` 块（Task 0 格式债）

## Decisions Made

- **方向语义以注册表为唯一真相**：`DIRECTION_LANDINGS` 里 `fadeIn: { right: 'fadeInLeft', left: 'fadeInRight', up: 'fadeInUp', down: 'fadeInDown' }` —— 方向 = 元素移动方向，效果名后缀 = 来源边（这是 PowerPoint 的命名口径，`.planning/REQUIREMENTS.md:39` 的 PRM-02、`.planning/ROADMAP.md:103`、`04-CONTEXT.md:41` 的 D-10、Phase 02 的 02-03-PLAN OQ-12 / 02-04-PLAN:322 都是这个口径）。引擎不做任何方向→效果名的换算，只透传，避免两处真相。
- **知识在注册表、渲染在引擎**：注册表只给「方向 → presetKey」的映射表与「参数 → 方向」的反推函数；换模板这一渲染动作在引擎的 `resolveEffectConfig` 里做（计划的「口径决定 3」）。
- **换 presetKey 必须连模板正文一起换**：`resolved.presetKeys[0]` 与 `resolved.templates[0]` 同时替换，否则写出来还是旧模板的 XML（`entr:22:4` 的 filter 是 wipe(down)，`entr:29:0` 是 wipe(right)）。
- **`fxMotionPathLine` 的方向不换 presetKey**：它的方向落进模板正文的 path 属性（`DIRECTION_IN_BODY_EFFECTS`），换 presetKey 反而会丢掉 motion 节点。
- **反推不出方向 ⇒ 不换模板、也不 warning**：参数本来就没表达方向，warning 是噪音（例如 wipe 全 0%）。
- **幅度告警不含 `--ppt-motion-x` / `--ppt-motion-y`**：它们是方向载体且真的落进了 path；D-12 的清单里写的 `--ppt-motion-y` 读作 `--ppt-motion-distance-y`（见 Deviations）。
- **换模板失败一律降级成 warning 不抛错**：用户写了一个合法的参数，不该因为「库里没有这个方向的模板」而崩掉。

## Deviations from Plan

### Auto-fixed Issues

**1. Missing critical - 计划正文里 `fadeIn` + `direction:'right'` 的示例与注册表的落地表相反**
- **Found during:** Task 2（写法 A 接线）设计
- **Issue:** 计划的 Task 2 验收文案写的是 `{ effect: 'fadeIn', direction: 'right' }` ≡ `{ effect: 'fadeInRight' }`，但注册表锁定的 `DIRECTION_LANDINGS` 是 `fadeIn: { right: 'fadeInLeft', left: 'fadeInRight', … }`（方向 = 元素移动方向，效果名后缀 = 来源边）。计划 Task 2 的这行是笔误：计划的 front-matter truth、`.planning/REQUIREMENTS.md:39`（PRM-02）、`.planning/ROADMAP.md:103`、`04-CONTEXT.md:41`（D-10：「`fadeIn` + `right` → `fadeInLeft`（文档 §5.3 口径）」）以及 Phase 02 的 02-03-PLAN OQ-12 / 02-04-PLAN:322 全部是 `fadeInLeft`。
- **Fix:** 引擎不自己换算方向、把值透传给注册表（单一真相）⇒ `fadeIn` + `right` 落到 `fadeInLeft`。测试同时断言 `fadeIn`+`right` ≡ `fadeInLeft` 与 `fadeIn`+`left` ≡ `fadeInRight`，覆盖计划示例的全部语义（方向反过来即可）。
- **Files modified:** `src/animations/engine.ts`, `tests/animation-direction.test.cjs`
- **Verification:** `node tests/animation-direction.test.cjs` → 组 7 全绿（168/168）
- **Committed in:** `9028b708`（Task 2）

---

**2. Missing critical - 计划缺少 `<tasks>` 块（格式债）**
- **Found during:** 执行开始
- **Issue:** `04-03-PLAN.md` 与 04-01 / 04-02 一样，正文没有 `<task>` 块，只有 front-matter 的 `tasks: 4`。
- **Fix:** 先补一个 `<tasks>` 块（4 个 `<task type="auto">`，标签结构照抄 `03-04-PLAN.md`），单独提交后再执行。
- **Files modified:** `.planning/phases/04-api/04-03-PLAN.md`
- **Verification:** `git show --stat 1423e4f1` → 184 insertions，只有计划文件
- **Committed in:** `1423e4f1`（Task 0）

---

**3. Missing critical - D-12 的幅度清单里的 `--ppt-motion-y` 与「方向载体」口径冲突**
- **Found during:** Task 4（幅度告警）设计
- **Issue:** D-12 列举的幅度参数里含 `--ppt-motion-y`，但 `--ppt-motion-x` / `--ppt-motion-y` 是**方向载体**（本计划要把它落进 `<p:animMotion>` 的 path），不是幅度；真正的幅度参数是 `--ppt-motion-distance` / `--ppt-motion-distance-y`。
- **Fix:** 幅度告警覆盖 `--ppt-motion-distance` 与 `--ppt-motion-distance-y`，**不**覆盖 `--ppt-motion-x` / `--ppt-motion-y`（后者已落进 path，再告警就是误报）。D-12 清单里的 `--ppt-motion-y` 读作 `--ppt-motion-distance-y`。
- **Files modified:** `src/animations/engine.ts`, `tests/animation-direction.test.cjs`
- **Verification:** `node tests/animation-direction.test.cjs` → 组 9 的幅度告警断言全绿
- **Committed in:** `1fd014ed`（Task 4）

---

**4. Missing critical - motion 两个轴都是 0 时的 path 取值未在计划里规定**
- **Found during:** Task 4 实现
- **Issue:** 计划只规定了正 / 负 / `0px` 三种取值，没说「x 与 y 都是 0」时 path 写成什么。
- **Fix:** 按请求忠实渲染 —— path 写成 `M 0 0 L 0 0`（不动点，无位移）；一个轴给了参数、另一个轴没给时，没给的轴按 0 处理。完全不传 motion 参数时保留模板自带的曲线（不动模板体）。
- **Files modified:** `src/animations/engine.ts`, `tests/animation-direction.test.cjs`
- **Verification:** `node tests/animation-direction.test.cjs` → 组 9 的「无 motion 参数 ⇒ 模板原样」断言全绿
- **Committed in:** `1fd014ed`（Task 4）

---

**Total deviations:** 4 auto-fixed (1 missing-critical × 4)
**Impact on plan:** 4 处调整都只改「口径」不改「范围」：落地表、warning 文案、模板改动边界（D-11 ② 只碰 path 属性）全部按计划原样落地；唯一的实质分歧是计划 Task 2 的一行示例（`fadeInRight`）与注册表锁定表相反，按注册表与 REQUIREMENTS 的口径执行。

## Issues Encountered

- **计划的 `<tasks>` 块缺失**（与 04-01 / 04-02 同一个格式缺口）：先补块再执行（见 Deviations 2）。
- **`fxWipeOut` 的 right 模板很怪**：模板库里 `exit:29:0` 与 `exit:29:1` 的 `filter` **都是 wipe(left)**，`exit:29:1` 只是把位移从 `ppt_x → #ppt_x-1` 换成 `ppt_x → #ppt_x+1`（向右退出）。这是 PowerPoint 自带模板的怪癖，也是库里唯一的「向右退场 wipe」模板（MANIFEST 挂 `backOutRight` / `slideOutRight`）⇒ 落地表按计划定为 `right ⇒ exit:29:1`，测试断言的是 `presetSubtype` 与 `#ppt_x+1` 而不是 filter。
- **方向反推的边语义容易搞反**：`wipeParams()` 的编码是「`--ppt-wipe-left: 100%` 表示**向右**揭示」，`peekParams()` 同理 ⇒ 反推时 `--ppt-wipe-left` ⇒ 方向 `right`、`--ppt-wipe-right` ⇒ `left`、`--ppt-wipe-bottom` ⇒ `up`、`--ppt-wipe-top` ⇒ `down`。
- **注册表的 `validateParamsCore` 不合并默认值**：`resolved.params` 里只有用户显式给过的参数（加上写法 A 的 landing 参数）⇒ 反推函数只看得到「用户真的表达过的方向」，不会把默认值误当成方向。
- **改 `src/*.ts` 之后要看 `git diff --numstat`**：本仓库 `src/*.ts` 的行尾 CRLF / LF 混用，被编辑工具整文件改写行尾时 diff 会伪装成全文件重写（04-02 在 `src/gen-xml.ts` 上踩过一次）。本次每个提交前都核对过 numstat（引擎 43/1、87/0、126/0，测试文件 48/0、131/0、103/0，注册表 108/0），四个目标文件均为纯 LF。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **04-04（扩展参数落地）可以直接开工**：本计划只动了 `direction` 这一条线；`repeatCount` / `autoReverse` / `accelerate` / `decelerate` 仍是类型占位、引擎不读（D-14 要落它们的最内层行为 par 的 `cTn`），`src/animations/engine.ts` 在 04-04 的可改文件里，本计划没有碰那部分逻辑。
- **写法 B 的扩展位**：方向落地表 `DIRECTION_PRESET_MAP` 与反推函数 `deriveDirectionFromParams` 都是注册表侧的纯函数，新增方向变体只需要往映射表里加一行 + 在反推里认一种新形态，引擎侧不用改。
- **写盘侧未受影响**：收集区 → 整页 → `<p:timing>` 的链路（04-02）与警告回填口径都没变；本计划产生的 warning 走的是引擎既有的 `result.warnings` 通道，用户用 `slide.getAnimationWarnings()` 取。
- **无遗留阻塞**：全量测试 12 files / 0 failed，`tsc --noEmit` 干净，Phase 3 的 5 个动画测试文件逐字节未改。

## Self-Check: PASSED

- 计划内的 4 个实现任务 + 1 个摘要提交，全部落在本计划的 `files_modified` 列表内；`git status` 里只剩执行前就存在的无关改动与未跟踪垃圾（未提交、未修改）。全程没有 `git add -A` / `git add .` / `git commit -a`。
- `.planning/STATE.md` 与 `.planning/ROADMAP.md` **未触碰**（本计划不写这两份文件）。
- Phase 3 的 5 个动画测试文件（engine / combo-group / exit-visibility / fill-polarity / seq-conditions）**逐字节未改**且全绿。
- 验证命令的真实输出：`node tests/animation-direction.test.cjs` → ALL PASS: 168/168 checks passed；`node tests/animation-engine.test.cjs` → ALL PASS: 299/299 checks passed；`node tests/animation-registry.test.cjs` → ALL PASS；`node tests/animation-api.test.cjs` → ALL ANIMATION API TESTS PASS；`node tests/run-all.cjs` → 12 files / 0 failed；`./node_modules/.bin/tsc --noEmit -p tsconfig.json` → 无输出。

---
*Phase: 04-api*
*Completed: 2026-11-18*
