---
phase: 04-api
plan: 02
subsystem: api
tags: [pptxgenjs, animation, ooxml, timing, api, typescript, error-contract]

# Dependency graph
requires:
  - phase: 04-api
    plan: 01
    provides: 整页动画引擎入口 `buildPageAnimationTiming(host, entries, api?)` / `preparePageEffects(host, entries, api?)`、公开类型 `AnimationEntry { elId, config }`、错误契约的 api 名下传机制
  - phase: 03-xml
    provides: 动画引擎「解析 / 渲染 / 拼装」三步拆分、模板库与效果注册表、spid 解析文案、逐字双写约定（D-16）
provides:
  - "公开 API `slide.addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this` —— 调用即校验、链式返回"
  - "slide 实例上的动画收集区 `_animationEntries: AnimationEntry[]`（同页多次调用按调用顺序累积）"
  - "写盘期 `<p:timing>` 注入：`makeXmlSlide()` 在 `<p:clrMapOvr>` 之后、整页动画合并成一棵 `<p:timing>`（D-07 / SC1）"
  - "旧入口 `slide.genXmlAnimation(elId, config)` 降级为 `@deprecated`：写入收集区并返回当前整页 timing XML（D-04）"
  - "写盘期的降级提示回填进 `slide.getAnimationWarnings()`（口径 4）"
  - "两侧类型文件都声明 `addAnimation`（D-16 守卫解冻）"
affects: [04-03 方向落地, 04-04 扩展参数落地, demos/node/demo_animation.js, src/slide.ts, src/gen-xml.ts]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 17591
  tasks: 5
  commits: 5

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "调用即校验 + 写盘再解析：校验用引擎的 preparePageEffects 配「占位宿主」，真正 spid 解析推迟到写盘"
    - "收集区只存配置，不渲染任何 XML：整页 timing 只在写盘那一刻拼一次（D3-08）"
    - "黄金样本在改动之前抓：改动后逐字节比较（assert 级别，不是「包含即通过」）"

key-files:
  created:
    - tests/animation-api.test.cjs
  modified:
    - src/slide.ts
    - src/gen-xml.ts
    - src/core-interfaces.ts
    - types/index.d.ts
    - tests/animation-templates.test.cjs
    - demos/node/demo_animation.js

key-decisions:
  - "调用即校验复用引擎已有的 preparePageEffects：src/slide.ts 传入「占位宿主」（每个不同 elId 一个假对象），于是效果名 / type 与家族 / 参数键值 / duration / delay / trigger / easing 的报错文案与 Phase 3 逐字一致，而 elId → spid 的解析被推迟到写盘（D-05）"
  - "src/animations/engine.ts 不在本计划的 files_modified 里 ⇒ 引擎一行未改；校验逻辑落在 src/slide.ts，用引擎导出的 API 拼出来"
  - "D-02（每条配置可带自己的 elId）在 src/slide.ts 侧拆分实现：引擎的 normalizeEntries 一律用 entry.elId，配置数组必须先拆成「一条配置一个条目」"
  - "fill 的取值校验由 src/slide.ts 自己补：引擎的 deriveFillForEffect 对非法值是静默忽略、不抛错，而 truth 2 要求调用即校验"
  - "genXmlAnimation 的覆盖口径：同 elId 的重复调用**原位覆盖**旧条目、不同 elId 追加 —— 这样旧调用方反复调用同一个 elId 不会把效果堆成多个，同时满足 D-04「返回当前整页」"
  - "写盘期一次调用引擎渲染整页（buildPageAnimationTiming），不在收集区里累积 XML —— 同页多次 addAnimation 合并成一棵 <p:timing>（SC1）"
  - "PresSlide.addAnimation 声明为可选成员（addAnimation?）：src/pptxgen.ts 的 masterSlide 字面量不在本计划的 files_modified 里，必填声明会让 tsc 报错"

patterns-established:
  - "占位宿主做调用期校验：校验阶段用假对象表喂给引擎，真实的 spid 解析留到写盘"
  - "旧入口降级不删：改成「写收集区 + 返回整页」，同 elId 覆盖保证旧调用方的行为与输出不变"
  - "SC5 回归用「改动前抓的字节流」当断言目标，逐字节比较"

requirements-completed: ["GEN-03"]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "公开 API `slide.addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this` 存在，链式返回 this，参数形状符合 D-01"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 1：公开 API 的形状（addAnimation 是函数 / 返回自身 / 可链式调用）"
        status: pass
    human_judgment: false
  - id: D2
    description: "addAnimation 调用即校验（效果名、type 与家族、参数键与取值、duration、delay、trigger、easing、fill），错误前缀 `ERROR: addAnimation() error: …`；调用时不解析 elId → spid"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 2：调用即校验（缺 duration / duration 非法 / delay 非法 / easing 非法 / trigger 非法 / fill 非法 / 空数组 / 数组项非对象 / 配置非对象 / 未知效果名 / type 与家族不符 / elId 非字符串 / elId 空串 / 校验失败不写收集区）+ 组 3：调用时**不**解析 elId → spid"
        status: pass
    human_judgment: false
  - id: D3
    description: "配置存进 slide 实例的收集区 `_animationEntries`，同页多次调用按调用顺序累积；写盘时合并成一棵 `<p:timing>`（SC1）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 4：收集区按调用顺序累积 + 组 10：SC1 —— 整页只有一棵 <p:timing> / 两个 <p:bldP> / timing 排在 <p:clrMapOvr> 之后且在 </p:sld> 之前 / spid 命中页面对象 / cTn id 不重复"
        status: pass
    human_judgment: false
  - id: D4
    description: "makeXmlSlide() 在 `</p:sld>` 前插入 `<p:timing>`，顺序 cSld → clrMapOvr → timing；页面没有动画配置时一个字节都不拼（SC5）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 8：SC5 黄金样本（empty / shapesText / image / chart / table 逐字节相同）+ 组 10：没调 addAnimation 的页写出来不含 <p:timing>"
        status: pass
    human_judgment: false
  - id: D5
    description: "旧入口 `slide.genXmlAnimation(elId, config)` 保留并标 @deprecated：写入同一收集区并返回当前整页 timing XML（D-04）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 6：genXmlAnimation 降级（返回整段 <p:timing> / 写进收集区 / 第二次调用返回合并后的整页 / 同 elId 覆盖不累加）+ 组 7：@deprecated 标记"
        status: pass
    human_judgment: false
  - id: D6
    description: "写盘时 elId 找不到（或命中多个）→ 抛 `ERROR: addAnimation() error: <原因>`，原因文本与 Phase 3 的 spid 解析文案一致（D-06）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 10：D-06 —— 写盘时目标 ID 找不到会抛错（`ERROR: addAnimation() error: 页面上找不到自定义 ID \"not-here\" 对应的对象。`）"
        status: pass
    human_judgment: false
  - id: D7
    description: "类型双写：`src/core-interfaces.ts` 的 `PresSlide` 声明 `addAnimation`，`types/index.d.ts` 的 `Slide` 类声明 `addAnimation(...): Slide`；D-16 的 apiLeaks 守卫解冻为「两侧都必须声明」"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-templates.test.cjs#both type files declare the animation entry point (D-16 unfrozen in Phase 4): got [\"src/core-interfaces.ts\",\"types/index.d.ts\"]"
        status: pass
    human_judgment: false
  - id: D8
    description: "D-02：配置数组里每条配置可以带自己的 elId（带了就用自己的，没带就共享组里的 elId）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 5：D-02 —— 写了自己 elId 的配置用自己的 elId / 没写 elId 的配置跟组里的 elId / 整组都没有 elId 时共享组里的 elId"
        status: pass
    human_judgment: false
  - id: D9
    description: "写盘期的降级提示回填进 `slide.getAnimationWarnings()`（口径 4）"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "tests/animation-api.test.cjs#组 10：口径 4 —— 写盘期的警告回填进 slide.getAnimationWarnings()"
        status: pass
    human_judgment: false
  - id: D10
    description: "demo 改用 `slide.addAnimation(...)` + 库自动注入 `<p:timing>`，删掉手工 jszip 注入，保留写盘后自检"
    requirement: "GEN-03"
    verification:
      - kind: manual
        ref: "demos/node/demo_animation.js —— 整册跑通：全部 117 个效果都拼出了 timing，无失败项；自检通过：122 页的 slideN.xml 标签配平、前缀已声明、spid 命中真实形状、cTn id 无重复（输出写到临时目录，仓库里的既有 pptx 垃圾未被改动）"
        status: pass
    human_judgment: true
    human_judgment_rationale: "「demo 跑通」是人看的输出（没有逐字节断言），因此标注为人工判断；自动断言部分（SC1/SC5/D-06/口径 4）在 tests/animation-api.test.cjs 里。"
  - id: D11
    description: "Phase 3 的 5 个动画测试文件（engine / combo-group / exit-visibility / fill-polarity / seq-conditions）保持逐字节未改且全绿 —— 旧入口 `genXmlAnimation` 的隔离语义没有被新语义破坏"
    requirement: "GEN-03"
    verification:
      - kind: unit
        ref: "node tests/run-all.cjs —— 12 files / 0 failed（其中 5 个 Phase 3 动画测试文件全部 PASS）"
        status: pass
    human_judgment: false

# Metrics
duration: 56min
completed: 2026-11-18
status: complete
---

# Phase 04 Plan 02: 幻灯片动画 API、写盘注入与扩展参数 —— 公开 API 与写盘注入

**`slide.addAnimation(elId, config)` 落地：调用即校验、配置进收集区，写盘时整页动画合并成一棵 `<p:timing>` 注入到 `</p:sld>` 之前；没有动画的页一个字节都不拼（SC5）。**

## Performance

- **Duration:** 56 min
- **Started:** 2026-11-18T17:16:00+08:00
- **Completed:** 2026-11-18T18:12:00+08:00
- **Tasks:** 5
- **Files modified:** 6（另新增 1 个测试文件）

## Accomplishments

- **公开 API `slide.addAnimation(elId, config): this` 落地**（D-01）：单条配置或配置数组都收；返回 `this`，可链式调用；调用**立即**校验（效果名 / type 与家族 / 参数键与取值 / duration / delay / trigger / easing / fill），报错前缀是 `ERROR: addAnimation() error: <原因>`。
- **elId → spid 解析推迟到写盘**（D-05）：调用期只校验配置，不碰页面对象；写盘时找不到 elId（或命中多个）抛 `ERROR: addAnimation() error: 页面上找不到自定义 ID "…" 对应的对象。`（D-06，原因文案与 Phase 3 逐字一致）。
- **收集区 + 整页合并**（D-03 / D-09 / SC1）：`slide._animationEntries` 按**调用顺序**累积；写盘时整页条目**一次性**交给引擎，合并成**一棵** `<p:timing>`。
- **写盘注入**（D-07 / SC5 / 口径 5）：`makeXmlSlide()` 新增 `buildSlideTimingXml()`，`<p:timing>` 排在 `<p:clrMapOvr>` 之后（ECMA-376 的 CT_Slide 子元素顺序 cSld → clrMapOvr → transition → timing → extLst）；没有动画配置时返回空串 —— **一个字节都不拼**。
- **旧入口降级**（D-04）：`slide.genXmlAnimation(elId, config)` 保留并标 `@deprecated`，改为「写入收集区 + 返回当前整页 timing XML」；同 elId 的重复调用**原位覆盖**、不同 elId 追加 —— Phase 3 的 5 个动画测试文件因此**逐字节未改**且全绿。
- **类型双写 + D-16 解冻**：`src/core-interfaces.ts` 的 `PresSlide` 与 `types/index.d.ts` 的 `Slide` 类都声明 `addAnimation`；`tests/animation-templates.test.cjs` 的 apiLeaks 守卫从「两侧都不得出现」翻转为「两侧都必须声明」。
- **demo 改造**：`demos/node/demo_animation.js` 改用 `slide.addAnimation(...)`，删掉手工 jszip 注入（`injectTimings()`），直接 `pptx.writeFile()`，写盘后自检（标签配平 / 前缀已声明 / spid 命中真实形状 / cTn id 不重复）原样保留；新增一页演示「同页两次调用合并成一棵 timing」。

## Task Commits

Each task was committed atomically:

1. **Task 1: 双写 `addAnimation` 公开入口并解冻 D-16 守卫** - `6f26c3f2` (feat)
2. **Task 2: 新增 `slide.addAnimation` 公开入口与动画收集区** - `52c02e52` (feat)
3. **Task 3: 写盘时把整页动画注入 `<p:timing>`（GEN-03/SC1/SC5）** - `6f841620` (feat)
4. **Task 4: demo 改用 `slide.addAnimation` 并让库自动注入 `<p:timing>`** - `9a9f84e4` (refactor)
5. **Task 5: 记录 04-02 执行摘要** - (docs)

## Files Created/Modified

- `src/slide.ts` - 新增 `public addAnimation(elId, config): this`、收集区 `public _animationEntries: AnimationEntry[]`（`_animationWarnings` 由 private 改为 public，写盘期要回填）、`genXmlAnimation` 降级为 `@deprecated`；新增模块级辅助函数 `assertAnimationTargetId` / `assertAnimationFill` / `splitAnimationEntries` / `replaceAnimationEntries` / `stubSlideObjects`
- `src/gen-xml.ts` - 新增 `buildSlideTimingXml(slide)`；`makeXmlSlide()` 在 `<p:clrMapOvr>` 之后插入 `<p:timing>`（没有动画时是空串）
- `src/core-interfaces.ts` - `PresSlide` 新增可选 `_animationEntries?: AnimationEntry[]`、`_animationWarnings?: string[]`、`addAnimation?: (elId, config) => PresSlide`；Phase 2 镜像注释块更新为「seven names」
- `types/index.d.ts` - `Slide` 类新增 `addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): Slide;`；`PresSlide` 门面新增 `addAnimation: Function;`；镜像注释块更新为「seven names … mirrored in `src/core-interfaces.ts`」
- `tests/animation-api.test.cjs` - **新增**：10 组断言（API 形状 / 调用即校验 / 不在调用期解析 spid / 收集区累积 / D-02 / genXmlAnimation 降级 / @deprecated 标记 / SC5 黄金样本 / SC1 写盘合并 / D-06 与口径 4），58 项全绿
- `tests/animation-templates.test.cjs` - apiLeaks 守卫解冻（口径 7），注释同步更新
- `demos/node/demo_animation.js` - 改用 `addAnimation` + 库自动注入；删掉 `injectTimings()`；新增「SC-1 两次调用合并」页

## Decisions Made

- **调用期校验复用引擎的 `preparePageEffects`，配「占位宿主」**：`src/slide.ts` 构造一张假对象表（每个不同 elId 一个 `{ options: { id }, _type: 'text' }`）喂给引擎，于是效果名 / 家族 / 参数 / duration / delay / trigger / easing 的**报错文案与 Phase 3 逐字一致**（同一个 api 名 `addAnimation`），而真正的 spid 解析被推迟到写盘（D-05）。`src/animations/engine.ts` **一行未改**（它不在本计划的 `files_modified` 里）。
- **`fill` 的校验在 `src/slide.ts` 里自己补**：引擎的 `deriveFillForEffect` 对非法值是**静默忽略**（不抛错），而 truth 2 要求「fill 在调用时校验」，所以单独加了 `fill 只接受 hold、remove，收到 "…"。`。
- **D-02 在 `src/slide.ts` 侧实现**：引擎的 `normalizeEntries` 一律用 `entry.elId`，配置数组必须先拆成「一条配置一个条目」，每个配置按「自带 elId 优先、否则用组 elId」落条目。
- **收集区只存配置，不渲染 XML**（D3-08）：整页 timing 只在写盘那一刻拼一次 —— 同页多次 `addAnimation` 天然合并成一棵 `<p:timing>`（SC1）。
- **`genXmlAnimation` 的覆盖口径**（对 D-04 字面表述的细化，经 lead 确认）：同 elId 的重复调用**原位覆盖**旧条目、不同 elId 追加。理由：旧调用方（Phase 3 的 5 个测试文件、demo）会对同一个 elId 反复调用 `genXmlAnimation`，若纯追加就会把效果堆成多个；覆盖口径让这些旧调用方的输出与改动前**逐字节一致**。
- **写盘期的警告回填**：`buildSlideTimingXml()` 把引擎返回的 `warnings` push 进 `slide._animationWarnings`，用户 `pptx.write()` 之后调 `slide.getAnimationWarnings()` 取（口径 4）。
- **`PresSlide.addAnimation` 声明为可选**：必填声明会让 `src/pptxgen.ts` 的 masterSlide 字面量编译失败，而该文件不在本计划的 `files_modified` 里、不可提交。
- **黄金样本在改动 `src/gen-xml.ts` 之前抓**：用一次性脚本把 6 个代表性页面的 `makeXmlSlide()` 输出抓成 JSON，嵌进测试当常量；改动后**逐字节**比较（`actual === GOLDEN`），比「不含 `<p:timing>`」强得多（口径 5）。一次性脚本与 JSON 在嵌入后即删除，未进版本库。

## Deviations from Plan

### Auto-fixed Issues

**1. Blocker - `PresSlide.addAnimation` 必须声明为可选成员**
- **Found during:** Task 1 提交前的 `tsc --noEmit`
- **Issue:** 计划要求在 `src/core-interfaces.ts` 的 `PresSlide` 上补 `addAnimation(elId, config): PresSlide`。按必填成员写，`src/pptxgen.ts:359` 的 masterSlide 字面量（`addChart: null, addImage: null, …`）就缺这个属性，tsc 报 `Property 'addAnimation' is missing in type 'Slide' but required in type 'PresSlide'`。而 `src/pptxgen.ts` 不在本计划的 `files_modified` 里，**不能**提交改动去补它。
- **Fix:** 把声明改成可选成员 `addAnimation?: (elId: string, config: AnimationConfig | AnimationConfig[]) => PresSlide;`（运行时行为不变，`Slide` 类里仍是非可选的具体方法）。同理，`_animationWarnings` 必须在 `Slide` 上由 private 改成 public，否则 `PresSlide` 声明同名字段会报「private in type 'Slide' but not in type 'PresSlide'」。
- **Files modified:** `src/core-interfaces.ts`, `src/slide.ts`
- **Verification:** `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → 无输出
- **Committed in:** `6f26c3f2`（Task 1，声明部分）/ `52c02e52`（Task 2，`_animationWarnings` 转 public）

---

**2. Missing critical - 引擎不在本计划的 files_modified 里，调用期校验改由 src/slide.ts 拼装**
- **Found during:** Task 2 设计
- **Issue:** truth 2 要求「调用时立即校验」，但 `src/animations/engine.ts` 不在本计划的 `files_modified` 列表里，无法提交对它的改动（例如新增一个「只校验不渲染」的公开入口）。
- **Fix:** 不改引擎，改用引擎**已经导出**的 `preparePageEffects(host, entries, api)`，传入一张**占位宿主**（假对象表：每个不同 elId 一个 `{ options: { id }, _type: 'text' }`）。于是校验文案与 Phase 3 逐字一致、api 名是 `addAnimation`，而 spid 解析对占位对象成功 ⇒ 真正的解析被推迟到写盘（正好是 D-05 要的行为）。
- **Files modified:** `src/slide.ts`, `tests/animation-api.test.cjs`
- **Verification:** `node tests/animation-api.test.cjs` → ALL ANIMATION API TESTS PASS
- **Committed in:** `52c02e52`

---

**3. Missing critical - `fill` 的取值校验引擎不提供，单独补在 src/slide.ts**
- **Found during:** Task 2 设计
- **Issue:** 引擎的 `deriveFillForEffect` 对非法 `fill` 是**静默忽略**（不抛错也不告警），而 truth 2 明确要求 fill 在调用时校验。
- **Fix:** 在 `src/slide.ts` 增加 `assertAnimationFill(config, api)`：`ERROR: ${api}() error: fill 只接受 hold、remove，收到 "…"。`（值用 `escapeTemplateValue` 转义，与引擎其它文案风格一致）。
- **Files modified:** `src/slide.ts`, `tests/animation-api.test.cjs`
- **Verification:** `node tests/animation-api.test.cjs` → 组 2 的「fill 非法」断言 PASS
- **Committed in:** `52c02e52`

---

**4. Missing critical - D-02（每条配置可带自己的 elId）引擎不支持，拆分在 src/slide.ts 完成**
- **Found during:** Task 2 设计
- **Issue:** 引擎的 `normalizeEntries` 把一个条目的配置数组摊平成多条 item，但每条 item 都用 `entry.elId` —— 配置自带的 elId 会被忽略，D-02 无法满足。
- **Fix:** `src/slide.ts` 的 `splitAnimationEntries(elId, config)` 在配置数组入库前就拆成「一条配置一个条目」：配置自带 `elId` 就用它，否则用组里的 elId。收集区里因此始终是一个条目一条配置，写盘时引擎的摊平逻辑退化为恒等变换。
- **Files modified:** `src/slide.ts`, `tests/animation-api.test.cjs`
- **Verification:** `node tests/animation-api.test.cjs` → 组 5 的三条 D-02 断言 PASS
- **Committed in:** `52c02e52`

---

**Total deviations:** 4 auto-fixed (1 blocker, 3 missing-critical)
**Impact on plan:** 计划内的 4 个实现任务全部按原样完成，公开 API 的形状、错误前缀、SC1/SC5 的口径都没有被这 4 处调整改变；调整只涉及「在哪里实现校验」「成员是否可选」这类实现细节，全部落在本计划允许改动的文件里。

## Issues Encountered

- **PLAN.md 里没有显式 `<task>` 块**（`tasks: 4` 只是 front-matter 的估算字段，正文 grep 不到 task 段落）—— 与 04-01 同一个格式缺口。4 个任务按 artifacts / truths / 「口径决定」推导：① 类型双写 + D-16 解冻；② `slide.ts` 的公开 API + 收集区；③ 写盘注入 + SC1/SC5 回归；④ demo 改造。（第 5 个提交是本摘要。）
- **旧入口的新语义与 Phase 3 的既有测试冲突**：`tests/animation-engine.test.cjs` 在**同一个 slide** 上反复调 `genXmlAnimation`（约 30 次），并断言「两次连续调用输出逐字相同」「`<p:bldP>` 只有一个」「第一个效果是 auto 时必须抛错」。若旧入口纯追加进共享收集区，这些断言会全红；而该文件**不在**本计划的 `files_modified` 里、不能改。⇒ 采用「同 elId 覆盖」的覆盖口径（经 lead 确认），这 5 个 Phase 3 测试文件最终**逐字节未改**且全绿。
- **SC5 的黄金样本必须先抓再改**：改 `src/gen-xml.ts` 之前先跑一次性脚本抓 6 个页面的 `makeXmlSlide()` 输出；抓完确认两次运行**逐字节相同**（确定性 ✓，表 XML 里的 `p14:modId val="1579011935"` 是 `src/gen-objects.ts` 里的写死常量，不是随机值），再把常量嵌进测试、删掉一次性脚本与 JSON（均未进版本库）。
- **改 `src/gen-xml.ts` 时踩到行尾事故**：用编辑工具改这个文件，整文件被写成 CRLF（HEAD 里是纯 LF），`git diff --numstat` 显示成 2331/2298 的「全文件重写」。用 node 脚本把 `\r\n` 全量还原成 `\n` 后，diff 回到 34 insertions / 1 deletion。教训：改仓库文件后先看 `git diff --numstat`，行尾被动过会伪装成全文件重写。
- **新写的 SC1 spid 断言一开始是错的**：引擎的模板结构里，每个效果会输出**两个** `<p:spTgt spid="N"/>`，我最初断言「spid 恰好 2 个」而实际是「spid 出现 ≥2 次且全部命中页面对象、且去重后是 2 个形状」。修正断言后全绿 —— 引擎行为自始至终没变。
- **demo 里旧的「一页只能挂一段 timing」守卫把新页挡住了**：新增的「同页两次调用」演示页被守卫拦下（`Error: 第 5 页已经挂过动画了。`）⇒ 删掉守卫，`timings` Map 改成 `animatedPages` Set（该限制本来就随 SC1 取消了）。
- **`AnimationEntry.config` 的类型是单条 `AnimationConfig`**，而公开 API 允许传数组 ⇒ 在 `src/slide.ts` 里用一次带注释的窄化转换（`config as AnimationConfig`）绕过 TS2322，运行时由引擎摊平（引擎内部同样是 `entry.config as AnimationConfig | AnimationConfig[]`）。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **04-03（方向落地）可以直接开工**：公开类型 `AnimationConfig.direction` 已在两侧类型文件里；引擎的 `resolveEffect` 已经支持 `opts.direction` + `DIRECTION_LANDINGS`，但注册表调用目前仍是 `{ type, params }`（没有传 `direction`）—— 方向读写的落地按计划留给 04-03。写盘链路（收集区 → 整页 → `<p:timing>`）已经打通，04-03 只需要改引擎里的取值，不动写盘侧。
- **04-04（扩展参数落地）**：`config.extensions` 仍是类型占位、引擎不读（D-17 静默忽略已锁定）；`repeatCount` / `autoReverse` / `accelerate` / `decelerate` 按 D-14 落在**最内层行为 par 的 `cTn`** 上（与 `__DUR__` / `__DELAY__` 同级）—— 这需要引擎侧新增能力，`src/animations/engine.ts` 是 04-04 的可改文件，本计划没有动它。
- **写盘侧已就绪**：`_animationEntries` 与 `_animationWarnings` 都在 `PresSlide` 上声明，`makeXmlSlide()` 会读收集区并回填警告；`slide.getAnimationWarnings()` 是用户读降级提示的入口。
- **无遗留阻塞**：全量测试 `12 files / 0 failed`，`tsc --noEmit` 干净，`npm run gen:animations:check` 报 `OK: 4 generated file(s) match the committed sources`（模板生成物未被本计划改动）。

## Self-Check: PASSED

- 计划内的 4 个实现任务 + 1 个摘要提交，全部落在本计划的 `files_modified` 列表内；`git status` 里只剩执行前就存在的无关改动与未跟踪垃圾（未提交、未修改）。
- `.planning/STATE.md` 与 `.planning/ROADMAP.md` **未触碰**（本计划不写这两份文件）。
- 验证命令的真实输出：`node tests/animation-api.test.cjs` → ALL ANIMATION API TESTS PASS（58 项）；`node tests/animation-engine.test.cjs` → ALL PASS: 299/299 checks passed；`node tests/animation-templates.test.cjs` → ALL ANIMATION TEMPLATE TESTS PASS（93 项，含解冻后的 apiLeaks 断言）；`node tests/run-all.cjs` → 12 files / 0 failed；`./node_modules/.bin/tsc --noEmit -p tsconfig.json` → 无输出。

---
*Phase: 04-api*
*Completed: 2026-11-18*
