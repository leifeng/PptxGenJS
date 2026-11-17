---
phase: 03-xml
plan: 04
subsystem: animations
tags: [pptx, ooxml, timing, params, validation, duration, delay, easing, fill, presetKey, whitelist, escape, typescript]

requires:
  - phase: 03-xml
    plan: 01
    provides: buildAnimationTiming(host, elId, config) 的单效果纵切与六 token 回填（__ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DUR__ / __DELAY__）、整段 <p:timing> 外壳、escapeTemplateValue() 的转义通道
  - phase: 03-xml
    plan: 02
    provides: 引擎三步拆分（prepareEffects / renderEffectSegments / renderTimingEnvelope）、IdCounter、PreparedEffect、grpId 与 <p:bldP> 一一对应
  - phase: 03-xml
    plan: 03
    provides: planTriggerTree 触发树、splitParLayers 三层切分、PreparedEffect 的 node / nested / rawTrigger；触发结构与 id 取号顺序的地基
  - phase: 02-animation-template-library
    provides: 168 条三层 par 骨架模板与 117 条效果名 ↔ presetKey ↔ 模板映射；registry.ts 的 paramsRules 与 resolveEffect 校验面

provides:
  - src/animations/engine.ts —— 新增导出 validateAnimationConfig(config, resolved)：duration / delay / type / easing / params 五项一次校验完，错误统一走 ERROR: genXmlAnimation() error: 前缀；新增导出 TYPE_TO_PRESET_CLASS 与 PRESET_CLASS_TO_TYPE（家族映射的唯一一份）
  - src/animations/engine.ts —— 新增导出 deriveFillForEffect(family, explicit) 与 rewriteInnerFill(xmlSegment, fill)：fill 按 D3-13 推导（显式优先，否则 out/path ⇒ hold、in/attention ⇒ remove），并只改「带 presetID= 的那个 cTn 开始标签」里的 fill 取值
  - src/animations/registry.ts —— 新增导出 listParamsKeysForPresetKey(presetKey) 与 validateParamsForPresetKey(presetKey, params)：presetKey 入口的 params 白名单与取值校验，由注册表承接，引擎不另抄键清单
  - PRM-01 —— duration / delay / type / easing / fill / params 的校验与渲染全部落地（trigger 已由 03-03 落地），参数面闭合
  - D3-13 —— fill 按家族推导并在带 presetID 的 cTn 上定点覆写（子节点的 fill="hold" 保留，模板没有 fill 属性时不注入）
  - D3-16 —— duration 必填，错误消息给出该模板的默认时长建议（如「duration 必填；fadeIn 默认可用 500ms。」）
  - D3-18 —— type 与家族一致：presetKey 入口由引擎比对 presetClass 推出的家族，不符即抛错
  - D3-20 —— 效果名入口与 presetKey 入口行为一致：同一效果两入口产出的 XML 逐字符相同
  - tests/animation-engine.test.cjs —— 追加 35 条 PRM-01 断言（duration / delay / type / easing / params / 双入口 / 未知顶层键 / 模板缺省占位符），累计 222/222 全绿
  - tests/animation-registry.test.cjs —— 家族映射改为从引擎 import，新增 9 条 presetKey 参数面断言，累计 1564/1564 全绿

affects: [04-public-animation-api, 05-com-verification, phase-3-verification]

actuals:
  tokens: 11059
  tasks: 3
  commits: 3

plan_head_before: 9438c3354b78e62801b58dafba52c57a73347f87
plan_head_after: f51cd3bebaea16aaa6e24887c1eb014885f5253f

tech-stack:
  added: []
  patterns:
    - 校验与渲染分工：校验集中在 validateAnimationConfig（引擎契约前缀），取值形状规则留在注册表（resolveEffect / validateParamsForPresetKey），引擎不复制键清单
    - 参数白名单可达性由注册表提供：presetKey 入口的可用键集合由「命中该 presetKey 的效果名的 paramsRules 之并集」推导，引擎只调 listParamsKeysForPresetKey / validateParamsForPresetKey
    - 家族映射只存一份：TYPE_TO_PRESET_CLASS / PRESET_CLASS_TO_TYPE 从 engine.ts 导出，测试与引擎共用，presetKey 入口的家族由 presetClass 反推
    - 定点覆写不重建节点：fill 只改带 presetID= 的那个 cTn 开始标签里的属性值，标签之后的内容一个字符都不动
    - 未知顶层键一律容忍：不报错、不透传，只在配置面上被忽略

key-files:
  created: []
  modified:
    - src/animations/engine.ts
    - src/animations/registry.ts
    - src/animations/index.ts
    - tests/animation-engine.test.cjs
    - tests/animation-registry.test.cjs

key-decisions:
  - "D3-13 落地：fill 的最终取值 = 显式 config.fill 优先，否则按家族推导（out / path ⇒ hold，in / attention ⇒ remove）；渲染时对带 presetID= 的那个 cTn 的开始标签做定点覆写，不重建 cTn、不动子节点的 fill=\"hold\"、模板没有 fill 属性时不注入"
  - "D3-16 落地：duration 必填且必须是 ≥ 1 的整数毫秒值；缺失时错误消息给出该模板的默认时长建议（duration 必填；fadeIn 默认可用 500ms。），不静默套用默认值"
  - "D3-14 守住：delay 只落最内层行为 par 自己的 <p:cond>，中层 par 的 cond 固定 0；delay 同样必须是 ≥ 0 的整数毫秒值"
  - "D3-15 守住：easing / params 只参与校验，不进 <p:timing>、不回显取值；合法值只做透传，XML 里不出现 easing 字样"
  - "D3-18 落地：type 与家族一致 —— 效果名入口由注册表 resolveEffect 校验，presetKey 入口由引擎用 PRESET_CLASS_TO_TYPE[presetClass] 比对，不符时抛「type 与 presetKey 的家族不符」"
  - "D3-20 落地：效果名入口与 presetKey 入口走同一条校验与渲染路径，同一效果的 XML 逐字符相同（断言固定）"
  - "家族映射只有一份：TYPE_TO_PRESET_CLASS / PRESET_CLASS_TO_TYPE 定义在 engine.ts，tests/animation-registry.test.cjs 删掉本地定义表改为 import，避免两处各写一份走样"
  - "presetKey 入口的 params 白名单由注册表推导：命中该 presetKey 的效果名的 paramsRules 之并集（无效果名命中时退回 D20_PARAMS_RULES 全库键之并集），引擎不另抄键清单"
  - "错误契约统一成引擎前缀：presetKey 入口的 params 校验失败时，报错前缀换成 ERROR: genXmlAnimation() error:，但注册表的原因文本逐字保留 —— 两个入口对调用方呈现同一个契约前缀，既有断言不被打破"
  - "未知顶层键（id / groupId / extensions / originalEffect 等）一律容忍：不报错、不透传进 XML"

patterns-established:
  - "断言模板无关：不写死 cTn 的 id 号段 —— 靠「带 presetID= 的那一层」与「层数」定位（parOwnLayers 自带局部扫描器），换模板不改断言"
  - "delay 的落点靠「每一层 par 自己 cTn 之后的第一个 <p:cond>」判定，不靠绝对下标 —— 这样中层固定 0、内层拿到 delay 两条规则能被同一组断言同时钉住"
  - "校验分层：形状与区间规则只在注册表实现一份（validateParamsCore），引擎与注册表共用；效果名入口的文案保持逐字不变，presetKey 入口另起一套文案并列出可用键"

requirements-completed: [PRM-01]

coverage:
  - id: D1
    description: "参数校验层：duration / delay / type / easing / params 五项一次校验完 —— duration 必填且 ≥ 1 的整数（缺失报错带默认时长 500）、delay ≥ 0 的整数、type 与家族一致、easing 限五个合法值、params 值必须是字符串；错误统一走 ERROR: genXmlAnimation() error: 前缀"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（PRM-01 duration / delay / type / easing / params 断言组）"
        status: pass
    human_judgment: false
  - id: D2
    description: "presetKey 入口的 params 白名单：listParamsKeysForPresetKey 列出该 presetKey 可用的键（entr:3:10 ⇒ --ppt-reveal-pos / --ppt-slat；entr:10:0 ⇒ 空集），validateParamsForPresetKey 复用取值形状与区间规则并在键不合法时列出可用键"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-registry.test.cjs（第 6 节「presetKey 入口的参数面」断言组）"
        status: pass
    human_judgment: false
  - id: D3
    description: "D3-13：fill 按家族推导（显式优先；out / path ⇒ hold，in / attention ⇒ remove）并只改带 presetID= 的那个 cTn 开始标签里的 fill 取值 —— 子节点的 fill=\"hold\" 保留、模板没有 fill 属性时不注入、找不到带 presetID 的节点时报错"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC1 带 presetID 的 cTn 断言，fill=\"remove\"）+ 仓外探针 fill-check.cjs（显式 hold / presetKey 入口 / emph 家族 / 子节点保留 四种情形）"
        status: pass
    human_judgment: false
  - id: D4
    description: "D3-20：效果名入口与 presetKey 入口行为一致 —— {effect:'fadeIn',duration:500} 与 {presetKey:'entr:10:0',duration:500} 产出的 XML 逐字符相同；未知 presetKey 报错并列出全部可用 presetKey"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（PRM-01「两个入口逐字符相同」与「未知 presetKey 列出可用 presetKey」断言）"
        status: pass
    human_judgment: false
  - id: D5
    description: "未知顶层键（originalEffect / groupId 等）被容忍：不抛错，且不进 XML"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（PRM-01「未知顶层键不抛错 / 不进 XML」断言）"
        status: pass
    human_judgment: false
  - id: D6
    description: "模板缺省占位符不注入：模板没有 grpId 时内层段不带 grpId 且 <p:bldLst> 里仍有且仅有一条 <p:bldP>；模板没有 dur 占位符时内层段不带 dur"
    requirement: PRM-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（PRM-01 emph:1:2 的 grpId 断言 + entr:11:0 的 dur 断言）"
        status: pass
    human_judgment: false
  - id: D7
    description: "生成的 <p:timing> 能被真实 PowerPoint 接受并按预期播放，且 fill 的取值与真实产物一致（样本 52/52 入场用 fill=\"hold\"，与 D3-13 的推导相反）"
    verification: []
    human_judgment: true
    rationale: "仓内没有 COM 环境；本计划只能断言 XML 形状与不变量。fill 推导与真实产物的相反口径属计划已登记的 ASSUMPTION，必须在 Phase 5 的 COM 实测里结账"

duration: 23min
completed: 2026-11-17
status: complete
---

# Phase 3 Plan 04: XML 拼接引擎与触发时序 — 参数面与触发时序 Summary

**把「能拼出来」加厚成「参数面全部受控」：`duration` / `delay` / `type` / `easing` / `params` 五项一次校验完（缺 `duration` 直接报错并给出该模板的默认时长建议），`fill` 按 D3-13 推导并只改带 `presetID=` 那个 cTn 的开始标签；效果名入口与 presetKey 入口产出的 XML 逐字符相同**

## Performance

- **Duration:** 23 min
- **Started:** 2026-11-17T18:29:00+08:00
- **Completed:** 2026-11-17T18:52:00+08:00
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- **新增统一校验层 `validateAnimationConfig(config, resolved)`**（`src/animations/engine.ts`）：按 **duration → delay → type → easing → params** 的顺序一次校验完。`duration` 缺失抛 `ERROR: genXmlAnimation() error: duration 必填；fadeIn 默认可用 500ms。`（D3-16：不静默套默认值、消息里带 defaultDuration），非有限值与「不是 ≥ 1 的整数」各有专属文案；`delay` 缺省 0、非负整数；`type` 在 presetKey 入口用 `PRESET_CLASS_TO_TYPE[presetClass]` 比对，不符抛「type 与 presetKey 的家族不符」（D3-18）；`easing` 限 `linear` / `easeIn` / `easeOut` / `easeInOut` / `swing` 五个值，非法时消息把五个合法值列全；`params` 按入口分工 —— 效果名入口委托注册表 `resolveEffect` 内的 `validateParams`，presetKey 入口调注册表新增的 `validateParamsForPresetKey`（引擎不重复校验、也不另抄键清单）。
- **注册表补上 presetKey 入口的参数面**（`src/animations/registry.ts`）：新增 `listParamsKeysForPresetKey(presetKey)` 与 `validateParamsForPresetKey(presetKey, params)`。可用键集合由「命中该 presetKey 的效果名的 `paramsRules` 之并集」推导（无效果名命中时退回 `D20_PARAMS_RULES` 全库键之并集）；取值规则（字符串、非法字符、形状、min/max 区间）由原 `validateParams` 抽出的 `validateParamsCore` 复用 —— **效果名入口的文案逐字未变**（既有 `tests/animation-params.test.cjs` 的关键词断言全绿），presetKey 入口另起一套文案并列出该 presetKey 可用的键。
- **fill 按 D3-13 推导并定点覆写**：新增导出 `deriveFillForEffect(family, explicit)`（显式优先；否则 `out` / `path` ⇒ `hold`，`in` / `attention` ⇒ `remove`）与 `rewriteInnerFill(xmlSegment, fill)`。覆写只落在「带 `presetID=` 的那个 `<p:cTn>` 的**开始标签**」里的 `fill="…"` 取值：标签之后的内容一个字符都不动，子节点的 `fill="hold"` 保留，模板没有 `fill=` 时**不注入**，找不到带 `presetID=` 的行为节点时报 `ERROR: genXmlAnimation() error: 模板片段里找不到带 presetID 的行为节点，无法定位 fill。`（T-03-19）。接线点在 **token 替换之后、`<p:bldLst>` 合成之前**，combo 的两段各自覆写、共用 grpId 与一条 `<p:bldP>`。
- **家族映射只存一份**：新增导出 `TYPE_TO_PRESET_CLASS` 与 `PRESET_CLASS_TO_TYPE`（in↔entr / out↔exit / attention↔emph / path↔path）；`tests/animation-registry.test.cjs` 删掉本地定义表改为 import 引擎这份，两处不再各写一份。presetKey 入口的家族由 `templateMetaFor(presetKey).presetClass` 反推。
- **D3-20 双入口闭合**：效果名入口与 presetKey 入口走同一条校验与渲染路径 —— `{effect:'fadeIn',duration:500}` 与 `{presetKey:'entr:10:0',duration:500}` 产出的 XML **逐字符相同**（单测固定）；未知 presetKey 由 `getTemplateByPresetKey` 报错并列出全部 168 个可用 presetKey。
- **未知顶层键一律容忍**：`{effect:'fadeIn',duration:500,originalEffect:'x',groupId:7}` 不抛错，且 `originalEffect` 不进 XML（SC5 / PRM-04 的前置口径）。
- **断言从 187 条涨到 222 条**：新增 35 条 PRM-01 断言（duration 8 条、delay 2 条、type 3 条、easing 4 条、params 8 条、双入口 4 条、未知顶层键 2 条、模板缺省占位符 3 条），全部落在 `tests/animation-engine.test.cjs`；`tests/animation-registry.test.cjs` 另加 9 条 presetKey 参数面断言（1555 → 1564 条）。断言一律**模板无关**：不写死 cTn 的 id 号段，靠「带 `presetID=` 的那一层」与「层数」定位。

## Task Commits

Each task was committed atomically:

1. **Task 1: 参数校验层与 presetKey 入口的参数白名单** - `185089d4` (feat)
2. **Task 2: fill 按 D3-13 推导并定点覆写内层 cTn** - `322cf7e2` (feat)
3. **Task 3: 补齐 PRM-01 参数面与双入口断言** - `f51cd3be` (test)

**Plan metadata:** （本文件与 STATE / ROADMAP / REQUIREMENTS 的收尾提交）

## Files Created/Modified

- `src/animations/engine.ts` - 新增导出 `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE` / `EASING_VALUES` / `validateAnimationConfig` / `deriveFillForEffect` / `rewriteInnerFill`；`PreparedEffect` 增加 `fill` 字段；`prepareEffects` 在效果解析之后插入统一校验并计算 fill；`renderEffectSegments` 的 owner 段与嵌套段各自做一次 fill 定点覆写；`resolveDuration` / `resolveDelay` 退化成取值器（校验归 `validateAnimationConfig`）
- `src/animations/registry.ts` - 新增导出 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` 与私有 `paramsRulesForPresetKey`；`validateParams` 的核心逻辑抽成 `validateParamsCore`（效果名入口文案逐字保留）
- `src/animations/index.ts` - barrel 追加 registry 的两个新导出与 engine 的 `validateAnimationConfig` / `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE` / `EASING_VALUES` 及 `AnimationFamily` 类型
- `tests/animation-engine.test.cjs` - 追加 35 条 PRM-01 断言（含自带局部 helper `tagAttrs` / `parOwnLayers` / `behaviorLayer` / `condDelay` / `countOccurrences`）；03-01 遗留的那条 `fill="hold"` 断言按 D3-13 改成 `fill="remove"`；汇总行保持在文件最末
- `tests/animation-registry.test.cjs` - 家族映射改为从引擎 import（删掉本地定义表与随之失效的 `core-enums` 装载）；新增第 6 节「presetKey 入口的参数面」9 条断言

> 本计划没有新增文件，没有改 `src/slide.ts` / `src/core-interfaces.ts` / `types/index.d.ts` —— 公开面（`slide.genXmlAnimation` / `getAnimationWarnings`）与 `AnimationConfig` 的形状在 03-01 已就位；本计划只做校验与渲染。

## Verification

| 命令 | 结果 |
|------|------|
| `node tests/animation-engine.test.cjs` | ALL PASS: **222/222** checks passed（退出码 0；03-03 的 187 条 + 本计划新增 35 条） |
| `node tests/animation-registry.test.cjs` | ALL PASS: **1564/1564** checks passed（退出码 0；03-03 的 1555 条 + 本计划新增 9 条） |
| `node tests/animation-params.test.cjs` | ALL PASS: **48/48** checks passed（退出码 0；效果名入口文案逐字未变） |
| `node tests/run-all.cjs` | **7 files / 0 failed**（退出码 0） |
| `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` | 退出码 0（无类型错误） |

> 类型闸门的命令形态见「Issues Encountered」：`npx tsc --noEmit` 在本机会 OOM（exit 134），改用同一个编译器的直接调用形式后退出码 0 —— 与 03-01 / 03-02 / 03-03 记录的同一现象一致，不是类型错误。

## Threats Implemented

本计划承接 03-VALIDATION.md 预登记的 STRIDE 威胁（编号与含义在 Phase 3 内固定，未改写）：

| Threat ID | 处置 | 本计划里的落点 |
|-----------|------|----------------|
| T-03-09 | Mitigate | duration / delay 回填：缺 duration 抛错并给 defaultDuration 建议；duration ≥ 1、delay ≥ 0 且均为有限整数，在 `validateAnimationConfig` 一处拦截（`resolveDuration` / `resolveDelay` 不再有各自的报错分支） |
| T-03-12 | Mitigate | 占位符回填值转义：沿用 03-01 的 `escapeTemplateValue()` 通道，本计划不新增任何未转义的回填路径；调用方取值只出现在转义后的错误消息里 |
| T-03-19 | Mitigate | fill 覆写落点：`rewriteInnerFill` 只改带 `presetID=` 的那个 cTn **开始标签**里的 `fill` 值；子节点的 `fill="hold"`、`nodePh`、`accel`、`decel` 一律保留；模板本就没有 `fill=` 时不注入属性 |
| T-03-20 | Mitigate | presetKey 入口绕过注册表校验：presetKey 入口由引擎补做家族一致性（`PRESET_CLASS_TO_TYPE`）与 params 键 / 值校验（`validateParamsForPresetKey`）；未知 presetKey 由 `getTemplateByPresetKey` 抛错并列出全部可用 presetKey |
| T-03-21 | Mitigate | easing / params 回显：取值只用于校验与透传，**不进 XML**、不进错误消息正文；错误消息只写「哪个键不合法」，不回显其值（单测断言 XML 里既无 `easing` 也无 `easeInOut`） |

## Decisions Made

- **D3-13**：fill 的最终取值 = 显式 `config.fill` 优先，否则按家族推导（`out` / `path` ⇒ `hold`，`in` / `attention` ⇒ `remove`）；渲染时对带 `presetID=` 的 cTn 开始标签做定点覆写。
- **D3-16**：`duration` 必填且必须是 ≥ 1 的整数毫秒值；缺失时消息给出该模板的默认时长建议，不静默套用默认值。
- **D3-14（守住）**：`delay` 只落最内层行为 par 自己的 `<p:cond>`，中层 par 的 cond 固定 0；`delay` 同样必须是 ≥ 0 的整数毫秒值。
- **D3-15（守住）**：`easing` / `params` 只参与校验与透传，不进 `<p:timing>`、不回显取值。
- **D3-18**：`type` 与家族一致 —— 效果名入口由注册表 `resolveEffect` 校验，presetKey 入口由引擎比对 `presetClass` 推出的家族。
- **D3-20**：两个入口走同一条校验与渲染路径，同一效果的 XML 逐字符相同。

### 本计划做出的口径决定

1. **家族映射只存一份**：`TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE` 定义在 `engine.ts` 并从 barrel 导出；`tests/animation-registry.test.cjs` 删掉本地定义表改为 import —— 两处各写一份是迟早走样的隐患。
2. **presetKey 入口的家族从 `presetClass` 反推**：`templateMetaFor(presetKey).presetClass` ⇒ `PRESET_CLASS_TO_TYPE` ⇒ 家族；效果名入口的家族直接取 `getRegistryEntry(effect).type`。两条入口因此共用同一张表。
3. **错误契约前缀统一成引擎的**：`validateParamsForPresetKey` 抛错时前缀是 `ERROR: validateParamsForPresetKey() error:`，引擎侧转成 `ERROR: genXmlAnimation() error: ` 并**原样保留原因文本** —— 两个入口对调用方呈现同一个契约前缀，注册表的文案不被改写，既有断言（`tests/animation-params.test.cjs`）不受影响。
4. **`resolveDuration` / `resolveDelay` 退化成取值器**：校验统一归 `validateAnimationConfig`（它才拿得到 `defaultDuration` 与家族信息），两个旧函数不再各自报错，避免同一件事两处判。
5. **fill 覆写点固定在 token 替换之后、`<p:bldLst>` 合成之前**：这样覆写看到的是**已经替换完占位符的最终片段**，落点（带 `presetID=` 的 cTn）不会因为占位符替换而漂移。
6. **未知顶层键一律容忍**：不报错、不透传，只在配置面上被忽略（`id` / `groupId` / `extensions` / `originalEffect` 等都属这类）。

### 本计划固定的 ASSUMPTION（未验证，随本计划带过）

- **fill 的推导与真实 PowerPoint 产物相反**：样本里 52/52 入场效果用的是 `fill="hold"`，42 条退场用 `fill="remove"`，而 D3-13 的推导是 `in` ⇒ `remove`、`out` ⇒ `hold`。本计划按 D3-13 实现（决策在前、实测在后），差异登记为 **Phase 5 的 COM 实测项** —— 若实测判定相反，改的是 `deriveFillForEffect` 一个函数的分支，不动接线与断言结构。
- **参数面通过校验后能被真实 PowerPoint 接受**：断言只覆盖形状与不变量；`easing` → `accel` / `decel` 的渲染属 Phase 4（PRM-03），本阶段按 D3-15 不进 XML。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] presetKey 入口的 params 校验错误前缀没有规定 —— 统一成引擎契约前缀**
- **Found during:** Task 1（设计 `validateAnimationConfig` 的 params 分支时）
- **Issue:** 计划只说「presetKey 入口调用 registry 新增的两个导出」，没说调用方看到的错误前缀该是注册表的 `ERROR: validateParamsForPresetKey() error:` 还是引擎的 `ERROR: genXmlAnimation() error:`。两个入口对同一类问题给出两种前缀，调用方就没法用一条规则处理。
- **Fix:** 引擎侧剥掉注册表前缀、换上 `ERROR: genXmlAnimation() error: ` 并**原样保留原因文本**（注册表文案一个字没动，效果名入口的既有断言全绿）。注册表自己被直接调用时仍抛自己的前缀。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` → ALL PASS: 222/222；`node tests/animation-params.test.cjs` → ALL PASS: 48/48
- **Committed in:** `185089d4`（T1）

**2. [Rule 1 - Bug] 用脚本按行首过滤整份测试文件的汇总行，误删 6 行打印语句**
- **Found during:** Task 1（整理 `tests/animation-registry.test.cjs` 的新增小节位置）
- **Issue:** 想把「行首 console.log( 且不含 checks passed」的行清掉再插入新小节，结果把同文件里其它 PASS / FAIL 打印语句一并删掉 6 行 —— 断言本身没坏，但输出丢了。
- **Fix:** 立即 `git checkout -- tests/animation-registry.test.cjs` 还原到提交态，改用编辑工具做定点插入（锚点选不含反斜杠的唯一片段），重做该文件的三处改动并逐条跑通。**未把误删版本提交进仓库。**
- **Files modified:** `tests/animation-registry.test.cjs`
- **Verification:** `node tests/animation-registry.test.cjs` → ALL PASS: 1564/1564
- **Committed in:** `185089d4`（T1）

---

**Total deviations:** 2 auto-fixed (1 bug, 1 missing-critical)
**Impact on plan:** 两处都只影响「错误前缀长什么样」与「测试文件怎么编辑」，没有扩大产品范围：`buildAnimationTiming` 的对外形状、`slide.genXmlAnimation` / `getAnimationWarnings` 通道、`AnimationConfig` 公开类型全部不变；`fill` 的推导口径按 D3-13 实现未作调整。

## Deferred to later plans

- **Phase 3 的验证闸门** —— 本计划补齐的 03-VALIDATION.md Wave 3 三行（PRM-01 / D3-13 / D3-20）已由 `tests/animation-engine.test.cjs` 与 `tests/animation-registry.test.cjs` 的断言覆盖，Phase 3 四个计划的静态校验清单可在阶段收口时统一签核。
- **04（公开 API 计划）** —— `slide.addAnimation`（D-16）与写盘注入；`easing` → `accel` / `decel` 的渲染（PRM-03）、`repeatCount` / `autoReverse` 的渲染（PRM-03）也在那里；`src/animations/index.ts` 的 barrel 口径（D-15）统一在 04 处置，本计划只追加了本计划自己新增的符号。
- **Phase 5** —— COM 实测：真实 PowerPoint 是否接受这份参数面产物；**以及 fill 取值与真实产物相反的那条 ASSUMPTION**（样本入场用 `fill="hold"`）；静态校验清单对本计划的断言判据可直接复用。
- **仓库级** —— `src/*.ts` 的行尾统一策略（无 `.gitattributes`，EOL 混用）仍属仓库级决策（WR-01），本计划不引入新的行尾噪声。

## Issues Encountered

- **编辑工具的 `old_string` 带反斜杠时匹配不上**：含 `\n` / `\b` 的匹配串有时匹配失败。安全做法是**选不含反斜杠的唯一锚点**（例如 `process.exit(failures === 0 ? 0 : 1);`），新代码也尽量避免正则反斜杠 —— 本计划的断言 helper 因此全部用 `indexOf` / `slice` 写（`tagAttrs` / `parOwnLayers` / `countOccurrences`）。
- **用脚本整文件改写测试文件很危险**：详见「Deviations」第 2 条 —— 脚本按行首模式过滤会误伤同类行。改测试文件一律用编辑工具定点替换。
- **`parLayers` 辅助函数作用域受限**：`tests/animation-engine.test.cjs` 里既有的 `parLayers` 定义在 `if (slide && engine) {` 块内（块级作用域），后续块用不到。本计划的断言自带一套局部 helper（`parOwnLayers` / `behaviorLayer`），不依赖它。
- **`npx tsc --noEmit` 在本机 OOM（exit 134）**：与 03-01 / 03-02 / 03-03 记录的现象完全一致。改用 `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` 退出码 0。类型闸门沿用直接调用形式。
- **`gsd_run` 不在 PATH**：收尾用的 GSD 工具本体在 `C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs`，用 `node <该文件> query <verb>` 直接调用。

## Known Stubs

无。参数面（duration / delay / type / easing / fill / params）与双入口一致性在本计划内全部落地；`easing` 的 XML 渲染属 Phase 4（PRM-03）且已在「Deferred to later plans」点名归属，不是静默留白。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Phase 3 四个计划全部完成**：03-01（接缝与最小纵切）→ 03-02（多效果与编号）→ 03-03（触发树与嵌套）→ 03-04（参数面）已形成一条完整链路 —— 从「元素 ID + 配置数组」到「一段结构合法、参数受控的 `<p:timing>`」。
- **Phase 4 可以直接开工**：公开面（`slide.genXmlAnimation` / `getAnimationWarnings`）与 `AnimationConfig` 的形状早已就位，参数校验与渲染已由 03-04 收口；Phase 4 只需在写盘层调用一次并把结果注进 `slideX.xml`（D3-08），并把 `easing` / `repeatCount` / `autoReverse` 等扩展参数渲染进行为树（PRM-03）。
- **Phase 5 的接缝已通**：本计划把「fill 推导与真实产物相反」这条差异显式登记为 COM 实测项，并保留了可回滚的单点（`deriveFillForEffect` 的分支）—— 实测若判定相反，改一个函数即可，断言结构与接线不动。

## Self-Check: PASSED

- 三个任务提交都是当前 HEAD 的祖先：`185089d4`、`322cf7e2`、`f51cd3be`；`git rev-list --count 9438c335..f51cd3be` = 3，与 frontmatter 的 `actuals.commits` 一致。
- 计划头账本核对：`plan_head_before` = `9438c3354b78e62801b58dafba52c57a73347f87`（03-03 的收尾提交），`plan_head_after` = `f51cd3bebaea16aaa6e24887c1eb014885f5253f`（= 收尾时的 HEAD）。
- 验证命令在收尾时重跑，退出码均为 0：`node tests/animation-engine.test.cjs`（ALL PASS: 222/222 checks passed）、`node tests/animation-registry.test.cjs`（ALL PASS: 1564/1564）、`node tests/animation-params.test.cjs`（ALL PASS: 48/48）、`node tests/run-all.cjs`（7 files / 0 failed）、`node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit`（无类型错误）。
- 产物齐备且已入提交：`src/animations/registry.ts`（T1 / `185089d4`）、`src/animations/engine.ts`（T1 / `185089d4` + T2 / `322cf7e2`）、`src/animations/index.ts`（T1 / `185089d4`）、`tests/animation-registry.test.cjs`（T1 / `185089d4`）、`tests/animation-engine.test.cjs`（T2 / `322cf7e2` 改 fill 断言 + T3 / `f51cd3be` 追加 35 条 PRM-01 断言）。
- 计划验收项逐条对照：T1 的 `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE` / `validateAnimationConfig` 与 registry 的 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` 均可查 ✓、`listParamsKeysForPresetKey('entr:3:10')` = { --ppt-reveal-pos, --ppt-slat } ✓、`('entr:10:0')` = 空集且据此拒绝参数 ✓、缺 duration 的消息含 `500` ✓、非法 easing 的消息含五个合法值 ✓、未知顶层键不抛错 ✓；T2 的 `deriveFillForEffect` / `rewriteInnerFill` 可查 ✓、03-01 那条 `fill="hold"` 断言已改成 `fill="remove"` ✓、子节点的 `fill="hold"` 保留 ✓、无 presetID 片段报错 ✓；T3 的 duration / delay / type / easing / params / 双入口 / 未知顶层键 / 模板缺省占位符八组断言齐备 ✓、断言取的都是「那一段」而不是整串 ✓。
- 工作树卫生：收尾时 `git status --porcelain` 只剩 pre-existing 的无关改动（`demos/node/demo.js`、`.planning/phases/03-xml/03-CONTEXT.md`）与无关未跟踪文件，本计划没有触碰、没有 stage 它们；仓外探针脚本（`guard.sh` / `inspect.cjs` / `fill-check.cjs` / `t3-probe.cjs`）全部在仓库之外，没有入库。
- ROADMAP：`03-04-PLAN.md` 勾选为 `[x]`；Phase 3 的 Progress 行由 `roadmap update-plan-progress 03` 按磁盘事实写成 `4/4` —— 状态格仍是 `In Progress`，因为该命令要等阶段验证状态为 `passed` 才勾阶段框与写完成日期（本次的阶段验证闸门在 Phase 5），4 个计划都带 SUMMARY。
- REQUIREMENTS：本计划把 **PRM-01** 标为 Complete（`requirements mark-complete`）；`requirements-completed` 记的是本计划覆盖到的需求面，与 REQUIREMENTS.md 的勾选口径一致。

---
*Phase: 03-xml*
*Completed: 2026-11-17*
