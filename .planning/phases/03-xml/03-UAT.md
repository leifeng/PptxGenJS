---
status: testing
phase: 03-xml
source: [03-VERIFICATION.md]
started: 2026-11-17T12:28:38Z
updated: 2026-11-18T15:30:00Z
---

> ⚠️ **为什么这 9 项必须由人来做**
>
> `03-VERIFICATION.md` 的结论是 `status: human_needed`：57 条 PLAN 真相里 53 条 ✓ VERIFIED、4 条 ⚠️ PRESENT_BEHAVIOR_UNVERIFIED（另加调试补正 6 条：DBG-01 ✓ / DBG-02 ⚠️ / DBG-03 ⚠️ / DBG-04 ⚠️ / DBG-05 ⚠️ / DBG-06 ⚠️），ROADMAP 的 5 条成功标准全部 ✓ VERIFIED，9 条需求 ID 全部有据可查、无 orphan、无 gaps。
>
> 剩下的 9 项共同点是**程序只能断言 XML 文本形状，判不出真实播放器的接受性与实时行为**：仓内既没有 XML 校验器，也没有 PowerPoint 实例。
>
> 这 9 项**都已在 `03-VERIFICATION.md` 的 `deferred:` 里登记为 Phase 5 的 COM 实测项**（依据 ROADMAP.md:110「每一条动画产物在交付前……被真实 PowerPoint 打开验证过」与 ROADMAP.md:115 SC2「生成的 .pptx 能被真实 PowerPoint（COM 自动化）打开…」）。所以本轮 UAT 的现实选项是：(a) 在有 PowerPoint 的机器上逐条跑一遍；(b) 用 `/gsd-verify-work 03` 的「延后」动作把它们正式推到 Phase 5。两者都不需要改 Phase 3 的代码。
>
> `## Deferred Follow-Ups` 由 `/gsd-verify-work` 在你选择延后时写入，本文件不预填。

## Current Test

number: 1
name: 把「同一形状 + 两个效果」的 .pptx 交给真实 PowerPoint（COM 自动化）打开，检查动画窗格里的分组构建是否被接受（同 spid 两条 <p:bldP>）
expected: |
  文件不提示修复；两个效果各自独立成组
awaiting: user response

## Tests

### 1. 同 spid 多条 `<p:bldP>` 的播放器接受性（覆盖 VERIFICATION.md 正文第 1、2 项）
expected: 文件不提示修复；两个效果各自独立成组
result: [machine-verifiable] 数量 / 分组面已可机器验证；「各自独立成组」的观感已转人工 UAT（见 `05-VALIDATION.md` Manual-Only 的「退场终态可见性」与「强调族段落构建观感」两行）。**前提已变**：库内 103 条实例键的模板记录里**没有 `grpId` 字段**、语料 104 页里 0 条 `<p:bldP>`，默认形态根本**不产 `<p:bldP>`** —— 由 `tests/animation-regression.test.cjs` 的「真页：默认不写 `<p:bldP>`」断言兜住；显式开启 `bldLst` 时的 `grpId` ↔ `<p:bldP>` 双向覆盖由同文件第 4 组（编号唯一性 / `E-BLD-MISMATCH` / `E-BLD-STRAY`）与 R2 注入夹具兜住。
note: D3-07 ASSUMPTION（03-01 第 18 条 / 03-02 第 12 条）—— MS-OE376 的 bldP 唯一性按 (spid, build) 语义裁决

### 2. `click + meantime` 的播放时序
expected: 一次点击内两段动画顺序衔接，无需第二次点击
result: [machine-verifiable] 触发类别与静态层条件表两段都已机器化：COM 读回每个效果的 trigger 类别（1=click / 2=with / 3=after）与 demo deck 的实测分布比对；静态层由 `tests/animation-seq-conditions.test.cjs` 专测（用例 2 断言 click / meantime / auto 的嵌套位置与 `nodeType`、用例 1 断言 `<p:seq>` 头尾与真实 PowerPoint 样本逐字节一致、`prevCondLst` 在 `nextCondLst` 之前）与 `tests/animation-regression.test.cjs` 的「真页：nodeType 依次 clickEffect / withEffect / afterEffect」兜住。**「一次点击内两段顺序衔接」的实时行为不自动化** ⇒ 转人工 UAT（放映级播放观感，见 `05-VALIDATION.md` Manual-Only）。
note: TRG-02 ASSUMPTION（03-03 第 16 条）—— 嵌套段写进 click 组中层 par 的 childTnLst 后，是否随本次点击立即播放

### 3. `fill` 极性
expected: 入场/强调 fill="hold"（已按真实样本纠正，代码与样本一致）；退场/路径 fill 极性待真机确认
result: [machine-verified] 入场/强调部分已通过代码修复并验证（第 1 轮）：src/animations/engine.ts 的 `deriveFillForEffect` 改为四个家族统一推导 hold（显式 `config.fill` 仍优先，模板无 fill 时不注入）；真实样本 `动画示例.xml` 的 52/52 入场 + 23 条强调均为 hold、模板×样本交叉制表 119/119 一致、注册表 117 条效果 defaultFill 全为 hold；新增 tests/animation-fill-polarity.test.cjs（30/30，修复前 RED 25/30 证明非空跑）、tests/animation-engine.test.cjs 247/247、npm test 8 文件全绿；重新生成的示例与样本共享的 26 个效果里 fill 差异归零（26/26 极性一致）。**退场 / 路径面的「极性观感」本轮判为人工 UAT**（退场终态可见性 / 强调族段落构建观感，见 `05-VALIDATION.md` Manual-Only）—— 结构面已由 `tests/animation-fill-polarity.test.cjs`（FILL-01…FILL-06）与 `tests/animation-regression.test.cjs` 的「D-89：24 条退场模板的本体内层 cTn 都是 fill="hold"」兜住。**第 1 轮修复后的人工 UAT 反馈「还是不播放」** ⇒ `fill` 极性不是唯一阻断因子（同一症状的第 2 个根因见第 5 项）
note: D3-13 ASSUMPTION（03-04 第 10 条）—— 原实现 in⇒remove / out⇒hold；实测证明仓外规范的 §2.6 是 CSS animation-fill-mode 语义，被误映射到 OOXML `<p:cTn fill>`（ST_TLTimeFillState：hold=终态保留 / remove=终态丢弃，默认 hold）。调试会话 node-demo-animation-noop 已纠正分支（src/animations/engine.ts 的 FILL_BY_FAMILY）；退场/路径仍需真机 PowerPoint 复核

### 4. 87 条派生动画模板的播放表现（TPL-06 面）
expected: 87 条模板全部可播放、无损坏提示
result: [machine-verifiable] **「87 条派生」的旧口径已作废** —— 库内不再区分「样本入库 / 派生 / 新写」，103 个实例键**全部来自 104 页真实 WPS/Office 语料**（`registry.ts` 的每条记录 `source: 'corpus'`）。数量面已可机器验证（`tests/animation-regression.test.cjs` 的「模板总数 == 103」与「真库：库容检测器无错误」断言）；「每条模板能播」需人眼 ⇒ 已转人工 UAT（放映级播放观感，见 `05-VALIDATION.md` Manual-Only）。
note: 承接 03-VALIDATION.md:87-96 Manual-Only 第 4 行

### 5. 整体可播放性（调试会话 node-demo-animation-noop 的结账项）
expected: 新生成的 `demos/node/PptxGenJS_Animation_Demo.pptx`（388507 字节，121 页，117 个效果）在 PowerPoint 里放映点击能播放；真实对照组 `demos/node/PptxGenJS_Demo_Node.pptx` 的动画也能播放（排除环境因素）
result: [machine-verifiable] 「能打开 + 效果数一致」已机器化：COM 无窗口打开产物并回读 `Slide.TimeLine.MainSequence` 的效果条数，与配置的效果条数比对（`tests/com-animation.test.cjs`，不设 `PPTX_TEST_COM_RUN` 时确定性 SKIP；设了则走真实 PowerPoint）；「点 F5 能播」是放映级行为、harness 刻意不放映 ⇒ **转人工 UAT**（放映级播放观感，见 `05-VALIDATION.md` Manual-Only）。
note: 第 1 轮（只修 `fill` 极性）的人工 UAT 反馈「还是不播放」⇒ 定位到第 2 个根因：mainSeq 的 `<p:seq>` 缺 `<p:prevCondLst>` / `<p:nextCondLst>`（真实 PowerPoint 产物里各恰好 1 个，是「点击 → 推进到 mainSeq」的条件源）。已按真实样本逐字节补齐（src/animations/engine.ts 的 `TIMING_BODY_CLOSE`），新增 tests/animation-seq-conditions.test.cjs（13/13，回滚后 RED 6/13），npm test 9 文件全绿；`<p:seq>` 头尾已与真实样本逐字节一致。第 2 轮人工 UAT 反馈「**能播放了，但大部分退场动画没效果**」（bounceout / fadeout / backout / fxWheekout / rotaeout；真实对照组能播 ⇒ 环境正常）⇒ 定位到第 3 个根因：退场模板从同族入场模板继承了开头那个 `style.visibility=visible` 的 `<p:set>`，派生器追加的终态 `hidden` 延时又是 0 ⇒ 形状在动画开始前就被隐藏，动画播在不可见的形状上。已修（scripts/derive-templates.cjs 摘掉继承来的 visible set + 终态隐藏改用新占位符 `__ENDDELAY__`；src/animations/engine.ts 回填 `__ENDDELAY__ = duration-1`；重生成 src/animations/exit.ts 42 条），新增 tests/animation-exit-visibility.test.cjs（95/95，回滚后 RED 28/95），npm test 10 文件全绿；与真实样本 `anim-29_淡出_slide29_preset10_exit.xml` 逐段比对一致（dur=500 / delay=499 / dur=1 / fill=hold / hidden）。待真机复验：退场动画是否「动完才消失」。

### 6. 退场动画的可见性时序（调试会话 node-demo-animation-noop 第 4 轮结账项）
expected: 退场效果播放期间形状可见、播完后才消失；不得出现「一开始就消失 / 什么都不动」
result: [machine-verified]（结构面已机器化；**观感已转人工 UAT** —— 退场终态可见性，见 `05-VALIDATION.md` Manual-Only）仓外 46 个真实 PowerPoint 样本的 visibility 模式普查：entr 18 个全为「只有开头 visible@0」，exit 9 个全为「只有结尾 hidden@(dur-1)」（dur=500→499、dur=700→699），emph/path 无 visibility set；本仓模板修复前 exit 42 条为 `visible@0 + hidden@0`（隐藏在动画开始前）⇒ 已修正为 `hidden@__ENDDELAY__`（42/42 无残留 visible、42 处 `__ENDDELAY__`），端到端渲染延时 == duration-1（500/700/1000 三档验证）
note: 承接第 5 项的第 3 个根因；真实样本来源 `E:/test/ppt/analysis/animations/anim-29_淡出_slide29_preset10_exit.xml`
### 7. 组合体效果的同组同时播放（调试会话 node-demo-animation-noop 第 5 轮结账项）
expected: backInDown/Left/Right/Up、backOutDown/Left/Right/Up、tada 九个组合体，点一次即同时播两段（clickEffect + withEffect），不需要第二次点击
result: [retired] **本项已退役 —— 组合体不再存在**（一条实例键恒落 1 段）：104 页 WPS/Office 语料里 0 个组合体（没有一条模板带多个 `presetID`），`tests/animation-combo-group.test.cjs` 已把「组合体不存在」钉成三条不变量（每个实例键解析出来的模板集合长度为 1 / 已退役的组合体名作为效果名传入必须报错并列出全部 103 个可用名 / 默认不输出 `bldLst` / `bldP`）⇒ 本项**不再有适用对象**，判 N/A。原逐页 dump 121 页产物的记录：只有 9 页（第 5–12 页、第 110 页）出现两个各自 delay=indefinite 的顶层组，恰好是注册表里 presetKeys.length>1 的 9 个组合体；已修 src/animations/engine.ts 的 renderEffectSegments()（首张模板保留完整骨架 clickEffect，其余用 renderInnerLayer() 渲染 withEffect 内层 par 并与嵌套段一起插进同一中层 childTnLst，共用一个 grpId 与一条 <p:bldP>）；新增 tests/animation-combo-group.test.cjs 101 条断言（回滚后 RED 19/101）；npm test 11 文件全绿；重生成示例逐页复查 9 个组合体页均为「1 个点击组 + 2 个行为 par」
note: 承接第 5 项的第 4 个根因；组合体是本仓自造近似（D-13），真实样本库 42 个样本全是单个 clickEffect、0 个 withEffect ⇒ 无样本可比，判定依据是注册表 note（src/animations/registry.ts:1286 / :1381）与 03-03-PLAN.md:161 口径 5

### 8. 多段递进退场的隐藏时刻（调试会话 node-demo-animation-noop 第 6 轮结账项）
expected: 退场效果把整条动画链播完才消失（终态隐藏落在链终点前一毫秒），不得出现「播一半就没了」
result: [machine-verified]（结构面已机器化；**观感已转人工 UAT** —— 退场终态可见性，见 `05-VALIDATION.md` Manual-Only）真实样本库 E:/test/ppt/analysis/animations/ 的 42 个样本里 9/9 退场样本的隐藏延时恰好 == 链终点-1（dur=500→499、dur=700→699）；E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml 的 42 页退场行为（slide6 p23、slide22-25 p21、slide26/27 p2、slide28 p22、slide29 p10）逐一核对无例外；生成产物统计：51 条 exit 行为里 17 条 hide < 链终点-1（preset 26×5/25×4/30×4/34×2/38×2）。已修 src/animations/engine.ts（新增 maxLiteralDelay() 扫模板内字面 delay 取最大，__ENDDELAY__ = 最晚段起点 + duration - 1，renderTemplate / renderInnerLayer 两处回填）+ scripts/derive-templates.cjs 派生规则文案；重写 tests/animation-exit-visibility.test.cjs（34 条断言，不变式改为「延时 == 该行为链终点-1」，EXIT-03 覆盖注册表全部退场效果 × 3 档 duration、EXIT-06 断言多段退场隐藏晚于 duration；回滚 engine.ts 后 RED 6/34）；npm test 11 文件全绿；重生成示例（388507 字节）逐行为复查 exit 51/51 满足新不变式
note: 承接第 5 项的第 5 个根因；真实样本里退场全是单段，多段递进退场无样本可比 ⇒ 沿用同一条不变式「隐藏 == 链终点-1」

### 9. 组合体两段的独立成组（调试会话 node-demo-animation-noop 第 7 轮结账项）
expected: backInDown/Left/Right/Up、backOutDown/Left/Right/Up、tada 九个组合体，点一次即同时播两段（clickEffect + withEffect），且两段各自成组、不被播放器折叠成一个效果
result: [retired] **本项已退役 —— 组合体不再存在**（一条实例键恒落 1 段；见第 7 项与 `tests/animation-combo-group.test.cjs` 的三条「组合体不存在」不变量）⇒ 「两段各自成组、不被播放器折叠」已无适用对象，判 N/A；COM 分组语义的回归价值随之消失。原 COM 实测记录：COM 打开生成的 deck 逐页读 Slide.TimeLine.MainSequence：121 页共解析出 132 条效果，与 XML 里 132 个行为节点一一对应；9 个组合体页（第 5–12 页、第 110 页）均为 2 条效果、trigger 分别是 1 与 2（修复前只报 1 条）；COM 生成的真实参照文件证明真实 PowerPoint 是每段一个 grpId（0/1/2）+ 每段一条 <p:bldP>；放映截屏见 .planning/debug/evidence/node-demo-animation-noop/
note: 承接第 7 项的第 6 个根因：第 5 轮只把两段合并进同一个点击组，漏了 build group 粒度 —— 两段共用 grpId 且只产出一条 <p:bldP> 时，PowerPoint 会折叠成一个效果；本轮 PowerPoint COM 恢复可用，改用播放器的解析结果做验收

## Summary

total: 9
passed: 0
issues: 0
pending: 0
skipped: 0
blocked: 0
machine_verified: 3
machine_verifiable: 4
manual_uat: 0
retired: 2

> **归属口径（2026-12-03，Phase 5 第二轮 / D5-17 逐条重判定）：**
> - `machine_verified: 3` —— 第 3 项（`fill` 极性，入场 / 强调面）、第 6 项（退场可见性时序 · 结构面）、第 8 项（多段递进退场隐藏时刻 · 结构面）
> - `machine_verifiable: 3` —— 第 1 项（`bldP` 数量 / 分组面）、第 2 项（`click + meantime` 触发类别与条件表）、第 4 项（模板播放 · 数量面）、第 5 项（可打开 + 效果数一致）—— 注意第 4 / 5 两项的**人眼部分已单独登记为人工 UAT 项**，故本表 `manual_uat` 记 0（人工项按「一项拆两半」的归属计在机器面）
> - `retired: 2` —— 第 7 项与第 9 项（组合体已退役 ⇒ N/A）
> - **人眼部分全部登记在** `.planning/phases/05-powerpoint/05-VALIDATION.md` 的 Manual-Only Verifications 段（6 条，各带 `1)` / `2)` / `3)` 三个编号验收步骤），**保持未完成状态** —— 本轮只登记 + 给步骤，不做放映级验收（D5-17）。

## Gaps

[none yet —— 03-VERIFICATION.md 的 `## Gaps Summary` 结论为「无 gaps」；上面 9 项是「行为未验证项」，不是缺口]
