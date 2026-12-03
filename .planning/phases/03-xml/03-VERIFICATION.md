---
phase: 03-xml
verified: 2026-11-30T09:57:26Z
status: passed
score: 43/43 must-haves verified
covered_files:
  - ".planning/phases/03-xml/03-01-PLAN.md"
  - ".planning/phases/03-xml/03-01-SUMMARY.md"
  - ".planning/phases/03-xml/03-02-PLAN.md"
  - ".planning/phases/03-xml/03-02-SUMMARY.md"
  - ".planning/phases/03-xml/03-03-PLAN.md"
  - ".planning/phases/03-xml/03-03-SUMMARY.md"
  - ".planning/phases/03-xml/03-04-PLAN.md"
  - ".planning/phases/03-xml/03-04-SUMMARY.md"
  - ".planning/phases/03-xml/03-05-PLAN.md"
  - ".planning/phases/03-xml/03-05-SUMMARY.md"
  - ".planning/phases/03-xml/03-06-PLAN.md"
  - ".planning/phases/03-xml/03-06-SUMMARY.md"
  - "scripts/assert-animation-templates.cjs"
  - "scripts/assert-registry-contract.cjs"
  - "scripts/compare-wps-corpus.cjs"
  - "scripts/gen-animation-templates.cjs"
  - "scripts/paths.cjs"
  - "src/animations/MANIFEST.json"
  - "src/animations/emphasis.ts"
  - "src/animations/engine.ts"
  - "src/animations/entrance.ts"
  - "src/animations/exit.ts"
  - "src/animations/index.ts"
  - "src/animations/path.ts"
  - "src/animations/registry.ts"
  - "src/animations/trigger.ts"
  - "src/animations/validate.ts"
  - "src/core-interfaces.ts"
  - "src/gen-xml.ts"
  - "tests/animation-api.test.cjs"
  - "tests/animation-combo-group.test.cjs"
  - "tests/animation-direction.test.cjs"
  - "tests/animation-engine.test.cjs"
  - "tests/animation-exit-visibility.test.cjs"
  - "tests/animation-exit.test.cjs"
  - "tests/animation-extended.test.cjs"
  - "tests/animation-fill-polarity.test.cjs"
  - "tests/animation-params.test.cjs"
  - "tests/animation-phase05-audit.test.cjs"
  - "tests/animation-registry.test.cjs"
  - "tests/animation-regression.test.cjs"
  - "tests/animation-seq-conditions.test.cjs"
  - "tests/animation-templates.test.cjs"
  - "tests/animation-validation.test.cjs"
  - "tests/com-animation.test.cjs"
  - "tests/fixtures/com/expected.json"
  - "tests/fixtures/com/generate-fixture.cjs"
  - "types/index.d.ts"
covered_digest: "v4:sha256:bae1c0a0af079cc7123f3bcd4eaacc133077b7e8e91c799827ae641140291130"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 40/43
  previous_report: "2026-11-30T09:36:07Z 的首版本轮报告（其 re_verification 块记录的再上一版是 2026-11-17 退役轮 human_needed 53/57，旧口径已作废）"
  gaps_closed:
    - "03-06 T6.4：tests/fixtures/com/expected.json 已由生成器 --update 重生 —— 本轮实测重新执行 --update 产生 0 差异，页 9 效果 1（exit_fade）durationMs 已是 400（commit 0ad3a3c7）；ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs = 209 项检查 / 失败 0"
    - "03-02 T2.25：真相已改写为「auto 无前序抛错；首个 meantime 归一成 clickEffect（D3-12）；首个效果为 afterEffect 抛错」，与 trigger.ts:100-110 的实现逐条一致"
    - "03-02 T2.30 / T2.31：真相已改写为「afterEffect 挂到最近的 click 效果所属 click 组（D3-11）；多个候选时取当前 click 组最近的 click 首效果」，与 trigger.ts:106-116 的实现逐条一致"
  gaps_remaining: []
  regressions: []
deferred:
  - truth: "真实 PowerPoint 打开生成的 .pptx 并播放动画的接受度 / 实时表现"
    addressed_in: "Phase 5"
    evidence: "ROADMAP Phase 5 SC2 + VLD-02（COM 自动化打开并回读 Slide.TimeLine.MainSequence 效果数）。Phase 3 只负责产出结构合法的 <p:timing>，播放接受度由 Phase 5 COM 实测裁决。"
  - truth: "退场隐藏时刻的肉眼表现（相对延时写进 <p:cond delay>、绝对时刻 = 效果起点 + 链长 - 1ms）"
    addressed_in: "Phase 5"
    evidence: "CR-01 修复把属性口径钉死为相对量（1999 / 499），绝对量 2999 / 499 有行为断言；播放器是否按该延时执行属 Phase 5 COM 实测。"
  - truth: "with / after 嵌套的播放时序（一次点击内是否即刻衔接、是否需二次点击）"
    addressed_in: "Phase 5"
    evidence: "本阶段已 machine-verify 嵌套结构（顶层 <p:par>=1、三个行为 par 深度 3、nodeType 映射）；播放时序是实时行为，归 Phase 5。"
  - truth: "参数面（params）与幅度告警管线的收尾（AMPLITUDE_PARAM_KEYS / appendAmplitudeWarnings / 三处 params 结果字段与两份公开镜像）"
    addressed_in: "Phase 5（或人工裁决）"
    evidence: "D3-38 把 params 面永久关闭（注册表 E-ANIM-105 / 引擎第 5 步都拒任何键），该链恒不执行 —— 03-REVIEW 的 WR-13 按 necessity 类 skipped，留给人工确认是否删除；非本阶段失败。"
advisory:
  - finding: "src/animations/registry.ts:261-262 的 ERROR_CODES 注释仍写着「6 个契约符号 + 5 个非契约兼容符号 = 11 个运行时导出」，实际是 7 个"
    category: other
    reason: "03-REVIEW 的 IN-01，disposition=open（info 级）。改注释即可，不影响行为，不计为本阶段阻塞。"
    evidence_status: "已实测：registry 运行时导出 = 7（ANIMATION_REGISTRY / escapeTemplateValue / getEffectByPreset / getRegistryEntry / getTemplateByPresetKey / listEffects / resolveEffect）；node scripts/assert-registry-contract.cjs 退出 0，输出 exports=7"
  - finding: "src/bld/ 下未跟踪的构建产物（pptxgen.cjs.js / pptxgen.es.js / pptxgen.gulp.js）仍含旧口径注释（FILL_BY_FAMILY / EASING_VALUES / __ENDDELAY__）"
    category: other
    reason: "git 未跟踪该目录（git ls-files src/bld/ 为空），它不是本阶段 diff 的一部分，也不在发布面（发布面恰为 [dist, types]）。是本地陈旧构建输出，源码 src/**/*.ts 与 tests/** 无旧口径残留。"
    evidence_status: "已实测：git log --since=2026-11-30T09:36:07Z -- src/bld/ 为空；git ls-files src/bld/ 为空"
  - finding: ".planning/phases/03-xml/03-UAT.md 仍是 2026-11-17 退役轮的旧口径（117 效果名 / 168 模板 / 42 条退场模板 / __ENDDELAY__）"
    category: other
    reason: "该轮重建了模板库与触发语义，UAT 清单多数条目已随口径退役；属文档陈旧，不阻塞阶段目标。"
    evidence_status: "已实测：与 03-CONTEXT.md 的 103 实例键 / 24 退场模板 / __HIDEDELAY__ 口径逐条对照不一致（5 处旧口径标记）"
decision_coverage:
  total: 39
  honored: 39
  not_honored: []
---

# Phase 03: XML 拼接引擎与触发时序 — 验证报告（重验证）

> **已由 Phase 5（2026-12-02 第二轮）实测修订：新口径是 —— 库容 **103 条模板 / 103 个实例键**（entr 56 / emph 22 / exit 24 / path 1，来自 104 页真实 WPS/Office 语料），**方向面与 `type` 透传已退役**（方向折进实例键名、`type` 降级为容忍但不生效的标签），组合体已退役（一条实例键恒落 1 段）。本报告里按首轮口径写的「168 条模板」等数字**已作废**，保留原文作历史脉络、不作当前事实引用。**依据：** `.planning/phases/05-powerpoint/05-RESEARCH.md` § Baseline Refresh Surface 与 `05-VALIDATION.md`（2026-12-03 实跑基线）。本报告 43/43 must-haves 的结论本身未改。

**Phase Goal:** 开发者给出元素的自定义 ID 与一条（或一组）动画配置，库能返回一段结构合法、可直接写入 `<p:timing>` 的 XML 字符串。
**Verified:** 2026-11-30T09:57:26Z
**Status:** passed（43/43；前一轮 3 条 gap 全部关闭，无回归）
**Re-verification:** 是 —— 取代 2026-11-30T09:36:07Z 的 gaps_found 40/43 报告。truth 集按 03-01..03-06 六份**现行** PLAN 重新推导，不继承旧判决。

> **取证方式（不采信任何 SUMMARY 自述）：**
> (1) 仓库自带门与套件：`node tests/run-all.cjs` = **17 files / 0 failed**；六道脚本门 + `npx tsc --noEmit -p tsconfig.json` 全绿；`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs` = **209 项 / 失败 0**。
> (2) 本轮自写的独立探针（`E:/tmp/pptxverify-phase3/probe*.cjs`，进程内 transpile `src/**.ts` 后直接调用公开面）。
> (3) 真实 XML 解析器（PowerShell `System.Xml.XmlDocument.Load`）对 5 份生成片段做良构性判定 → 5/5 WELLFORMED。
> (4) `git diff dd4d7e9c^..HEAD` 逐文件核对改动面（36 个实现文件，与 fingerprint 一致）。

## Goal Achievement

### 阶段目标的反向验证

把「自定义 ID + 一条（或一组）配置 → 结构合法、可直接写入的 `<p:timing>`」拆成四问，逐问实测：

| # | 问题 | 实测证据 | 判定 |
|---|------|---------|------|
| 1 | 自定义 ID + 配置能换到一段 `<p:timing>`？ | `buildAnimationTiming(host,'card-a',{effect:'entrance_fade',duration:500})` → 1366 字符，首 `<p:timing>`、尾 `</p:timing>`，`spid="2"`、`grpId="0"`、`presetClass="entr"`、`nodeType="clickEffect"`、cTn id 1..7；`slide.genXmlAnimation(elId, config)`（src/slide.ts:347）为对外入口 | ✓ |
| 2 | 「一组」配置按序拼成一棵？ | 数组（entrance_fade + exit_fade + entrance_zoom_in）→ 1 棵 `<p:timing>`；顶层 `<p:par>` 数 = **1**；cTn id 1..14 唯一、单调；nodeType 顺序 clickEffect→withEffect→afterEffect；grpId 0/1/2 | ✓ |
| 3 | 「结构合法」？ | 5 份片段（single / array / bounce / exitfade / pathright）经 `System.Xml.XmlDocument.Load`（套 `xmlns:p` 外壳）解析 → **5/5 WELLFORMED** | ✓ |
| 4 | 「可直接写入」？ | 默认输出不含 `<p:bldLst>` / `<p:bldP>`（D3-33）；引擎只 import `./entrance|emphasis|exit|path` + `./registry` + `./trigger` + `../core-enums` + `../core-interfaces`，**不依赖** slide.ts / gen-xml.ts / 校验层 → 写盘路径（Phase 4）与 COM 层（Phase 5）在场与否都不影响生成 | ✓ |

**结论：阶段目标成立。** ROADMAP Phase-3 的 5 条成功标准亦逐条成立（见下）。

### Observable Truths

合并后的 must-haves 共 **43 条**（A 生成层 8 条 / B 拼装层 21 条 / C 注册表与公开面 7 条 / D 套件与门 7 条），逐条状态：

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| A1 | 103 条模板全部由生成器产出于 104 页语料切片（禁手工派生） | ✓ VERIFIED | `node scripts/compare-wps-corpus.cjs --check` → `pages=104 keys=103 bodies=103 byte-equal=96 grpId-injection-only=8`，退出 0；独立探针：103 条记录、`source='corpus'` 全真 |
| A2 | 占位符集合恰 9 个名字；旧整链结束标记一次不出现 | ✓ VERIFIED | 独立探针全库扫描：名字塌缩为 `__ID__/__SPID__/__GRPID__/__NODETYPE__/__DELAY__/__DELAY_n__(0-13)/__DUR__/__DUR_n__(0-13)/__HIDEDELAY__`；`__ENDDELAY__` 等旧标记命中 0 |
| A3 | chainLength 是链跨度口径（2000 / 700 / 0） | ✓ VERIFIED | 探针：`entrance_bounce.chainLength=2000`、`emphasis_teeter=700`、`entrance_appear=0`；bounce 的 segments max(delay+dur)=2000，而各段 dur 之和 > 2000 ⇒ 确为跨度 |
| A4 | defaultDuration = 整条链总长（1822 / 560 / 1；其余 100 条 == chainLength） | ✓ VERIFIED | 探针：`defaultDuration===chainLength` 100/103；不一致恰 3 条且取值 1822 / 560 / 1 |
| A5 | 每条模板记录 segments（各段 dur / delay / 是否缩放） | ✓ VERIFIED | 探针：103/103 带 `segments` 数组与数值 `chainLength`；显隐段 `scales:false`，其余 `scales:true` |
| A6 | 隐藏时刻占位符化：24 条退场模板各恰一处，其余零处 | ✓ VERIFIED | 探针：24/24 exit 模板恰一处 `__HIDEDELAY__`，非退场命中 0；`assert-animation-templates --all` 退出 0（103 passed, entr=56/emph=22/exit=24/path=1） |
| A7 | 零链模板可识别（entrance_appear：chainLength 0、一段 1ms 不缩放 set、正文无段占位符） | ✓ VERIFIED | 探针：`entrance_appear` chainLength=0、segments=`[{dur:1,delay:0,scales:false}]`、defaultDuration=1；唯一零链模板就是它 |
| A8 | 占位符化不改动属性顺序 / 实体写法 / 自闭合形式 | ✓ VERIFIED | 语料保真门 `byte-equal=96` + `grpId-injection-only=8`（语料侧与库侧走同一占位符化实现，逐字节相等） |
| B1 | duration 按语料比例缩放整条链；渲染后链跨度精确 == 用户 duration | ✓ VERIFIED | 探针：`entrance_bounce @1000` 末段 delay=917 + dur=83 = **1000**；套件「缩放：duration=1000 时链跨度精确为 1000」绿 |
| B2 | 逐段四舍五入、0ms 抬到 1ms、差额由链终点段吸收；无 0ms 段 | ✓ VERIFIED | `tests/animation-engine.test.cjs`（「0ms 段落被抬到 1ms」+ 跨度精确）绿；引擎套件 17 files 汇总绿 |
| B3 | 缩放输入只来自模板 segments（引擎不解析模板 XML） | ✓ VERIFIED | `engine.ts` 缩放入口读 `template.segments` / `template.chainLength`；引擎内无按 XML 结构猜分段的解析函数；引擎 import 面不含 XML parser |
| B4 | 退场隐藏时刻 = 效果起点 + 渲染后链长 - 1ms（绝对）；属性写相对量 | ✓ VERIFIED | `engine.ts:1726-1727` 与 `:1821-1822` 写 `Math.max(0, values.scale.chainLength - 1)`（**不含** `values.delay`）—— CR-01 修复在位；探针：`exit_fade duration=2000 delay=1000` → 相对 1999；测试断言绝对 2999 |
| B5 | 引擎靠 `__HIDEDELAY__` 占位符认出隐藏点，不靠 XML 结构猜测 | ✓ VERIFIED | 引擎只在 `renderTemplate` / `renderInnerLayer` 两处做 `__HIDEDELAY__` token 替换（:1726、:1821） |
| B6 | 默认不输出 `<p:bldLst>`/`<p:bldP>`；grpId 按效果段分配、页内唯一、从 0 起 | ✓ VERIFIED | 探针：默认 `bldLst=false`、`bldP=0` 条、grpId=0/1；三效果 grpId 0/1/2 |
| B7 | bldLst 打开时 `<p:bldP>` 与页内 grpId 双向覆盖 | ✓ VERIFIED | 探针：`buildPageAnimationTiming(...,true)` → 恰 2 条 `<p:bldP spid="2" grpId="0|1" animBg="1"/>`，grpId 集合与 bldP 的 grpId 集合相等 |
| B8 | fill 默认保留模板自带 hold；显式给按 config | ✓ VERIFIED | `deriveFillForEffect(family,undefined)` 返回 undefined（不注入；FILL_BY_FAMILY 已删）；`tests/animation-fill-polarity.test.cjs` 绿 |
| B9 | with/after 只保留模板的内层行为 par | ✓ VERIFIED | 探针 parDepth：[click,meantime,auto] → 三个行为 par 深度均 3（内层），外层 cond 丢失 |
| B10 | combo 渲染分支已删除（语料 0 组合体） | ✓ VERIFIED | `grep -E "combo|comboChainEnd|comboSegments" src/animations/engine.ts` 命中 0；注册表每条目 `presetKeys.length===1` |
| B11 | 配置数组按 config 顺序拼接；相邻两项不合并、各有 cTn id 与 grpId | ✓ VERIFIED | 探针：nodeType 顺序 clickEffect→withEffect→afterEffect，cTn id 1..14 连续唯一，grpId 0/1/2 |
| B12 | `genXmlAnimation(id, [])` 抛错并点名 | ✓ VERIFIED | 探针：「ERROR: genXmlAnimation() error: 动画配置为空（至少要给一个效果）。」 |
| B13 | cTn@id 由统一计数器分配、页内唯一、文档顺序递增、效果段从 3 起 | ✓ VERIFIED | 探针：单效果全量 id 1..7（tmRoot=1、mainSeq=2 固定，效果段从 3）；双效果 1..14；跨调用不续接 |
| B14 | 无动画的页不产出 `<p:timing>`、不消耗计数器 | ✓ VERIFIED | 空条目列表直接抛错、不产 XML；写盘侧「无动画配置一字不拼」由 `tests/animation-api.test.cjs` 断言（套件绿） |
| B15 | click/meantime/auto → clickEffect/withEffect/afterEffect，一一对应 | ✓ VERIFIED | 探针：三映射一一对应；非法 trigger 抛「trigger 只能是 click / meantime / auto」 |
| B16 | 省略 trigger 默认 clickEffect | ✓ VERIFIED | 探针：不传 trigger → `nodeType="clickEffect"` |
| B17 | meantime/auto 嵌进 click 组中层 childTnLst，不作顶层 `<p:par>` | ✓ VERIFIED | 探针：顶层 `<p:par>` 数 = **1**，三个行为 par 同在深度 3 的中层 childTnLst |
| B18 | T2.25（改写后）：auto 无前序抛错并点名缺触发源；首个 meantime 归一成 clickEffect；首个效果为 afterEffect 抛错 | ✓ VERIFIED | 探针：首个 auto → 抛「第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。」；首个 meantime → `nodeType="clickEffect"` 正常渲染（不抛）；代码 `trigger.ts:100-110` 与措辞逐条一致 |
| B19 | duration < 1ms 抛错；delay < 0 抛错 | ✓ VERIFIED | 探针：duration=0 →「duration 必须是 ≥ 1 的整数毫秒值，收到 0；entrance_fade 默认可用 500ms。」；delay<0 由套件断言（绿） |
| B20 | T2.30（改写后）：afterEffect 挂到「最近的 click 效果所属 click 组」（D3-11），前一个是 with 效果时并入该 click 组而非自成一组 | ✓ VERIFIED | 探针 [click,meantime,auto]：afterEffect 与 meantime 同处 click 组中层 childTnLst（顶层 par=1）；代码 `trigger.ts:106-116` 只在 `kind==='click'||index===0` 时换 owner，with/after 一律并入当前 owner |
| B21 | T2.31（改写后）：多个候选时，owner 确定性取「当前 click 组最近的 click 首效果」（D3-11） | ✓ VERIFIED | 代码：owner 仅在遇到 click 时替换，故 [click,click,auto] 挂到第 2 个 click、[click,meantime,auto] 挂到第 1 个 click —— 与措辞一致 |
| C1 | 只接受实例键；三元组作入参抛错并列出可用名（三元组只读保留） | ✓ VERIFIED | 探针：`resolveEffect('entr:10:0')` 抛 E-ANIM-101 并列出 103 名；`getEffectByPreset('entr',10)` → `entrance_fade`、isCombo=false（只读属性保留） |
| C2 | params 面永久关闭：任何键抛错并给 D3-38 文案；空对象零影响 | ✓ VERIFIED | 探针：`params:{'#ppt_x':'0.5'}` → E-ANIM-105「库内 103 条模板无参数面…」；`params:{}` 与不传的 XML 逐字符相同 |
| C3 | easing 只接受数值 accel/decel（0–100000），落在行为层 cTn 同名属性；不给不改模板自带 | ✓ VERIFIED | 探针：`easing:{accel:25000}` → 恰一处 `accel="25000"`、无 decel；`easing:'easeIn'` 抛「easing 只接受数值型 accel / decel（千分比，0–100000），收到 "easeIn"。」 |
| C4 | 错误契约 `ERROR: <api>() error: …` + 机制错误码 | ✓ VERIFIED | 全部探针错误消息带该前缀与 `[E-ANIM-1xx]` 码（101 未知名 / 104 方向 / 105 参数） |
| C5 | 未知 / 空 / 空白 / 大小写不同的效果名 → 抛错并列出全部 103 个可用名（顺序确定） | ✓ VERIFIED | 探针：`fadeIn` → E-ANIM-101 列出「可用效果名（共 103 个）」；`listEffects` 分族 entrance 64 / emphasis 14 / exit 24 / path 1 = 103；两次调用文案稳定 |
| C6 | 两份公开类型镜像逐字一致 | ✓ VERIFIED | `sed` 提取 `AnimationConfig` 块 + 去缩进 `diff` → **IDENTICAL**；`easing?:{accel?,decel?}` / `params` 关闭注释 / `direction` `@deprecated`+E-ANIM-104 说明两侧一致 |
| C7 | registry 运行时导出面 = 7 | ✓ VERIFIED | 探针 `Object.keys(registry)` = 7（6 契约 + escapeTemplateValue）；`node scripts/assert-registry-contract.cjs` → `OK … exports=7`。（注：barrel `src/animations/index.ts` 运行时符号为 14 —— 03-03 的「7」是 **registry 模块**口径，与 `EXPECTED_RUNTIME_EXPORT_COUNT` 一致；operator note 里「index.ts=7」的措辞不精确，不是 truth 违规） |
| D1 | 七个核心套件改写到语料口径并转绿 | ✓ VERIFIED | `tests/animation-{engine,api,registry,params,seq-conditions,exit-visibility,templates}.test.cjs` 在 17 files 汇总里全部 exit 0 |
| D2 | 六个退役面套件改写并转绿 | ✓ VERIFIED | `tests/animation-{combo-group,direction,fill-polarity,exit,extended,regression}.test.cjs` 全部 exit 0 |
| D3 | 两个 Phase 5 套件显式门控 / SKIP 并退出 0，断言体保留（可执行自检为超集） | ✓ VERIFIED | 无 env：`animation-validation` 打印「SKIP 场景八…」+ 合计 209 项 / 失败 0 退出 0；`animation-phase05-audit` 打印 SKIP 组 1/2 之二/4 + 合计 31 项 / 失败 0 退出 0（`ALL PHASE-05 AUDIT TESTS PASS`）；`com-animation` 打印 SKIPPED 退出 0。断言体与 `EXPECTED_SAMPLE_COUNT` 原样保留 —— 是「整段 SKIP」的超集，不是缩水 |
| D4 | COM fixtures 只用实例键 + 数值缓动；expected.json 由生成器 `--update` 重生（非手改快照） | ✓ **VERIFIED（前轮 FAILED，已修复）** | 本轮重跑 `node tests/fixtures/com/generate-fixture.cjs --update` 相对仓内快照产生 **0 差异**（git status 干净）；页 9 效果 1（exit_fade）durationMs = **400**（原 650）；`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs` = 209/0。fix commit `0ad3a3c7` |
| D5 | 主验收门 `17 files / 0 failed`；套件数量与 run-all 本体未改 | ✓ VERIFIED | `node tests/run-all.cjs` 汇总行 `17 files / 0 failed`；`ls tests/*.test.cjs` = 17；`git diff dd4d7e9c^..HEAD -- tests/run-all.cjs` 0 行 |
| D6 | 六道脚本门 + tsc 全绿 | ✓ VERIFIED | `gen-animation-templates --check`、`compare-wps-corpus --check`（104/103/103 · byte-equal=96）、`assert-animation-templates --all`（103 passed）、`assert-registry-contract`（exports=7）、`assert-publish-surface`（[dist, types]）、`npx tsc --noEmit -p tsconfig.json`（No errors）—— 全部退出 0 |
| D7 | 方向面 / 组合体 / 旧 fill 极性 / 旧整链结束标记 / 旧库规模 / CSS 缓动 断言与分支全部移除 | ✓ VERIFIED | 源码与套件检索：`src/animations/**` 无 `fadeInUp/zoomIn/__ENDDELAY__/FILL_BY_FAMILY/EASING_VALUES/EASING_CURVES`；`direction` 渲染前抛错（E-ANIM-104）；组合体分支不存在；阶段 diff 未新增 TBD/FIXME/XXX |

**Score:** 43/43 truths verified（0 present-but-behavior-unverified）

### 行为依赖真相的证据（Step 3 规则 5 / Step 7b）

行为依赖真相（整链缩放、取整与差额吸收、隐藏时刻重算双口径、零链分支、触发嵌套、grpId / bldP 覆盖、R2 唯一性、首个触发规则）**全部**有可执行行为证据：

| 行为 | 命令 | 结果 | 判定 |
|------|------|------|------|
| 主验收门 | `node tests/run-all.cjs` | `17 files / 0 failed` | ✓ PASS |
| 整链缩放：链跨度精确 == duration；0ms 抬到 1ms | `node tests/animation-engine.test.cjs` | exit 0 | ✓ PASS |
| 隐藏时刻（相对 499/1999 + 绝对 499/2999 双口径） | `node tests/animation-exit-visibility.test.cjs` | exit 0 | ✓ PASS |
| 触发嵌套：meantime/auto 不作顶层 par | `node tests/animation-seq-conditions.test.cjs` | exit 0 | ✓ PASS |
| Phase 5 语料门放大执行 | `ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs` | 合计 209 项 / 失败 0 | ✓ PASS |
| 独立复核（自写探针，非仓内套件） | `node E:/tmp/pptxverify-phase3/probe{2,4,5,6,7,8,9}.cjs` | 按预期 | ✓ PASS |
| XML 良构性（真实解析器） | PowerShell `System.Xml.XmlDocument.Load` | 5/5 WELLFORMED | ✓ PASS |
| COM 夹具同源 | `node tests/fixtures/com/generate-fixture.cjs --update` | diff count = **0** | ✓ PASS（前轮 FAIL → 已闭合） |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/animations/engine.ts` | 整链缩放 + 隐藏时刻重算 + 默认无 bldLst + 退役面清理 + 32 位上界 | ✓ VERIFIED | 2287 行；`Math.max(0, chainLength-1)` 两处；`MAX_TL_TIME=4294967295` 作用于 duration/delay/repeatCount（探针 2^32 三处均抛错）；combo/方向/EASING 分支已删 |
| `src/animations/registry.ts` | 实例键单入口 + params 永久关闭 + isCombo 新判据 | ✓ VERIFIED | 624 行；7 个运行时导出；`validateParams` 空对象放行 / 非空即 E-ANIM-105；`getEffectByPreset` 按命中实例键数判 isCombo（entr:10 → 1 条、false） |
| `src/animations/trigger.ts` | 触发语义（三映射 + 首效果规则） | ✓ VERIFIED | 298 行；`planTriggerTree:87-120` 与 B18/B20/B21 的改写后措辞逐条一致 |
| `src/animations/validate.ts` | bldLst 缺省判 na（不是违规）+ R2 真查唯一性 | ✓ VERIFIED | 1203 行；`tests/animation-validation.test.cjs` 绿；R2 注入重复 grpId → fail（WR-01 修复在位） |
| `src/animations/index.ts` | barrel 单入口 | ✓ VERIFIED | 14 个运行时符号；不导出 params 面函数；D3-38 / D3-39 口径写在文件头 |
| `src/animations/{entrance,emphasis,exit,path}.ts` + `MANIFEST.json` | 生成器产物（9 占位符 / segments / chainLength / hiddenDelay） | ✓ VERIFIED | 103 条模板全部带新字段；`--check` 以内容哈希判未写盘（WR-11） |
| `src/core-interfaces.ts` + `types/index.d.ts` | 两份公开类型镜像逐字一致 | ✓ VERIFIED | `AnimationConfig` 去缩进 diff → IDENTICAL |
| `scripts/gen-animation-templates.cjs` | 生成器（9 占位符 / 跨度口径 / hidden 语义） | ✓ VERIFIED | 1361 行；`--check` 退出 0 |
| `scripts/assert-animation-templates.cjs` | 模板不变量门 | ✓ VERIFIED | 2311 行；`--all` → `103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` |
| `scripts/compare-wps-corpus.cjs` | 语料保真门 | ✓ VERIFIED | 800 行；`--check` → `pages=104 keys=103 bodies=103 … byte-equal=96`；被 require 时无顶层 I/O（WR-10） |
| `scripts/assert-registry-contract.cjs` | 契约守卫（导出面 7 + 可用名清单） | ✓ VERIFIED | 790 行；`exports=7, tracked key=exit_fade` |
| `scripts/paths.cjs` | 只保留语料入口 | ✓ VERIFIED | 78 行；未入库样本入口已删 |
| `src/slide.ts` | `slide.genXmlAnimation(elId, config)` 入口 | ✓ VERIFIED | `src/slide.ts:347`；入口存在且可用（既有 Phase 4 入口） |
| `tests/*.test.cjs`（17 个） | 主验收门 | ✓ VERIFIED | `17 files / 0 failed` |
| `tests/fixtures/com/expected.json` | 生成器 `--update` 产出 | ✓ VERIFIED | 与 `--update` 再次产出 0 差异；页 9 效果 1 durationMs=400 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| 生成器 `segments`/`chainLength` | `registry.ts` 的 `AnimationTemplate` | 字段直写 | ✓ WIRED | 103/103 带 `segments` 与数值 `chainLength` |
| `registry.ts` 的 `AnimationTemplate` | `engine.ts` 的缩放 | `scalingSegmentsOf()` 读 `template.segments` | ✓ WIRED | bounce 缩放后跨度 = duration |
| 生成器 hidden 语义判定 | 退场模板正文的 `__HIDEDELAY__` | 占位符化 | ✓ WIRED | 24/24 恰一处 |
| `engine.ts` 的 `__HIDEDELAY__` 回填 | 渲染出的 `<p:cond delay>` | token 替换（相对量） | ✓ WIRED | 相对 1999/499；绝对 2999/499 |
| `engine.ts` 的 cTn 计数器 | 页内 cTn id 唯一（GEN-04） | 单计数器递增 | ✓ WIRED | 单效果 1..7；双效果 1..14 |
| `engine.ts` 的 grpId 分配 | 页内 grpId 唯一（GEN-05） | 按效果段从 0 起 | ✓ WIRED | 三效果 0/1/2 |
| `engine.ts` 的 bldLst 开关 | `validate.ts` 的 R2 判定 | 缺省即不校验 | ✓ WIRED | 缺 bldLst → na；开 bldLst → pass；复制 grpId → fail |
| registry 实例键 | fixture 的效果名与期望清单 | 逐条查表 | ✓ WIRED | 生成器 16 个效果全部命中、`--update` 0 差异 |
| `engine.ts` 默认输出形态 | 引擎套件 SC3 断言 | 字符串扫描 | ✓ WIRED | 默认不含 bldLst / bldP |
| `scripts/paths.cjs` 语料入口 | 模板套件数据来源 | 读 104 页语料 | ✓ WIRED | 模板套件不依赖未入库样本 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `buildAnimationTiming` / `slide.genXmlAnimation` | `<p:timing>` XML | 用户 config → 注册表查表 → 模板记录（segments/chainLength）→ token 回填 | ✓ | ✓ FLOWING |
| `spid` | 数字 spid | `host._slideObjects[i].options.id` 精确匹配 → index + 2 | ✓ | ✓ FLOWING（探针 spid=2） |
| `grpId` / `cTn@id` | 整数 | 引擎计数器 | ✓ | ✓ FLOWING |
| `dur` / `delay` | 毫秒整数 | 模板 `segments` 按用户 duration 缩放 | ✓ | ✓ FLOWING（无静态兜底） |
| 隐藏时刻 | 毫秒整数 | `__HIDEDELAY__` 占位符 + 渲染后链长 | ✓ | ✓ FLOWING |
| available names 清单 | 103 实例键 | `ANIMATION_REGISTRY`（四张模板表派生） | ✓ | ✓ FLOWING（文案稳定） |
| 模板正文 | XML 字符串 | 104 页 WPS 语料切片（生成器） | ✓ | ✓ FLOWING（语料保真门逐字节对账） |

无 DISCONNECTED / STATIC / HOLLOW_PROP 项。

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 主验收门 | `node tests/run-all.cjs` | `17 files / 0 failed` | ✓ PASS |
| 生成器幂等门 | `node scripts/gen-animation-templates.cjs --check` | 内容哈希未变 | ✓ PASS |
| 语料保真门 | `node scripts/compare-wps-corpus.cjs --check` | `pages=104 keys=103 bodies=103 … byte-equal=96` | ✓ PASS |
| 模板不变量门 | `node scripts/assert-animation-templates.cjs --all` | `OK: 103 template(s) passed assertions` | ✓ PASS |
| 注册表契约门 | `node scripts/assert-registry-contract.cjs` | `OK … exports=7` | ✓ PASS |
| 发布面门 | `node scripts/assert-publish-surface.cjs` | `OK: publish surface is exactly [dist, types]` | ✓ PASS |
| 类型门 | `npx tsc --noEmit -p tsconfig.json` | `No errors found` | ✓ PASS |
| Phase 5 语料门 | `ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs` | 合计 209 项 / 失败 0 | ✓ PASS |
| 目标端到端（独立探针） | `node E:/tmp/pptxverify-phase3/probe.cjs` | 返回完整 `<p:timing>` 片段 | ✓ PASS |
| XML 良构性（真实解析器） | PowerShell `System.Xml.XmlDocument.Load` | 5/5 WELLFORMED | ✓ PASS |
| COM 夹具同源 | `node tests/fixtures/com/generate-fixture.cjs --update` | diff count = 0 | ✓ PASS |

### Probe Execution

本阶段没有 `scripts/*/tests/probe-*.sh` 形态的探针层（PLAN / SUMMARY 中也无探针声明）—— Step 7c 不适用。运行时证据由门 / 套件 / 独立探针 / 真实 XML 解析器承担。

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| GEN-01 | 03-02,03-03,03-04,03-05,03-06 | `genXmlAnimation(elementId, config)`，config 单对象或数组，返回拼接 XML | ✓ SATISFIED | 探针：单对象 → 1 棵 `<p:timing>`；数组 → 按序拼成 1 棵、cTn id 唯一；`[]` → 抛错；`slide.genXmlAnimation` 入库 |
| GEN-02 | 03-04,03-05,03-06 | `elementId` 解析为数字 spid；解析不到报错 | ✓ SATISFIED | 探针：`card-a`→`spid="2"`；`Card-A` 抛「页面上找不到自定义 ID …」 |
| GEN-04 | 03-02,03-04 | cTn@id 统一计数器、全局唯一 | ✓ SATISFIED | 单效果 1..7、双效果 1..14，集合判重无碰撞 |
| GEN-05 | 03-02,03-04 | grpId 同页唯一，与 `<p:bldP>` 一一对应 | ✓ SATISFIED | 默认无 bldLst 时 grpId 按段分配且唯一；开 bldLst 时双向覆盖；R2 复制 grpId → fail |
| TRG-01 | 03-02,03-04 | click/meantime/auto → clickEffect/withEffect/afterEffect | ✓ SATISFIED | 探针三映射一一对应；非法 trigger 抛错 |
| TRG-02 | 03-02,03-04 | with/after 嵌进中层 childTnLst，不作顶层 `<p:par>` | ✓ SATISFIED | 探针：顶层 par=1，三个行为 par 深度 3 |
| TRG-03 | 03-02,03-04 | 每页第一个效果不得为 afterEffect，违反报错 | ✓ SATISFIED | 首个 auto →「第一个效果不能是 afterEffect…没有可依附的前一个触发源。」 |
| TPL-06 | 03-03,03-04,03-05,03-06 | 未知效果名抛错并列出可用名 | ✓ SATISFIED | `fadeIn` → E-ANIM-101「可用效果名（共 103 个）」，分族 14/64/24/1，顺序确定 |
| PRM-01 | 03-01..03-06 | 支持 duration / delay / trigger / type / easing / fill / params | ✓ SATISFIED（带已记录的口径裁剪） | duration/delay/trigger/type/fill/easing 全部实时可用且有行为证据；**`params` 面按 D3-38 永久关闭**（任何键抛 E-ANIM-105）、**easing 只认数值 accel/decel**（D3-37）—— 均为定稿决策，非实现缺失 |

**Requirement ID 交叉核对（PLAN frontmatter vs REQUIREMENTS.md）：** GEN-01 / GEN-02 / GEN-04 / GEN-05 / TRG-01 / TRG-02 / TRG-03 / TPL-06 / PRM-01 九个 ID 全部在 PLAN frontmatter 中被声明，且 REQUIREMENTS.md 的 Traceability 表把这九个全部映射到 Phase 3 并标 Complete —— **无遗漏、无 orphan**。REQUIREMENTS.md 中映射到其它阶段的 ID（GEN-03 / PRM-02..04 → Phase 4；VLD-01..03 → Phase 5）不属于本阶段。

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts.（`check.decision-coverage-verify`：total 39 / honored 39 / not_honored 0；非阻塞门）

### Test Quality Audit

| Test File | Linked Req | Active | Skipped | Circular | Assertion Level | Verdict |
|-----------|-----------|--------|---------|----------|-----------------|---------|
| tests/animation-{engine,api,registry,params,seq-conditions,exit-visibility,templates}.test.cjs | GEN/TRG/TPL/PRM | 是 | 0 | 否 | Value / Behavioral | ✓ |
| tests/animation-{combo-group,direction,fill-polarity,exit,extended,regression}.test.cjs | GEN/TRG/TPL | 是 | 0 | 否 | Value / Behavioral | ✓ |
| tests/animation-validation.test.cjs | VLD-01（相邻） | 是（常驻 209 项） | 仅语料八段 env 门控 | 否 | Behavioral（R1–R7 注入用例） | ✓ |
| tests/animation-phase05-audit.test.cjs | VLD-01/02（相邻） | 是（常驻 31 项） | 仅语料组 env 门控 | 否 | Value / Behavioral | ✓ |
| tests/com-animation.test.cjs | VLD-02（相邻） | 否（Phase 3 确定性 SKIP） | 是（`PPTX_TEST_COM_RUN` 门控） | 否 | N/A（Phase 5 复测） | ✓（设计如此） |

**Disabled tests on requirements:** 0（无框架级 `.skip/.todo`；Phase 5 段是 env 门控，常驻断言仍执行）。
**Circular patterns detected:** 1 处**按设计** —— `tests/fixtures/com/generate-fixture.cjs` 调用引擎生成 `expected.json`。这**不是**缺陷：PLAN 的 D-49 / 03-06 真相明确要求「expected.json 由生成器 `--update` 重生，不是手改快照」；期望清单与 runtime 同源是 Phase 5 COM 比对的外部 oracle 的前置约定（外部 oracle 在 Phase 5）。按审计措辞记为 CIRCULAR-BY-DESIGN，不阻塞 Phase 3。
**Insufficient assertions:** 0（均为值 / 行为级断言）。

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `src/animations/registry.ts` | 261-262 | 过期注释（写着 11 个运行时导出） | ℹ️ Info | 见 advisory（IN-01，open）；改注释即可 |
| `src/gen-xml.ts` / `src/core-interfaces.ts` | 既有行 | `FIXME` / `TODO` | ℹ️ Info | v1.0 既有欠账；本阶段 diff 对这些行零命中（`git diff` 无 `+.*TODO/FIXME`） |
| `scripts/gen-animation-templates.cjs` | — | `PLACEHOLDER` 常量名 | ℹ️ Info（误报） | 「占位符名表」的正确命名，不是占位实现 |
| `src/bld/*` | — | 旧口径注释 | ℹ️ Info | git 未跟踪的本地构建产物，不在发布面，非本阶段 diff |
| — | — | 空实现 / `return null` / `return []` 桩 / 硬编码空数据 | — | 未发现（引擎与注册表返回值均由真实查表或缩放算出） |
| — | — | 本阶段新增行里的 TBD / FIXME / XXX | — | 无（阶段 diff 零命中） |

### Human Verification Required

N/A —— 基础设施/核心库阶段：Phase 3 的成功标准全部是技术产物（`<p:timing>` 结构、编号唯一、嵌套、错误契约），全部可程序化验证。真实 PowerPoint 的播放接受性、退场隐藏时刻的肉眼表现、with/after 播放时序、COM 比对均属 **Phase 5** 的 VLD-02 / SC2，已列入 `deferred`，不构成 Phase 3 的未验证项。所有行为依赖真相均有可执行行为证据（`behavior_unverified: 0`）。

### Gaps Summary

**无 gap。** 前一轮的 3 条 gap 全部关闭：

1. **COM 夹具快照漂移（前轮真实缺陷）→ 已闭合。** 本轮重跑 `node tests/fixtures/com/generate-fixture.cjs --update` 相对仓内 `tests/fixtures/com/expected.json` 产生 **0 差异**；页 9 效果 1（exit_fade）的 `durationMs` 已是 400（旧 650）；`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-validation.test.cjs` = 209 项 / 失败 0。fix commit `0ad3a3c7`。
2. **03-02 T2.25 措辞 → 已闭合。** 真相按 D3-12 改写为「auto 无前序抛错；首个 meantime 归一成 clickEffect；首个效果为 afterEffect 抛错」，与 `trigger.ts:100-110` 逐条一致（探针实测）。
3. **03-02 T2.30 / T2.31 措辞 → 已闭合。** 真相按 D3-11 改写为「afterEffect 挂到最近 click 所属 click 组」/「owner 取当前 click 组最近的 click 首效果」，与 `trigger.ts:106-116` 逐条一致（探针 [click,meantime,auto] 顶层 par=1、行为 par 深度 3）。

阶段目标成立，ROADMAP 5 条成功标准全部成立；主验收门（17 files / 0 failed）与六道脚本门 + 类型门全绿；**无回归**（前轮已绿的门本轮仍绿）。

---

_Verified: 2026-11-30T09:57:26Z_
_Verifier: Claude (gsd-verifier)_
_本报告未提交 —— 由编排器统一提交。_
