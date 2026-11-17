---
phase: 03-xml
plan: 03
subsystem: animations
tags: [pptx, ooxml, timing, trigger, nesting, childTnLst, nodeType, clickEffect, withEffect, afterEffect, xml, typescript]

requires:
  - phase: 03-xml
    plan: 01
    provides: buildAnimationTiming(host, elId, config) 的单效果纵切与六 token 回填、整段 <p:timing> 外壳；AnimationHost / AnimationBuildResult 与 slide.genXmlAnimation / getAnimationWarnings 通道
  - phase: 03-xml
    plan: 02
    provides: 引擎三步拆分（prepareEffects / renderEffectSegments / renderTimingEnvelope）、IdCounter、PreparedEffect、grpId 与 <p:bldP> 一一对应、combo 展开成两段平级 par
  - phase: 02-animation-template-library
    provides: 168 条三层 par 骨架模板（outer cond delay="indefinite" / middle cond delay="__DELAY__" / inner 带 presetID= presetClass= grpId= nodeType=）

provides:
  - src/animations/trigger.ts —— 新增 TriggerNode 类型与三个导出函数：planTriggerTree（把配置数组的触发词表规划成一棵「组拥有者 + 嵌套子效果」树）、splitParLayers（把一段模板 par 深度感知地切成 outer / middle / inner 三层原文切片 + ranges）、replaceChildTnLstContent（定点替换某个 par 自己那层的 <p:childTnLst> 内容）
  - TRG-01 —— click / meantime / auto 三种触发分别渲染成 nodeType="clickEffect" / "withEffect" / "afterEffect"；页内首个 meantime 按 click 渲染
  - TRG-02 —— with / after 效果只保留含 presetID= 的最内层行为 par，嵌进触发源 click 效果**中层 par 自己那层**的 <p:childTnLst>，不作为顶层 <p:par>
  - TRG-03 —— 页内首个效果是 auto 时，在产出任何 XML 之前抛错（ERROR: genXmlAnimation() error: 第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。）
  - D3-11 —— 「前一个效果」= 配置数组前一个；链式向上找最近的 click 组拥有者；嵌套片段与其内层 par 平级、排在其后
  - D3-06 细化 —— id 只对保留下来的节点分配：嵌套效果只消耗它自己 inner 层的 __ID__（数量由模板决定，不是固定 3 个），被丢弃的 outer / middle 不占号
  - tests/animation-engine.test.cjs —— 追加 62 条断言（TRG 触发树与切分工具 25 条、SC4 结构断言 37 条），累计 187/187 全绿

affects: [03-04-params-face, 04-public-animation-api, 05-com-verification]

actuals:
  tokens: 36000
  tasks: 3
  commits: 3

plan_head_before: 4aa3cce6dc820a95b92a9e376e4c4d06dda54fa5
plan_head_after: 35994960fc40fc7cb74cdfc7a7ae29b391ec9a05

tech-stack:
  added: []
  patterns:
    - 触发归属只由 planTriggerTree 决定：引擎不自己判断「上一个效果是谁」，配置数组 → 触发树是唯一映射来源（T-03-13）
    - 切分先于替换：先把模板 par 按深度感知配对扫描切成 outer / middle / inner 三段原文切片，再对每段做 token 级替换（D3-17 守住「只替换不重建」）
    - 嵌套效果的插入点用「深度感知的 childTnLst 配对扫描」定位 —— 不用「第一个闭合标签就是本层的」这种假设
    - id 取号顺序 = 文档顺序：组拥有者的全部模板 → 该组的嵌套片段 → 下一个组，因此 cTn@id 在整棵 timing 里单调递增
    - 节点类型（nodeType）只由触发词表查表得到，不靠条件表达式推断，也不发明 evt 条件（D3-10 / T-03-18）

key-files:
  created: []
  modified:
    - src/animations/trigger.ts
    - src/animations/engine.ts
    - tests/animation-engine.test.cjs

key-decisions:
  - "D3-09 落地：嵌套的 with / after 效果只保留含 presetID= 的最内层行为 par —— 外层 cond delay=\"indefinite\" 与中层 cond delay=\"0\" 整段丢弃，不进 XML"
  - "D3-06 细化落地：id 只对保留下来的节点分配 —— 嵌套效果只消耗它 inner 层的 __ID__（entr:10:0 是 3 个、exit:10:0 是 4 个，数量由模板自己决定），被丢弃的 outer / middle 不占号；组拥有者仍消耗整份 5 个"
  - "D3-11 落地：「前一个效果」= 配置数组前一个；meantime / auto 链式向上找最近的 click 组拥有者（不是最近的任意效果）；嵌套片段与其内层 par 平级、排在其后"
  - "D3-12 落地：首个 meantime 按 click 渲染（kind 归一成 click、nodeType 落成 clickEffect），只有首个 auto 才抛错 —— 报错发生在解析阶段，早于目标解析，不产出任何 XML"
  - "D3-10 落地：三种触发只靠 nodeType 区分，不发明 evt 条件；nodeType 只写在带 presetID= 的那个 cTn 上，外层 / 中层 cTn 一律不带 nodeType"
  - "归属唯一来源：触发树的形状由 planTriggerTree 决定，引擎不重复判断「上一个效果是谁」；引擎只消费树的形状（T-03-13）"
  - "嵌套片段挂在组拥有者「最后一段模板」的中层 childTnLst —— 这样 id 按文档顺序天然单调递增，不需要交错渲染"
  - "splitParLayers 额外返回 ranges（各段在原文里的 start / end）：三段是嵌套的原文切片，拼接不等于原文，所以用 ranges 表达可复原关系（outer === 原文全文）"
  - "错误消息前缀统一为 ERROR: genXmlAnimation() error: …；trigger.ts 用私有 triggerError 拼同一形状，避免为了前缀去 import engine.ts 造成循环依赖"

patterns-established:
  - "配对扫描判定闭合标签按第二个字符判断（token.charAt(1) === '/'），不能按首字符 '/' —— token 形如 </p:par> 时首字符是 '<'"
  - "区分两个效果段用 presetClass（entr / exit）而不是 presetID —— entr:10:0 与 exit:10:0 的 presetID 都是 \"10\""
  - "断言模板无关：不写死 cTn id 号段、不写死绝对下标；用「层数 / 父子关系 / 属性存在性」定位，parDepth 与 parLayers 两个扫描器按 start 排序回文档顺序"
  - "定位「带 presetID 的那个 cTn」按 presetID= 所在的那一段找，不用「第一个 cTn」（外层 cTn 在最前面）"

requirements-completed: [TRG-01, TRG-02, TRG-03]

coverage:
  - id: D1
    description: "TRG-01：click / meantime / auto 三种触发分别渲染成 nodeType=\"clickEffect\" / \"withEffect\" / \"afterEffect\"；页内首个 meantime 按 click 渲染（nodeType 落成 clickEffect、不产生 withEffect）"
    requirement: TRG-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4-B 首个 meantime 断言组 + SC4-C / SC4-D 的三种 nodeType 各一次）"
        status: pass
    human_judgment: false
  - id: D2
    description: "TRG-02：with / after 效果嵌进触发源 click 效果中层 par 自己那层的 <p:childTnLst>，不作为顶层 <p:par> —— click+meantime 时 delay=\"indefinite\" 只出现 1 次（顶层组 1 个）、行为 par 2 段同父同层"
    requirement: TRG-02
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4-C 嵌套结构断言组：顶层组数 / 行为段数 / 同父判定 / indefinite 计数）"
        status: pass
    human_judgment: false
  - id: D3
    description: "TRG-03：页内首个效果是 afterEffect（trigger:'auto'）时整次调用抛错，错误消息以 ERROR: genXmlAnimation() error: 开头并点名 afterEffect 与「触发源」，且没有返回任何 XML；错误发生在产出之前"
    requirement: TRG-03
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（TRG-A 首个 auto 抛错断言 + SC4-A 同款端到端断言：xml 为空串）"
        status: pass
    human_judgment: false
  - id: D4
    description: "D3-11：链式向上找最近的 click 组拥有者 —— [click, meantime, auto] 归为一组（顶层组 1 个、行为 par 3 段同父、grpId 依次 0/1/2、三种 nodeType 各 1 次、<p:bldP> 3 条）；两个 click 各自成组（顶层组 2 个、indefinite 2 次、clickEffect 2 次）"
    requirement: TRG-02
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4-D 链式归组断言组 + SC4-E 两个 click 各自成组断言组）"
        status: pass
    human_judgment: false
  - id: D5
    description: "D3-09 / D3-10：嵌套效果只保留含 presetID= 的最内层行为 par（外层 cond delay=\"indefinite\" 与中层 cond delay=\"0\" 不出现）；nodeType 只写在带 presetID= 的 cTn 上，外层 / 中层 cTn 不带 nodeType"
    requirement: TRG-02
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4-F nodeType 落点断言组：逐个 cTn 检查 presetID 与 nodeType 的共存关系）"
        status: pass
    human_judgment: false
  - id: D6
    description: "D3-06：id 只对保留下来的节点分配 —— 嵌套效果只消耗它 inner 层的 __ID__，被丢弃的 outer / middle 不占号；整棵 timing 里 cTn@id 按文档顺序单调递增、无重复"
    requirement: GEN-04
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4-C 的 cTn id 单调递增断言 + 03-02 既有 SC3 的 id 唯一与 1..N 连续断言）"
        status: pass
    human_judgment: false
  - id: D7
    description: "生成出来的嵌套 <p:timing> 能被真实 PowerPoint 接受，并按 clickEffect / withEffect / afterEffect 的语义播放"
    verification: []
    human_judgment: true
    rationale: "仓内没有 COM 环境；本计划只能断言 XML 形状与不变量，实际播放与文件可打开性属 Phase 5 的 COM 实测出口"

duration: 27min
completed: 2026-11-17
status: complete
---

# Phase 3 Plan 03: XML 拼接引擎与触发时序 — 触发树规划与嵌套拼装 Summary

**把「多个平级效果」加厚成「按触发关系嵌套」：`meantime` / `auto` 的效果不再自己占一棵顶层 `<p:par>`，而是只保留含 `presetID=` 的最内层行为 par，嵌进触发源 click 效果中层 par 的 `<p:childTnLst>`；链式向上找最近的 click 组拥有者；页内首个效果是 `auto` 时在产出任何 XML 之前就抛错**

## Performance

- **Duration:** 27 min
- **Started:** 2026-11-17T17:57:00+08:00
- **Completed:** 2026-11-17T18:23:00+08:00
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- **`src/animations/trigger.ts` 从「一张词表」长成「触发树的规划器 + par 三层切分工具」**：新增导出类型 `TriggerNode`（`{ kind, index, children }`）与三个导出函数 —— `planTriggerTree(kinds)` 把配置数组的触发词表规划成一棵「组拥有者 + 嵌套子效果」树（`click` 开新组、`meantime` / `auto` 挂到最近 owner 的 children、首个 `meantime` 的 kind 归一成 `click`、首个 `auto` 直接抛错）；`splitParLayers(parXml)` 用**深度感知的配对扫描**把一段模板 par 切成 outer / middle / inner 三层**原文切片**（另给 `ranges` 表达可复原关系：outer === 原文全文）；`replaceChildTnLstContent(parXml, children)` 定点替换某个 par **自己那层**的 `<p:childTnLst>` 内容（不假设「第一个闭合标签就是本层的」）。
- **TRG-01 三种触发的 nodeType 落地**：`click` → `nodeType="clickEffect"`、`meantime` → `"withEffect"`、`auto` → `"afterEffect"`，由 `NODE_TYPE_BY_TRIGGER` 查表得到，不靠条件表达式推断、不发明 evt 条件（D3-10 / T-03-18）。
- **TRG-02 嵌套落地（D3-09 + D3-11）**：with / after 效果**只保留含 `presetID=` 的最内层行为 par** —— 外层的 `cond delay="indefinite"` 与中层的 `cond delay="0"` 整段丢弃、不进 XML；该段被插进触发源 click 效果**中层 par 自己那层**的 `<p:childTnLst>`，与组内的内层 par **平级、排在其后**。「前一个效果」= 配置数组前一个，链式向上找**最近的 click 组拥有者**（不是最近的任意效果）。
- **TRG-03 首个 afterEffect 早失败（D3-12）**：首个效果是 `auto` 时，`planTriggerTree` 在**解析阶段**就抛 `ERROR: genXmlAnimation() error: 第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。` —— 早于目标解析，不产出任何 XML。首个 `meantime` 则按 click 渲染（kind 归一成 `click`、nodeType 落成 `clickEffect`），不抛错。
- **引擎按触发树装配**：`src/animations/engine.ts` 的 `prepareEffects` 改成「先归一 trigger → `planTriggerTree` → 再解析目标与效果」，`PreparedEffect` 带上 `node` / `nested` / `rawTrigger`（`trigger` 存**归一后**的 kind）；`renderEffectSegments` 改成**按组渲染** —— 组拥有者沿用原 `renderTemplate`（输出与 03-01 / 03-02 逐字节一致），嵌套效果走新增的两个私有助手 `renderInnerLayer`（只渲染最内层行为 par）与 `insertNestedSegments`（把子片段插进组拥有者中层 par 的 `<p:childTnLst>`）。
- **D3-06 细化落地：id 只对保留下来的节点分配**：嵌套效果只消耗它 inner 层的 `__ID__`（数量由模板自己决定 —— `entr:10:0` 是 3 个、`exit:10:0` 是 4 个，**不是固定 3 个**），被丢弃的 outer / middle 不占号；组拥有者仍消耗整份 5 个。取号顺序 = 文档顺序，因此整棵 timing 里 `cTn@id` 单调递增、无重复。
- **断言从 125 条涨到 187 条**：新增 62 条（TRG 触发树与切分工具 25 条、SC4 结构断言 37 条），全部落在 `tests/animation-engine.test.cjs`，不新增测试文件、不引第三方依赖。断言一律**模板无关**：不写死 id 号段、不写死绝对下标，用「层数 / 父子关系 / 属性存在性」定位。

## Task Commits

Each task was committed atomically:

1. **Task 1: 补触发树规划与 par 三层切分工具** - `234e5468` (feat)
2. **Task 2: 引擎按触发树装配嵌套效果** - `11998e39` (feat)
3. **Task 3: 锁定 click / meantime / auto 的分组与嵌套结构** - `35994960` (test)

**Plan metadata:** （本文件与 STATE / ROADMAP / REQUIREMENTS 的收尾提交）

## Files Created/Modified

- `src/animations/trigger.ts` - 新增 `TriggerNode` 类型与 `planTriggerTree` / `splitParLayers` / `replaceChildTnLstContent` 三个导出函数、`ParLayerRange` / `ParLayers` 两个类型、私有 `isClosingTag` / `scanParSegments` / `enclosingSegment` / `triggerError`；保留 03-01 交出的 `AnimationTrigger` 与 `NODE_TYPE_BY_TRIGGER`
- `src/animations/engine.ts` - `prepareEffects` 改为「归一 trigger → `planTriggerTree` → 解析目标与效果」；`PreparedEffect` 增加 `node` / `nested` / `rawTrigger` 三个字段；`renderEffectSegments` 改为按组渲染；新增私有 `renderInnerLayer` / `insertNestedSegments` / `valuesFor`；文件头边界注释补 D3-09 / D3-11 / D3-12 三条
- `tests/animation-engine.test.cjs` - 追加 62 条断言：TRG 组（触发树与切分工具 25 条）、SC4 组（click / meantime / auto 的分组与嵌套结构 37 条，含私有助手 `parLayers`）；汇总行移到文件最末

> 本计划没有新增文件，没有改 `src/slide.ts` / `src/animations/index.ts` / `src/animations/registry.ts` / `types/index.d.ts` —— 公开面（`slide.genXmlAnimation` / `getAnimationWarnings`）在 03-01 已就位；`index.ts` 的 barrel 是否再导出 `planTriggerTree` 等新符号留给 04（公开 API 计划）统一处置。

## Verification

| 命令 | 结果 |
|------|------|
| `node tests/animation-engine.test.cjs` | ALL PASS: **187/187** checks passed（退出码 0；03-02 的 125 条 + 本计划新增 62 条） |
| `node tests/run-all.cjs` | **7 files / 0 failed**（退出码 0） |
| `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` | 退出码 0（无类型错误） |

> 类型闸门的命令形态见「Issues Encountered」：`npx tsc --noEmit` 在本机会 OOM（exit 134），改用同一个编译器的直接调用形式后退出码 0 —— 与 03-01 / 03-02 记录的同一现象一致，不是类型错误。

## Threats Implemented

本计划承接 03-VALIDATION.md 预登记的 STRIDE 威胁（编号与含义在 Phase 3 内固定，未改写）：

| Threat ID | 处置 | 本计划里的落点 |
|-----------|------|----------------|
| T-03-05 | Mitigate | 嵌套的 with / after 效果**只保留含 `presetID=` 的最内层行为 par**（D3-09）：外层 `cond delay="indefinite"` 与中层 `cond delay="0"` 整段丢弃、不进 XML；单测断言嵌套结构里 indefinite 只出现 1 次 |
| T-03-06 | Mitigate | 页内首个 `afterEffect` 在**解析阶段**就抛错（`planTriggerTree` 内部，早于目标解析与任何 XML 产出），错误消息点名 afterEffect 与「触发源」；单测断言 xml 为空串 |
| T-03-07 | Mitigate | `nodeType` 只写在带 `presetID=` 的那个 cTn 上，外层 / 中层 cTn 一律不带；单测逐个 cTn 检查 presetID 与 nodeType 的共存关系 |
| T-03-13 | Mitigate | 归属（谁嵌套在谁里面）**只由 `planTriggerTree` 决定**，引擎不重复推断「上一个效果是谁」；归属关系由 SC4-D / SC4-E 的同父 / 不同父断言固定 |
| T-03-18 | Mitigate | 不自造时序条件：三种触发只靠 `nodeType` 区分，不发明 evt 条件；`nodeType` 由 `NODE_TYPE_BY_TRIGGER` 查表得到 |

## Decisions Made

- **D3-09**：嵌套的 with / after 效果只保留含 `presetID=` 的最内层行为 par —— 外层 `cond delay="indefinite"`、中层 `cond delay="0"` 整段丢弃。
- **D3-06（细化）**：id 只对**保留下来的节点**分配 —— 嵌套效果只消耗它 inner 层的 `__ID__`（数量由模板自己决定，不是固定 3 个），被丢弃的 outer / middle 不占号；组拥有者仍消耗整份 5 个。
- **D3-11**：「前一个效果」= 配置数组前一个；链式向上找**最近的 click 组拥有者**；嵌套片段与其内层 par 平级、排在其后。
- **D3-12**：首个 `meantime` 按 click 渲染（kind 归一成 `click`）；只有首个 `auto` 才抛错，且报错发生在产出任何 XML 之前。
- **D3-10**：三种触发只靠 `nodeType` 区分，不发明 evt 条件；`nodeType` 只写在带 `presetID=` 的 cTn 上。
- **D3-17（守住）**：嵌套片段仍然来自模板原文 —— 引擎只做 token 级替换与**定点插入**，不重建任何 `<p:cTn>`。

### 本计划做出的口径决定

1. **触发树的形状是唯一事实**：`planTriggerTree(kinds)` 输入是**配置数组的触发词表**（按配置顺序），输出是「顶层组 + 每个组的 children」。引擎只消费这棵树的形状，不再自己做「上一个效果是谁」的判断 —— 归属规则改一处就够（T-03-13）。
2. **切分先于替换**：先把模板 par 按深度感知配对扫描切成 outer / middle / inner 三段**原文切片**，再对每段做 token 级替换。这样「哪一段被丢弃」是结构决定的事，而不是回填时的副作用。
3. **`splitParLayers` 额外返回 `ranges`**：三段是嵌套的原文切片（outer 是全文、middle 含 inner、inner 是最小段），拼接不等于原文 —— 所以用 `ranges`（各段在原文里的 start / end）表达可复原关系，测试按 ranges 切片即可复原原文。
4. **嵌套片段挂在组拥有者「最后一段模板」的中层 `<p:childTnLst>`**：这样取号顺序天然等于文档顺序（组拥有者全部模板 → 该组嵌套片段 → 下一个组），`cTn@id` 在整棵 timing 里单调递增；挂「第一段模板」则需要交错渲染。
5. **插入点必须深度感知**：用配对扫描定位「中层 par 自己那层」的 `<p:childTnLst>`，不假设「第一个闭合标签就是本层的」—— 这是本计划最容易写错、也最容易静默产出错结构的地方。
6. **`trigger` 存归一后的 kind，配置原值另存 `rawTrigger`**：归一后的 kind 直接决定 `nodeType`（首个 meantime → `clickEffect`），原值保留给后续诊断。
7. **错误消息形状统一**：`ERROR: genXmlAnimation() error: …`。`trigger.ts` 用私有 `triggerError` 拼同一形状，避免为了前缀去 import `engine.ts` 造成循环依赖。

### 本计划固定的 ASSUMPTION（未验证，随本计划带过）

- **嵌套结构被真实 PowerPoint 接受**：本计划按 OOXML 的时序树形状产出「最内层行为 par 嵌进中层 `<p:childTnLst>`」，断言只覆盖形状与不变量；真实 PowerPoint 是否按 `withEffect` / `afterEffect` 的语义播放，属 Phase 5 的 COM 实测出口。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 配对扫描的闭合标签判定写错，导致 `splitParLayers` 找不到最内层 par**
- **Found during:** Task 1（跑 TRG-E 断言时抛 `模板 entr:10:0 的 par 骨架异常：找不到带 presetID 的最内层 par。`）
- **Issue:** 扫描器判定闭合标签时写成「首字符是 `/`」，但 token 形如 `</p:par>` —— 首字符是 `<`，斜杠在**第二个字符**。于是所有 token 都走进「开标签」分支，栈永远不弹出，`scanParSegments` 返回空数组。
- **Fix:** 新增私有 `isClosingTag(token)` 按 `token.charAt(1) === '/'` 判定，两处配对扫描（`scanParSegments` / `replaceChildTnLstContent`）统一改用它。修复前先用脚本逐层打点确认模板本身正常（995 字符、含 `presetID=`）、正则源码也正确，才定位到判定分支。
- **Files modified:** `src/animations/trigger.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 187/187
- **Committed in:** `234e5468`（T1）

**2. [Rule 2 - Missing Critical] 嵌套片段改挂组拥有者「最后一段模板」而不是「第一段模板」**
- **Found during:** Task 2（装配引擎时核算 id 取号顺序）
- **Issue:** 计划只说「插在其后」，没指定挂在组拥有者的哪一段模板下。挂第一段模板时，嵌套片段的 id 会排在该组后续模板的 id 之前 —— 文档顺序与 id 顺序不再一致，03-02 既有断言（`ctnIds(xml)` 与 1..N 逐位相等、文档顺序递增）会被打破。
- **Fix:** 挂「最后一段模板」的中层 `<p:childTnLst>` —— 取号顺序 = 文档顺序，天然单调递增，无需交错渲染。combo 组拥有者保持两段各自完整的三层 par（不破坏 03-02 的「深度 1 的 par 恰 2 个 / 深度 3 的 par 恰 2 个」断言），嵌套子效果挂到该组最后一段模板下。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 187/187；`node tests/run-all.cjs` → 7 files / 0 failed
- **Committed in:** `11998e39`（T2）

**3. [Rule 2 - Missing Critical] D3-06 的「嵌套效果只消耗内层 3 个 `__ID__`」改为「由模板自己决定」**
- **Found during:** Task 2（普查 168 条模板的占位符分布）
- **Issue:** 计划写的「3 个」只是 `entr:10:0` 的特例。全量普查显示 inner 层的 `__ID__` 数在 **2–17** 之间（每个行为节点一个 id），`exit:10:0` 就是 4 个。按固定 3 个算会给后面的段留出空洞号，id 不再连续。
- **Fix:** 口径改为「嵌套效果消耗它 inner 层的全部 `__ID__`，数量由模板自己决定」，引擎不按模板类型猜个数（沿用 03-02 已定的「取号顺序 = 效果顺序 → 段顺序 → 模板内 `__ID__` 出现顺序」）。被丢弃的 outer / middle 一律不占号。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 187/187
- **Committed in:** `11998e39`（T2）

**4. [Rule 1 - Bug] 测试汇总行移到文件最末**
- **Found during:** Task 3（追加 SC4 断言块时）
- **Issue:** 汇总行 `console.log('ALL PASS: …')` 原本位于新增断言块之前 —— 后续断言失败时，它会先打印一行「ALL PASS」，把失败掩盖在后面。
- **Fix:** 把汇总行移到文件最末（`process.exit` 之前），保证汇总反映全部断言的结果。
- **Files modified:** `tests/animation-engine.test.cjs`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 187/187
- **Committed in:** `35994960`（T3）

---

**Total deviations:** 4 auto-fixed (2 bug, 2 missing-critical)
**Impact on plan:** 四处都只影响「怎么切分、怎么挂、怎么算号、怎么打印」，没有扩大产品范围：`buildAnimationTiming` 的对外形状、`slide.genXmlAnimation` / `getAnimationWarnings` 通道、`AnimationConfig` 公开类型全部不变；参数面（`easing` / `fill` / `params` / `type` 家族）仍留给 03-04。

## Deferred to later plans

**明确不在本计划范围内**（本计划只补触发嵌套，不提前实现）：

- **03-04（Wave 3）** —— 参数面：`easing` / `fill` 的校验与渲染（fill 按 §2.6 推导并对 `presetID=` 那个 cTn 定点覆写，D3-13）、`params` 白名单、`type` 家族一致性（D3-18）、效果名入口与 presetKey 入口的逐字节一致性断言（D3-20）。注意 `PreparedEffect` 已经把 `duration` / `delay` / `trigger` / `params` / `easing` 收齐，参数面要改的只是「校验 + 渲染」两件事。
- **04（公开 API 计划）** —— `slide.addAnimation`（D-16）与写盘注入；`src/animations/index.ts` 是否再导出 `planTriggerTree` / `splitParLayers` / `replaceChildTnLstContent` / `TriggerNode` 也在那里统一处置（barrel 口径属 D-15，本计划不动它）。
- **Phase 5** —— COM 实测：真实 PowerPoint 是否接受这份嵌套 XML、`withEffect` / `afterEffect` 是否按预期播放（本计划固定的 ASSUMPTION 在那里结账）；以及静态校验清单对「首个效果非 afterEffect」的再次核对。
- **仓库级** —— `src/*.ts` 的行尾统一策略（无 `.gitattributes`，EOL 混用）仍属仓库级决策（WR-01），本计划只保证自己的改动不引入新的行尾噪声。

## Issues Encountered

- **`splitParLayers` 一开始找不到最内层 par**：根因是配对扫描的闭合判定写成「首字符是 `/`」，而 token 形如 `</p:par>`（首字符是 `<`、斜杠在第二位）—— 详见「Deviations」第 1 条。教训：配对扫描判定闭合标签要按 `</` 判断。
- **在 `node -e "…"` 里传正则会制造假故障**：shell 双引号 + JSON 转义把 `\b` 解成退格、把 `\/` 吃掉，看起来像正则写错了。排查正则问题改成写脚本文件执行（脚本放仓库外，不入库）。
- **读取 / 编辑工具的回显会多一层转义**：文件读取工具把单个反斜杠显示成 `\\\\`（显示层转义，实际文件里是单反斜杠），编辑时匹配串优先选不含反斜杠的写法；本轮移动测试汇总行时也因 `\n` 转义匹配失败，改用仓库外脚本完成移动。
- **`npx tsc --noEmit` 在本机 OOM（exit 134）**：与 03-01 / 03-02 记录的现象完全一致。改用 `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` 退出码 0。类型闸门沿用直接调用形式。
- **`gsd_run` 不在 PATH**：收尾用的 GSD 工具本体在 `C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs`，用 `node <该文件> query <verb>` 直接调用。

## Known Stubs

无。计划里刻意留空的部分（参数面、公开 API）已在「Deferred to later plans」逐条点名并归属到具体计划，不是静默留白。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **03-04 可以直接开工**：触发词表与嵌套结构已经就位（`trigger` 存归一后的 kind、`rawTrigger` 保留配置原值、`duration` / `delay` / `params` / `easing` 都在 `PreparedEffect` 里），参数面要改的只是「校验 + 渲染」两件事，不必再动触发树的形状。`fill` 的定点覆写位置（`presetID=` 那个 cTn）沿用 03-02 已钉住的定位规则。
- **04 的接缝已通**：`slide.genXmlAnimation(elId, config)` 现在能吃「click / meantime / auto 混排」的配置数组并返回一棵完整的 `<p:timing>`；Phase 4 只需在写盘层调用它一次并把结果注进 `slideX.xml`（D3-08）。
- **Phase 5 的接缝已通**：触发结构的三条硬规则（首个 `auto` 抛错、`nodeType` 只落内层、嵌套只保留最内层 par）都已用单测钉死，静态校验清单可以直接复用这些断言的判据。

## Self-Check: PASSED

- 三个任务提交都是当前 HEAD 的祖先：`234e5468`、`11998e39`、`35994960`；`git rev-list --count 4aa3cce6..35994960` = 3，与 frontmatter 的 `actuals.commits` 一致。
- 计划头账本核对：`plan_head_before` = `4aa3cce6dc820a95b92a9e376e4c4d06dda54fa5`（03-02 的收尾提交），`plan_head_after` = `35994960fc40fc7cb74cdfc7a7ae29b391ec9a05`（= 收尾时的 HEAD）。
- 验证命令在收尾时重跑，退出码均为 0：`node tests/animation-engine.test.cjs`（ALL PASS: 187/187 checks passed）、`node tests/run-all.cjs`（7 files / 0 failed）、`node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit`（无类型错误）。
- 产物齐备且已入提交：`src/animations/trigger.ts`（T1 / `234e5468`）、`src/animations/engine.ts`（T2 / `11998e39`）、`tests/animation-engine.test.cjs`（T1 / `234e5468` 起，T3 / `35994960` 追加 SC4 断言）。
- 计划验收项逐条对照：T1 的 `planTriggerTree` 四组形状断言与 `splitParLayers` 三段断言（TRG-A..E）✓；T2 的三个调用点（`planTriggerTree(` / `splitParLayers(` / `replaceChildTnLstContent(`）在 `src/animations/engine.ts` 中可查 ✓、`delay="indefinite"` 与三种 `nodeType` 的计数断言 ✓、嵌套内层 par 与组 click 内层 par 同在一个中层 par 的 `<p:childTnLst>` 内 ✓、首个 `auto` 抛错且不返回字符串 ✓、首个 `meantime` 不抛错且输出 `nodeType="clickEffect"` ✓；T3 的 SC4-A..F 六组断言与要求的字面量（`presetClass` / `nodeType="withEffect"` / `nodeType="afterEffect"` / `delay="indefinite"`）均在测试文件中 ✓。
- 工作树卫生：收尾时 `git status --porcelain` 只剩 pre-existing 的无关改动（`demos/node/demo.js`、`.planning/phases/03-xml/03-CONTEXT.md`）与无关未跟踪文件，本计划没有触碰、没有 stage 它们。
- ROADMAP：`03-03-PLAN.md` 勾选为 `[x]`；Phase 3 的 Progress 行由 `roadmap update-plan-progress 03` 按磁盘事实写成 `3/4 | In Progress` —— 4 个计划里只有 3 个带 SUMMARY，阶段未完成，所以状态不是 Complete（计划级完成由那一行 `[x]` 表达）。
- REQUIREMENTS：本计划把 **TRG-01 / TRG-02 / TRG-03** 标为 Complete（`requirements mark-complete`）；**PRM-01** 仍被同阶段的 03-04 承接，保持 Pending。frontmatter 的 `requirements-completed` 记的是本计划覆盖到的需求面，与 REQUIREMENTS.md 的勾选口径两回事。

---
*Phase: 03-xml*
*Completed: 2026-11-17*
