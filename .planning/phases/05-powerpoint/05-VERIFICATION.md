---
phase: 05-powerpoint
verified: 2026-11-20T02:53:06Z
status: gaps_found
score: 13/15 must-haves verified
covered_files:
  - .planning/phases/05-powerpoint/05-01-PLAN.md
  - .planning/phases/05-powerpoint/05-01-SUMMARY.md
  - .planning/phases/05-powerpoint/05-02-PLAN.md
  - .planning/phases/05-powerpoint/05-02-SUMMARY.md
  - .planning/phases/05-powerpoint/05-03-PLAN.md
  - .planning/phases/05-powerpoint/05-03-SUMMARY.md
  - .planning/phases/05-powerpoint/05-04-PLAN.md
  - .planning/phases/05-powerpoint/05-04-SUMMARY.md
  - .planning/phases/05-powerpoint/05-05-PLAN.md
  - .planning/phases/05-powerpoint/05-05-SUMMARY.md
  - .planning/phases/05-powerpoint/05-06-PLAN.md
  - .planning/phases/05-powerpoint/05-06-SUMMARY.md
  - demos/node/demo_animation.js
  - package.json
  - scripts/com-verify.ps1
  - scripts/copy-real-samples.cjs
  - scripts/derive-templates.cjs
  - scripts/gen-animation-templates.cjs
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/index.ts
  - src/animations/path.ts
  - src/animations/registry.ts
  - src/animations/validate.ts
  - src/core-interfaces.ts
  - src/gen-xml.ts
  - src/pptxgen.ts
  - src/slide.ts
  - tests/animation-regression.test.cjs
  - tests/animation-validation.test.cjs
  - tests/com-animation.test.cjs
  - tests/fixtures/com/expected.json
  - tests/fixtures/com/generate-fixture.cjs
  - types/index.d.ts
covered_digest: "v4:sha256:0789af929f901dc7f4b52fa7a070423daf6b68cf13c61b0ab75b17fa60500e46"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "库内模板违规必须在本阶段通过生成链路修好（05-05 决定性 KEY LINK / 05-CONTEXT D-35）：默认开启的写盘闸门在本仓自身产物上必须全绿"
    status: failed
    reason: "库内自带模板 emph:1:2 / emph:7:2 的行为节点不带 grpId，引擎又照发 <p:bldP ... grpId=\"0\">，R2 双向规则判 fail；用这两条模板的 deck 在默认闸门下根本写不出 .pptx。05-05 未修模板、05-06 未补库级全绿回归。"
    artifacts:
      - path: "src/animations/emphasis.ts"
        issue: "第 25-26 行 'emph:1:2'、第 113-114 行 'emph:7:2' 的行为节点仍无 grpId（模板层未修）"
      - path: "src/animations/engine.ts"
        issue: "第 1562 行注释「（如 emph:1:2 / emph:7:2）就**不注入** grpId 属性 —— 引擎不改写模板结构」与第 2043-2054 行照发 <p:bldP grpId=\"0\"> 相冲突"
      - path: "scripts/derive-templates.cjs"
        issue: "derive→generate 链路未给这两条模板补 grpId（05-05 明令走的路径）"
      - path: "scripts/gen-animation-templates.cjs"
        issue: "生成器未产出 168 条模板逐条过闸门的库级断言"
    missing:
      - "给 emph:1:2 / emph:7:2 的行为节点补 grpId（走 derive→generate 链路，不手改 src/animations/*.ts），使 npm run gen:animations:check 仍字节幂等"
      - "新增回归断言：把 168 条模板逐条过写盘闸门，必须全绿（缺一条/改一条即失败）"
  - truth: "ROADMAP 的 Phase 3 行勾成完成（05-06 收口项）"
    status: failed
    reason: ".planning/ROADMAP.md 第 25 行仍是未勾选的 Phase 3 行；05-06 的 must_haves 明列该收口项，未执行。"
    artifacts:
      - path: ".planning/ROADMAP.md"
        issue: "第 25 行仍为 '- [ ] **Phase 3: XML 拼接引擎与触发时序** - …'"
    missing:
      - "勾选 Phase 3 行并补 completed 日期（Phase 5 行随本阶段收口一并勾选）"
coincidental_reliance_items:
  - truth: "T3（SC2）：生成的 .pptx 能被真实 PowerPoint 打开，且 MainSequence 效果数 == 配置效果数"
    reason: fixture-only
    harden: "COM 实测只覆盖 122 页 / 134 效果的 demo deck；库内 168 条模板并未逐条经 COM 打开（emph:1:2 / emph:7:2 至今写不出文件）。应把『全部可写模板』纳入 COM 打开回归，使闸门全绿成为库级不变量而不是 demo 偶然为绿。"
---

# Phase 5: 静态校验、PowerPoint 实测与回归测试 —— 验证报告

**Phase Goal:** 每一条动画产物在交付前都被自动检查过，并且被真实 PowerPoint 打开验证过。
**Verified:** 2026-11-20T02:53:06Z
**Status:** gaps_found
**Re-verification:** No —— 初次正式验证。阶段目录里原有的 05-VERIFICATION.md 是 05-06 的**收口记录**（frontmatter 为 plan: 06 / status: human_needed，无 gaps 段），按 Step 0 判定为 INITIAL MODE，本次为它写出的第一份契约式验证报告（该收口记录里的需求→规则→测试追溯矩阵、COM 实测口径与 122/134 基线已并入本报告）。

## Goal Achievement

### Observable Truths

must_haves 来源：ROADMAP Phase 5 的 success_criteria（SC1–SC4，SC 不可被计划缩减）+ 6 份 PLAN.md frontmatter 的 truths / key_links（逐条并入，不做减法）。

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1** 开发者可以对拼接结果跑一次静态校验，返回清单覆盖 cTn@id 唯一、grpId ↔ bldLst 双向覆盖（<p:bldLst> 可缺省）、spid 指向真实存在的元素、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配 | ✓ VERIFIED | src/animations/validate.ts:1033 导出 validateAnimationTiming(slideXml, ctx)，实现 R1–R7；本轮实跑 `node tests/animation-validation.test.cjs` → 「合计 745 项检查，失败 0 项。」；逐条规则的非空洞注入（缺 bldP ⇒ R2 fail、无 bldLst ⇒ R2 na、坏 spid ⇒ R3、坏 nodeType ⇒ R4、afterEffect ⇒ R5、库里没有的 preset ⇒ R6、配置两条只渲染一段 ⇒ R7）全部 PASS 且不串味 |
| 2 | **SC1（后半）** 任一项不满足时校验不通过并指出具体项 | ✓ VERIFIED | 每个注入用例都断言 report.ok=false + 该规则 fail + 其余规则不变；每条 violation 同时带 message 与 fixHint（实跑输出「R5 注入：…：每条违反项都带 message 与 fixHint」）；write() 闸门错误按项逐条列出（见 #8 的实际输出） |
| 3 | **SC2** 生成的 .pptx 能被真实 PowerPoint（COM 自动化）打开，且 Slide.TimeLine.MainSequence 的效果数量与配置的效果数量一致 | ✓ VERIFIED (coincidental-reliance) | 本轮实跑 `npm run test:com`（= node tests/com-animation.test.cjs --full）exit 0：「=== com-animation：206 条断言，0 条失败 ===」「总页数: got 122 expected 122」「总效果数: got 134 expected 134」「triggerType 分布 got {click:123, with:11, after:0}」；负例坏 deck 被 PowerPoint 拒绝（open-failed E_FAIL，残留效果数 0）；「运行结束后没有残留的 POWERPNT.EXE（基线 0）: 残留 0 个」；本机 PowerPoint 15.0 存在（C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE）。覆盖面提醒见 coincidental_reliance_items |
| 4 | **SC3** npm test 跑通回归测试，覆盖模板库完整性（168 条模板 = 入场 88 + 强调 37 + 退场 42 + 路径 1，117 条效果映射全部可查）、三种触发方式的拼接结构、编号唯一性 | ✓ VERIFIED | 本轮实跑 `npm test` → 「17 files / 0 failed」exit 0；`node tests/animation-regression.test.cjs` → 「ALL ANIMATION REGRESSION TESTS PASS (46 checks)」；分族计数取自生成器常量与 .planning/PROJECT.md:124（58/46/12/1，共 117），不是 listEffects() 自证 |
| 5 | **SC4** 回归断言非空洞 —— 模板库缺一条、触发结构写错、编号出现重复，npm test 都会失败 | ✓ VERIFIED | 注入式反例实跑全绿：少一条模板 ⇒ E-LIB-COUNT + E-LIB-TOTAL；with 段搬到顶层 ⇒ E-TRIG-DEPTH + E-TRIG-TOPLEVEL；cTn 编号重复 ⇒ E-ID-DUPLICATE，且每次都断言「注入后的副本确实与真页不同」（夹具真的改了东西） |
| 6 | **05-05 决定性 KEY LINK + 05-CONTEXT D-35**：05-01 的闸门在本仓产物上若因模板缺 grpId 判 fail，必须在本计划通过生成链路修好（若违规来自库内 168 条模板本体，Phase 5 内一并修模板） | ✗ FAILED | 见下方 Gaps「G-1」。实测：把 168 条模板逐条铺成 168 页的 deck 走默认闸门，第 9 页（emph:1:2）与第 35 页（emph:7:2）判 R2 fail；writeFile 直接抛错。模板层至今未修（src/animations/emphasis.ts:25-26/113-114 仍无 grpId；src/animations/engine.ts:1562 明写「不注入 grpId 属性」） |
| 7 | **05-01** 校验器是纯函数（只依赖 registry.ts + 自带 XML 扫描器），不 import engine.ts、无第三方依赖；报告只在内存里、不落盘；校验器自身绝不抛错（坏 XML ⇒ fail 且信息含「XML 无法解析」，其余规则 na，ok=false）；R2 区分「无 <p:bldLst> ⇒ na」与「有 bldLst 无 bldP ⇒ fail」；R6/R7 仅在 ctx.effects 非空时判定；report.effects[] 给出 expectedDuration(ms) 与 targetSpid | ✓ VERIFIED | src/animations/validate.ts 只有一行 import（第 51 行 getEffectByPreset from './registry'），无 fs、无第三方；「XML 无法解析」在 validate.ts:1057；测试注释「坏 XML **不抛错**，落成 R1 的 fail（fail-closed，T-5-01）」且实跑通过；validate.ts:110/:112/:961/:967/:968 给出 expectedDuration / targetSpid |
| 8 | **05-02** 闸门落在 src/gen-xml.ts 的 makeXmlSlide() 内（<p:timing> 拼好之后、签名不变）；默认开启，唯一开关是 pptx.options.validateAnimations = false；关掉时报告与 slide.getAnimationWarnings() 都标「已跳过」；不通过时抛 'ERROR: write() error: …' 并带页码与**全部**违规项（不截断） | ✓ VERIFIED | src/gen-xml.ts:2240-2247（renderSlideXml → buildSlideValidationReport → !report.ok 抛错）；src/pptxgen.ts:324（validateAnimations: true）+ :763；src/slide.ts:72/:101/:380/:393；跳过文案 src/gen-xml.ts:11708；测试 tests/animation-validation.test.cjs:415-422 断言「默认开启时坏页在 makeXmlSlide 阶段报错」+「报错前缀是 ERROR: write() error: 」，:488/:515 再断言 write 错误串含该前缀；实测错误文本形如「ERROR: write() error: 第 9 页动画静态校验失败（1 项）：/ - R2 第 1 个 <p:bldP> 的 grpId="0" 在时序树里没有对应的行为节点。（修复建议：…）」。⚠ 附带：pptx 级汇总 summary 不标「已跳过」（见 Anti-Patterns A-04） |
| 9 | **05-02** 公开类型双写（6 个类型 + slide.validateAnimations() + pptx.validateAnimations()）在 src/core-interfaces.ts 与 types/index.d.ts 字段级一致 | ✓ VERIFIED | 本轮把两侧 6 个声明逐字抽出做归一化全等比较，全部 identical=true（AnimationValidationReport 351 / PresentationAnimationValidationReport 246 / AnimationValidationViolation 109 / AnimationValidationRuleResult 277 / AnimationValidationEffect 400 / PresentationOptions 112 字符，两侧同长且文本相同）；tests/animation-validation.test.cjs「组 5：05-02-01 公开类型双写（字段级 / 入口级 / 声明文件类型检查）」实跑通过 |
| 10 | **05-03** 42 份真实 slide XML + 42 份行为片段入库（逐字节）；每页自检绿（id 唯一 / spid 存在 / nodeType 合法 / 首效果非 afterEffect；R2 因 0 条 <p:bldLst> 判 na；R6/R7 na；每页恰好 1 个效果）；片段 spid 规则 na；R1–R7 逐条非空洞注入 | ✓ VERIFIED | tests/fixtures/real-samples/ 共 42 + 42 份（scripts/copy-real-samples.cjs 拷贝）；实跑输出「注入用例结束后夹具仍是 42 + 42 份」，逐页自检与 R1–R7 注入全部 PASS |
| 11 | **05-04** 首个仓内 PowerShell 脚本（Windows PowerShell 5.1 powershell.exe，不用 pwsh）；stdout 只有结构化 JSON、诊断只走 stderr；无窗口打开（WithWindow=false）+ DisplayAlerts=1(ppAlertsNone) + finally Close/Quit/ReleaseComObject 且无 POWERPNT.EXE 残留；COM 不可用时打印 SKIPPED 退出 0，PPTX_TEST_COM_REQUIRED=1 时退出 1；负例每轮都跑；期望值来自同源生成器而非手写快照并逐页比对 | ✓ VERIFIED | package.json:25「test:com:ps」= powershell -ExecutionPolicy Bypass -File scripts/com-verify.ps1；tests/com-animation.test.cjs:113-114/:188-189 spawnSync('powershell.exe', …)；scripts/com-verify.ps1:13/:34「诊断行只走 stderr（stdout 必须保持为纯 JSON）」+:39 [Console]::Error.WriteLine、:10 WithWindow $false、:98-99 DisplayAlerts=1、:108 第 4 参数 $false、:175 Quit、:178/:181 ReleaseComObject；tests/com-animation.test.cjs:472 SKIPPED / :475-476 PPTX_TEST_COM_REQUIRED 分支；实跑「负例：坏页被 PowerPoint 拒绝或修复（D-66）… 残留效果数=0」+「残留 0 个」 |
| 12 | **05-05** 退场族 fill 极性回正（remove→hold，D-89）只走 derive→generate 链路；npm run gen:animations:check 字节幂等；不手改 src/animations/*.ts；模板总数断言 168 = 88+37+42+1（计数取自生成器常量 = 单一事实源）；117 个效果名全部可由 resolveEffect() 解析且分族计数取自 .planning/PROJECT.md:124（58/46/12/1） | ✓ VERIFIED | `npm run gen:animations:check` → 「OK: 4 generated file(s) match the committed sources: emphasis.ts entrance.ts exit.ts path.ts」；src/animations/exit.ts 里 42 处 fill="hold"、无 fill="remove"；回归组「D-89：42 条退场模板的本体内层 cTn 都是 fill="hold"」PASS；实测模板清单 TOTAL=168、emphasis 37 / entrance 88 / exit 42 / path 1 |
| 13 | **05-06** 模板改动后重新生成的 demo 仍是 122 页 / 134 效果，且 demo 脚本自动跑 pptx.validateAnimations() 并打印结果 | ✓ VERIFIED | demos/node/demo_animation.js:237 const validation = pptx.validateAnimations();、:385 打印「--- 动画静态校验（pptx.validateAnimations()，Phase 5 / VLD-01）---」；实跑 COM 全量基线 122 页 / 134 效果 / triggerType 1:123、2:11、3:0 |
| 14 | **05-06** 03/04 的 CONTEXT+VERIFICATION 都补「已由 Phase 5 COM 实测修订：新口径是…」（保留旧决策）；PROJECT.md 被推翻的 grpId 硬规则改写为「页内唯一；<p:bldLst> 可缺省；双向覆盖」，其余硬规则不动 | ✓ VERIFIED | 03-VERIFICATION.md:162/:172、03-CONTEXT.md:435、04-VERIFICATION.md:254、04-CONTEXT.md:155 均含该小节与新口径数字；.planning/PROJECT.md:152 与 :190 已是新规则原文；旧读数「121/132」「82 行为/80 条 bldP」标记作废 |
| 15 | **05-06** ROADMAP 的 Phase 3 行勾成完成 | ✗ FAILED | .planning/ROADMAP.md:25 仍是「- [ ] **Phase 3: XML 拼接引擎与触发时序** - …」（Phase 3 的 plan 行已勾，阶段行未勾）；本次收口项未执行 |

**Score:** 13/15 truths verified (0 present-but-behavior-unverified, 1 verified with coincidental reliance)

### Deferred Items

无。.planning/ROADMAP.md 里只有 Phase 2–5（:24/:25/:26/:27），不存在 Phase 6+ 的阶段可以承接 Step 9b 的缺口（.planning/phases/05-powerpoint/deferred-items.md 里也只有既存 eslint 债务，没有「库内模板 COM 覆盖」这类延后项）。因此 G-1 / G-2 均为真缺口，不是延后项。

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| src/animations/validate.ts | 校验器，≥220 行，导出 validateAnimationTiming | ✓ EXISTS + SUBSTANTIVE + WIRED | 1097 行；唯一 import 是 registry 的 getEffectByPreset；被 src/gen-xml.ts:2277 与 src/animations/index.ts:55 引用 |
| src/animations/registry.ts | getEffectByPreset（按 presetClass+presetID 查库） | ✓ EXISTS + SUBSTANTIVE + WIRED | 2418 行；validate.ts:51 导入 |
| src/animations/index.ts | barrel 导出 | ✓ EXISTS + SUBSTANTIVE + WIRED | 65 行，第 55 行再导出 validateAnimationTiming |
| tests/animation-validation.test.cjs | ≥140 行，规则与闸门测试 | ✓ EXISTS + SUBSTANTIVE + WIRED | 759 行，实跑 745 项检查 0 失败 |
| src/gen-xml.ts | 写盘闸门（makeXmlSlide 内） | ✓ EXISTS + SUBSTANTIVE + WIRED | 2631 行；:2240-2247 闸门、:2273-2279 报告构建 |
| src/pptxgen.ts / src/slide.ts | 开关与公开入口 | ✓ EXISTS + SUBSTANTIVE + WIRED | pptxgen.ts:324/:763/:803；slide.ts:72/:101/:380/:393 |
| src/core-interfaces.ts + types/index.d.ts | 6 个公开类型双写 | ✓ EXISTS + SUBSTANTIVE + WIRED | 2342 / 3152 行；字段级全等（见 Truth #9） |
| tests/fixtures/real-samples/ | 42 页 + 42 片段真实语料 | ✓ EXISTS + SUBSTANTIVE | 84 份；实跑断言「仍是 42 + 42 份」 |
| scripts/com-verify.ps1 | PowerShell COM harness | ✓ EXISTS + SUBSTANTIVE + WIRED | 206 行；被 tests/com-animation.test.cjs:113/:188 以 powershell.exe 调用 |
| tests/com-animation.test.cjs + tests/fixtures/com/{generate-fixture.cjs,expected.json} | COM 往返测试 + 同源期望值 | ✓ EXISTS + SUBSTANTIVE + WIRED | 526 行；expected.json 由生成器产出并逐页比对 |
| scripts/derive-templates.cjs + scripts/gen-animation-templates.cjs + src/animations/{entrance,emphasis,exit,path}.ts + MANIFEST.json | 模板生成链路（单一事实源） | ✓ EXISTS + SUBSTANTIVE + WIRED | gen:animations:check 字节幂等通过；但该链路未给 emph:1:2 / emph:7:2 补 grpId（G-1） |
| tests/animation-regression.test.cjs | 回归 + 注入式反例 | ✓ EXISTS + SUBSTANTIVE + WIRED | 688 行，46 checks 全绿 |
| demos/node/demo_animation.js | demo 自动跑 validateAnimations() | ✓ EXISTS + SUBSTANTIVE + WIRED | :237/:385；实跑 122 页 / 134 效果 |

**Artifacts:** 13/13 verified（其中 1 项 —— 模板生成链路 —— 存在且接线，但未覆盖 D-35 要求的 grpId 修复，故其「内容」不达标，见 G-1）

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| src/animations/validate.ts | src/animations/registry.ts | import getEffectByPreset | ✓ WIRED | validate.ts:51 |
| src/gen-xml.ts | src/animations/validate.ts | validateAnimationTiming(slideXml, ctx) | ✓ WIRED | gen-xml.ts:2277 |
| src/animations/index.ts | src/animations/validate.ts | 再导出 | ✓ WIRED | index.ts:55 |
| src/slide.ts / src/pptxgen.ts | src/gen-xml.ts | _animationValidationEnabled() 注入 + validateAnimations() | ✓ WIRED | slide.ts:72/:101/:393；pptxgen.ts:763/:803 |
| tests/com-animation.test.cjs | scripts/com-verify.ps1 | spawnSync('powershell.exe', 参数数组) | ✓ WIRED | :113-114、:188-189（数组传参，不拼 shell 串） |
| tests/com-animation.test.cjs | tests/fixtures/com/expected.json | 同源生成器产出的期望值逐页比对 | ✓ WIRED | generate-fixture.cjs → expected.json（516 行） |
| scripts/gen-animation-templates.cjs | src/animations/*.ts | gen:animations:check 字节幂等 | ✓ WIRED | 实跑「OK: 4 generated file(s) match the committed sources」 |
| demos/node/demo_animation.js | src/pptxgen.ts validateAnimations() | :237 | ✓ WIRED | 实跑 demo 122 页 / 134 效果 |
| **src/animations/engine.ts** | **库内模板（emph:1:2 / emph:7:2）** | 模板缺 grpId 时引擎不注入，却照发 <p:bldP grpId="0"> | ✗ NOT WIRED | engine.ts:1562 vs :2043-2054 → R2 双向规则判 fail（G-1 根因） |
| **src/animations/emphasis.ts（模板本体）** | **写盘闸门 R2 双向规则** | 行为节点无 grpId | ✗ NOT WIRED | emphasis.ts:25-26 / :113-114 未补 grpId（G-1） |

**Wiring:** 8/10 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| src/pptxgen.ts validateAnimations() | 每页规则结论 / effects[] | validateSlideAnimations → validateAnimationTiming（真实扫描页 XML） | 是 | ✓ FLOWING |
| src/gen-xml.ts 写盘闸门 | report.ok | buildSlideValidationReport（同一渲染路径） | 是 | ✓ FLOWING |
| src/pptxgen.ts validateAnimations() 汇总 | 页级 summary / failedRules | 逐页聚合 | 真实，但关闸门时 summary 不含「已跳过」 | ⚠️ STATIC（边缘） |
| 库内模板 → <p:bldP grpId> 配对 | grpId 一一对应 | 模板无 grpId、引擎不注入 | 否 | ✗ DISCONNECTED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 全量回归套件通过 | npm test | 「17 files / 0 failed」，exit 0 | ✓ PASS |
| 静态校验规则清单 + 非空洞注入 | node tests/animation-validation.test.cjs | 「合计 745 项检查，失败 0 项。」exit 0 | ✓ PASS |
| 模板库完整性 + 三种触发结构 + 编号唯一性 + 反例 | node tests/animation-regression.test.cjs | 「ALL ANIMATION REGRESSION TESTS PASS (46 checks)」exit 0 | ✓ PASS |
| 真实 PowerPoint 打开 + MainSequence 计数 | npm run test:com（node tests/com-animation.test.cjs --full） | 「=== com-animation：206 条断言，0 条失败 ===」；122 页 / 134 效果 / triggerType {click:123, with:11, after:0}；负例被拒（残留 0）；无 POWERPNT 残留 | ✓ PASS |
| 模板生成链路字节幂等 | npm run gen:animations:check | 「OK: 4 generated file(s) match the committed sources」 | ✓ PASS |
| **库内 168 条模板逐条过默认写盘闸门** | 自建探针（168 页 deck，闸门默认开启） | 2 页 fail：第 9 页 emph:1:2、第 35 页 emph:7:2（R2：<p:bldP> 的 grpId="0" 在时序树里没有对应的行为节点）；writeFile 抛「ERROR: write() error: 第 9 页动画静态校验失败（1 项）：…」 | ✗ FAIL |
| 关闭闸门后的「已跳过」标记 | 自建探针（pptx.options.validateAnimations = false） | 页级 skipped=true、skipReason「动画静态校验已跳过：第 1 页（pptx.options.validateAnimations = false）」、slide warnings 同；但 pptx 级 summary 不带「已跳过」 | ✓ PASS（⚠️ 边缘，见 A-04） |

### Probe Execution

本阶段未声明 scripts/*/tests/probe-*.sh 形式的探针；上述 spot-check 即为该阶段的验收入口（npm test / npm run test:com / npm run gen:animations:check），均已在本进程内实跑。

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | --------|
| VLD-01 | 05-01 / 05-02 / 05-03 / 05-05 / 05-06 | 拼接结果经静态校验（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配） | ✓ SATISFIED（附条件） | 校验器 R1–R7 + 写盘闸门 + 745 项检查全绿；但库内 2 条模板在闸门下判 fail，阶段目标「每一条动画产物」未闭合（G-1） |
| VLD-02 | 05-04 / 05-06 | 生成的 .pptx 经 PowerPoint COM 实测可打开，且 Slide.TimeLine.MainSequence 效果数量与配置一致 | ✓ SATISFIED | COM 全量 206 断言 0 失败；122 页 / 134 效果 / triggerType 1:123、2:11、3:0；负例被 PowerPoint 拒绝；无残留进程 |
| VLD-03 | 05-05 | 回归测试纳入 npm test，覆盖模板库完整性、三种触发方式的拼接结构、编号唯一性 | ✓ SATISFIED | npm test 17 files / 0 failed；回归 46 checks；注入式反例 E-LIB-COUNT / E-TRIG-DEPTH / E-ID-DUPLICATE |

**Coverage:** 3/3 requirements satisfied（VLD-01 的库级闭环见 G-1）

**Requirement ID 交叉核对：** PLAN frontmatter 里出现的需求 ID 集合 = {VLD-01, VLD-02, VLD-03}；.planning/REQUIREMENTS.md 第 45–47 行声明 VLD-01/02/03，第 97–99 行把三条全部映射到 Phase 5（Complete）。两侧完全对应，**无遗漏、无孤儿需求 ID**（第 102–104 行亦自报 Unmapped: 0）。第 105 行说明 VLD-01 与 TRG-03 是纵深防御、不重复计数，本报告按三个独立 ID 逐条核对。

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| src/animations/emphasis.ts | 25-26, 113-114 | 库内模板 'emph:1:2' / 'emph:7:2' 的行为节点不带 grpId | 🛑 Blocker | 默认闸门下这两条模板写不出 .pptx（G-1） |
| src/animations/engine.ts | 1562 vs 2043-2054 | 「不注入 grpId —— 引擎不改写模板结构」与照发 <p:bldP grpId="0"> 冲突 | 🛑 Blocker | R2 双向规则必然 fail（G-1 根因） |
| src/slide.ts / src/pptxgen.ts | 393 / 803 | 公开 validateAnimations() 会把引擎异常原样抛给调用方（WR-01） | ⚠️ Warning | 与 gen-xml.ts:2256 的文档「校验不通过不抛错」相悖；实测：THREW: ERROR: addAnimation() error: 页面上找不到自定义 ID "ghost" 对应的对象。 |
| src/gen-xml.ts（写盘路径） | 闸门外的引擎异常 | 写盘抛错带 'ERROR: addAnimation() error:' 前缀，而非 'ERROR: write() error:'（WR-02） | ⚠️ Warning | 违反 05-02 的写盘错误前缀契约；实测 WRITE THREW: ERROR: addAnimation() error: … |
| src/gen-xml.ts | 11708 / pptx 级汇总 | 关闸门后 pptx 级 summary 不标「已跳过」（WR-03） | ⚠️ Warning | 实测 summary = 「共 1 页，0 条规则未通过，共 0 个动画效果。」，上层读汇总看不出闸门被关 |
| src/gen-xml.ts | 427, 1484 | FIXME 债务标记（无 issue 引用） | ℹ️ Info | git blame 指向 fadb32f2（2026-06-10），是本阶段之前的既存上游债务，非本阶段引入；不计入本阶段 blocker |
| .planning/ROADMAP.md | 25 | Phase 3 阶段行未勾 | ⚠️ Warning | 05-06 明列的收口项未做（G-2） |

**Anti-patterns:** 7 found（2 blockers, 3 warnings, 2 info）

### Human Verification Required

以下三项机器判别不了（COM harness 自己把它们标为「机器不可验证，转人工 UAT」）。**本项不改变整体 status**（status 由 Step 9 规则 1 的 gaps_found 决定），仅作记录。

1. **行为级 AutoReverse 倒放观感**
   **Test:** 用 PowerPoint 打开 demo deck，挑一个配置了 autoReverse 的效果，播放并观察倒放。
   **Expected:** 效果播完后按配置的倒放方向回退。
   **Why human:** COM 读不到行为级 autoRev（属性写在 <p:cBhvr> 层 cTn），实跑日志已标「机器不可验证，转人工 UAT（D-67 / D-79）」。
2. **加减速节奏 / 方向变体的视觉一致性**
   **Test:** 播放带 accelerate/decelerate 与方向变体（zoomIn / backInDown / backOutUp 等带原生曲线）的页。
   **Expected:** 节奏自然、方向与命名一致。
   **Why human:** 这些模板带 PowerPoint 原生曲线（实测 accel = 1 / 0.5），harness 以 accelerateMachineVerifiable=false 跳过机器比对。
3. **WPS / Impress 兼容性**
   **Test:** 用 WPS 演示或 LibreOffice Impress 打开生成的 .pptx。
   **Expected:** 动画可播放、版面不破。
   **Why human:** 本机只有 PowerPoint 一个自动化接口。

### Gaps Summary

**Phase goal 未达成。** 目标的第一半「每一条动画产物在交付前都被自动检查过」只在 demo 覆盖到的 134 个效果上成立：库内自带的 168 条模板中，`emph:1:2` 与 `emph:7:2` 这两条**默认闸门根本放行不了**——用它们的 deck 在 write() 阶段被自己的闸门拒掉。05-05 的决定性 KEY LINK 与 05-CONTEXT.md 的 D-35 都要求「违规若来自库内模板本体，Phase 5 内一并修模板」，这一步没有执行。目标第二半「被真实 PowerPoint 打开验证过」成立（COM 全量 206 断言 0 失败，122 页 / 134 效果 / triggerType 1:123、2:11、3:0）。

#### Critical Gaps (Block Progress)

1. **G-1：库内模板 emph:1:2 / emph:7:2 在默认写盘闸门下判 R2 fail（05-05 决定性 KEY LINK + D-35 未执行）**
   - Missing: 模板行为节点的 grpId（走 derive→generate 链路补，不手改 src/animations/*.ts）；以及「168 条模板逐条过闸门必须全绿」的库级回归断言。
   - Impact: 库自带的动画模板有 2/168 在默认配置下不可用（write() 直接抛错）；阶段目标「每一条动画产物都被自动检查过（并通过）」不成立；demo 与 COM 基线因为从不引用这两条模板而看不出问题。
   - Evidence: 自建 168 页探针 → 第 9/35 页 R2 fail；writeFile 抛「ERROR: write() error: 第 9 页动画静态校验失败（1 项）：- R2 第 1 个 <p:bldP> 的 grpId="0" 在时序树里没有对应的行为节点。（修复建议：每个带 grpId 的行为节点都要有一条同 grpId 的 <p:bldP>，每条 <p:bldP> 也要有一个同 grpId 的行为节点。）」；src/animations/emphasis.ts:25-26/:113-114 未修；src/animations/engine.ts:1562 明写不注入 grpId；engine.ts:2043-2054 照发 <p:bldP grpId="0">；demos/ 与 tests/fixtures/com/ 对 'emph:1:2|emph:7:2' 命中数 0（所以基线看不见）。
   - Fix: 在 derive→generate 链路给这两条模板补 grpId（与其它 166 条一致），保证 npm run gen:animations:check 仍字节幂等；再补一条库级回归：168 条模板逐条铺页过闸门，全绿才通过。

2. **G-2：ROADMAP 的 Phase 3 行未勾选（05-06 收口项）**
   - Missing: .planning/ROADMAP.md:25 勾选 Phase 3 并补 completed 日期。
   - Impact: 阶段状态与实际进度不一致（Phase 5 自己的行也仍为未勾）。
   - Fix: 勾选两行。

#### Non-Critical Gaps (Can Defer)

1. **A-01 pptx 级汇总在关闸门时不标「已跳过」（WR-03）** —— 页级 skipReason 与 slide.getAnimationWarnings() 都标了，只有 pptx 级 summary 不标。影响：上层靠汇总判断闸门状态时会误读。**建议**：随 G-1 的修复一起补，或单独一行改动。
2. **A-02 公开 validateAnimations() 会抛引擎异常（WR-01）** —— 与其文档「校验不通过不抛错」相悖。**建议**：把引擎异常包进报告的 error 字段或明确文档化抛错条件。
3. **A-03 写盘路径上的引擎异常带 addAnimation() 前缀（WR-02）** —— 违反 'ERROR: write() error:' 前缀契约。**建议**：写盘入口统一包装错误前缀。
4. **A-04 COM 实测只覆盖 122 页 / 134 效果** —— 168 条模板没有逐条经 COM 打开过。**建议**：把全部可写模板纳入 COM 回归（与 G-1 的库级断言一起做）。

### Recommended Fix Plans

#### 05-07-PLAN.md: 修库内模板 grpId 并加库级全绿回归

**Objective:** 让库内 168 条模板在默认写盘闸门下全部放行（闭合 G-1），并把「全绿」变成回归断言而不是人工探针。

**Tasks:**
1. 在 scripts/derive-templates.cjs / scripts/gen-animation-templates.cjs 链路里给 'emph:1:2' 与 'emph:7:2' 的行为节点补 grpId（与其它模板同源生成，禁止手改 src/animations/*.ts），跑 npm run gen:animations:check 确认字节幂等。
2. 在 tests/animation-regression.test.cjs 增加库级断言：把 168 条模板逐条铺成页走写盘闸门，必须全部 ok（并保留一条注入式反例：改坏任意一条即失败）。
3. Verify: npm test 全绿 + npm run gen:animations:check 通过 + 自建探针（168 页 deck）writeFile 不再抛错、且 168 页全部 report.ok。

**Estimated scope:** Small

#### 05-08-PLAN.md: 收口 ROADMAP 与写盘错误契约

**Objective:** 闭合 G-2，并修掉 WR-01/WR-02/WR-03 三个错误契约偏差（A-01～A-03）。

**Tasks:**
1. 勾选 .planning/ROADMAP.md 的 Phase 3 行（补 completed 日期）并勾选 Phase 5 行。
2. 让写盘路径上的引擎异常统一以 'ERROR: write() error: ' 开头；公开 validateAnimations() 不再把引擎异常直接抛给调用方；pptx 级汇总在闸门关闭时标「已跳过」。
3. Verify: npm test 全绿 + 复现脚本（addAnimation 指向不存在的 ID）确认 write() 错误前缀与公开入口行为符合文档。

**Estimated scope:** Small

## Verification Metadata

**Verification approach:** Goal-backward（从 ROADMAP Phase 5 的 goal + SC1–SC4 与 6 份 PLAN 的 must_haves 反推，逐条落到实际代码或本轮实跑命令）
**Must-haves source:** .planning/ROADMAP.md（SC1–SC4）+ 05-01…05-06-PLAN.md frontmatter（truths / artifacts / key_links / prohibitions）
**Automated checks:** 11 passed, 1 failed（库内模板闸门探针）、2 warnings（错误契约）
**Human checks required:** 3（不改变 status）
**Behaviors exercised in-process:** npm test、node tests/animation-validation.test.cjs、node tests/animation-regression.test.cjs、npm run test:com、npm run gen:animations:check、168 页模板闸门探针、关闸门探针
**Test quality audit:** 无跳过/禁用测试（it.skip/describe.skip/xit 等命中 0）；无循环断言（期望值来自 .planning/PROJECT.md:124 与生成器常量，不是被测系统自证）；断言强度覆盖值级与行为级（注入式反例必须报错）；数量要求（168 模板 / 117 效果名 / 42+42 真实语料）均有精确计数断言
**Total verification time:** ≈ 25 min

---
*Verified: 2026-11-20T02:53:06Z*
*Verifier: Claude (gsd-verifier)*
