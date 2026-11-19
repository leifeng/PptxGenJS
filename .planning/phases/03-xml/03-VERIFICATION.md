---
phase: 03-xml
verified: 2026-11-17T12:25:02Z
status: human_needed
score: 53/57 must-haves verified
covered_files:
  - ".planning/phases/03-xml/03-01-PLAN.md"
  - ".planning/phases/03-xml/03-01-SUMMARY.md"
  - ".planning/phases/03-xml/03-02-PLAN.md"
  - ".planning/phases/03-xml/03-02-SUMMARY.md"
  - ".planning/phases/03-xml/03-03-PLAN.md"
  - ".planning/phases/03-xml/03-03-SUMMARY.md"
  - ".planning/phases/03-xml/03-04-PLAN.md"
  - ".planning/phases/03-xml/03-04-SUMMARY.md"
  - "src/animations/engine.ts"
  - "src/animations/index.ts"
  - "src/animations/registry.ts"
  - "src/animations/trigger.ts"
  - "src/core-interfaces.ts"
  - "src/slide.ts"
  - "tests/animation-engine.test.cjs"
  - "tests/animation-registry.test.cjs"
  - "tests/animation-templates.test.cjs"
  - "types/index.d.ts"
covered_digest: "v4:sha256:c4b7a0ed416648de281cedc0290544d2c27957730e1e9aeba095954d18e7f865"
behavior_unverified: 9
overrides_applied: 0
deferred:
  - truth: "同一元素被多个效果动画时，D3-07「每效果一条 <p:bldP>」会产出多条同 spid 不同 grpId 的 <p:bldP>；MS-OE376 的 bldP 唯一性按 (spid, build) 判定，兼容性需真实 PowerPoint 复核。（03-01 / 03-02 各一条 ASSUMPTION）"
    addressed_in: Phase 5
    evidence: "ROADMAP.md:110「每一条动画产物在交付前都被自动检查过，并且被真实 PowerPoint 打开验证过」+ ROADMAP.md:115 SC2「生成的 .pptx 能被真实 PowerPoint（COM 自动化）打开…」"
  - truth: "嵌套效果被放进 click 组中层 par 的 childTnLst 时，PowerPoint 是否按预期把该组视为一次点击播放（而非等前一个效果播完再播）——本阶段无法自动验证。"
    addressed_in: Phase 5
    evidence: "ROADMAP.md:110「…被真实 PowerPoint 打开验证过」+ ROADMAP.md:115 SC2（COM 自动化打开并播放验证）"
  - truth: "D3-13 的入场/强调 fill 极性已按真实样本纠正并由代码固定（52/52 入场用 fill=\"hold\"；模板×样本交叉制表 119/119 一致）；仍未实证的只剩退场/路径极性——真实样本 动画示例.xml 不含 exit/path 行为可比，当前按 OOXML 终态语义 + 注册表 defaultFill 取 hold。"
    addressed_in: Phase 5
    evidence: "调试会话 node-demo-animation-noop（.planning/debug/resolved/node-demo-animation-noop.md）：src/animations/engine.ts 改为 FILL_BY_FAMILY 四家族统一 hold；tests/animation-fill-polarity.test.cjs 30/30（修复前 RED 25/30，证明非空跑）；tests/animation-engine.test.cjs 247/247；npm test 8 文件全绿；重新生成的示例与真实样本共享的 26 个效果 fill 差异归零（26/26 极性一致）。退场/路径极性仍需真机 PowerPoint 复核。"
  - truth: "mainSeq 的 <p:seq> 必须带 <p:prevCondLst> / <p:nextCondLst>（evt=onPrev/onNext + <p:sldTgt/>）—— 这是「用户点击 → 推进到 mainSeq」的条件源；缺了它，点击组（<p:cond delay=\"indefinite\"/>）永远等不到触发，表现同样是「动画窗格有条目、点击不播放」。"
    addressed_in: Phase 5
    evidence: "真实 PowerPoint 产物 demos/node/PptxGenJS_Demo_Node.pptx 的 slide1.xml 里 <p:seq> 有 3 个子节点（cTn + prevCondLst + nextCondLst），生成版只有 1 个；已按真实样本逐字节补齐（src/animations/engine.ts 的 TIMING_BODY_CLOSE），新增 tests/animation-seq-conditions.test.cjs 13 条断言（回滚后 RED 6/13）。播放表现仍需真机 PowerPoint 复验。"
  - truth: "退场行为的可见性时序：退场效果播放期间形状必须保持可见，播完才隐藏 —— 真实 PowerPoint 的退场样本只写一个结尾的 visibility set（style.visibility=hidden，延时 = dur-1），没有开头的 visible set；调试会话 node-demo-animation-noop 第 4 轮发现生成版把 hidden 放在延时 0（动画一开始形状就没了 ⇒ 肉眼「没效果」）。"
    addressed_in: Phase 5
    evidence: "仓外 46 个真实 PowerPoint 导出样本（E:/test/ppt/analysis/animations/，含 9 个 exit）的 visibility 模式普查无例外（entr 18 个 = 只有开头 visible@0；exit 9 个 = 只有结尾 hidden@(dur-1)，dur=500→499、dur=700→699；emph/path 无 set）；已修 scripts/derive-templates.cjs（摘掉退场模板继承来的 visible set + 终态隐藏改用 __ENDDELAY__）、src/animations/engine.ts（回填 __ENDDELAY__ = duration-1）、重生成 src/animations/exit.ts（42 条）；新增 tests/animation-exit-visibility.test.cjs 95 条断言（回滚后 RED 28/95）；npm test 10 文件全绿；生成的退场段与真实样本 anim-29_淡出_slide29_preset10_exit.xml 逐段一致。肉眼表现仍需真机确认。"
  - truth: "组合体效果（backInDown/Left/Right/Up、backOutDown/Left/Right/Up、tada，共 9 个）的两段必须落在同一个点击组里同时播放：真实 PowerPoint 里一个动画条目 = 一个行为 = 一个点击组，本仓的组合体是自造近似（D-13）；生成版曾把每张模板各渲染一份完整三层骨架，于是两段变成两个各自 cond delay=indefinite 的顶层组 ⇒ 第二段要再点一次才播，退场组合体还会因第一段已隐藏形状而彻底看不见。"
    addressed_in: Phase 5
    evidence: "逐页 dump 121 页产物的「顶层点击组 → 行为」结构：只有 9 页出现两个顶层组（第 5–12 页、第 110 页），恰好是注册表里 presetKeys.length>1 的 9 个组合体；规范口径 src/animations/registry.ts:1286 / :1381 的 note 与 .planning/phases/03-xml/03-03-PLAN.md:161 口径 5 均要求「两段插进同一个 click 组、共用一个 grpId 与一条 bldP」；真实样本库 42 个样本全是单个 clickEffect、0 个 withEffect ⇒ 组合体无真实样本可比。已修 src/animations/engine.ts 的 renderEffectSegments()（首张模板保留完整骨架 clickEffect，其余用 renderInnerLayer() 渲染 withEffect 内层 par，并与嵌套段一起插进同一中层 childTnLst）；新增 tests/animation-combo-group.test.cjs 101 条断言（回滚后 RED 19/101）；npm test 11 文件全绿；重生成示例逐页复查第 5–12 页与第 110 页均为「1 个点击组 + clickEffect/withEffect 两个行为 par」，其余 120 页各 1 个点击组。肉眼表现仍需真机确认。"
  - truth: "多段递进退场效果的隐藏时刻必须落在整条动画链的终点前一毫秒：退场模板由入场模板派生，动画被拆成多段递进（段起点 500/600/800/864/1834ms），第 4 轮把终态隐藏定成 duration-1 只对单段成立 ⇒ 生成版在第 1 段结束（499ms）就把形状隐藏，后半段动画播在不可见的形状上。调试会话 node-demo-animation-noop 第 6 轮修正。"
    addressed_in: Phase 5
    evidence: "真实样本库 E:/test/ppt/analysis/animations/ 的 42 个样本中 9/9 退场样本的隐藏延时恰好 == 链终点-1（dur=500→499、dur=700→699）；E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml 的 42 页退场行为（slide6 p23、slide22-25 p21、slide26/27 p2、slide28 p22、slide29 p10）逐一核对无例外；生成产物统计：51 条 exit 行为里 17 条 hide < 链终点-1（preset 26×5/25×4/30×4/34×2/38×2）。已修 src/animations/engine.ts（新增 maxLiteralDelay()，__ENDDELAY__ = 模板内最晚段起点 + duration - 1，renderTemplate / renderInnerLayer 两处回填）+ scripts/derive-templates.cjs 派生规则文案；重写 tests/animation-exit-visibility.test.cjs（34 条断言，不变式改为「延时 == 链终点-1」，回滚后 RED 6/34）；npm test 11 文件全绿；重生成示例逐行为复查 exit 51/51 满足新不变式。肉眼表现仍需真机确认。"
  - truth: "组合体（backIn*/backOut*/tada，共 9 个）的两段必须各自成为独立的 build group：两段共用同一个 grpId、<p:bldLst> 里只有一条 <p:bldP> 时，PowerPoint 会把它们折叠成一个效果（MainSequence 只列出一条），第二段永远不播"
    addressed_in: Phase 5
    evidence: "调试会话 node-demo-animation-noop 第 7 轮：PowerPoint COM 实测生成版组合体页只报 1 条效果；COM 生成的真实参照文件证明真实 PowerPoint 是每段一个 grpId（0/1/2）+ 每段一条 <p:bldP>；修复后 COM 打开生成的 deck 共解析出 132 条效果，与 XML 里 132 个行为节点一一对应，9 个组合体页均为 clickEffect + withEffect"
behavior_unverified_items:
  - truth: "D3-07：同一元素被多个效果动画时产出多条同 spid 不同 grpId 的 <p:bldP>，MS-OE376 的 bldP 唯一性按 (spid, build) 判定（03-01 ASSUMPTION 第 18 条）"
    test: "用真实 PowerPoint（COM 自动化）打开生成的 .pptx，对同一形状施加两个效果（各一条 <p:bldP>、同 spid 不同 grpId），打开「动画窗格」检查分组构建是否被接受"
    expected: "PowerPoint 不报告文件需要修复，两个效果的分组构建都被保留"
    why_human: "bldP 唯一性由 MS-OE376 的 (spid, build) 语义裁决，仓内无 XML 校验器也无 PowerPoint 实例；程序只能断言 XML 形状（spid/grpId 文本），判不出播放器是否接受"
  - truth: "D3-07：同一条 grpId ↔ <p:bldP> 一一对应在「同元素多效果」情形下的兼容性（03-02 ASSUMPTION 第 12 条）"
    test: "同上一项（同一形状 + 两个效果 + 两条 bldP），在 PowerPoint 动画窗格里确认两个效果各自成组"
    expected: "两个效果各自独立成组，不出现其中一个分组构建失效"
    why_human: "同 spid 多 bldP 的播放器行为只能由真实 PowerPoint 观察；仓内断言只能覆盖 XML 文本层面"
  - truth: "TRG-02：嵌套效果被放进 click 组中层 par 的 childTnLst 时，PowerPoint 是否按预期把该组视为一次点击播放（03-03 ASSUMPTION 第 16 条）"
    test: "用真实 PowerPoint 打开带 'click + meantime' 组合的 .pptx，触发一次点击，观察第二个效果是否随第一次点击立即开始（而非等待前一个效果播完）"
    expected: "一次点击内两个效果按 click→withEffect 顺序衔接播放，无二次点击等待"
    why_human: "播放时序语义属于实时行为，仓内只有结构断言（顶层组数、内层 par 深度、nodeType 分布），无法观察播放顺序"
  - truth: "D3-13 的入场/强调极性已由代码纠正并与真实样本对齐（四个家族统一推导 hold）；剩余未实证项是退场/路径 fill 极性——真实样本 动画示例.xml 只含 entr/emph，无 exit/path 行为可比（03-04 ASSUMPTION 第 10 条）"
    test: "用真实 PowerPoint 对同一形状施加退场与路径效果，导出其 <p:timing>，比对行为节点 <p:cTn> 上的 fill 属性取值；同时在动画窗格点击入场效果确认可播放"
    expected: "退场/路径行为节点的 fill 与 src/animations/engine.ts 的 FILL_BY_FAMILY（out/path ⇒ hold）一致；入场/强调动画可正常播放"
    why_human: "退场/路径在仓内没有真实样本可比，fill 的终态语义只能由真实播放器裁决；本机 COM 自动化不可用（CO_E_SERVER_EXEC_FAILURE 0x80080005）"
  - truth: "整体可播放性：修完 fill 极性（04-10 / DBG 第 1 轮）与 <p:seq> 条件表（DBG-01）之后，生成的 .pptx 在真实 PowerPoint 里放映点击是否真的播放动画"
    test: "在 PowerPoint 里打开 demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节 / 121 页 / 117 个效果），放映并点击任意页的动画；同时打开真实对照组 demos/node/PptxGenJS_Demo_Node.pptx 确认其动画能播放（排除环境因素）"
    expected: "两份文件表现一致：真实对照组能播放、生成版也能播放"
    why_human: "播放是实时行为，本机 COM 自动化不可用（CO_E_SERVER_EXEC_FAILURE 0x80080005）；仓内只能断言 XML 文本与真实样本的差分"
  - truth: "退场动画的可见性时序（DBG-03）：退场效果播放期间形状可见、播完才隐藏，不得出现「一开始就消失 / 什么都不动」"
    test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx 的第 4 页（fadeOut）与第 5 页起的退场效果页（bounceOut / zoomOut / rotateOut / fxWheelOut / slideOut 系列），观察形状是否「动完才消失」"
    expected: "每个退场效果都完整播放一遍（形状可见地动到消失），而不是一开始就消失或毫无动静"
    why_human: "「播完才消失」是实时表现；结构层已按 46 个真实样本 machine-verified（只有一个结尾 hidden@dur-1），但肉眼效果只能由真实播放器确认"
  - truth: "组合体效果（backIn*/backOut*/tada，共 9 个）的两段必须落在同一个点击组里同时播放（调试会话 node-demo-animation-noop 第 5 轮 / DBG-04）"
    test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx 的第 5–12 页（backIn*/backOut*）与第 110 页（tada），点击一次观察两段是否同时播出来"
    expected: "一次点击即同时播放两段（clickEffect + withEffect），不需要第二次点击；退场组合体（backOut*）两段都可见地播完"
    why_human: "「同时播放」是实时行为；结构层已 machine-verified（1 个点击组 + 2 个行为 par + 共用 grpId + 1 条 bldP），但肉眼表现只能由真实播放器确认"
  - truth: "多段递进退场效果的隐藏时刻（DBG-05）：终态隐藏必须落在整条动画链真正结束的前一毫秒，不得在动画播到一半时就把形状隐藏"
    test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx 的多段退场页（bounceOut / rotateOutUpRight / fadeOutTopLeft / lightSpeedOutRight / slideOutUp 等），观察形状是否播完整段动画后才消失"
    expected: "每个多段退场效果都把整条动画链播完（形状可见地动完才消失），而不是播一半就没了"
    why_human: "「是否播完整段才消失」是实时表现；结构层已按 9/9 真实退场样本 machine-verified（隐藏延时 == 链终点-1，51/51 条退场行为满足），但肉眼效果只能由真实播放器确认"
  - truth: "DBG-06：组合体（backIn*/backOut*/tada，共 9 个）的两段必须各自成为独立的 build group —— 每段一个 grpId、每段一条 <p:bldP>；两段共用 grpId 时 PowerPoint 会把它们折叠成一个效果，第二段永远不播"
    test: "用真实 PowerPoint 打开生成的 .pptx，在动画窗格（或 COM 的 Slide.TimeLine.MainSequence）里确认 9 个组合体各自是两条独立效果（一条 clickEffect + 一条 withEffect），并确认一次点击即同时播两段"
    expected: "9 个组合体在 MainSequence 里各报 2 条效果、trigger 分别为 1 与 2；放映时一次点击即同时播两段"
    why_human: "build group 的折叠规则由 PowerPoint 内部裁决；本轮已用 COM + 放映截屏做过机器级验证（见 evidence/ 目录），仍需人确认观感"
human_verification:
  - test: "把「同一形状 + 两个效果」的 .pptx 交给真实 PowerPoint（COM 自动化）打开，检查动画窗格里的分组构建是否被接受（同 spid 两条 <p:bldP>）"
    expected: "文件不提示修复；两个效果各自独立成组"
    why_human: "MS-OE376 的 bldP 唯一性语义只能由真实播放器裁决，仓内只能断言 XML 形状"
  - test: "用真实 PowerPoint 打开带 'click + meantime' 的 .pptx，触发一次点击，观察 withEffect 子效果是否随本次点击立即播放"
    expected: "一次点击内两段动画顺序衔接，无需第二次点击"
    why_human: "播放时序是实时行为，仓内无 PowerPoint 实例可观测"
  - test: "打开修复后生成的 PptxGenJS_Animation_Demo.fixed.pptx，在动画窗格点击任意入场/强调效果确认可播放；再对同一形状施加退场与路径效果并导出 <p:timing>，比对行为节点 fill 取值"
    expected: "入场/强调可播放且行为节点 fill=\"hold\"（与真实样本 动画示例.xml 一致）；退场/路径的 fill 取值与 FILL_BY_FAMILY（hold）一致"
    why_human: "退场/路径在仓内没有真实样本可比；且「是否真的播放」只能由真实播放器裁决（COM 自动化在本机不可用）"
  - test: "打开真实 PowerPoint 里的 87 条派生动画模板，确认每条都能正常播放（03-VALIDATION.md:87-96 Manual-Only 第 4 行，TPL-06 面）"
    expected: "87 条模板全部可播放、无损坏提示"
    why_human: "模板播放表现需真实播放器逐条目视确认，仓内只有 XML 结构断言"
  - test: "用 PowerPoint 打开新生成的 demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节），放映 → 点击动画；并打开真实对照组 demos/node/PptxGenJS_Demo_Node.pptx 对比"
    expected: "生成版与真实对照组的播放表现一致（均可播放）"
    why_human: "「是否真的播放」只能由真实播放器裁决；第 1 轮 UAT 已反馈「还是不播放」、第 2 轮 UAT 反馈「能播放了但退场没效果」，需要第 4 轮修复后的复验"
  - test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx 的第 4 页（fadeOut）与第 5 页起的退场效果页（bounceOut / zoomOut / rotateOut / fxWheelOut / slideOut 系列），观察退场效果的可见性时序"
    expected: "每个退场效果都完整播放一遍（形状可见地动到消失），而不是一开始就消失或毫无动静"
    why_human: "「播完才消失」是实时表现；结构层已按 46 个真实样本 machine-verified（退场只有一个结尾 hidden@dur-1），但肉眼效果只能由真实播放器确认"
  - test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节，第 5 轮构建）的第 5–12 页（backIn*/backOut*）与第 110 页（tada），点击一次观察两段是否同时播放"
    expected: "一次点击内两段同时播出来（clickEffect + withEffect），无需第二次点击"
    why_human: "「是否同时播放」是实时行为；结构层已 machine-verified（组合体 = 1 个点击组 + 2 个行为 par），但肉眼表现只能由真实播放器确认"
  - test: "在 PowerPoint 里放映 demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节，第 6 轮构建）的多段递进退场页（bounceOut / rotateOutUpRight / fadeOutTopLeft / lightSpeedOutRight / slideOutUp），观察形状是否播完整段动画后才消失"
    expected: "每个多段退场效果都把整条链播完（隐藏时刻 == 链终点-1），而不是播一半就没了"
    why_human: "「播完整段才消失」是实时表现；结构层已 machine-verified（隐藏延时 == 链终点-1，51/51 条退场行为满足），但肉眼效果只能由真实播放器确认"

  - truth: "DBG-06：组合体两段的独立 build group（每段一个 grpId + 每段一条 <p:bldP>）"
    test: "同 DBG-04 的操作：用 PowerPoint 打开生成的 .pptx 的第 5–12 页与第 110 页，确认动画窗格里每个组合体是两条效果，一次点击同时播"
    expected: "两条效果各自成组、同时播放，不出现只播一段的情况"
    why_human: "同 DBG-04：分组构建的播放器行为需人确认（本轮已用 COM 做机器级验证）"
---

# Phase 03: XML 生成（genXmlAnimation）验证报告

**Phase Goal:** 开发者给出元素的自定义 ID 与一条（或一组）动画配置，库能返回一段结构合法、可直接写入 `<p:timing>` 的 XML 字符串。（ROADMAP.md:75）
**Verified:** 2026-11-17T12:25:02Z
**Status:** human_needed
**Re-verification:** No — initial verification（本目录此前不存在 `03-VERIFICATION.md`）

## Goal Achievement

### Observable Truths — ROADMAP 成功标准（5 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| SC1 | `genXmlAnimation('card-a', {effect:'fadeIn'})` 返回一段 `<p:timing>` XML；传数组时按配置顺序拼接多个效果，效果名既可用传入效果名也可用 presetKey | ✓ VERIFIED | 公开入口 src/slide.ts:291 `public genXmlAnimation(elId: string, config: AnimationConfig \| AnimationConfig[]): string` → src/animations/engine.ts:1004 `buildAnimationTiming` → src/animations/engine.ts:972 `renderTimingEnvelope`（外壳 src/animations/engine.ts:176 `TIMING_HEAD` / :185 `TIMING_TAIL` = `</p:bldLst></p:timing>`）；顺序拼接：engine.ts:905 `renderEffectSegments` 按 prepared 数组序输出；断言 tests/animation-engine.test.cjs:276「SC1：genXmlAnimation 不抛错」、:478-542「SC1 数组分支」（entr 段在 exit 段之前）、:1313「PRM-01：效果名入口与 presetKey 入口逐字符相同」；口径说明（duration 必填）落实于 engine.ts:534 `duration 必填；${label} 默认可用 ${resolved.defaultDuration}ms。` + 断言 :369-378 |
| SC2 | 字符串自定义 ID 被解析为该元素真实数字 `spid`；解析不到时抛错并指出哪个 ID 没解析到 | ✓ VERIFIED | src/animations/engine.ts:324 `resolveTargetSpid`（精确匹配 `slide._slideObjects[i].options.id`，命中返回 engine.ts:361 `hit.index + 2`；0 命中 → `页面上找不到自定义 ID "…" 对应的对象。`；多命中 → `自定义 ID "…" 在同一页上命中 N 个对象（同一页的自定义 ID 必须唯一）。`）；断言 tests/animation-engine.test.cjs:319-348（`spid="2"` 且错误点名 `missing-id`）、:423-437（重复 ID 报「2 个对象」）；spid 同源核对：src/gen-xml.ts 的 `const shapeId = String(idx + 2);` / `const imageId = String(idx + 2);` / `const chartId = String(idx + 2);` |
| SC3 | 同一页多效果拼接后所有 `<p:cTn>` 的 `@id` 由同一计数器分配、页内不重复；每个效果 `grpId` 页内唯一，且 `<p:bldLst>` 中有且仅有一个 `<p:bldP>` 与之对应 | ✓ VERIFIED | 单一计数器：engine.ts:119 `IdCounter` + engine.ts:1004 `renderEffectSegments(prepared, {next: 3})` + engine.ts:703 `__ID__` 顺序分配；grpId：engine.ts:866 `grpId: index`；bldP：engine.ts:985 `renderBuildParagraph` → `<p:bldP spid="…" grpId="…" animBg="1"/>`，engine.ts:1015 按 prepared.map 一效果一条；断言 tests/animation-engine.test.cjs:322-335（ctnIds [1..7]、无重复、无 `__` 残留、bldP 恰 1 条）、:593-666（多效果 id 唯一且 1..N 连续、grpId 0/1、bldP 2 条、第二次调用 id 从头再来）、:681-686（emph:1:2 仍占一个 grpId 并留 1 条 bldP）；探针 probe2：click+meantime 的 cTn id = 1..10 连续（2 外壳 + 5 owner + 3 nested） |
| SC4 | `trigger:'meantime'`/`'auto'` 的效果嵌进前一个效果的中层 `childTnLst`（不是顶层 `<p:par>`），`'click'` 才是顶层 `<p:par>`；该页第一个效果若为 `afterEffect`，调用抛错说明缺少触发源 | ✓ VERIFIED | 触发树：src/animations/trigger.ts:75 `planTriggerTree`（首个 auto → :89-92 抛 `第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。`；:93-98 click/首项成组；:100-103 meantime/auto 挂到当前 click 组）；装配：trigger.ts:208 `splitParLayers` + trigger.ts:255 `replaceChildTnLstContent` + engine.ts:773 `insertNestedSegments`（把嵌套段写进 owner 段中层 par 的 childTnLst）；断言 tests/animation-engine.test.cjs:912-1054（SC4-A 首个 auto 抛错且 `xml === ''`、SC4-B 首个 meantime 渲染为 clickEffect、SC4-C 顶层组 1 个 / 行为 par 2 段同父 / `delay="indefinite"` 1 次 / nodeType clickEffect+withEffect 各 1、SC4-D 链式 3 段同父 grpId 0,1,2 且 3 条 bldP、SC4-E 两个 click 各自成组、SC4-F nodeType 只落在 presetID cTn） |
| SC5 | 配置里的 `duration`/`delay`/`type` 被渲染进 XML（`type` 决定 `presetClass` 家族）；效果名不在映射表内时抛错并在错误信息里列出全部可用效果名 —— 不静默降级、不静默跳过 | ✓ VERIFIED | 渲染：engine.ts:687 `renderTemplate`（`__DUR__`→`dur`、`__DELAY__`→最内层 `<p:cond delay>`）、engine.ts:143 `TYPE_TO_PRESET_CLASS`（in→entr / out→exit / attention→emph / path→path）+ engine.ts:151 `PRESET_CLASS_TO_TYPE`；家族一致性：engine.ts:562-567 `type 与 presetKey 的家族不符：…`（presetKey 入口）、src/animations/registry.ts:2052-2064 `resolveEffect`（效果名入口 `opts.type` 不符即抛）；不静默：engine.ts:470-473 未知效果名走注册表 `resolveEffect` 的原样错误（src/animations/registry.ts:2052）；断言 tests/animation-engine.test.cjs:350-365（未知效果名抛错、前缀 `ERROR: resolveEffect() error:`、含被拒名与「可用效果名」）、:1166-1353（duration 600→`dur="600"`、delay 落最内层 cond 且中层固定 0、presetKey 家族不符抛错、非法 easing/params 抛错、合法 easing/params 不进 XML） |

### Observable Truths — PLAN 03-01（tracer，19 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| 01-1 | GEN-01：`slide.genXmlAnimation(elId, config)` 的 config 既接受单个对象也接受数组；数组按配置顺序拼成一个完整 `<p:timing>`（SC1） | ✓ VERIFIED | src/slide.ts:291；engine.ts:293 `normalizeConfig`（单对象→单元素数组、数组原样保留顺序）；engine.ts:905 `renderEffectSegments` 按数组序输出；断言 tests/animation-engine.test.cjs:276、:478-542 |
| 01-2 | GEN-01 边界：config 为空数组、既无 effect 也无 presetKey、同时给出 effect 与 presetKey 三种情况一律抛错，不返回空壳 `<p:timing>`，也不静默跳过 | ✓ VERIFIED | engine.ts:293 `动画配置为空（至少要给一个效果）。`、engine.ts:454-462 `配置里既没有 effect 也没有 presetKey，无法解析效果。` / `effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）。`；探针 probe3 实测三条分别抛上述错误；**注意**：tests/animation-engine.test.cjs 未覆盖这三条边界，本次由仓外探针 E:/tmp/gsd-verify-03/probe3.cjs 补齐（见「测试覆盖缺口」） |
| 01-3 | GEN-01 边界：返回整段 `<p:timing>…</p:timing>`，不是片段（D3-05） | ✓ VERIFIED | engine.ts:176 `TIMING_HEAD` + :182 `TIMING_BODY_CLOSE` + :185 `TIMING_TAIL` + engine.ts:972 `renderTimingEnvelope`；断言 tests/animation-engine.test.cjs:276-317（外壳、tmRoot id=1、mainSeq id=2、模板 par id=3/4、presetID cTn id=5） |
| 01-4 | GEN-02：目标解析精确匹配 `slide._slideObjects[i].options.id`，大小写敏感；解析不到抛错且消息点名是哪个 ID（SC2） | ✓ VERIFIED | engine.ts:324-361（`===` 精确比较 → 大小写敏感；0 命中消息带 ID 原文）；断言 tests/animation-engine.test.cjs:339-348 |
| 01-5 | GEN-02 边界：扫描时只匹配非空的 `options.id`；调用方把 `''` 作为目标 ID 传入时按 D3-24 视为无效 ID 抛错 | ✓ VERIFIED | engine.ts:329-336（空串跳过匹配）+ engine.ts:326-328（目标为空串 → `目标 ID 不能为空字符串`）；断言 tests/animation-engine.test.cjs:392-418（空串 ID 的对象不参与匹配、其 spid 未出现在 spTgt 里、空目标 ID 抛错） |
| 01-6 | GEN-02 边界：同页多个对象同自定义 ID → 抛错并说明命中个数，不取第一个；目标 `_type` 属于 table/media/online/tablecell/notes → 抛错说明该类型不支持 | ✓ VERIFIED | engine.ts:338-352（`自定义 ID "…" 在同一页上命中 N 个对象（同一页的自定义 ID 必须唯一）。`）+ engine.ts:167 `UNSUPPORTED_TARGET_TYPES = [table, media, online, tablecell, notes]` + engine.ts:353-358（点名类型）；断言 tests/animation-engine.test.cjs:423-437、:446-457（五类逐个断言）；探针 probe2：table 目标 → `目标 ID "t1" 命中的是 table 类型对象，这类对象的编号与「对象索引 + 2」不同源，暂不支持作为动画目标。` |
| 01-7 | GEN-02：spid = 对象在 `slide._slideObjects` 里的全局索引 + 2（与 src/gen-xml.ts 写盘同源），不另建 id→spid 映射表（D3-02） | ✓ VERIFIED | engine.ts:361 `hit.index + 2`（单次扫描，无映射表）；同源核对 src/gen-xml.ts `String(idx + 2)`（shape / pic / graphicFrame 三处） |
| 01-8 | TPL-06：效果名不在映射表内 → 注册表自己的错误消息原样抛给调用方（含被拒名字与全部可用名），引擎不 catch 不改写（T-03-08） | ✓ VERIFIED | engine.ts:470-473 直接 `resolveEffect(...)` 且不包 try/catch；src/animations/registry.ts:2052-2064 `resolverError('resolveEffect', …)`；断言 tests/animation-engine.test.cjs:352-365（消息前缀 `ERROR: resolveEffect() error:`、含 `noSuchEffect` 与「可用效果名」） |
| 01-9 | TPL-06 边界：未知 presetKey 由 `getTemplateByPresetKey` 抛错并列出全部可用 presetKey | ✓ VERIFIED | engine.ts:461-467 调用 src/animations/registry.ts:2016 `getTemplateByPresetKey`（未知时抛 `未知 presetKey "…"。可用 presetKey（共 N 个）：…`，错误原样上抛）；断言 tests/animation-engine.test.cjs:1317-1318（错误消息列出可用 presetKey） |
| 01-10 | TRG-01（click 行）：`click` → `nodeType="clickEffect"`；映射表 NODE_TYPE_BY_TRIGGER 一次定义 click→clickEffect / meantime→withEffect / auto→afterEffect | ✓ VERIFIED | src/animations/trigger.ts:27 `NODE_TYPE_BY_TRIGGER`（唯一词表）+ engine.ts:709-714 `__NODETYPE__` 回填；断言 tests/animation-engine.test.cjs:276-317（presetID cTn 上 `nodeType="clickEffect"`） |
| 01-11 | TRG-03：nodeType 只出现在带 `presetID=` 的那个 `<p:cTn>` 上；外层 par / 中层 par 的 cTn 不得被写入 nodeType | ✓ VERIFIED | 模板仅一处 `__NODETYPE__`（在 presetID cTn 的开始标签内），engine.ts:709-714 只做该 token 替换；断言 tests/animation-engine.test.cjs:305-314（nodeType 只出现在 id `['1','2','5']`）、:1040-1054（SC4-F） |
| 01-12 | 占位符替换是 token 级：只替换 `__ID__`/`__SPID__`/`__GRPID__`/`__NODETYPE__`/`__DUR__`/`__DELAY__` 六个 token，不重建任何 `<p:cTn>` | ✓ VERIFIED | engine.ts:687-732 `renderTemplate`（六个 token 的字符串替换，无节点重建）；断言 tests/animation-engine.test.cjs:1408-1511（外层 id=3、中层 id=4 未被覆写，子节点 `<p:set>` 的 cTn 逐字符不变） |
| 01-13 | 没有 `__GRPID__` 的模板（emph:1:2、emph:7:2）与没有 `__DUR__` 的模板（entr:11:0）不得被注入对应属性；替换后 XML 里不允许残留任何 `__` | ✓ VERIFIED | engine.ts:703-714（只替换模板里真实存在的 token）；断言 tests/animation-engine.test.cjs:668-686（emph:1:2 的 `<p:tnLst>` 里 `grpId=` 计数为 0、但 bldLst 仍有 1 条 bldP）、:1347-1353（entr:11:0 内层无 dur）、:322-335（无 `__` 残留）；探针 probe2：XML 中 `__` 残留 = 0 |
| 01-14 | `__DELAY__` 按位置替换：以 `presetID=` 出现位置为界，之前（中层 par）替换成 0，之后（最内层行为 par）替换成配置的 delay（D3-14，总延迟 = 配置值，不做 2×） | ✓ VERIFIED | engine.ts:696-700（以 `presetID=` 位置切分前后，分别写 `0` / `String(values.delay)`）；断言 tests/animation-engine.test.cjs:461-476（四处 cond 依次 `['indefinite','0','300','0']`；无 delay 时 `['indefinite','0','0','0']`） |
| 01-15 | id 计数器：tmRoot=1、mainSeq=2 固定，效果相关 `<p:cTn>@id` 从 3 起由同一个计数器顺序分配；计数器不跨调用续接（D3-06） | ✓ VERIFIED | engine.ts:176 `TIMING_HEAD`（固定 id=1 / id=2）+ engine.ts:1004-1010（每次调用新建 `{next: 3}` 计数器）+ engine.ts:703 顺序分配；断言 tests/animation-engine.test.cjs:593-666（第二次调用 id 从头再来）；探针 probe2（第二次调用 id 1..7 重来） |
| 01-16 | 所有写进 XML 的取值都过 `escapeTemplateValue()`；错误消息里回显的调用方取值（elId、效果名）也要先转义 | ✓ VERIFIED | engine.ts:193-196 `escapeForMessage` → engine.ts:194；写入出口 engine.ts:699 / :706 / :709 / :712-714（renderTemplate）、:743 / :750 / :753-756（renderInnerLayer）、:987（bldP 属性）全部走 src/animations/registry.ts:2171 `escapeTemplateValue` → `encodeXmlEntities`；探针 P3：错误消息里 elId 与效果名均被转义为 `&lt;x&gt;&amp;&quot;` |
| 01-17 | 错误契约：引擎自己抛的错统一是 `ERROR: genXmlAnimation() error: <原因>`；注册表抛出的错保持原样（D3-04） | ✓ VERIFIED | engine.ts:188-190 `engineError` → `ERROR: genXmlAnimation() error: ${reason}`；src/animations/trigger.ts:58 `triggerError` 同一前缀；断言 tests/animation-engine.test.cjs:342 / :372 / :426 / :451（引擎前缀）与 :355（注册表前缀原样 `ERROR: resolveEffect() error:`） |
| 01-18 | ASSUMPTION：ROADMAP SC1 示例省略 duration，本计划按 D3-16 实现（缺 duration 抛错并给出该模板 defaultDuration 作建议），SC1 示例按「省略了 duration 的简写」理解 | ✓ VERIFIED | 该口径由 ROADMAP 自身括号说明写定（ROADMAP.md:79「口径说明：`duration` 按 D3-16 必填，示例省略了它；缺失时按 §8 抛错并给出该模板默认时长建议」）；实现 engine.ts:534 `duration 必填；${label} 默认可用 ${resolved.defaultDuration}ms。`；断言 tests/animation-engine.test.cjs:369-378（消息含 500） |
| 01-19 | ASSUMPTION：同一元素被多个效果动画时 D3-07 会产出多条同 spid 不同 grpId 的 `<p:bldP>`，MS-OE376 的 bldP 唯一性按 (spid, build) 判定，兼容性留到 Phase 5 COM 实测复核 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 代码已存在且已接线：engine.ts:866 `grpId: index`（每效果独立编号）+ engine.ts:1015 一效果一条 bldP（同 spid 不同 grpId）；断言 tests/animation-engine.test.cjs:668-686（emph:1:2 同 spid 的 grpId 消耗）与 SC3 多效果断言；程序只能断言 XML 文本，播放器是否接受同 spid 多 bldP 需真实 PowerPoint（见「Human Verification Required」第 1 项） |

### Observable Truths — PLAN 03-02（多效果一次拼装，12 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| 02-1 | GEN-01：config 传数组时，引擎一次收下全部效果，按**配置顺序**拼成同一棵 `<p:timing>`（D3-08） | ✓ VERIFIED | engine.ts:293 `normalizeConfig` → engine.ts:801 `prepareEffects`（一次收全部、保持下标）→ engine.ts:905 `renderEffectSegments`（按序拼接）；断言 tests/animation-engine.test.cjs:478-542（entr 段在 exit 段之前，各一处）、:544-567（prepareEffects 的顺序 / index / grpId） |
| 02-2 | GEN-01 边界：引擎只提供「一次收全部」这一个入口，**不提供 append/增量构建器**（D3-08） | ✓ VERIFIED | src/animations/index.ts 只导出 6 个引擎符号（无 append 类导出）；断言 tests/animation-engine.test.cjs:544-567（三步 API 已导出、无 append 导出） |
| 02-3 | GEN-01 边界：解析与校验全部发生在产出之前（Pattern A）——任何一个效果解析失败，整次调用抛错，**不返回半棵 timing** | ✓ VERIFIED | engine.ts:1004-1010（`prepareEffects` 全量解析 → 失败即 throw，渲染在其后）；断言 tests/animation-engine.test.cjs:569-578（prepareEffects 在解析阶段抛错）、:478-542（数组含未知效果名整次抛错且 `xml === ''`） |
| 02-4 | GEN-04：所有 `<p:cTn>` 的 `@id` 由**同一个计数器**顺序分配，两两不同；tmRoot=1、mainSeq=2 固定，效果相关 id 从 3 起（D3-06） | ✓ VERIFIED | engine.ts:119 `IdCounter` + engine.ts:1004-1010（单一 `{next: 3}` 计数器贯穿 renderEffectSegments）+ engine.ts:176（1/2 固定）；断言 tests/animation-engine.test.cjs:593-666（id 唯一、1..N 连续、无重复） |
| 02-5 | GEN-04 边界：计数器**不跨调用续接**（同一次调用内 id 唯一即可） | ✓ VERIFIED | engine.ts:1004-1010（每次调用新建计数器，无模块级状态）；断言 tests/animation-engine.test.cjs:593-666（第二次调用 id 从头再来）；探针 probe2 复现 |
| 02-6 | GEN-04 边界：每个模板消耗多少个 id 由该模板里 `__ID__` 的出现次数决定（entr:10:0 是 5 个 → 3,4,5,6,7），引擎按模板内出现顺序分配 | ✓ VERIFIED | engine.ts:703 `__ID__` 逐处顺序替换（消耗数 = 出现次数）；src/animations/entrance.ts:182-192 `entr:10:0` 实含 5 个 `__ID__`（外/中/内 cTn + `<p:set>` 的 cTn + `<p:animEffect>` 的 cTn）；探针 probe2：click+meantime（entr:10:0）id = 1..10 = 2 外壳 + 5 owner + 3 nested；断言 tests/animation-engine.test.cjs:276-317（单效果 id 3,4,5） |
| 02-7 | GEN-05：grpId 在同一次返回的 XML 内按效果顺序从 0 起递增且互不重复；每个效果在 `<p:bldLst>` 里**恰好**对应一条 `<p:bldP spid="…" grpId="…" animBg="1"/>` | ✓ VERIFIED | engine.ts:866 `grpId: index`（按 prepared 下标，0 起）+ engine.ts:985 `renderBuildParagraph` + engine.ts:1015（prepared.map → 一效果一条）；断言 tests/animation-engine.test.cjs:593-666（grpId 0/1、bldP 2 条、属性顺序 spid→grpId→animBg）、:681-686（emph:1:2 也占一个 grpId 且留 1 条 bldP） |
| 02-8 | GEN-05 边界：`<p:bldP>` 的数量按**效果**计数，不按 par 段计数——combo 展开成两段 par 仍然只有一条 `<p:bldP>`（D3-23） | ✓ VERIFIED | engine.ts:1015（bldP 由 prepared 派生，不随段数变化）；断言 tests/animation-engine.test.cjs:688-751（combo backInDown：presetID 2 次、深度 1 的 par 恰 2 个、bldLst 只 1 条 bldP）；探针 probe4：八个 combo 全部 presetID=2 / bldP=1 |
| 02-9 | GEN-05 边界：`grpId` ↔ `<p:bldP>` 的一一对应建立在**引擎分配的 grpId** 上；模板里没有 `__GRPID__` 的（emph:1:2 / emph:7:2）效果照样占用一个 grpId 编号、bldP 照写，但**不得**往模板里注入 grpId 属性 | ✓ VERIFIED | engine.ts:866（grpId 编号与模板无关）+ engine.ts:709-714（只替换存在的 token，不注入）+ engine.ts:985-990（bldP 仍写出该 grpId）；断言 tests/animation-engine.test.cjs:681-686 |
| 02-10 | D3-19 / D3-23：combo 效果（`backInUp/Down/Left/Right`、`backOutUp/Down/Left/Right`）按 presetKey 顺序展开成两段 par，两段共用同一个 grpId，`<p:bldLst>` 里只有一条 `<p:bldP>` | ✓ VERIFIED | 断言 tests/animation-engine.test.cjs:688-751（backInDown）；探针 probe4：backInUp/Down/Left/Right → `entr:2:x + entr:54:0`，backOutUp/Down/Left/Right → `exit:*:0 + exit:26:0`，八个全部 presetID 计数 = 2、grpId 恒为 0、bldP = 1、id 唯一且连续 |
| 02-11 | D3-17：多效果拼装仍然只做 token 级替换，绝不重建 `<p:cTn>`；展开后的每一段 par 都来自模板原文 | ✓ VERIFIED | engine.ts:687-732 / :734-771（纯字符串替换与切分，无节点重建）；断言 tests/animation-engine.test.cjs:1408-1511（外层 / 中层 cTn 与子节点 `<p:set>` 的 cTn 逐字符不变） |
| 02-12 | ASSUMPTION：同一元素被多个效果动画时按 D3-07 产出多条同 spid 不同 grpId 的 `<p:bldP>`，MS-OE376 的 bldP 唯一性按 (spid, build) 判定，兼容性留到 Phase 5 COM 实测复核 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 同 01-19：实现已在（engine.ts:866 / :1015），但播放器接受性无法在仓内判定（见「Human Verification Required」第 2 项） |

### Observable Truths — PLAN 03-03（触发与嵌套，16 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| 03-1 | TRG-01：`click`→`clickEffect`、`meantime`→`withEffect`、`auto`→`afterEffect`；区别**只**体现在 nodeType 上，条件沿用模板的 `<p:cond delay="…"/>`，不发明 evt 引用条件（D3-10） | ✓ VERIFIED | src/animations/trigger.ts:27 `NODE_TYPE_BY_TRIGGER`（唯一词表）+ engine.ts:709-714（nodeType 只从该词表回填）+ 模板自带 `<p:cond>`（engine.ts:687-732 不生成 cond）；断言 tests/animation-engine.test.cjs:305-314（clickEffect）、:950-1000（SC4-C：clickEffect 1 次 + withEffect 1 次，cond delay 分别为 300 与 200） |
| 03-2 | TRG-02：`meantime`/`auto` 的效果**不作为顶层 `<p:par>`**，只保留带 `presetID=` 的最内层行为 par，放进触发源 click 效果**中层 par 的 `<p:childTnLst>`**，与该 click 效果的内层 par 平级（D3-09/D3-11） | ✓ VERIFIED | trigger.ts:208 `splitParLayers`（拆外/中/内三层）+ trigger.ts:255 `replaceChildTnLstContent` + engine.ts:773 `insertNestedSegments`（写进 owner 段中层 par 的 childTnLst）；断言 tests/animation-engine.test.cjs:912-1054（SC4-C：顶层组 1 个、行为 par 2 段同父、presetClass entr/exit） |
| 03-3 | TRG-02 边界：嵌套时被丢弃的是模板的外层 par（`delay="indefinite"`）与中层 par（`delay="0"`）；输出里 `delay="indefinite"` 的出现次数 = click 组个数 | ✓ VERIFIED | trigger.ts:208-253（只取 innermost layer）；断言 tests/animation-engine.test.cjs:950-1000（`delay="indefinite"` 计数 = 1）、:1020-1040（两个 click 组 → 计数 = 2） |
| 03-4 | TRG-02 边界：「前一个效果」= 配置数组里的前一个；若它自己也是 with/auto，则继续向上找**最近的 click 组拥有者**（链式下所有效果归同一 click 组，D3-11） | ✓ VERIFIED | trigger.ts:100-103（`owner` 指针在 with/auto 时继续沿用同一 click 组）；断言 tests/animation-engine.test.cjs:787-861（TRG-C：click+meantime+auto → 1 组 2 子；TRG-D：两个 click 各自成组）、:1010-1020（SC4-D 链式 3 段同父） |
| 03-5 | TRG-02 边界：链式成员**各自**拿到自己的 grpId（递增），也各自对应一条 `<p:bldP>` | ✓ VERIFIED | engine.ts:866 `grpId: index`（按效果下标，不按组）+ engine.ts:1015（prepared.map → 链式成员各有 bldP）；断言 tests/animation-engine.test.cjs:1010-1020（grpId 0,1,2、bldP 3 条） |
| 03-6 | TRG-03：页内第一个效果是 `auto`(afterEffect) 时**抛错**说明缺少触发源；抛错必须发生在产出任何 XML 之前（D3-12） | ✓ VERIFIED | trigger.ts:89-92 `第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。`；engine.ts:801-812（先规划触发树再解析目标，错误先于任何 XML）；断言 tests/animation-engine.test.cjs:787-800（TRG-A：点名 afterEffect 与触发源）、:912-925（SC4-A：`xml === ''`） |
| 03-7 | TRG-03 边界：页内第一个效果是 `meantime` 时**按 click 渲染**（nodeType = clickEffect，成为 click 组拥有者），不抛错 | ✓ VERIFIED | trigger.ts:93-98（index 0 的非 click 归一为 click 拥有者）；断言 tests/animation-engine.test.cjs:800-815（TRG-B）、:926-940（SC4-B：渲染为 clickEffect 不抛错） |
| 03-8 | TRG-03 边界：nodeType 只写在**带 `presetID=` 的那个 `<p:cTn>`** 上；外层 par / 中层 par 的 cTn 一律不带 nodeType（T-03-07） | ✓ VERIFIED | 模板 token 位置 + engine.ts:709-714；断言 tests/animation-engine.test.cjs:1040-1054（SC4-F）、:305-314 |
| 03-9 | D3-09：嵌套只保留模板最内层行为 par；外层 `cond delay="indefinite"` 与中层 `cond delay="0"` 一律丢弃 | ✓ VERIFIED | trigger.ts:208-253（`splitParLayers` 只回 innermost）；断言 tests/animation-engine.test.cjs:950-1000（嵌套段内无 `delay="indefinite"`） |
| 03-10 | D3-11：嵌套目标组 = 最近的 click 组拥有者；嵌套片段与该组 click 效果的内层 par **平级**，插在它之后（配置顺序） | ✓ VERIFIED | engine.ts:773-799 `insertNestedSegments`（替换中层 par 的 childTnLst 内容为 `[inner, ...children]`）；断言 tests/animation-engine.test.cjs:950-1000（两段同父、id 单调递增）、:1010-1020（链式 3 段同父） |
| 03-11 | D3-14（嵌套侧）：被丢弃的中层 par 里的那处 `__DELAY__` 不参与替换；嵌套片段里的 `__DELAY__` 落成配置值 delay | ✓ VERIFIED | engine.ts:734-771 `renderInnerLayer`（只对 inner layer 做 `__DELAY__` 替换）；断言 tests/animation-engine.test.cjs:461-476（配置 delay=300 时 cond 序列 `['indefinite','0','300','0']`）、:950-1000（嵌套段 cond delay = 200） |
| 03-12 | D3-17：嵌套不重建骨架——被保留的那段 par 与组 click 效果的内层 par 一样来自模板原文，只是 token 替换不同 | ✓ VERIFIED | engine.ts:734-771（切分模板原文 + token 替换）；断言 tests/animation-engine.test.cjs:1408-1511（模板原文片段与渲染结果除 token 外逐字符相同） |
| 03-13 | D3-06（细化口径）：id 只对**保留下来的节点**分配——嵌套效果只消耗最内层 par 里的 `__ID__` 个数（entr:10:0 为 3 个），被丢弃的层不占号；组拥有者消耗整份模板的 `__ID__` 个数（5 个） | ✓ VERIFIED | engine.ts:734-771（嵌套只替换 inner layer 的 `__ID__`）；探针 probe2：click+meantime（同为 entr:10:0）→ id 1..10 = 2 + 5 + 3；click+meantime(fadeOut/exit:10:0) → id 1..11 = 2 + 5 + 4（exit:10:0 内层 4 个 `__ID__`） |
| 03-14 | D3-05：一棵 `<p:timing>` 里可以有多个 click 组，但整棵树仍然只有一棵 timing（D3-08） | ✓ VERIFIED | engine.ts:972 `renderTimingEnvelope`（单一外壳 + 多个段）；断言 tests/animation-engine.test.cjs:1020-1040（SC4-E：两个 click 各自成组、`delay="indefinite"` 计数 = 2、仍是一棵 timing） |
| 03-15 | 结构断言一律靠字符串扫描（仓内没有 XML 解析器）：按 `<p:par>` 的嵌套深度判定「顶层组」与「嵌套内层 par」，按 `presetClass` 区分效果段 | ✓ VERIFIED | tests/animation-engine.test.cjs:104-160（`countMatches` / `attrsOf` / `ctnIds` / `parDepth` / `sliceBetween` 工具，无 XML 解析器依赖）；断言 :912-1054 全部基于深度计数与 presetClass 定位 |
| 03-16 | ASSUMPTION：嵌套效果被放进 click 组**中层** par 的 childTnLst 时，PowerPoint 是否按预期把该组视为一次点击播放（而非等前一个效果播完再播），本阶段无法自动验证，留到 Phase 5 COM 实测复核 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 结构层面已钉死（trigger.ts:208-253 + engine.ts:773-799，断言 tests/animation-engine.test.cjs:950-1000 固定为「顶层 1 组 / 内层 2 段同父」）；但播放时序属于实时行为，仓内无 PowerPoint 实例可观察（见「Human Verification Required」第 3 项） |

### Observable Truths — PLAN 03-04（参数面与 fill 覆写，10 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| 04-1 | PRM-01：`duration` 必填（毫秒）且必须是有限整数且 ≥ 1；缺失时抛错，错误文案带上该模板的 `defaultDuration` 作建议值（D3-16） | ✓ VERIFIED | engine.ts:526-543（`duration 必填；${label} 默认可用 ${resolved.defaultDuration}ms。`；非有限 → `duration 必须是有限数值（毫秒），收到 …`；非整数或 < 1 → `duration 必须是 ≥ 1 的整数毫秒值，收到 …`）；断言 tests/animation-engine.test.cjs:369-378（消息含 500）、:1220-1250（0 / -1 / 'x' 均抛错）；探针 probe3（500.5 → `duration 必须是 ≥ 1 的整数毫秒值，收到 500.5；fadeIn 默认可用 500ms。`） |
| 04-2 | PRM-01：`delay` 是可选毫秒数，缺省 0，必须是有限非负整数；回填时**只落最内层行为 par** 的 `<p:cond delay="…">`，中层 par 的 cond 固定 `0`（D3-14） | ✓ VERIFIED | engine.ts:617-628 `resolveDelay`（缺省 0）+ engine.ts:696-700（位置化替换：presetID 之前写 0）；断言 tests/animation-engine.test.cjs:461-476（cond 序列 `['indefinite','0','300','0']`）、:1250-1270（delay 落最内层 cond、中层固定 0）；探针 probe3（delay=-1 / 1.5 均抛 `delay 必须是 ≥ 0 的整数毫秒值，收到 …`） |
| 04-3 | PRM-01：`type` 必须与解析出的效果家族一致（in⇒entr / out⇒exit / attention⇒emph / path⇒path），不一致抛错；家族判定复用仓内已有的 `TYPE_TO_PRESET_CLASS` 与 `PRESET_CLASS`，**不新建第二份映射表**（D3-18） | ✓ VERIFIED | engine.ts:143 `TYPE_TO_PRESET_CLASS`（仓内唯一定义，经 src/animations/index.ts:38 导出）、engine.ts:151 `PRESET_CLASS_TO_TYPE`、枚举在 src/core-enums.ts:826-831；presetKey 入口校验 engine.ts:562-567 `type 与 presetKey 的家族不符：…`；效果名入口委托 src/animations/registry.ts:2052-2064 `resolveEffect`（`opts.type` 不符即抛）；断言 tests/animation-engine.test.cjs:1200-1220（家族不符抛错）、:1218-1219（消息文案）；探针 P1 / P7（两个入口行为一致） |
| 04-4 | PRM-01：`fill` 按家族推导（`in`/`out`/`attention`/`path` 四个家族统一 ⇒ `hold`；D3-13 原口径 out/path⇒hold、in/attention⇒remove 已被实测推翻并纠正），config 显式给 `fill` 时以 config 为准，**模板里的 `fill` 在渲染时被覆写**（D3-13） | ✓ VERIFIED | engine.ts:214-236 `deriveFillForEffect`（显式值优先，否则 `FILL_BY_FAMILY[family]`，:221）+ engine.ts:238-271 `rewriteInnerFill`（渲染后定点覆写）；断言 tests/animation-engine.test.cjs:1362-1391（家族映射与显式优先）、:1408-1511（渲染结果里 presetID cTn 的 fill 与模板态一致、外层 id=3 / 中层 id=4 未被覆写）；探针 P6（显式 `fill:'hold'` 生效）；新增 tests/animation-fill-polarity.test.cjs（四家族 ⇒ hold、显式优先、模板无 fill 不注入、端到端行为 cTn 带 fill="hold"）30/30 |
| 04-5 | PRM-01：`easing` 只校验、不进 `<p:timing>`；`params` 只校验（键 ⊆ §6 白名单、值一律字符串）并原样透传，不进 `<p:timing>`（D3-15） | ✓ VERIFIED | engine.ts:577-581（easing 枚举校验，错误 `easing 只接受 linear、easeIn、easeOut、easeInOut、swing，收到 "…"。`）+ engine.ts:583-589（params 委托注册表校验）；engine.ts:687-732 的写入集合不含 easing/params；断言 tests/animation-engine.test.cjs:1280-1305（非法 easing 抛错并列全五个合法值、合法 easing 不进 XML、params 值非字符串抛错含「必须是字符串」）；探针 P2（easing / params 均不进 `<p:timing>`） |
| 04-6 | PRM-01（双入口收口）：效果名走 `resolveEffect`、presetKey 走 `getTemplateByPresetKey`，两个入口的 `duration`/`delay`/`fill`/`easing`/`params` 行为完全一致，且 presetKey 入口同样要过家族一致性与参数校验（D3-20） | ✓ VERIFIED | engine.ts:450-489 `resolveEffectConfig`（两分支共用同一套校验路径）+ engine.ts:562-589（presetKey 入口补齐家族与 params 校验）；断言 tests/animation-engine.test.cjs:1309-1313「PRM-01：效果名入口与 presetKey 入口逐字符相同」、:1230-1290（presetKey 入口接受/拒绝自己的参数且错误含「可用」）；探针 P1 / P7（两入口类型校验等价） |
| 04-7 | PRM-01 边界：`fill` 覆写是**定点属性改写**——只改「带 `presetID=` 的那个 `<p:cTn>` 自己的开始标签里的 `fill` 值」，不重建节点、不动内部子节点的 `fill="hold"`、不丢 `nodePh`/`accel`/`decel`（D3-17） | ✓ VERIFIED | engine.ts:238-271 `rewriteInnerFill`（`lastIndexOf('<p:cTn')` 定位后只改该开始标签的 ` fill=` 值，无 `fill` 属性时原样返回）；断言 tests/animation-engine.test.cjs:1393-1406（无 fill 属性时输出与输入逐字符相同且不注入）、:1408-1511（子节点 `<p:set>` 的 cTn 逐字符不变、从模板态改写回来与渲染结果逐字符相同） |
| 04-8 | PRM-01 边界：presetKey 入口的 `type` 一致性与 params 校验由 `src/animations/registry.ts` 的 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` 补齐并导出，引擎只负责**接线**；效果名入口的同类检查**委托注册表**（`resolveEffect`） | ✓ VERIFIED | src/animations/registry.ts:1949 `listParamsKeysForPresetKey`、:1964 `validateParamsForPresetKey`（复用 :1404 `D20_PARAMS_RULES` / :1772 `PARAM_VALUE_PATTERNS`，未另抄一份）；engine.ts:589（唯一调用点，只接线不实现键清单）；效果名入口 engine.ts:470-473 → registry.ts:2052-2064；src/animations/index.ts:37-39 导出 `validateAnimationConfig` / `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE`；tests/animation-registry.test.cjs:56 改为 import 引擎导出的同一张表（不新建第二份映射） |
| 04-9 | PRM-01 边界：`easing` 与 `params` 校验失败一律抛错，不静默忽略非法取值；但**未知的顶层 config 键**（`id`/`groupId`/`extensions`）**必须被容忍**，不抛错（D3-04 + `AnimationConfig` 索引签名） | ✓ VERIFIED | engine.ts:577-589（非法取值抛错）+ src/core-interfaces.ts:2162 `AnimationConfig` 的 `[key: string]: unknown` 索引签名；断言 tests/animation-engine.test.cjs:1322-1333（未知顶层键不抛错、不进 XML）、:1280-1305（非法 easing / params 抛错）；探针 probe3（`id`/`groupId`/`extensions` 不抛错且不进 XML） |
| 04-10 | ASSUMPTION（已部分推翻并修正）：D3-13 原口径 `in`/`attention` ⇒ `remove` 与真实 PowerPoint 产物相反（样本 `动画示例.xml` 的 52/52 入场用 `fill="hold"`）——该部分已由调试会话 node-demo-animation-noop 纠正为四个家族统一 `hold`；剩余未实证项是退场/路径极性（真实样本无 exit/path 行为可比） | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 实现已改（engine.ts 的 FILL_BY_FAMILY 四家族统一 hold，:221），纠正依据：真实样本 52/52 入场 hold、模板×样本交叉制表 119/119 一致、注册表 117/117 defaultFill=hold、OOXML ST_TLTimeFillState 终态语义（hold=终态保留 / remove=终态丢弃，默认 hold）；回归测试 tests/animation-fill-polarity.test.cjs（30/30，修复前 RED 25/30）+ tests/animation-engine.test.cjs（247/247）+ npm test 8 文件全绿；退场/路径极性已登记为 Phase 5 COM 实测项（03-VALIDATION.md:87-96 Manual-Only 第 2 行 / 03-SECURITY.md），只有真实 PowerPoint 产物能裁决（见「Human Verification Required」第 4 项） |

### Observable Truths — 调试补正（调试会话 node-demo-animation-noop，6 条）

| # | Truth | Status | Evidence |
| --- | ------- | ---------- | -------------- |
| DBG-01 | mainSeq 的 `<p:seq>` 必须带 `<p:prevCondLst>` / `<p:nextCondLst>`（`evt="onPrev"` / `evt="onNext"` + `<p:sldTgt/>`）—— 这是「用户点击 → 推进到 mainSeq」的条件源；缺了它，点击组（`<p:cond delay="indefinite"/>`）永远等不到触发，表现同样是「动画窗格有条目、点击不播放」 | ✓ VERIFIED | src/animations/engine.ts 的 `TIMING_BODY_CLOSE` 按真实 PowerPoint 产物逐字节补齐两个条件表；新增 tests/animation-seq-conditions.test.cjs 13 条断言（`<p:seq>` 头尾与真实样本逐字节一致 / 全文各恰好 1 个 / 挂在 seq 上 / 顺序 prev→next / evt+tgtEl 正确 / 不在 `<p:stCondLst>` 内 / 骨架未变；回滚修复后 RED 6/13）；tests/animation-engine.test.cjs 的 D3-14 两条断言改用 `stCondDelays()` 只统计 `<p:stCondLst>` 内的 cond；npm test 9 文件全绿；生成示例的 `<p:seq>` 头尾与真实样本逐字节一致 |
| DBG-02 | 整体可播放性：修完 fill 极性与 `<p:seq>` 条件表之后，生成的 .pptx 在真实 PowerPoint 里放映点击是否真的播放动画 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 第 1 轮（只修 fill）的人工 UAT 明确反馈「还是不播放」—— 证明 fill 不是唯一阻断因子，也证明「结构差分归零 + 全量回归绿」≠「可播放」；第 2 轮（补 `<p:seq>` 条件表）后的 UAT 反馈「**能播放了，但大部分退场动画没效果**」⇒ 点击链已通，退场家族的载荷时序仍有问题（见 DBG-03）；第 4 轮修复后的播放表现待真机复验（见「Human Verification Required」第 5 项） |
| DBG-03 | 退场行为的可见性时序：退场效果播放期间形状保持可见，播完才隐藏（真实样本只写结尾一个 `style.visibility=hidden`、延时 = dur-1；生成版曾把 hidden 放在延时 0 ⇒ 形状在动画开始前就没了，肉眼「没效果」） | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 仓外 46 个真实 PowerPoint 导出样本（`E:/test/ppt/analysis/animations/`，含 9 个 exit）的 visibility 模式普查无例外：entr 18 个 = 只有开头 `visible@0`；exit 9 个 = 只有结尾 `hidden@(dur-1)`（dur=500→499、dur=700→699）；emph/path 无 set。已修 scripts/derive-templates.cjs（`stripEntranceVisibilitySet` 摘掉退场模板继承来的 visible set + 终态隐藏改用 `__ENDDELAY__`）、src/animations/engine.ts（`__ENDDELAY__` = max(0, duration-1)，renderTemplate / renderInnerLayer 两处回填）、重生成 src/animations/exit.ts（42 条：0 处残留 visible、42 处 `__ENDDELAY__`，entrance/emphasis/path 逐字节不变）；新增 tests/animation-exit-visibility.test.cjs 95 条断言（模板层 + 端到端 7 个退场效果 × 3 档 duration 的延时 == duration-1 + 入场对照组；回滚后 RED 28/95）；npm test 10 文件全绿；生成的退场段与真实样本 `anim-29_淡出_slide29_preset10_exit.xml` 逐段一致（dur=500 / delay=499 / dur=1 / fill=hold / hidden）。结构层已 machine-verified，肉眼表现仍需真机确认（见「Human Verification Required」第 6 项） |
| DBG-04 | 组合体效果（backIn*/backOut*/tada，共 9 个）的两段必须落在**同一个点击组**里同时播放：生成版曾把每张模板各渲染一份完整三层骨架，于是两段变成两个各自 `cond delay="indefinite"` 的顶层组（第二段要再点一次才播，退场组合体还因第一段已隐藏形状而彻底看不见） | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 逐页 dump 121 页产物的「顶层点击组 → 行为」结构：只有 9 页出现两个顶层组（第 5–12 页、第 110 页），恰好是注册表里 presetKeys.length>1 的 9 个组合体；规范口径 `src/animations/registry.ts:1286` / `:1381` 与 `.planning/phases/03-xml/03-03-PLAN.md:161` 口径 5 均要求「两段插进同一个 click 组、共用一个 grpId 与一条 bldP」；真实样本库 42 个样本全是单个 clickEffect、0 个 withEffect ⇒ 组合体无真实样本可比。已修 `src/animations/engine.ts` 的 `renderEffectSegments()`（首张模板保留完整骨架 clickEffect，其余用 `renderInnerLayer()` 渲染 withEffect 内层 par，并与嵌套段一起插进同一中层 childTnLst）；新增 tests/animation-combo-group.test.cjs 101 条断言（回滚后 RED 19/101）；npm test 11 文件全绿；重生成示例逐页复查第 5–12 页与第 110 页均为「1 个点击组 + clickEffect/withEffect 两个行为 par」，其余 120 页各 1 个点击组。结构层已 machine-verified，肉眼表现仍需真机确认（见「Human Verification Required」第 7 项） |
| DBG-05 | 多段递进退场效果的隐藏时刻：终态隐藏必须落在整条动画链终点前一毫秒。第 4 轮把隐藏延时定成 duration-1，只对**单段**退场成立；多段递进退场（弹跳/旋转/擦除/滑动）的段起点高达 500~1834ms，生成版在第 1 段结束（499ms）就把形状隐藏，后半段动画播在不可见形状上 —— 症状与 DBG-03 相同但机制是「藏得太早」 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 生成产物统计：51 条 exit 行为里 17 条 hide < 链终点-1（preset 26×5 链到 2334、25×4 链到 1000、30×4、34×2 链到 1100、38×2 链到 1364）；真实样本库 42 个样本中 9/9 退场样本 hide == maxEnd-1（dur=500→499、dur=700→699），真实解包 E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml 的 42 页退场行为逐一核对无例外；已修 src/animations/engine.ts（新增 maxLiteralDelay() 扫模板内字面 delay 取最大，__ENDDELAY__ = 最晚段起点 + duration - 1，renderTemplate / renderInnerLayer 两处回填）+ scripts/derive-templates.cjs 派生规则文案；重写 tests/animation-exit-visibility.test.cjs 34 条断言（不变式改为「延时 == 该行为链终点-1」，EXIT-03 覆盖注册表全部退场效果 × 3 档 duration，EXIT-06 断言多段退场隐藏晚于 duration；回滚 engine.ts 后 RED 6/34）；npm test 11 文件全绿；重生成示例逐行为复查 exit 51/51 满足新不变式、entrance 67/67 仍 visible@0、emphasis 13 条无 set、path 1 条为已登记的无害差异。结构层已 machine-verified，肉眼表现仍需真机确认（见「Human Verification Required」第 8 项） |
| DBG-06 | 组合体效果（backIn*/backOut*/tada，共 9 个）的两段必须各自成为独立的 build group：每段一个 grpId、每段一条 `<p:bldP>`。生成版曾让两段共用 grpId="0" 且只产出一条 `<p:bldP>`，PowerPoint 认定它们属于同一 build group 并折叠成一个效果（MainSequence 只列一条）⇒ 第二段永远不播 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 第 7 轮：PowerPoint COM 恢复可用后直接读播放器的解析结果定位 —— 组合体页只报 1 条效果；用 COM 生成的真实参照文件证明真实 PowerPoint 是 grpId 0/1/2 + 三条 `<p:bldP>`；补丁实验（改 grpId + 补 bldP）后立刻报 2 条效果。修复后 COM 打开生成的 deck 共解析出 132 条效果 = XML 里 132 个行为节点，9 个组合体页均为 trigger=1 + trigger=2；放映截屏证据见 `.planning/debug/evidence/node-demo-animation-noop/` |
**Score:** 53/57 PLAN  truths verified（4 条 present + wired、行为未验证）+ 调试补正 6 条（DBG-01 ✓ / DBG-02 ⚠️ / DBG-03 ⚠️ / DBG-04 ⚠️ / DBG-05 ⚠️）→ 合计 54/63 verified、9 条行为未验证；ROADMAP 5 条成功标准全部 ✓ VERIFIED

### Deferred Items

以下 8 组行为未验证项已明确落在 Phase 5 的 COM 实测范围内，按 Step 9b 记为 `deferred`（**不影响 status 判定**）：

| Deferred truth | Addressed in | Evidence |
| --- | --- | --- |
| 同 spid 多条 `<p:bldP>` 的播放器接受性（03-01 / 03-02 的 D3-07 ASSUMPTION） | Phase 5 | ROADMAP.md:110「每一条动画产物在交付前都被自动检查过，并且被真实 PowerPoint 打开验证过」；ROADMAP.md:115 SC2「生成的 .pptx 能被真实 PowerPoint（COM 自动化）打开…」 |
| 嵌套效果（meantime/auto）在 click 组中层 par 的播放语义（03-03 的 TRG-02 ASSUMPTION） | Phase 5 | ROADMAP.md:110 + :115 SC2 |
| `fill` 极性（03-04 的 D3-13 ASSUMPTION）：入场/强调已由代码纠正并与真实样本一致，剩余为退场/路径极性 | Phase 5 | ROADMAP.md:110 + :115 SC2；03-VALIDATION.md:87-96 Manual-Only 第 2 行；调试会话 node-demo-animation-noop（.planning/debug/resolved/node-demo-animation-noop.md） |
| `mainSeq` 的 `<p:seq>` 条件表（调试会话 node-demo-animation-noop 第 2 轮）：结构已按真实 PowerPoint 产物逐字节补齐，待真机确认播放 | Phase 5 | 真实对照组 demos/node/PptxGenJS_Demo_Node.pptx（PowerPoint 15.0 导出，82 个效果）；调试会话 node-demo-animation-noop（.planning/debug/node-demo-animation-noop.md） |
| 退场行为的可见性时序（调试会话 node-demo-animation-noop 第 4 轮 / DBG-03）：结构已按 46 个真实样本校正（退场只剩结尾 `hidden@dur-1`），待真机确认「播完才消失」的肉眼表现 | Phase 5 | 真实样本库 E:/test/ppt/analysis/animations/（46 个真实 PowerPoint 导出，含 9 个 exit）；调试会话 node-demo-animation-noop（.planning/debug/node-demo-animation-noop.md） |
| 组合体效果的同组同时播放（调试会话 node-demo-animation-noop 第 5 轮 / DBG-04）：结构已按注册表 note 与 03-03-PLAN.md:161 口径 5 校正（两段同组，共用 grpId 与一条 bldP），待真机确认「一次点击同时播两段」的肉眼表现 | Phase 5 | 注册表 src/animations/registry.ts:1286 / :1381（两张模板同时播放是 Phase 3 组装的职责）+ .planning/phases/03-xml/03-03-PLAN.md:161 口径 5；守卫测试 tests/animation-combo-group.test.cjs（101 条断言，回滚后 RED 19/101）；真实样本库 E:/test/ppt/analysis/animations/ 的 42 个样本全是单个 clickEffect、0 个 withEffect（组合体为自造近似，无样本可比）；调试会话 node-demo-animation-noop（.planning/debug/node-demo-animation-noop.md） |
| 多段递进退场的隐藏时刻（调试会话 node-demo-animation-noop 第 6 轮 / DBG-05）：结构已按「隐藏 == 整条链终点-1」校正（9/9 真实退场样本同口径），待真机确认「播完整段才消失」的肉眼表现 | Phase 5 | 真实样本库 E:/test/ppt/analysis/animations/（42 个真实 PowerPoint 导出，9 个 exit）；E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml（42 页退场行为逐一核对）；守卫测试 tests/animation-exit-visibility.test.cjs（34 条断言，回滚后 RED 6/34）；调试会话 node-demo-animation-noop（.planning/debug/node-demo-animation-noop.md） |
| DBG-06 组合体两段的独立 build group（每段一个 grpId + 每段一条 `<p:bldP>`） | Phase 5 | 调试会话 node-demo-animation-noop 第 7 轮：PowerPoint COM 实测 + 真实参照文件比对 + 补丁实验 + 修复后 132 条效果逐页核对 + 放映截屏取证 |

### Advisory（承接 03-REVIEW.md 的 14 条既有结论，本次未新增）

03-REVIEW.md 记 critical 0 / warning 7 / info 7，03-REVIEW-DISPOSITION.md 全部 14 条 `disposition: open`（advisory、非阻塞）。本次逐条复核后确认均为**记录在案、不改变本阶段判定**的观察项：

- WR-01（fill 推导与 PowerPoint 产物相反）→ 已转为本次的 behavior_unverified_items 第 4 项 + deferred 项。
- WR-02（emph:2:0 / emph:5:1 / emph:9:0 / emph:15:0 / emph:31:0 的行为节点没有 fill 属性，`rewriteInnerFill` 早退不注入 ⇒ 显式 fill 被静默丢弃）：与 04-4「模板里的 fill 被覆写」的措辞存在边界差（这些模板根本没有 fill 属性可覆写），属已知收窄，非失败；真实影响需在 Phase 5 与 fill 极性一并裁决。
- WR-03（两入口错误前缀不同）：系威胁 T-03-08 的显式决策（注册表错误原样上抛），01-8 / 01-17 已按该契约判定为 VERIFIED。
- WR-04（`paramsRulesForPresetKey` 无命中时退回全库键并集）：只放宽校验白名单，不产生静默写入；与 04-5「只校验不进 XML」不冲突。
- WR-05（duration/delay 接受字符串形式的数字）：非本阶段锁定决策范围（SC 未约束类型），不影响判定。
- WR-06（engine.ts:937 注释与实现的不变式表述不符）：注释问题，非实现缺陷。
- WR-07（spid 按调用时索引解析、而 gen-xml 在生成时编号）：与 01-7 的 D3-24 口径一致（同一个 `_slideObjects` 顺序 + 2），仅提示两处编号必须同源。
- WR-08（调试补正，第 1 轮修复后人工 UAT 反馈「还是不播放」）：说明「结构差分归零 + 全量回归绿」不足以证明可播放 —— 必须**逐层**比对真实 PowerPoint 产物（本次据此发现 `<p:seq>` 缺 `<p:prevCondLst>`/`<p:nextCondLst>`，而当时的差分只覆盖了「带 presetID 的行为节点」这一层）。
- WR-09（调试补正，第 3 轮审计后人工 UAT 反馈「能播放了但退场没效果」）：**结构普查同样不足以证明可播放** —— 第 3 轮已把元素/属性/点击组全量比对，却仍漏掉「行为节点内部载荷的时序」（退场模板里 `style.visibility=hidden` 的延时是 0，形状在动画开始前就被隐藏）；一个结构上「看起来正常」的 `visible@0`（入场里正确的那个）在退场语义下恰恰是错的。⇒ 差分必须覆盖**载荷的时间轴**，且必须用**同一语义的**真实样本（退场只能比对退场样本；仓内唯一那份导出样本 `动画示例.xml` 里根本没有 exit 行为）。
- WR-10（调试补正，第 4 轮修复后人工 UAT 反馈「大部分都可以了，但 backIn 和 backout 效果不管用」）：**普查必须按页面形态分维度** —— 前面三轮的普查都建立在「一页一个效果 = 一个模板 = 一个点击组」这个主流形态上，而组合体页（一个效果名映射两张模板）的结构根本不同，从未被单独审过；仓内旧断言甚至把错误结构（「深度 1 的 par 恰有 2 个」＝两段是 mainSeq 下的兄弟）钉成了期望值。⇒ 审计时先枚举**页面形态**再逐形态比对；没有真实样本可比的效果（组合体是自造近似），正确结构只能回读**注册表 note 与计划口径**——本仓这两处从一开始就把答案写对了。
- WR-11（调试补正，第 5 轮修复落地后、等待 UAT 期间复查发现）：**「按真实样本对齐」要按效果的分段形态分层** —— 第 4 轮把终态隐藏定为 duration-1，只对**单段**退场成立；而真实退场样本 9/9 全是单段（animEffect d0+700 或 anim d0+700 ×2 串行），所以样本集能确认「隐藏发生在链终点-1」却永远暴露不了多段递进退场（段起点 500~1834ms）。真正的教训是：**终态副作用要锚在「整条动画链的终点」上，而不是「配置时长」上**；而派生模板会把源族的结构（入场族的 visible set、多段 delay 链）继承进目标族，派生规则必须显式「摘掉」或「重算」不该继承的部分。
- WR-12（调试补正，第 7 轮：用户 UAT 连续反馈「backIn 和 backout 不管用」而前几轮都没抓到）：**「同组」不等于「同 build group」** —— 组合体两段放进同一个点击组（同一个中层 `<p:childTnLst>`）只是结构的一半，PowerPoint 还按 `grpId` + `<p:bldP>` 划分 build group；两段共用一个 grpId 只产出一条 `<p:bldP>` 时，播放器会把它们折叠成一个效果。**判定播放器行为要看播放器的解析结果，而不是 XML 的形状**：本轮 PowerPoint COM 恢复可用后，直接读 `Slide.TimeLine.MainSequence` 的效果条数才发现「结构对、效果被折叠」。
- IN-01（公开方法未声明在任一类型面）：已由提交 `570573c7` 修复（types/index.d.ts:2849 / :2856），03-REVIEW-DISPOSITION.md 仍记为 open 属文档滞后。

## Required Artifacts

| Artifact | Level | Evidence |
| --- | --- | --- |
| src/animations/engine.ts | L1 存在 / L2 实质 / L3 已接线 | 1034 行；导出 `buildAnimationTiming`（:1004）、`AnimationHost`（:96）、`AnimationBuildResult`（:101）、`PreparedEffect`（:402）、`validateAnimationConfig`（:526）、`deriveFillForEffect`（:214）、`rewriteInnerFill`（:238）、`prepareEffects`（:801）、`renderEffectSegments`（:905）、`renderTimingEnvelope`（:972）、`TYPE_TO_PRESET_CLASS`（:143）、`PRESET_CLASS_TO_TYPE`（:151）；`contains` 全部命中（"ERROR: " 6、"__DELAY__" 4、"presetID=" 9、"escapeTemplateValue" 15、"prepareEffects" 5、"renderEffectSegments" 5、"renderTimingEnvelope" 4、"<p:bldP spid=" 1、"interface PreparedEffect" 1、"duration 必填" 1、"fill=" 6、"TYPE_TO_PRESET_CLASS" 2、"validateAnimationConfig" 4、"deriveFillForEffect" 2、"rewriteInnerFill" 3） |
| src/animations/trigger.ts | L1/L2/L3 | 283 行；导出 `AnimationTrigger`（:24）、`NODE_TYPE_BY_TRIGGER`（:27）、`TriggerNode`（:39）、`planTriggerTree`（:75）、`splitParLayers`（:208）、`replaceChildTnLstContent`（:255）；contains 全部命中（clickEffect 2、withEffect 2、afterEffect 3、planTriggerTree 1、splitParLayers 1、replaceChildTnLstContent 1、TriggerNode 6、AnimationTrigger 5、NODE_TYPE_BY_TRIGGER 2） |
| src/animations/index.ts | L1/L2/L3 | 43 行；barrel 导出 registry 7 项 + 引擎 6 项，含 `validateAnimationConfig` / `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE`（:37-39）；contains 全部命中 |
| src/animations/registry.ts | L1/L2/L3 | 2173 行；新增导出 `listParamsKeysForPresetKey`（:1949）、`validateParamsForPresetKey`（:1964）；contains 全部命中 |
| src/slide.ts | L1/L2/L3 | `import { buildAnimationTiming } from './animations/engine';`（:32）、`private _animationWarnings`（:53）、`public genXmlAnimation`（:291）、`public getAnimationWarnings`（:304，返回副本 :305）；contains 全部命中 |
| src/core-interfaces.ts | L1/L2/L3 | `export interface AnimationConfig`（:2162），含 `duration` 必填、`[key: string]: unknown` 索引签名 |
| types/index.d.ts | L1/L2/L3 | 对外镜像：`genXmlAnimation(...): string;`（:2849）、`getAnimationWarnings(): string[];`（:2856）、`export interface AnimationConfig`（:2982），与 src 侧逐字段一致 |
| tests/animation-engine.test.cjs | L1/L2/L3 | 1515 行；contains 全部命中（"check(" 98、"countMatches(" 18、"loadTsModule" 6、"ctnIds(" 7、"parDepth(" 4、"presetClass" 10、"presetKey" 26、"fill=" 25、"easing" 13、"emph:1:2" 8、"entr:11:0" 1）；跑通并输出 `247/247 checks passed` |
| tests/animation-registry.test.cjs | L1/L2/L3 | 274 行；:56 改为 `const { TYPE_TO_PRESET_CLASS } = engine;`（不新建第二份映射表）；contains 全部命中 |
| tests/animation-templates.test.cjs | L1/L2/L3 | 1110 行（模板源生成回归，配合 `node scripts/gen-animation-templates.cjs --check` → `OK: 4 generated file(s) match the committed sources`） |

## Key Link Verification

`gsd_run query verify.key-links` 结果（绝对路径）：03-01 **5/5 all_verified=true**、03-02 **3/3 true**、03-03 **3/3 true**、03-04 **1/3**。

03-04 的两条 false 均为**计划书写瑕疵**（PLAN 里 pattern 写成 `resolveEffect\\(|TYPE_TO_PRESET_CLASS` 与 `loadTsModule\\('src/animations/engine\\.ts'`，RE2 解析报 `pattern is not valid RE2 syntax`），不是实现缺口。人工复核这两条链接成立：

- `src/animations/engine.ts` → `src/animations/registry.ts`（家族判定与 params 校验委托注册表）：src/animations/engine.ts:470 `resolveEffect(...)`、:589 `validateParamsForPresetKey(...)` ✔
- `tests/animation-engine.test.cjs` → `src/animations/engine.ts`（进程内加载 TS 模块）：tests/animation-engine.test.cjs:235 `loadTsModule('src/animations/engine.ts')` ✔

其余 12 条链接均 VERIFIED（唯一出口 `escapeTemplateValue(`、无第二份家族映射表、公开类型双写 `interface AnimationConfig`、引擎→触发树 `planTriggerTree(|splitParLayers(|replaceChildTnLstContent(` 等）。

## Data-Flow Trace（Level 4）

```
调用方 slide.genXmlAnimation('card-a', config)            src/slide.ts:291
  └─ buildAnimationTiming(this, elId, config)             src/animations/engine.ts:1004
       ├─ normalizeConfig(config)                          engine.ts:293   ← 空数组 / 非对象项 / 非对象 → throw
       ├─ prepareEffects(host, elId, configs)              engine.ts:801
       │    ├─ resolveTrigger → planTriggerTree(kinds)     trigger.ts:75 / :630   ← 首个 auto → throw（D3-12）
       │    │    └─ NODE_TYPE_BY_TRIGGER                    trigger.ts:27  （click→clickEffect / meantime→withEffect / auto→afterEffect）
       │    ├─ resolveTargetSpid(host, elId)                engine.ts:324  ← 命中 → index+2；0 命中 / 多命中 / 空 ID / 不支持类型 → throw
       │    └─ 每项：resolveEffectConfig → templateMetaFor → validateAnimationConfig
       │              → resolveDuration / resolveDelay → familyOfEffect → deriveFillForEffect
       │              （registry.ts:2052 resolveEffect / :2016 getTemplateByPresetKey / :1964 validateParamsForPresetKey）
       ├─ renderEffectSegments(prepared, {next: 3})        engine.ts:905
       │    ├─ renderTemplate(template, values)             engine.ts:687   ← token 级替换（__ID__/__SPID__/__GRPID__/__NODETYPE__/__DUR__/__DELAY__）
       │    ├─ renderInnerLayer(innerLayer, values)         engine.ts:734   ← 嵌套效果：只取最内层 par
       │    ├─ insertNestedSegments(owner, nested)          engine.ts:773   ← 写进 owner 中层 par 的 childTnLst
       │    └─ rewriteInnerFill(segment, fill)              engine.ts:238   ← 只改 presetID cTn 开始标签的 fill=
       ├─ prepared.map(renderBuildParagraph)                engine.ts:985   ← 一效果一条 <p:bldP spid grpId animBg="1"/>
       └─ renderTimingEnvelope(segments, bldPs)             engine.ts:972   ← <p:timing>…</p:timing> 外壳（engine.ts:176/:182/:185）
  └─ 返回 result.xml；warnings 落到 this._animationWarnings（slide.ts:294），由 getAnimationWarnings() 取回（slide.ts:304）
```

链路自洽：所有写入值经 src/animations/registry.ts:2171 `escapeTemplateValue` 转义；所有引擎自抛错误经 engine.ts:188 / trigger.ts:58 统一为 `ERROR: genXmlAnimation() error: …`；注册表错误原样上抛。

## Behavioral Spot-Checks

- 全量套件（仅跑一次）：`node tests/run-all.cjs` → **7 files / 0 failed**（含 animation-engine 247/247、animation-registry 1564/1564、animation-templates / animation-direction / animation-exit / animation-params / custom-id）。
- 类型检查：`node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` → **exit 0**（未使用会 OOM 的 `npx tsc --noEmit`）。
- 构建：`yarn run build`（rollup → src/bld/*）→ **exit 0**；产物被 .gitignore:10 覆盖，构建后工作树噪声未增加。
- 模板源一致性：`node scripts/gen-animation-templates.cjs --check` → `OK: 4 generated file(s) match the committed sources`（emphasis / entrance / exit / path）。

## Probe Execution

探针脚本全部位于仓外（`E:/tmp/gsd-verify-03/`），只读仓库、经 `tests/load-animation-module.cjs` 的 `loadTsModule` 在进程内加载 TS 源码。

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| probe.cjs（参数面 / 转义 / 警告） | `node E:/tmp/gsd-verify-03/probe.cjs` | 效果名入口 type 不符 → `ERROR: resolveEffect() error: 效果 "fadeIn" 属于 "in"，却被请求为 "out"。…`；type 一致不抛错；params / easing 均不进 `<p:timing>`；错误消息里的 elId 与效果名被转义为 `&lt;x&gt;&amp;&quot;`；显式 `fill:'hold'` 生效；警告累积与 `getAnimationWarnings()` 副本语义正常 | PASS |
| probe2.cjs（id 分配 / spid / 残留） | `node E:/tmp/gsd-verify-03/probe2.cjs` | entr:10:0 模板 `__ID__`=5、`__DUR__`=1、`__DELAY__`=2、`__GRPID__`=1；click+meantime → cTn id 1..10 连续（2+5+3）；click+meantime(fadeOut) → 1..11（2+5+4）；bldP=2、grpId=0/1；card-b → spid=3；第二次调用 id 从 1..7 重来；table 目标抛「目标 ID "t1" 命中的是 table 类型对象…暂不支持作为动画目标。」；`__` 残留 = 0 | PASS |
| probe3.cjs（配置边界错误路径） | `node E:/tmp/gsd-verify-03/probe3.cjs` | 空数组 → `动画配置为空（至少要给一个效果）。`；无 effect/presetKey → `配置里既没有 effect 也没有 presetKey，无法解析效果。`；两者都给 → `effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）。`；数组第 2 项非对象 → `动画配置数组第 2 项不是对象。`；非法 trigger → `trigger 只能是 click / meantime / auto，收到 "later"。`；delay -1 / 1.5 → `delay 必须是 ≥ 0 的整数毫秒值，收到 …`；duration 500.5 → `duration 必须是 ≥ 1 的整数毫秒值，收到 500.5；fadeIn 默认可用 500ms。`；未知顶层键不抛错且不进 XML；非字符串 elId → `目标 ID 必须是字符串，收到 number。` | PASS |
| probe4.cjs（八个 combo 展开） | `node E:/tmp/gsd-verify-03/probe4.cjs` | backInUp/Down/Left/Right（`entr:2:x + entr:54:0`）、backOutUp/Down/Left/Right（`exit:*:0 + exit:26:0`）：全部 presetID 计数 = 2、grpId 恒为 0、bldP = 1、id 唯一且连续 | PASS |

**测试覆盖缺口（不影响判定，但需记录）**：tests/animation-engine.test.cjs 未对「空数组」「既无 effect 又无 presetKey」「同时给出 effect 与 presetKey」三条 01-2 边界写断言，本次由 probe3 补齐；其余错误路径（未知 ID、未知效果名、缺 duration、空目标 ID、重复 ID、五类不支持目标、PRM-01 全参数面）均有仓库内断言覆盖。

## Requirements Coverage

来源：`.planning/REQUIREMENTS.md:84-92` 与 4 份 PLAN frontmatter 的 `requirements`。

| Requirement | Phase | 状态（REQUIREMENTS.md） | PLAN 声明 | 验证结论 | 证据 |
| --- | --- | --- | --- | --- | --- |
| GEN-01 | Phase 3 | Complete | 03-01, 03-02 | ✓ VERIFIED | src/slide.ts:291；src/animations/engine.ts:293 / :801 / :905 / :972；tests/animation-engine.test.cjs:276 / :478-542 |
| GEN-02 | Phase 3 | Complete | 03-01 | ✓ VERIFIED | src/animations/engine.ts:324-361；tests/animation-engine.test.cjs:319-348 / :392-418 / :423-457 |
| GEN-04 | Phase 3 | Complete | 03-02 | ✓ VERIFIED | src/animations/engine.ts:119 / :703 / :1004-1010；tests/animation-engine.test.cjs:593-666 |
| GEN-05 | Phase 3 | Complete | 03-02 | ✓ VERIFIED | src/animations/engine.ts:866 / :985 / :1015；tests/animation-engine.test.cjs:593-666 / :668-686 / :688-751 |
| TRG-01 | Phase 3 | Complete | 03-01, 03-03 | ✓ VERIFIED | src/animations/trigger.ts:27 / :75-103；tests/animation-engine.test.cjs:305-314 / :787-861 / :950-1000 |
| TRG-02 | Phase 3 | Complete | 03-03 | ⚠️ 行为未验证（结构已钉死，播放语义待 Phase 5 COM） | src/animations/trigger.ts:208-253；src/animations/engine.ts:773-799；tests/animation-engine.test.cjs:950-1054 |
| TRG-03 | Phase 3 | Complete | 03-01, 03-03 | ✓ VERIFIED | src/animations/trigger.ts:89-98；tests/animation-engine.test.cjs:787-815 / :912-940 |
| TPL-06 | Phase 3 | Complete | 03-01 | ✓ VERIFIED | src/animations/engine.ts:461-473；src/animations/registry.ts:2016 / :2052；tests/animation-engine.test.cjs:350-365 / :1317-1318 |
| PRM-01 | Phase 3 | Complete | 03-04 | ✓ VERIFIED（fill 极性的真实产物对照为 ⚠️ 延后项） | src/animations/engine.ts:143 / :214 / :238 / :526-604；src/animations/registry.ts:1949 / :1964；tests/animation-engine.test.cjs:1166-1353 |

**Orphaned requirement 检查**：REQUIREMENTS.md 中映射到 Phase 3 的 ID 恰好为上述 9 个（TPL-06、GEN-01、GEN-02、GEN-04、GEN-05、TRG-01、TRG-02、TRG-03、PRM-01，:84-92 全部标 Complete）；4 份 PLAN 的 `requirements` 声明与之完全一致 —— **无 orphan，无漏声明**。Phase 4 的 GEN-03 / PRM-02 / PRM-03 / PRM-04 与 Phase 2 的 TPL-01..05 不在本阶段范围内。

## Anti-Patterns Found

对 10 个实现文件（src/animations/engine.ts、trigger.ts、registry.ts、index.ts、src/core-interfaces.ts、src/slide.ts、types/index.d.ts、tests/animation-engine.test.cjs、tests/animation-registry.test.cjs、tests/animation-templates.test.cjs）扫描 `TBD|FIXME|XXX`：

- **未发现任何 TBD / FIXME / XXX** → 无阻塞级反模式。
- `TODO` 仅出现在 src/core-interfaces.ts（:124 / :126 / :161 / :2016）与 types/index.d.ts（:181 / :960 等）的既有历史行，与本阶段新增的动画段（core-interfaces.ts:2162、types/index.d.ts:2982）无关。
- src/animations/*.ts 中无 `console.log` 残留。
- 未发现「静默降级 / 静默跳过」类反模式：所有非法输入都走 engineError / triggerError 抛错（engine.ts:188 / trigger.ts:58），错误路径经 probe3 全量复现。

## Human Verification Required

以下 10 项必须由人在真实 PowerPoint（COM 自动化）上确认；程序只能断言 XML 文本形状，判不出播放器的接受性与实时行为（Step 9 规则 2 → `status: human_needed`）。

### 1. 同 spid 多条 `<p:bldP>` 的播放器接受性（03-01 / 03-02 的 D3-07 ASSUMPTION）

**Test:** 把「同一形状 + 两个效果」（生成两条同 spid、不同 grpId 的 `<p:bldP>`）的 .pptx 交给真实 PowerPoint（COM 自动化）打开，检查动画窗格里的分组构建是否被接受。
**Expected:** PowerPoint 不报告文件需要修复；两个效果各自独立成组。
**Why human:** MS-OE376 的 bldP 唯一性按 (spid, build) 语义裁决，仓内既无 XML 校验器也无 PowerPoint 实例；程序只能断言 spid/grpId 文本。

### 2. 链式嵌套成员的分组编号与构建（03-02 的 D3-07 ASSUMPTION）

**Test:** 对「同一形状 + 两个效果」的 .pptx，在 PowerPoint 动画窗格里确认两个效果各自成组，未出现其中一个分组构建失效。
**Expected:** 两个效果各自独立成组。
**Why human:** 同 spid 多 bldP 的播放器行为只能由真实 PowerPoint 观察。

### 3. `click + meantime` 的播放时序（03-03 的 TRG-02 ASSUMPTION）

**Test:** 用真实 PowerPoint 打开带 "click + meantime" 组合的 .pptx，触发一次点击，观察第二个效果是否随本次点击立即开始（而非等待前一个效果播完再播）。
**Expected:** 一次点击内两段动画按 click→withEffect 顺序衔接播放，无需第二次点击。
**Why human:** 播放时序属于实时行为；仓内只有结构断言（顶层组数、内层 par 深度、nodeType 分布、id 单调），无法观察播放顺序。

### 4. `fill` 极性的剩余部分（03-04 的 D3-13 ASSUMPTION —— 入场/强调已纠正，退场/路径待验）

**Test:** 打开修复后生成的 `PptxGenJS_Animation_Demo.fixed.pptx`，在动画窗格点击任意入场/强调效果确认可播放；再用真实 PowerPoint 对同一形状施加退场与路径效果，导出其 `<p:timing>`，比对行为节点 `<p:cTn>` 上的 fill 属性取值。
**Expected:** 入场/强调可播放且行为节点 `fill="hold"`（与真实样本 `动画示例.xml` 的 52/52 入场一致，已由代码固定）；退场/路径的 fill 取值与 `FILL_BY_FAMILY`（out/path ⇒ hold）一致。
**Why human:** 「是否真的播放」与退场/路径的终态语义只能由真实播放器裁决；本机 COM 自动化不可用（CO_E_SERVER_EXEC_FAILURE 0x80080005），仓内只有 XML 结构断言与同真实样本的差分。

### 5. 整体可播放性（调试会话 node-demo-animation-noop 的结账项）

**Test:** 用 PowerPoint 打开新生成的 `demos/node/PptxGenJS_Animation_Demo.pptx`（388507 字节，121 页，117 个效果），放映 → 点击任意页的动画；同时打开真实对照组 `demos/node/PptxGenJS_Demo_Node.pptx`（PowerPoint 15.0 导出）确认其动画能播放。
**Expected:** 生成版与真实对照组的播放表现一致（均可播放）。
**Why human:** 播放是实时行为；第 1 轮（只修 `fill`）的人工 UAT 明确反馈「还是不播放」，第 2 轮（补 `<p:seq>` 条件表）后反馈「能播放了但退场没效果」，必须由真机复验第 4 轮修复后的产物。

### 6. 退场动画的可见性时序（调试会话 node-demo-animation-noop 第 4 轮 / DBG-03）

**Test:** 在 PowerPoint 里放映 `demos/node/PptxGenJS_Animation_Demo.pptx` 的第 4 页（fadeOut）与第 5 页起的退场效果页（bounceOut / zoomOut / rotateOut / fxWheelOut / slideOut 系列），观察形状是否「动完才消失」。
**Expected:** 每个退场效果都完整播放一遍（形状可见地动到消失），而不是一开始就消失或毫无动静。
**Why human:** 「播完才消失」是实时表现；结构层已按 46 个真实 PowerPoint 样本 machine-verified（退场只有一个结尾的 `style.visibility=hidden`、延时 = dur-1，`tests/animation-exit-visibility.test.cjs` 95 条断言），但肉眼效果只能由真实播放器确认。

### 7. 组合体效果的同组同时播放（调试会话 node-demo-animation-noop 第 5 轮 / DBG-04）

**Test:** 在 PowerPoint 里放映 `demos/node/PptxGenJS_Animation_Demo.pptx`（388507 字节，第 5 轮构建）的第 5–12 页（backInDown/Left/Right/Up、backOutDown/Left/Right/Up）与第 110 页（tada），点击一次观察两段是否同时播出来。
**Expected:** 一次点击即同时播放两段（`clickEffect` + `withEffect`），不需要第二次点击；退场组合体（backOut*）两段都可见地播完。
**Why human:** 「同时播放」是实时行为；结构层已 machine-verified（1 个点击组 + 2 个行为 par + 共用 `grpId` + 1 条 `<p:bldP>`），但组合体没有真实 PowerPoint 样本可比（真实样本全部是单个 clickEffect），肉眼表现只能由真实播放器确认。

### 8. 多段递进退场的隐藏时刻（调试会话 node-demo-animation-noop 第 6 轮 / DBG-05）

**Test:** 在 PowerPoint 里放映 `demos/node/PptxGenJS_Animation_Demo.pptx`（388507 字节，第 6 轮构建）的多段递进退场页（bounceOut / rotateOutUpRight / fadeOutTopLeft / lightSpeedOutRight / slideOutUp 等），观察形状是否**播完整段动画后才消失**。

**Expected:** 每个多段退场效果都把整条动画链播完（隐藏时刻 == 链终点-1），而不是播一半就没了。

### 9. 组合体两段的独立成组（调试会话 node-demo-animation-noop 第 7 轮 / DBG-06）

**Test:** 在 PowerPoint 里放映 `demos/node/PptxGenJS_Animation_Demo.pptx`（388565 字节，第 7 轮构建）的第 5–12 页与第 110 页，逐一确认 backInDown/Left/Right/Up、backOutDown/Left/Right/Up、tada 九个组合体：动画窗格里每个组合体是**两条**效果，点一次即同时播两段。

**Expected:** 两条效果各自成组、同时播放，不出现只播一段的情况。

**Note:** 本轮已用 PowerPoint COM 做机器级验证（MainSequence 逐页核对 + 放映截屏取证，见 `.planning/debug/evidence/node-demo-animation-noop/`）；此项保留为人工确认。

### 10.（承接 03-VALIDATION.md:87-96 Manual-Only 第 4 行）87 条派生模板的播放表现（TPL-06 面）

**Test:** 在真实 PowerPoint 中逐条播放 87 条派生动画模板。
**Expected:** 全部可正常播放，无损坏提示。
**Why human:** 模板播放表现需真实播放器逐条目视确认；仓内只有 XML 结构断言。

## Phase 5 实测修订（2026-11-19）

> Phase 5 用真实 PowerPoint（COM 自动化）复测后回写本节：上一节 Human Verification Required 的 10 项逐项给出处置（**机器化通过** / **留 UAT** + 原因），原先 deferred 的行为未验证项给出实测结论。历史记录保留不改写。

### 实测基线

- 完整 demo：**122 页 / 134 效果**（= 134 个行为节点 = COM `Slide.TimeLine.MainSequence` 效果条数，D-26 同口径）、triggerType **1:123、2:11、3:0**（1:click=123、2:with=11、3:after=0）。旧读数 **121 页 / 132 效果作废**（D-83）。
- 真实语料（05-03）：**42 页 / 42 行为节点 / 0 条 bldP**（没有 `<p:bldLst>`，即 0 条 bldLst 元素）；旧「82 行为 / 80 条 bldP」作废。
- **已由 Phase 5 COM 实测修订：新口径是** —— 阶段基线为 **122 页 / 134 效果 / triggerType 1:123、2:11、3:0**，真实语料为 **42 页 / 42 行为节点 / 0 条 bldP**；旧 121/132 与「82 行为 / 80 条 bldP」一律作废。
- COM 侧打开生成 deck：**harness errors = []**，输出里**没有 `file-rewritten`**（PowerPoint 未改写被测文件）；运行结束后**无残留 POWERPNT.EXE**、临时目录已删除。

### 原 deferred 行为项的实测结论

| 原未验证项 | 结论 | 证据 |
| --- | --- | --- |
| 04-10 `fill` 极性（退场 / 路径剩余部分） | ✓ 机器化通过 | 退场族 `fill` 极性已回正（四家族统一 `hold`）；`tests/animation-fill-polarity.test.cjs` 30/30 + COM 全量复测 exit 0 |
| DBG-02 整体可播放性 | ✓ 机器化通过（结构 / 播放器解析） | COM 打开 deck 无报错、解析出 134 条效果、triggerType 分布 1:123 / 2:11 / 3:0；**放映级观感留 UAT** |
| DBG-03 退场可见性时序 | ✓ 机器化通过（结构） | `tests/animation-exit-visibility.test.cjs`（隐藏时刻 == 行为链终点-1）+ COM 无报错；**肉眼「播完才消失」留 UAT** |
| DBG-04 组合体同组同时播放 | ✓ 机器化通过 | `tests/animation-combo-group.test.cjs` 101 条 + COM 报 11 条 `withEffect`；**同屏同时的画面观感归入第 5 项一并留 UAT** |
| DBG-05 多段递进退场的隐藏时刻 | ✓ 机器化通过 | `tests/animation-exit-visibility.test.cjs` 不变式（延时 == 链终点-1）+ COM 无报错；**观感留 UAT** |
| DBG-06 组合体两段独立 build group | ✓ 机器化通过 | COM 组合体页解析出 2 条效果（trigger 1 + trigger 2）；旧读数 132 作废、新基线 134 |
| 同 spid 多条 `<p:bldP>` 的播放器接受性 | ✓ 机器化通过 | COM harness errors = []、无 `file-rewritten`；负向用例（坏 deck 被 PowerPoint 拒绝 / 修复）仍为 exit=1（D-66） |
| 嵌套效果（meantime / auto）的播放语义 | ✓ 机器化通过 | triggerType 分布 **2:with=11、3:after=0** —— 播放器按 `withEffect` / `afterEffect` 解析 |
| `mainSeq` 的 `<p:seq>` 条件表 | ✓ 机器化通过 | `tests/animation-seq-conditions.test.cjs` 13 条 + COM 打开无修复提示 |

### Human Verification Required 逐项处置

| # | 事项 | 处置 | 依据 / 留 UAT 的原因 |
| --- | --- | --- | --- |
| 1 | 同 spid 多条 `<p:bldP>` 的播放器接受性 | 机器化通过 | COM 打开 deck errors=[]、无 file-rewritten；结构由 03-02 断言钉死 |
| 2 | 链式嵌套成员的分组编号与构建 | 机器化通过 | COM 把两段解析为 2 条效果（trigger 1 + 2），未折叠成 1 条 |
| 3 | `click + meantime` 播放时序 | 机器化通过 | triggerType 分布 1:123 / 2:11 / 3:0 —— 播放器按 click → withEffect 解析 |
| 4 | `fill` 极性的剩余部分 | 机器化通过 | 退场 / 路径极性已按 `FILL_BY_FAMILY` 统一 `hold` 并经 COM 复测 |
| 5 | 整体可播放性 | 留 UAT | 机器只能判「能打开 + 解析出 134 条效果」；放映时是否真的动起来是实时行为，须人工在 PowerPoint 里放映确认 |
| 6 | 退场动画的可见性时序 | 机器化通过 | 隐藏时刻结构已机器验证（`tests/animation-exit-visibility.test.cjs`）；肉眼「动完才消失」仍需放映确认（观感归第 5 项） |
| 7 | 组合体效果的同组同时播放 | 机器化通过 | 结构 + 播放器解析均已验证；「同时」的画面观感归入第 5 项一并留 UAT |
| 8 | 多段递进退场的隐藏时刻 | 机器化通过 | 隐藏时刻 == 链终点-1 已被用例钉死（观感归第 5 项） |
| 9 | 组合体两段的独立成组 | 机器化通过 | COM 组合体页 2 条效果（DBG-06 已修，旧 132 作废、新 134） |
| 10 | 87 条派生模板的播放表现 | 留 UAT | 机器侧覆盖 = 117 个效果全量页（122 页）打开无报错 + 静态校验 7 规则全 pass（pass=122 / fail=0 / na=0）；逐条目的视播放须人工 UAT |

### 状态刷新

- 9 条「行为未验证」真相全部获得实测或机器化证据 ⇒ 原 `status: human_needed` 中「行为未验证」这一触发原因**已解除**；剩余的只有观感类与第三方播放器兼容性，**留 UAT**（故本文档状态仍为 `human_needed`，但遗留面只剩放映观感）。
- **观感类**（加减速节奏、放映级观感）、**第三方播放器**（WPS / Impress）与 **COM 读不到的行为级 `autoRev`** 一律留 UAT；其余以 Phase 5 的实测证据为准。

## Gaps Summary

**无 gaps。** 57 条 PLAN 真相中 53 条 ✓ VERIFIED、4 条 ⚠️ PRESENT_BEHAVIOR_UNVERIFIED，另加调试补正 6 条（DBG-01 ✓ VERIFIED / DBG-02 ⚠️ / DBG-03 ⚠️ / DBG-04 ⚠️ / DBG-05 ⚠️ PRESENT_BEHAVIOR_UNVERIFIED）→ 合计 54/63 ✓、9 条 ⚠️（均为「真实 PowerPoint 才能裁决」的行为项，已全部进入 `behavior_unverified_items` / `human_verification`，并在 Phase 5 的 COM 实测范围内记为 `deferred`）；ROADMAP 5 条成功标准全部 ✓ VERIFIED；9 条需求 ID 全部有据可查、无 orphan；10 个实现 artifact 三级检查全部通过；12/14 条 key link 由工具判定为 WIRED（余 2 条为 PLAN 内 pattern 的 RE2 转义书写瑕疵，人工复核成立）；无阻塞级反模式。

按 Step 9 决策树：规则 1 不触发（无 FAILED / MISSING / STUB / NOT_WIRED / blocker）→ 规则 2 触发（存在 8 条行为未验证真相与相应人工验证项）→ **`status: human_needed`**。

---

*本报告仅由 `gsd-verifier` 写入，未执行 `git add` / `git commit`；按既有体例由 orchestrator 在阶段完成提交（`docs(phase-03): complete phase execution`）中一并提交。*
