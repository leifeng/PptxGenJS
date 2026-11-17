---
phase: 03-xml
plan: 02
subsystem: animations
tags: [pptx, ooxml, timing, engine, multi-effect, grpid, bldp, combo, xml, typescript]

requires:
  - phase: 03-xml
    plan: 01
    provides: buildAnimationTiming(host, elId, config) 的单效果纵切 —— 目标解析（options.id → spid）、六 token 回填、整段 <p:timing> 外壳与 <p:bldLst> 骨架；AnimationHost / AnimationBuildResult 两个类型与 slide.genXmlAnimation / getAnimationWarnings 通道
  - phase: 02-animation-template-library
    provides: 168 条占位符化模板（__ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DUR__ / __DELAY__）+ resolveEffect / getTemplateByPresetKey 注册表查询面

provides:
  - src/animations/engine.ts —— 引擎拆成三步：prepareEffects（只解析不产出）/ renderEffectSegments（渲染各段 par）/ renderTimingEnvelope（拼外壳与 <p:bldLst>），并导出 PreparedEffect 与 IdCounter 两个类型
  - GEN-04 不变量 —— 同一次调用内全部 <p:cTn>@id 由一个调用内部计数器顺序分配（tmRoot=1、mainSeq=2 固定、效果 id 从 3 起），两两不同且不跨调用续接
  - GEN-05 不变量 —— grpId 按效果从 0 起递增互不重复，每个效果在 <p:bldLst> 里恰好一条 <p:bldP spid grpId animBg="1"/>；模板没有 __GRPID__ 时不注入属性，但 bldP 照写
  - D3-19 / D3-23 —— combo 效果按 presetKey 顺序展开成两段平级 par，两段共用同一个 grpId 与一条 <p:bldP>
  - D3-08 —— 引擎只提供「一次收全部」一个入口，不导出任何 append / 增量构建器
  - tests/animation-engine.test.cjs —— 追加 62 条断言（SC1 数组分支 26 条、SC3 多效果不变量 21 条、SC5 combo 展开 15 条），累计 125/125 全绿

affects: [03-03-trigger-nesting, 03-04-params-face, 04-public-animation-api, 05-com-verification]

actuals:
  tokens: 7156
  tasks: 3
  commits: 3

plan_head_before: 9375646c5f4622f677b8686cf116d8933f23e445
plan_head_after: 1de6f90341ef5d04477784a4006400524e19e9e4

tech-stack:
  added: []
  patterns:
    - 引擎拆成「解析 → 渲染 → 拼装」三步：prepareEffects 只把配置解析成 PreparedEffect[]（不产 XML），renderEffectSegments 才按效果顺序取号渲染，renderTimingEnvelope 负责外壳与 <p:bldLst>
    - id 计数器收敛成调用内部对象 IdCounter（{ next: 3 }），随参数传给渲染函数；不做模块级缓存、不跨调用续接
    - grpId 在解析阶段按效果下标分配（0、1、2…），与渲染解耦；<p:bldP> 按效果计数，不按 par 段计数
    - GEN-01 的原子性靠「先解析后产出」保证：解析阶段任一效果失败即抛错，不返回半棵 <p:timing>
    - combo 效果按 presetKey 顺序展开成多段平级 par（都在 mainSeq 的 <p:childTnLst> 下），共用同一个 grpId 与一条 <p:bldP>

key-files:
  created: []
  modified:
    - src/animations/engine.ts
    - tests/animation-engine.test.cjs

key-decisions:
  - "D3-08 落地：引擎只有「一次收全」一个入口 —— 配置数组按顺序拼成一棵 <p:timing>，不导出任何 append / 增量构建器；断言里显式检查导出名里没有 append 式函数"
  - "GEN-01 原子性落地为 Pattern A（validate-first-then-produce）：prepareEffects 先把全部效果解析成 PreparedEffect[]，任一效果解析失败整次抛错；解析全部通过后才开始渲染，因此不存在半棵 timing"
  - "D3-06 落地：id 计数器收敛成调用内部的 IdCounter（{ next: 3 }），随参数传给 renderEffectSegments；不跨调用续接 —— 第二次调用 id 从头再来（单测固定）"
  - "取号顺序固定为「效果顺序 → 段顺序 → 模板内 __ID__ 出现顺序」；一个模板消耗几个 id 由它自己 __ID__ 的出现次数决定，不按模板类型猜个数（entr:10:0 消耗 5 个）"
  - "D3-07 / GEN-05 落地：<p:bldP> 按效果计数 —— 每个效果恰好一条，属性顺序固定 spid → grpId → animBg=\"1\"；combo 展开成两段 par 也只有一条"
  - "grpId 在 prepareEffects 阶段按效果下标分配（0 起递增），与渲染解耦；模板里没有 __GRPID__ 的（emph:1:2 / emph:7:2）不注入 grpId 属性，但照样占用一个 grpId 编号并写进 <p:bldLst>"
  - "D3-19 / D3-23 落地：combo 效果按 presetKey 顺序展开成若干段平级 par（顺序与 presetKeys 一致），各段共用同一个 grpId；每段各自连续取 id 号"
  - "D3-17 守住：展开后的每一段 par 都来自模板原文，引擎只做 token 级替换，不重建任何 <p:cTn>"

patterns-established:
  - "断言 XML 结构一律用字符串扫描工具层（countMatches / attrsOf / ctnIds / parDepth / sliceBetween），不引 XML 解析器、不引第三方依赖"
  - "区分两个效果段用 presetClass（entr / exit）而不是 presetID —— entr:10:0 与 exit:10:0 的 presetID 都是 \"10\"，用它定位会命中错段"
  - "定位「带 presetID 的那个 cTn」按 presetID= 所在的那一段找，不用「第一个 cTn」；grpId 断言按段定位后逐段取值，避免被外层 par 命中"
  - "ASSUMPTION 条目用单测固定下来（同一元素两个效果 ⇒ 两条同 spid 不同 grpId 的 <p:bldP>），把未验证口径变成可回归的事实"

requirements-completed: [GEN-01, GEN-04, GEN-05]

coverage:
  - id: D1
    description: "配置传数组时引擎一次收下全部效果，按配置顺序拼成同一棵 <p:timing>：第 N 个效果的 par 出现在第 N-1 个之后（fadeIn 的 presetClass=\"entr\" 段起始下标 < fadeOut 的 presetClass=\"exit\" 段起始下标）；返回值以 <p:timing> 开头、</p:timing> 结尾"
    requirement: GEN-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（03-02 / SC1 数组分支断言组：26 条）"
        status: pass
    human_judgment: false
  - id: D2
    description: "GEN-01 的原子性：数组里放一个未知效果名 noSuchEffect 时整次调用抛错，且没有返回任何 XML；解析阶段（prepareEffects）就抛，不在渲染中途失败"
    requirement: GEN-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（GEN-01 原子性断言：抛错 + xml 为空串 + prepareEffects 阶段即抛）"
        status: pass
    human_judgment: false
  - id: D3
    description: "GEN-04：同一次调用内全部 <p:cTn>@id 由同一个计数器顺序分配、两两不同（tmRoot=1、mainSeq=2 固定、效果 id 从 3 起连续）；计数器不跨调用续接，第二次调用 id 从头再来"
    requirement: GEN-04
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC3 多效果断言组：id 唯一 + 1..N 连续 + 二次调用重置）"
        status: pass
    human_judgment: false
  - id: D4
    description: "GEN-05：grpId 按效果从 0 起递增互不重复；每个效果在 <p:bldLst> 里恰好一条 <p:bldP spid grpId animBg=\"1\"/>，属性顺序固定 spid → grpId → animBg，<p:bldLst> 紧跟 </p:tnLst>；模板没有 __GRPID__ 的（emph:1:2）不注入 grpId 属性，但 bldLst 里仍有它那条 bldP"
    requirement: GEN-05
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC3 多效果断言组：grpId 递增 + bldP 一一对应 + emph:1:2 无 grpId 属性）"
        status: pass
    human_judgment: false
  - id: D5
    description: "D3-19 / D3-23：combo 效果 backInDown（entr:2:7 + entr:54:0）展开成两段平级 par（深度 1 的 par 恰 2 个，顺序与 presetKeys 一致），两段内层 cTn 的 grpId 都是 \"0\"、外层与中层 cTn 无 grpId；bldLst 里该效果只有一条 <p:bldP spid=\"2\" grpId=\"0\" animBg=\"1\"/>；降级警告经 slide.getAnimationWarnings() 可取到且点名 backInDown"
    requirement: GEN-05
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC5 combo 断言组：15 条）"
        status: pass
    human_judgment: false
  - id: D6
    description: "生成出来的 <p:timing> 能被真实 PowerPoint 接受，并按 clickEffect 的语义播放；同一元素多效果时多条同 spid 不同 grpId 的 <p:bldP> 是否被 MS-OE376 接受"
    verification: []
    human_judgment: true
    rationale: "仓内没有 COM 环境；本计划只能断言 XML 形状与不变量，实际播放与文件可打开性属 Phase 5 的 COM 实测出口"

duration: 15min
completed: 2026-11-17
status: complete
---

# Phase 3 Plan 02: XML 拼接引擎与触发时序 — 多效果一次收全与 combo 展开 Summary

**把「一条 click 效果」加厚成「一组效果」：配置数组一次收下、按顺序拼成一棵完整 `<p:timing>`；`<p:cTn>` id 由同一个计数器分配、grpId 页内唯一、`<p:bldLst>` 里恰好一条 `<p:bldP>` 与之对应；combo 展开成两段 par 但共用一个 grpId 与一条 `<p:bldP>`**

## Performance

- **Duration:** 15 min
- **Started:** 2026-11-17T17:39:30+08:00
- **Completed:** 2026-11-17T17:54:00+08:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- **引擎拆成三步**：`src/animations/engine.ts` 从「一个 `buildAnimationTiming` 里从头做到尾」拆成 `prepareEffects` / `renderEffectSegments` / `renderTimingEnvelope` 三个导出函数 + 两个导出类型 `PreparedEffect` / `IdCounter`。`prepareEffects` 只做「配置 → PreparedEffect[]」的解析（目标解析、效果名 / presetKey 二选一、模板解析、duration / delay / trigger 归一），**不拼任何 XML**；`renderEffectSegments` 才按效果顺序渲染各段 par；`renderTimingEnvelope` 拼外壳与 `<p:bldLst>`。`buildAnimationTiming` 的形状不变，只是改成三步串联。
- **GEN-01 一次收全（D3-08）**：配置数组按顺序拼成一棵 `<p:timing>`，第 N 个效果的 par 出现在第 N-1 个之后；引擎**不导出任何 append / 增量构建器**（断言里显式检查导出名里没有 append 式函数）。原子性按 Pattern A 落地：解析阶段任一效果失败即抛错，不返回半棵 timing（未知效果名 `noSuchEffect` → 整次抛错，XML 为空串）。
- **GEN-04 id 唯一（D3-06）**：计数器收敛成调用内部对象 `IdCounter`（`{ next: 3 }`），随参数传给渲染函数；取号顺序固定为「效果顺序 → 段顺序 → 模板内 `__ID__` 出现顺序」，一个模板消耗几个 id 由它自己 `__ID__` 的出现次数决定（`entr:10:0` 消耗 5 个）。计数器不做模块级缓存、不跨调用续接 —— 第二次调用 id 从头再来。
- **GEN-05 grpId ↔ bldP 一一对应（D3-07）**：grpId 在解析阶段按效果下标分配（0、1、2…），`<p:bldP>` 在拼装阶段按**效果**计数，每个效果恰好一条，属性顺序固定 `spid → grpId → animBg="1"`，`<p:bldLst>` 紧跟 `</p:tnLst>`。模板里没有 `__GRPID__` 的（`emph:1:2`）不注入 grpId 属性，但照样占用一个 grpId 编号并写进 `<p:bldLst>`。
- **D3-19 / D3-23 combo 展开**：combo 效果（`backInDown` → `entr:2:7` + `entr:54:0`）按 presetKey 顺序展开成两段平级 par（都在 mainSeq 的 `<p:childTnLst>` 下），两段共用同一个 grpId（`"0"`），各段各自连续取 id 号，`<p:bldLst>` 里该效果**只有一条** `<p:bldP spid="2" grpId="0" animBg="1"/>`；降级警告经 `slide.getAnimationWarnings()` 可取到并点名 `backInDown`。
- **断言从 63 条涨到 125 条**：新增 62 条（SC1 数组分支 26 条、SC3 多效果不变量 21 条、SC5 combo 展开 15 条），全部落在 `tests/animation-engine.test.cjs`，不新增测试文件、不引第三方依赖。

## Task Commits

Each task was committed atomically:

1. **Task 1: 引擎拆成「先解析后产出」，数组配置按顺序拼成一棵 timing** - `b947787d` (feat)
2. **Task 2: 锁定多效果的 id 唯一、grpId 递增与 bldP 一一对应** - `d93b7e11` (test)
3. **Task 3: 锁定 combo 展开成两段平级 par，共用一个 grpId 与一条 bldP** - `1de6f903` (test)

**Plan metadata:** （本文件与 STATE / ROADMAP / REQUIREMENTS 的收尾提交）

## Files Created/Modified

- `src/animations/engine.ts` - 引擎三步拆分：新增 `prepareEffects` / `renderEffectSegments` / `renderTimingEnvelope` 三个导出函数、`PreparedEffect` / `IdCounter` 两个导出类型与内部 `renderBuildParagraph`；`buildAnimationTiming` 改为三步串联；文件头注释补 D3-08 / D3-19 / D3-23 条目、「三步分工」「三条不变式（GEN-04 / GEN-05）」与「GEN-01 先校验后产出」三段
- `tests/animation-engine.test.cjs` - 追加 62 条断言：SC1 数组分支（26 条）、SC3 多效果不变量（21 条）、SC5 combo 展开（15 条）

> 本计划没有新增文件、没有改 `src/slide.ts` / `src/animations/trigger.ts` / `src/animations/registry.ts` / `types/index.d.ts` —— 公开面（`slide.genXmlAnimation` / `getAnimationWarnings`）在 03-01 已就位，本计划只把引擎内部结构与不变量补齐。

## Verification

| 命令 | 结果 |
|------|------|
| `node tests/animation-engine.test.cjs` | ALL PASS: **125/125** checks passed（退出码 0） |
| `node tests/run-all.cjs` | **7 files / 0 failed**（退出码 0） |
| `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` | 退出码 0（无类型错误） |
| `node tests/animation-templates.test.cjs` | ALL ANIMATION TEMPLATE TESTS PASS（退出码 0） |
| `node tests/animation-registry.test.cjs` | ALL PASS: 1555/1555（退出码 0） |

> 类型闸门的命令形态见「Issues Encountered」：`npx tsc --noEmit` 在本机会 OOM（exit 134），改用同一个编译器的直接调用形式后退出码 0 —— 与 03-01 记录的同一现象一致，不是类型错误。

## Threats Implemented

本计划承接 03-VALIDATION.md 预登记的 STRIDE 威胁（编号与含义在 Phase 3 内固定，未改写）：

| Threat ID | 处置 | 本计划里的落点 |
|-----------|------|----------------|
| T-03-03 | Mitigate | 全部 `<p:cTn>@id` 由同一个调用内部计数器（`IdCounter`，`{ next: 3 }`）顺序分配；tmRoot=1、mainSeq=2 固定占号，效果 id 从 3 起；单测断言 id 两两不同、1..N 连续、且第二次调用从头再来 |
| T-03-04 | Mitigate | grpId 按效果从 0 起递增互不重复；`<p:bldP>` 按效果计数、每效果恰好一条，属性顺序固定 spid → grpId → animBg；grpId ↔ bldP 的对应关系双向断言 |
| T-03-10 | Mitigate | combo 效果按 presetKey 顺序展开成多段平级 par，两段共用同一个 grpId、`<p:bldLst>` 里只有一条 `<p:bldP>` —— 不会因为多段而多出一条 bldP |
| T-03-14 | Mitigate | 计数器是调用内部对象、随参数传给渲染函数，不做模块级缓存、不跨调用续接；单测固定「第二次调用 id 从头再来」 |

## Decisions Made

- **D3-05**：返回整段 `<p:timing>`（含 tmRoot / mainSeq 骨架、`<p:tnLst>`、`<p:bldLst>`），不是片段 —— 沿用 03-01，本计划不变。
- **D3-06**：id 分配在每次调用内部完成 —— tmRoot=1、mainSeq=2 固定，效果 cTn@id 从 3 起；grpId 从 0 起；**计数器不跨调用续接**。
- **D3-07**：`<p:bldLst>` 每效果一条 `<p:bldP spid grpId animBg="1"/>`，接在 `</p:tnLst>` 之后。
- **D3-08**：引擎只提供「一次收全部」一个入口，**不提供 append / 增量构建器**；需要多效果就在同一个数组里一次给全。
- **D3-17**：多效果拼装仍然只做 token 级替换，绝不重建 `<p:cTn>`；展开后的每一段 par 都来自模板原文。
- **D3-19 / D3-23**：combo 效果按 presetKey 顺序展开成两段 par，两段共用同一个 grpId，`<p:bldLst>` 里只有一条 `<p:bldP>`。

### 本计划做出的口径决定

1. **解析与渲染彻底分离**：`prepareEffects` 只产出 `PreparedEffect[]`（含 `index` / `presetKeys` / `templates` / `grpId` / `trigger` / `spid` / `delay` / `duration` / `warnings` / `params` / `easing`），`renderEffectSegments` 只把 `PreparedEffect[]` 变成字符串段数组，`renderTimingEnvelope` 只负责外壳。三个函数各自可单测，`buildAnimationTiming` 只是三步串联。
2. **计数器是参数，不是模块级状态**：`renderEffectSegments(prepared, counter: IdCounter = { next: 3 })` 显式收下计数器，默认值也只在函数内部存在 —— 从结构上杜绝「跨调用续接」与「模块级缓存」两种写法。
3. **grpId 在解析阶段分配、在拼装阶段使用**：grpId 属于效果的身份（一个效果一个 grpId），不是渲染细节；`<p:bldP>` 由 `renderTimingEnvelope` 依效果数合成，与 par 段数无关 —— combo 展开成两段仍然只有一条。
4. **combo 的两段是兄弟，不是嵌套**：两段 par 平级挂在 mainSeq 的 `<p:childTnLst>` 下，顺序与 `presetKeys` 一致（`entr:2:7` 在前、`entr:54:0` 在后）；各段各自连续取 id 号（`entr:2:7` 用掉 3–8、`entr:54:0` 用掉 9–17）。
5. **模板没有 `__GRPID__` 就不注入属性**：效果照样占用一个 grpId 编号、`<p:bldLst>` 里照样有它那条 `<p:bldP>`，但模板正文里不凭空长出 `grpId` 属性（token 级替换，D3-17）。

### 本计划固定的 ASSUMPTION（未验证，随本计划带过）

- **同一元素被多个效果动画时的 `<p:bldP>` 唯一性**：按 D3-07「每效果一条 `<p:bldP>`」，同一元素两个效果会产出两条**同 spid、不同 grpId** 的 `<p:bldP>`；MS-OE376 的 bldP 唯一性按 (spid, build) 判定。本计划按 D3-07 实现，并**用单测把这条口径固定下来**（两效果 ⇒ 两条同 spid 不同 grpId 的 `<p:bldP>`），兼容性留到 Phase 5 的 COM 实测复核。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 引擎的功能面在 03-01 已部分就位，本计划的实际增量是「结构拆分 + 不变量断言」**
- **Found during:** Task 1（读 03-01 交出的 `buildAnimationTiming`）
- **Issue:** 03-01 的引擎在**行为上**已经能吃配置数组、已经按效果递增 grpId、已经为每个效果写一条 `<p:bldP>`、已经按 combo 的多 presetKey 渲染多段 par —— 也就是说 T3 描述的部分能力在 03-01 就存在。若照字面「实现一遍」，要么重写一遍（违反「不要从头重写」的接缝约束），要么什么都不做（计划形式落空）。
- **Fix:** 把本计划的增量明确定义为两件可验证的事：① 把单效果流程**拆成三个固定名字的导出函数**（`prepareEffects` / `renderEffectSegments` / `renderTimingEnvelope`）+ 两个导出类型（`PreparedEffect` / `IdCounter`），让「解析在前、产出在后」成为结构上的事实而不是约定；② 用 62 条断言把 GEN-01 / GEN-04 / GEN-05 的不变量逐条钉死。03-01 已有的行为在拆分后逐条保持不变（63 条旧断言全程绿）。
- **Files modified:** `src/animations/engine.ts`, `tests/animation-engine.test.cjs`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 125/125；`node tests/run-all.cjs` → 7 files / 0 failed；`tsc --noEmit` → 退出码 0
- **Committed in:** `b947787d`（T1 结构拆分）、`d93b7e11`（T2 不变量断言）、`1de6f903`（T3 combo 断言）

**2. [Rule 2 - Missing Critical] `emph:1:2` 只能用 presetKey 入口触达**
- **Found during:** Task 2（写「模板没有 `__GRPID__` 时不注入属性」的断言）
- **Issue:** 计划要求用 `emph:1:2` / `emph:7:2` 验证「不注入 grpId 属性」。但注册表里**没有任何效果名映射到这两条模板**（`resolveEffect` 命中不到），只能走 `presetKey` 入口；而 presetKey 入口的端到端断言按 03-01 的口径属 03-04。
- **Fix:** 按计划允许的退路（"若找不到命中 emph:1:2 的效果名则改用 presetKey 入口"）改用 `presetKey: 'emph:1:2'` 入口断言：渲染后的 `<p:tnLst>` 内**不出现任何 grpId 属性**，而 `<p:bldLst>` 里仍有它那条 `<p:bldP>`（且只有一条）。效果名入口与 presetKey 入口的逐字节一致性断言仍归 03-04，注释里已点名。
- **Files modified:** `tests/animation-engine.test.cjs`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 125/125
- **Committed in:** `d93b7e11` (part of task commit)

**3. [Rule 1 - Bug] 区分两个效果段必须用 `presetClass` 而不是 `presetID`**
- **Found during:** Task 1（写数组顺序断言）
- **Issue:** 计划点名的坑真实存在：`entr:10:0` 与 `exit:10:0` 的 `presetID` 都是 `"10"`，用 `presetID=` 定位会命中错段，顺序断言会假绿。
- **Fix:** 断言改用 `presetClass`（`entr` / `exit`）定位两段并比较起始下标；grpId 断言同理 —— 按「带 `presetID=` 的那一段」定位内层 cTn，不用「第一个 cTn」（外层 cTn 在最前面）。三处定位规则都写进了测试注释。
- **Files modified:** `tests/animation-engine.test.cjs`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 125/125
- **Committed in:** `b947787d`（T1）、`d93b7e11`（T2）、`1de6f903`（T3）

---

**Total deviations:** 3 auto-fixed (2 bug, 1 missing-critical)
**Impact on plan:** 三处都只影响「怎么验证」与「怎么组织代码」，没有扩大产品范围：`src/animations/engine.ts` 的对外形状（`buildAnimationTiming` / `AnimationBuildResult`）与 `slide.genXmlAnimation` / `getAnimationWarnings` 通道保持不变；触发嵌套（D3-09 / D3-11 / D3-12）与参数面（D3-13 / D3-15 / D3-18 / D3-20）仍留给 03-03 / 03-04。

## Deferred to later plans

**明确不在本计划范围内**（本计划只补不变量与结构，不提前实现）：

- **03-03（Wave 2）** —— 触发嵌套：D3-09（with / after 只保留带 `presetID=` 的最内层行为 par）、D3-11（向上找到最近的 click 组拥有者）、D3-12（页内首个 `afterEffect` 抛错、首个 `meantime` 按 click 渲染）。本计划只实现 **click 行**：`NODE_TYPE_BY_TRIGGER` 的三个值已就位，`meantime` / `auto` 目前仍作为顶层 `<p:par>` 渲染，嵌套树（`planTriggerTree` / `splitParLayers`）未做。
- **03-04（Wave 3）** —— 参数面：`easing` / `fill` 的校验与渲染（fill 按 §2.6 推导并对 `presetID=` 那个 cTn 定点覆写，D3-13）、`params` 白名单、`type` 家族一致性（D3-18）、效果名入口与 presetKey 入口的逐字节一致性断言（D3-20）。
- **Phase 4** —— 写盘注入（把 `<p:timing>` 放进 `slideX.xml`）、公开的 `slide.addAnimation`（D-16）。
- **Phase 5** —— COM 实测：真实 PowerPoint 是否接受这份 XML、`clickEffect` 是否按预期播放、同一元素多效果时多条同 spid 不同 grpId 的 `<p:bldP>` 的兼容性复核（本计划固定的 ASSUMPTION 在那里结账）。
- **仓库级** —— `src/*.ts` 的行尾统一策略（无 `.gitattributes`，EOL 混用）仍属 WR-01 的仓库级决策，本计划只保证自己的改动不引入新的行尾噪声。

## Issues Encountered

- **`npx tsc --noEmit` 在本机 OOM（exit 134）**：与 03-01 记录的现象完全一致 —— `npx` 拉起的多个 node 子进程各吃到受限的默认堆。改用 `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` 退出码 0。类型闸门因此沿用直接调用形式。
- **读取工具的回显会多一层转义**：文件读取工具把单个反斜杠显示成 `\\`（显示层转义，实际文件里是单反斜杠）。因此编辑 `src/animations/engine.ts` / `tests/animation-engine.test.cjs` 时，匹配串优先选不含反斜杠的写法（`<p:cTn [^>]*>`、`<p:bldP `），避免误匹配。
- **`gsd_run` 不在 PATH**：收尾用的 GSD 工具本体在 `C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs`，用 `node <该文件> query <verb>` 直接调用，语义与 `gsd_run query` 一致。

## Known Stubs

无。计划里刻意留空的部分（触发嵌套、参数面）已在「Deferred to later plans」逐条点名并归属到具体计划，不是静默留白。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **03-03 可以直接开工**：本计划把「多效果平级拼接」这条地基垫实了 —— 每个效果自成一棵三层 par 骨架、grpId 身份明确、`<p:bldP>` 与效果一一对应。03-03 的触发嵌套要做的只是把 `meantime` / `auto` 的效果从「顶层平级 par」搬到「触发源 click 效果中层 par 的 `<p:childTnLst>`」，切分规则「只保留带 `presetID=` 的最内层行为 par」所需的定位方式在本计划已有现成断言（按 `presetID=` 所在段定位，不用「第一个 cTn」）。
- **03-04 可以直接开工**：`PreparedEffect` 已经把 `duration` / `delay` / `trigger` / `params` / `easing` 收齐，参数面要改的是「校验 + 渲染」两件事，不必再动结构；`fill` 的定点覆写位置（`presetID=` 那个 cTn）也已由本计划的定位规则钉住。
- **Phase 4 的接缝已通**：`slide.genXmlAnimation(elId, config)` 返回的整段 `<p:timing>` 现在支持多效果数组，Phase 4 只需在写盘层调用它一次并把结果注进 `slideX.xml`（D3-08）。

## Self-Check: PASSED

- 三个任务提交都是当前 HEAD 的祖先：`b947787d`、`d93b7e11`、`1de6f903`；`git rev-list --count 9375646c..1de6f903` = 3，与 frontmatter 的 `actuals.commits` 一致。
- 计划头账本核对：`plan_head_before` = `9375646c5f4622f677b8686cf116d8933f23e445`，`plan_head_after` = `1de6f90341ef5d04477784a4006400524e19e9e4`（= 收尾时的 HEAD）。
- 验证命令在收尾时重跑，退出码均为 0：`node tests/animation-engine.test.cjs`（ALL PASS: 125/125 checks passed）、`node tests/run-all.cjs`（7 files / 0 failed）、`node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit`（无类型错误）、`node tests/animation-templates.test.cjs`（PASS）、`node tests/animation-registry.test.cjs`（ALL PASS: 1555/1555）。
- 产物齐备且已入提交：`src/animations/engine.ts`（T1 / `b947787d`）、`tests/animation-engine.test.cjs`（T1 / `b947787d` 起，T2 / `d93b7e11`、T3 / `1de6f903` 追加断言）。
- 工作树卫生：收尾时 `git status --porcelain` 只剩 pre-existing 的无关改动（`demos/node/demo.js`、`.planning/phases/03-xml/03-CONTEXT.md`）与无关未跟踪文件，本计划没有触碰、没有 stage 它们。
- ROADMAP：`03-02-PLAN.md` 勾选为 `[x]`；Phase 3 的 Progress 行由 `roadmap update-plan-progress 03` 按磁盘事实写成 `2/4 | In Progress` —— 4 个计划里只有 2 个带 SUMMARY，阶段未完成，所以状态不是 Complete（计划级完成由那一行 `[x]` 表达）。
- REQUIREMENTS：本计划把 **GEN-01 / GEN-04 / GEN-05** 标为 Complete（`requirements mark-complete`）；**TRG-01 / TRG-03** 仍被同阶段的 03-03 承接，保持 Pending。frontmatter 的 `requirements-completed` 记的是本计划覆盖到的需求面，与 REQUIREMENTS.md 的勾选口径两回事。

---
*Phase: 03-xml*
*Completed: 2026-11-17*
