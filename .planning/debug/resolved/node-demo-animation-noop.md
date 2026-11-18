---
status: awaiting_human_verify
trigger: "demo中node版本生成带动画的示例中动画无效"
created: 2026-11-18T02:33:11Z
updated: 2026-11-18T11:26:00Z
---

## Current Focus
<!-- OVERWRITE on each update - reflects NOW -->

hypothesis: "根因有两层。(1) 语义层：D3-13 的 fill 推导来自仓外规范 E:\\test\\ppt\\analysis\\传入参数说明文档\\animation-format.md §2.6，其语义是 CSS animation-fill-mode（remove=结束后还原并「清掉动画类与内联样式」），被直接搬到 OOXML 的 <p:cTn fill> 属性上；两种语义在入场/强调上恰好相反。(2) 实现层：engine.ts:214 deriveFillForEffect 把 in/attention 推成 remove、out/path 推成 hold，并经 engine.ts:926/:939 的 rewriteInnerFill 把模板自带的正确取值（entrance.ts/emphasis.ts 都是 fill=\"hold\"）覆写掉。真实 PowerPoint 样本 52/52 入场行为 cTn 都是 fill=\"hold\"；被改成 remove 后 PowerPoint 在行为结束即把动画状态还原（入场形状不留下终态），表现为动画窗格有条目但点击不播放"
test: "已执行：新增 RED 回归测试（断言四家族 ⇒ hold、显式 config.fill 优先、模板无 fill 不注入、端到端行为 cTn 带 fill=hold）→ 改 engine.ts 的 FILL_BY_FAMILY → 更新 tests/animation-engine.test.cjs 里 6 处钉死反极性的断言 → npm test → 重新生成 deck 到 E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx（避开用户打开着的 .pptx 锁）→ 与真实样本做共享效果 XML 差分"
expecting: "已达成：共享 26 个效果里 fill 差异归零（26/26 与样本一致），其余差异与 fill 无关；「PowerPoint 是否真的播放」由用户人工 UAT 结账"
next_action: "修复已落地并通过验收信号（RED→GREEN、全量 npm test 绿、guardrail 回滚重验证非空跑、与真实样本共享效果的 fill 差异归零 26/26、生成链路自检 121 页全过）。剩余三件事：① 用户在 PowerPoint 里打开 E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx 目视确认动画可播放（本机 COM 自动化不可用，只能人工结账）；② 退场/路径 fill 极性无真实样本可比，仍挂在 03-VERIFICATION.md 的 behavior_unverified 第 4 项待真机；③ 归档与提交需由持有 .git 写权限的一方执行（本会话 bash 令牌在 .git 上 EPERM）"

## Symptoms
<!-- Written during gathering, then IMMUTABLE -->

expected: "在 Microsoft PowerPoint 中打开 demos/node/PptxGenJS_Animation_Demo.pptx，切换到幻灯片放映，鼠标点击（或按空格）后动画正常播放"
actual: "动画窗格（Animation Pane）里能看到动画条目，但点击后不播放；任何一页的动画都不触发"
errors: "无报错。生成脚本 node demos/node/demo_animation.js 在文件未被占用时正常跑完；本轮因用户正用 PowerPoint 打开该文件，脚本报 Error: EPERM: operation not permitted, open 'E:\\git\\PptxGenJS\\demos\\node\\PptxGenJS_Animation_Demo.pptx'（文件锁，非缺陷本身）"
reproduction: "node demos/node/demo_animation.js 生成 demos/node/PptxGenJS_Animation_Demo.pptx → 用 Microsoft PowerPoint 打开 → 切到幻灯片放映 → 点击任意页 → 动画窗格有条目但不播放"
started: "从来没成功过（用户确认），非回归"

## Eliminated
<!-- APPEND only - prevents re-investigating -->

## Evidence
<!-- APPEND only - facts discovered -->

- timestamp: 2026-11-18T02:33:11Z
  checked: 仓内真实 PowerPoint 导出样本 E:/git/PptxGenJS/动画示例.xml（135913 字节，真实 slide1.xml）
  found: "含 82 个效果；presetClass 只有 entr 与 emph；nodeType 全为 clickEffect；全部行为 cTn 都是 fill=\"hold\"；目标 spid=4；grpId 0..79；timing 头为 <p:timing><p:tnLst><p:par><p:cTn id=\"1\" dur=\"indefinite\" restart=\"never\" nodeType=\"tmRoot\"><p:childTnLst><p:seq concurrent=\"1\" nextAc=\"seek\"><p:cTn id=\"2\" dur=\"indefinite\" nodeType=\"mainSeq\"><p:childTnLst> 然后三层 <p:par> 嵌套"
  implication: "这是 ground truth，可用来做逐属性差分"

- timestamp: 2026-11-18T02:33:11Z
  checked: 真实样本的 Fade 效果块（presetID=10 / entr / subtype=0 / id=51 / grpId=9）与生成文件 slide1.xml 的 fadeIn 块（id=5 / grpId=0）
  found: "两块逐字节相同，唯一差异是行为 cTn 上的 fill：真实 fill=\"hold\"，生成 fill=\"remove\""
  implication: "根因候选 #1：fill 极性反转"

- timestamp: 2026-11-18T02:33:11Z
  checked: 批量差分（脚本 /tmp/cmp3.cjs，键 = presetID|presetClass，忽略 presetSubtype；归一化 cTn id / grpId / spid / subtype 后比对）
  found: "REAL behaviors=82；OURS behaviors=132（distinct presetID|class=47）；共享键=26；完全一致=0；把 ours 的 fill=\"remove\" 换成 fill=\"hold\" 后完全一致=11；其余 15 条逐条核对后唯一差异同样是 fill（脚本的字符串替换只作用于第一次出现位置，故报告里看着像别的差异）"
  implication: "整个 121 页 deck 中唯一系统性差异就是行为 cTn 的 fill 极性；其它差异（presetSubtype 多样性、endCondLst、nodePh、additive=\"base\"）属于次要项"

- timestamp: 2026-11-18T02:33:11Z
  checked: src/animations/engine.ts 的 fill 逻辑
  found: "deriveFillForEffect(family, explicit) 在 engine.ts:214 定义，engine.ts:221 的判定为 family==='out'||family==='path' ? 'hold' : 'remove'，即 in/attention => remove、out/path => hold；调用点 engine.ts:859；覆写点 engine.ts:926 与 engine.ts:939 调用 rewriteInnerFill(..., owner.fill)，engine.ts:238 的 rewriteInnerFill 定点改写带 presetID 的 <p:cTn> 开始标签里的 fill=\"…\"，模板未写 fill= 时不注入"
  implication: "实现与真实 PowerPoint 完全相反；模板库本身写的是 fill=\"hold\"（如 src/animations/entrance.ts:31 presetID=1 entr、src/animations/entrance.ts:42 presetID=2 entr subtype=4、src/animations/emphasis.ts:31 presetID=1 emph、src/animations/emphasis.ts:86 presetID=6 emph），是 deriveFillForEffect 把正确的 hold 覆写成 remove"

- timestamp: 2026-11-18T02:33:11Z
  checked: 仓库既有规划文档
  found: ".planning/phases/03-xml/03-VERIFICATION.md（status human_needed，53/57）第 4 条未验证项就是 D3-13 fill 极性，明确记录「实现 in⇒remove/out⇒hold，而真实样本 52/52 入场用 fill=\"hold\"、42 条退场用 fill=\"remove\"（方向相反）」；.planning/phases/03-xml/03-UAT.md 的 4 条待人工 UAT 也含 fill 极性"
  implication: "本次故障就是 Phase 3 已登记但未验证的 D3-13 项，实测证实"

- timestamp: 2026-11-18T02:33:11Z
  checked: 可用的自动化验证手段
  found: "PowerPoint COM 不可用：New-Object -ComObject PowerPoint.Application 报 Retrieving the COM class factory for component with CLSID {91493441-5A91-11CF-8700-00AA0060263B} failed due to the following error: 80080005 Server execution failed (Exception from HRESULT: 0x80080005 (CO_E_SERVER_EXEC_FAILURE))；已安装 Office 15.0（C:\\Program Files\\Microsoft Office\\Office15\\POWERPNT.EXE），无 LibreOffice"
  implication: "无法用 COM 自动播放验证，只能靠与真实样本的 XML 差分 + 回归测试 + 用户人工 UAT"

- timestamp: 2026-11-18T02:33:11Z
  checked: 生成产物的其它已核实正确项（勿再怀疑）
  found: "与真实样本一致：<p:sld> 根命名空间、<p:cSld name=\"Slide 1\">、<p:clrMapOvr> 后紧跟 <p:timing>、<p:seq concurrent=\"1\" nextAc=\"seek\">、tmRoot id=1 / mainSeq id=2、三层 par 嵌套、<p:cond delay=\"indefinite\"/>、<p:iterate type=\"lt\"><p:tmPct val=\"0\"/></p:iterate>、<p:set> + style.visibility→visible、<p:animEffect transition=\"in\" filter=\"fade\">、<p:bldP spid=\"4\" grpId=\"0\" animBg=\"1\"/>；且 spid=4 确实命中 <p:cNvPr id=\"4\" title=\"card-a\" name=\"Shape 2\">"
  implication: "spid 解析、bldP、timing 骨架均无问题，可排除这些方向"

- timestamp: 2026-11-18T02:33:11Z
  checked: 次要差异项（尚未定论，优先级低于 fill）
  found: "真实样本的 <p:anim> 用 <p:cBhvr additive=\"base\">，生成文件的 zoomIn 的 <p:anim> 没有 additive=\"base\"（模板 src/animations/entrance.ts:42 本身带 additive=\"base\"，需核实是否在渲染中丢失）；真实样本 presetSubtype 取值多样（0/1/4/10/12/16/21…），生成文件统一 presetSubtype=\"0\"；真实 emph 效果带 nodePh=\"1\" 与 <p:endCondLst>，生成文件没有；真实 presetID=54/entr 带 accel=\"100000\""
  implication: "这些只影响效果变体/观感，不影响能否播放；修完 fill 后如仍不播放再回头查"

- timestamp: 2026-11-18T02:33:11Z
  checked: 仓库中已存在的相关资产与生成链路
  found: "demos/node/demo_animation.js（未纳入 git）用 tests/load-animation-module.cjs 的 loadTsModule 进程内加载 src/pptxgen.ts，不依赖 dist、不需 build；attachAnimation → slide.genXmlAnimation（src/slide.ts:291），一页只能一段 timing；injectTimings 用 JSZip 把 timing 插到 ppt/slides/slideN.xml 的 </p:sld> 之前；src/gen-xml.ts:1937 makeXmlSlide 只写 p:cSld + p:clrMapOvr、不写 p:timing（Phase 4 GEN-03 才接管）；src/gen-xml.ts 写盘编号 String(idx+2) 与 engine 的 spid 同源；src/animations/trigger.ts:27 NODE_TYPE_BY_TRIGGER click→clickEffect / meantime→withEffect / auto→afterEffect"
  implication: "生成链路本身可用；demo 自带的 checkSlide() 已校验标签配平、前缀声明、spid 命中真实 cNvPr、cTn id 无重复，故这些不是缺陷"

- timestamp: 2026-11-18T10:36:00Z
  checked: 模板库全量普查（脚本 <TMP>/census_templates.cjs，扫 src/animations/{entrance,emphasis,exit,path}.ts 里带 presetID 的内层 cTn 开始标签）
  found: "entr|fill=hold 88 条；emph|fill=hold 30 条；emph|fill=remove 2 条（presetID 27、33）；emph 完全没有 fill 属性 5 条（presetID 2、5、9、15、31）；exit|fill=remove 42 条（全部）；path|fill=hold 1 条（presetID 52）"
  implication: "模板库自带的 fill 与真实样本高度同源：entr 全 hold、emph 的两处 remove 与五处无 fill 都是样本级的特例；只有 exit 家族的 42 条 remove 没有样本对照"

- timestamp: 2026-11-18T10:36:00Z
  checked: 真实样本 动画示例.xml 的行为 cTn 普查（脚本 <TMP>/measure_fill.cjs，独立于编排器结论重测）
  found: "82 个行为：entr|hold 52、emph|hold 23、emph|remove 2（presetID 27、33）、emph 无 fill 5；全 timing 里 fill=hold 470 处、fill=remove 6 处；无 presetClass=\"exit\"、无 path 效果；nodePh=\"1\" 9 处、<p:endCondLst> 9 处、additive=\"base\" 3 处"
  implication: "① 编排器「82 条全部 hold」不准确（2 条 emph 是 remove、5 条 emph 无 fill）；② 入场 52/52 = hold 这一核心事实成立；③ 样本里没有退场/路径行为，退场 fill 无实证对照"

- timestamp: 2026-11-18T10:37:00Z
  checked: 模板来源与 exit 家族的 fill 取值出处（src/animations/exit.ts 头注释、entrance.ts 头注释）
  found: "exit.ts：42 条退场模板由同族入场模板经 scripts/derive-templates.cjs 派生（位移/缩放/旋转取反 + 末尾追加 style.visibility=hidden 终态节点），派生时把内层 cTn 的 fill 写成 remove；entrance.ts：模板来源是 sample（样本顶层 <p:par> 原文）/derived/handwritten 三类，属性顺序与实体写法与样本逐字节一致"
  implication: "exit 的 fill=\"remove\" 是 Phase-2 派生时的选择，不是样本实证；且 .planning/phases/03-xml/03-CONTEXT.md:156 已把它登记为与 D3-13（out⇒hold）相反的待定偏差"

- timestamp: 2026-11-18T10:38:00Z
  checked: 仓外权威规范 E:\\test\\ppt\\analysis\\传入参数说明文档\\animation-format.md §2.6 与 §8/§9 的 fill 表述
  found: "§2.6：hold=保持最终状态（退场动画播完保持隐藏；路径动画播完停在移动后的位置）；remove=结束后还原（入场/强调动画播完回到原状，「清掉动画类与内联样式」）；不写 fill 时按 type 推导：out、path 按 hold 处理，in、attention 按 remove 处理；§8 校验项「退场/路径动画期望『播完保持』时，fill 写 hold 或留空即可」；§9「退场与路径动画默认保持最终状态」"
  implication: "该 fill 的语义是 CSS animation-fill-mode（清掉动画类与内联样式 ⇒ 浏览器侧），被 Phase 3 移植到 OOXML <p:cTn fill>（ST_TLTimeFillState：hold=行为终态保留、remove=行为终态被移除）上；两套语义在入场/强调上恰好相反，这是极性反转的语义层根因"

- timestamp: 2026-11-18T10:38:00Z
  checked: demos/node/demo_animation.js 的输出路径与自带说明
  found: "第 52 行 OUT_FILE 硬编码为同目录 PptxGenJS_Animation_Demo.pptx（正被用户 PowerPoint 占用 ⇒ EPERM，需参数化到 .fixed.pptx）；第 3 页 UAT-3a 自述「真实样本：入场用 fill=\"hold\"；当前实现给的是 fill=\"remove\"」；第 4 页 UAT-3b 自述「真实样本：退场用 fill=\"remove\"；当前实现给的是 fill=\"hold\"」"
  implication: "demo 作者已经察觉到极性矛盾并写成 UAT 页；但 UAT-3b 关于「真实样本退场用 remove」的说法无据——样本里根本没有退场行为，退场极性在本次实测中仍无实证"

- timestamp: 2026-11-18T10:39:00Z
  checked: 注册表的 defaultFill 元数据（src/animations/registry.ts，EffectMapping.defaultFill，registry.ts:1482-1483 的归一化兜底）
  found: "117 条注册表效果的 defaultFill 全部是 hold（in 58 / out 46 / attention 12 / path 1）；只有 registry.ts:574 与 registry.ts:586 两处显式写 'hold'，其余靠归一化兜底成 'hold'；emph presetID 27/33 与 entr presetID 24 没有注册表条目（不在 listEffects() 可达集内）；168 条模板里只有 109 条被注册表 presetKeys 引用"
  implication: "引擎的家族推导（in/attention ⇒ remove）与注册表自身的元数据（全 hold）直接冲突；样本里那 2 条 fill=\\"remove\\" 的 emph 不在注册表可达集内，所以修复后库里所有可达效果的 fill 都与真实样本一致"

- timestamp: 2026-11-18T10:39:00Z
  checked: 真实样本 × 模板库 逐条交叉制表（脚本 <TMP>/crosstab.cjs，按 presetID|presetClass 匹配）
  found: "168 条模板里 119 条能在真实样本里找到同键对照，填充取值一致 119 条、不一致 0 条；样本有对照的模板中 entrance 87/87、emphasis 32/32 全部一致（含 2 条 remove 与 5 条无 fill 属性）；exit 42 条与 path 1 条样本里没有对照；样本里只有 entr presetID=24 一条找不到模板"
  implication: "模板自带的 fill 就是真实 PowerPoint 的值；引擎在渲染时覆写它是引入不一致的唯一环节"

- timestamp: 2026-11-18T10:41:00Z
  checked: OOXML 语义与四个家族极性的对应关系（ST_TLTimeFillState + 逐家族推理）
  found: "OOXML 里 hold = 行为结束后保留终态、remove = 行为结束后丢弃终态（该属性默认值即 hold）；入场（停在显形后状态）、退场（停在隐藏状态）、强调（停在强调结束后的状态，回到原态由 set/setStyle 节点表达而非 fill=remove）三类在 OOXML 里都需要保留终态。仓外规范里 in/attention ⇒ remove 描述的是浏览器侧 animation-fill-mode 的清类行为，搬到 OOXML 上等价于「动画结束后形状回到动画前状态」，与入场动画要达到的效果相反"
  implication: "四个家族的 OOXML 极性统一为 hold；这与注册表 defaultFill（全 hold）、D3-13 的 out/path 分支（本来就是 hold）都一致，只需翻转 in/attention 分支"

- timestamp: 2026-11-18T11:05:00Z
  checked: 修复落地与回归测试（新增 tests/animation-fill-polarity.test.cjs；更新 tests/animation-engine.test.cjs 里把反极性钉死的 6 处断言）
  found: "src/animations/engine.ts 新增 FILL_BY_FAMILY（in/out/attention/path 全部 hold），deriveFillForEffect 改为返回 FILL_BY_FAMILY[family]，注释改写为实测证据；显式 config.fill 优先、模板无 fill 时不注入两条不变式保持不变。新增测试 30/30 通过；临时回滚分支后该测试 RED 25/30、animation-engine 测试 RED 238/247 ⇒ 非空跑成立；tests/animation-engine.test.cjs 247/247 全绿；npm test 8 个测试文件全部通过"
  implication: "极性修正被回归测试锁住，且证明测试确实能捕获反极性；仓内无 Stryker 配置，突变信号以回滚重验等价替代"

- timestamp: 2026-11-18T11:12:00Z
  checked: 重新生成示例并与真实样本做共享效果差分（脚本 <TMP>/cmp3.cjs、cmp4.cjs、cmp6.cjs、cmp7.cjs）
  found: "修复前：共享 26 个效果里逐字节一致 0、仅 fill 不同 11、其它差异 15；修复后：逐字节一致 11、仅 fill 不同 0、其它差异 15 —— fill 差异完全消失。26/26 共享效果的行为 cTn fill 与真实样本一致；按变体匹配逐字节一致 12/26、归一化时长后一致 24/26。生成物：E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx（121 页、121 段 timing、117 个效果全部拼出 timing、自检标签配平/spid 命中/cTn id 无重复）"
  implication: "生成结果在 fill 这一维度已与真实 PowerPoint 产物对齐；剩余差异集中在 presetSubtype 取值多样性、强调类缺 nodePh 与 endCondLst、additive、accel/decel 参数，与 fill 无关"

- timestamp: 2026-11-18T11:20:00Z
  checked: 提交与归档的可行性（本会话 bash 令牌在 .git 上的写权限）
  found: "git add 报 fatal: Unable to create 'E:/git/PptxGenJS/.git/index.lock': Permission denied；icacls .git 只有 Administrators/SYSTEM/Authenticated Users/Users 权限，没有本次沙箱令牌的可写 ACE；bash 在 src/、tests/、demos/node/、.planning/、$HOME 下均 EPERM，只能写仓库根目录。DSH 文件工具可以写这些目录 ⇒ 已用文件工具更新文档并写出归档件，但 git add/commit 与 .planning/debug/resolved/ 下的移动需由持有 .git 写权限的一方执行"
  implication: "本次会话无法自行完成提交；提交与归档动作以具体命令清单交给上层或用户执行"

- timestamp: 2026-11-18T11:24:00Z
  checked: 人工 UAT 的可达性（本会话能否直接向用户提问）
  found: "AskUserQuestion 在本子代理中不可用，返回 Error: human interaction is unavailable while the calling agent is owned by another live agent；因此无法在本会话内取得 PowerPoint 里是否真的播放的人工确认"
  implication: "会话停在 awaiting_human_verify：机器可验证的部分（与真实样本的 XML 等价、回归测试、生成自检）已全部通过，播放表现与退场/路径极性两项留给人眼；上层需请用户打开 E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx 确认"

- timestamp: 2026-11-18T11:30:00Z
  checked: 归档副本落盘与提交交接
  found: "bash 的 mv/rm 在 .planning/ 下 EPERM，改用 DSH 文件工具 ops_copy 写出 .planning/debug/resolved/node-demo-animation-noop.md（与活动副本逐字节一致），并在归档件追加 ## Archive Note，写明归档方式、status 仍为 awaiting_human_verify 的原因、以及待执行的 git add/commit 与 gsd_run query commit 命令清单；提交动作本身仍被 .git 写权限阻塞（bash git add 报 index.lock Permission denied）"
  implication: "交付物齐备（代码修复 + 回归测试 + 文档更新 + KB 条目 + 归档件），仅剩两条需他人完成：由持有 .git 写权限的一方执行提交、由用户在 PowerPoint 中目视确认播放"

## Reasoning Checkpoint
<!-- MANDATORY before fixing：假设 / 证据 / 反证路径 / 修复理由 / 盲区 / 候选原因 / AND 门 -->

hypothesis: "行为 cTn 的 fill 极性反转是唯一系统性根因：src/animations/engine.ts:214 的 deriveFillForEffect 在 :221 把 in/attention 推成 remove、out/path 推成 hold，覆写了模板里与真实样本一致的 fill=\\"hold\\"；OOXML 下 remove 意味着行为终态被丢弃，入场形状不留下终态，于是动画窗格有条目但点击不播放"

confirming_evidence: "① 真实样本 82 个行为里 52/52 入场是 fill=\\"hold\\"，其余 23 条强调 hold、2 条强调 remove（presetID 27/33）、5 条强调无 fill；② 模板×样本交叉制表 119 条一致、0 条不一致；③ 编排器批量差分显示生成文件与样本共享的 26 个效果唯一系统性差异就是 fill；④ 注册表 117 条效果的 defaultFill 全部为 hold；⑤ OOXML ST_TLTimeFillState：hold=终态保留、remove=终态丢弃（默认值即 hold）；⑥ 覆写点 engine.ts:926/:939 确认发生在渲染时、只动带 presetID 的 cTn"

falsification_test: "RED 回归测试必须满足：(a) 恢复原分支（in/attention ⇒ remove）时测试失败（非空跑）；(b) 断言派生值、显式覆盖优先、模板无 fill 不注入三条不变式都在；(c) 端到端渲染出的行为 cTn 必须带 fill=\\"hold\\"，且外层/中层 cTn 的 hold 不受影响。若改后测试全绿但与样本差分仍存在 fill 差异、或存在其它属性级差异导致不等价，则假设证伪"

fix_rationale: "只改 deriveFillForEffect 的家族分支（四个家族都推导为 hold，显式 config.fill 仍优先），不动 rewriteInnerFill、不动模板、不改接线与断言结构 —— 与 03-04-PLAN.md:35 预先授权的回滚路径一致。翻转 in/attention 后与四处证据一致：真实样本（entr/emph 全 hold）、模板库（119/119）、注册表（117/117 hold）、OOXML 语义（终态保留）；out/path 本来就是 hold，行为不变"

blind_spots: "① 真实样本里没有退场与路径行为，exit/path 极性在本机无实证（COM 不可用），本次按 OOXML 语义与注册表元数据定为 hold，仍需 Phase 5 用真机 PowerPoint 验证；② 无法用自动化确认「PowerPoint 是否真的播放」，最终只能靠用户人工 UAT；③ 次要差异（presetSubtype 单调、缺 additive=\\"base\\"、强调缺 nodePh/endCondLst）本次不动，若 fill 修完仍不播放需回头查；④ emph presetID 27/33 与 entr presetID 24 不在注册表可达集内，库内效果不受影响，但 presetKey 直连入口会把模板自带的 remove 覆写成 hold"

candidate_causes: "① 输入/数据（人）：D3-13 引用的外部规范是 CSS fill-mode 语义，移植时未核对 OOXML 语义，把浏览器侧规则当成 OOXML 规则（根因，已证）；② 代码/算法：deriveFillForEffect 的家族分支极性写反，rewriteInnerFill 的定点覆写机制本身无缺陷（可排除）；③ 环境/构建：生成链路（loadTsModule + genXmlAnimation + injectTimings）与 spid/bldP/timing 骨架均已核实正确，无环境因素（可排除）；④ 依赖/库：无外部依赖参与 fill 计算（可排除）；⑤ 测试：回归测试把错误极性钉死（tests/animation-engine.test.cjs:1361-1391、:1415-1425、:1475-1488 与 :299），属「测试锁死错误假设」的同源问题，随修复一并更新"

and_gate: "假设成立需 AND 全部满足：样本/模板/注册表/OOXML 语义四处证据一致 且 RED 测试在修复前失败、修复后通过 且 与样本的共享效果差分为零 且 全量回归绿。任一条不满足即回到排查（候选：次要差异项、或另一处 fill 覆写点）"

## Resolution
<!-- OVERWRITE as understanding evolves -->

root_cause: "两层。(1) 语义层：D3-13 的家族推导把仓外规范 E:\\\\test\\\\ppt\\\\analysis\\\\传入参数说明文档\\\\animation-format.md §2.6 的 CSS animation-fill-mode 规则（in/attention ⇒ remove）移植到了 OOXML 的 <p:cTn fill> 上，两者在入场/强调上恰好相反。(2) 实现层：src/animations/engine.ts:214-222 的 deriveFillForEffect 在 :221 返回 family==='out'||family==='path' ? 'hold' : 'remove'，经 engine.ts:857-859 计算 fill，再由 engine.ts:926/:939 的 rewriteInnerFill 把模板自带的 fill=\\"hold\\" 覆写为 remove；PowerPoint 遇到 remove 即在行为结束丢弃终态，入场形状不留下终态 ⇒ 动画窗格有条目但不播放"

fix: "把 src/animations/engine.ts:221 的家族映射改为四个家族都推导为 hold（显式 config.fill 仍优先；模板无 fill 属性时不注入保持不变），在注释中记录证据来源（真实样本 119/119 一致、注册表 117/117 defaultFill=hold、OOXML 终态语义）；新增回归测试，并更新 tests/animation-engine.test.cjs 里把 D3-13 反极性钉死的断言（:299、:1361-1391、:1415-1425、:1475-1488）"

verification: "① 回归测试 RED→GREEN：临时回滚分支后 tests/animation-fill-polarity.test.cjs RED 25/30、tests/animation-engine.test.cjs RED 238/247；修复后 30/30 与 247/247 全绿；② 全量 npm test 8 个测试文件通过；③ guardrail 的回滚重验信号通过（仓内无 Stryker 配置，突变信号以回滚重验等价替代，已在证据里记录）；④ 重新生成 E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx（121 页、121 段 timing、117 个效果全部拼出 timing、自检标签配平/spid 命中/cTn id 无重复），与真实样本 动画示例.xml 做共享效果差分：修复前「仅 fill 不同」的 11 条全部消失，26/26 共享效果的行为 cTn fill 与样本一致，逐字节一致 11/26、按变体匹配 12/26、归一化时长后 24/26，剩余差异集中在 presetSubtype 多样性、强调类缺 nodePh 与 endCondLst、additive、accel/decel，与 fill 无关；⑤ 人工 UAT（PowerPoint 里点击动画是否真的播放）本会话无法自动完成 —— 本机 COM 自动化不可用（CO_E_SERVER_EXEC_FAILURE 0x80080005），AskUserQuestion 在本子代理不可用，故状态停在 awaiting_human_verify，待用户打开 E:\\git\\PptxGenJS\\PptxGenJS_Animation_Demo.fixed.pptx 目视确认"
files_changed: ["src/animations/engine.ts", "tests/animation-fill-polarity.test.cjs", "tests/animation-engine.test.cjs", "demos/node/demo_animation.js", ".planning/phases/03-xml/03-VERIFICATION.md", ".planning/phases/03-xml/03-UAT.md", ".planning/debug/node-demo-animation-noop.md", ".planning/debug/resolved/node-demo-animation-noop.md", ".planning/debug/knowledge-base.md"]

## Archive Note

- 归档时间：2026-11-18T11:30:00Z。本会话的 bash 令牌在 `.planning/` 与 `.git` 上都是 EPERM（`mv`/`rm`/`git add` 均 Permission denied），所以归档改用 DSH 文件工具的复制完成：本文件与 `.planning/debug/node-demo-animation-noop.md` 正文与 `.planning/debug/node-demo-animation-noop.md` 同步（166 行 / 26499 字节，sha256 39da67b1e0121f047780b73d3ee19e45b9be780e28ac3f91ab97ca413cffdc4e），本文件另加本归档说明段。
- 状态仍是 `awaiting_human_verify` 而不是 `resolved`：唯一剩余关卡「用户在 PowerPoint 里打开 PptxGenJS_Animation_Demo.fixed.pptx 目视确认动画可播放」本会话拿不到（AskUserQuestion 在子代理中不可用；本机 COM 自动化 CO_E_SERVER_EXEC_FAILURE 0x80080005 也不可用）。用户确认播放后，把 frontmatter 的 status 改成 `resolved`，并删掉活动副本 `.planning/debug/node-demo-animation-noop.md`。
- 待执行命令（本会话无 `.git` 写权限，需由持有仓库 `.git` ACL 的一方执行；**不要** `git add -A`）：

```bash
git add src/animations/engine.ts tests/animation-fill-polarity.test.cjs tests/animation-engine.test.cjs
git add demos/node/demo_animation.js            # 未纳入 git 的 demo 脚本（本次改过输出路径参数化 + UAT 文案），若不希望入库可去掉这行
git commit -m "fix(animations): correct OOXML fill polarity so entrance/emphasis keep their end state

Root cause: deriveFillForEffect mapped the CSS animation-fill-mode rule (in/attention => remove) onto OOXML <p:cTn fill> (ST_TLTimeFillState: hold = keep the behavior end state, remove = discard it), so rewriteInnerFill overwrote every template's sample-verified fill=\"hold\" with \"remove\" and PowerPoint dropped the effect's end state - the animation pane listed every effect but nothing played."

git add .planning/phases/03-xml/03-VERIFICATION.md .planning/phases/03-xml/03-UAT.md .planning/debug/knowledge-base.md
gsd_run query commit "docs(debug): resolve node-demo-animation-noop session" --files .planning/debug/resolved/node-demo-animation-noop.md
rm -f .planning/debug/node-demo-animation-noop.md .planning/debug/resolved/.probe.txt
```

- 未入库的产物：`E:\git\PptxGenJS\PptxGenJS_Animation_Demo.fixed.pptx`（121 页，修复后重新生成；因原 `demos/node/PptxGenJS_Animation_Demo.pptx` 被用户 PowerPoint 占用而写到仓库根目录），二进制生成物故不提交。
