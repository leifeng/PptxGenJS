---
status: resolved
trigger: "demo中node版本生成带动画的示例中动画无效"
created: 2026-11-18T02:33:11Z
updated: 2026-11-18T15:30:00Z
---

## Current Focus
<!-- OVERWRITE on each update - reflects NOW -->

hypothesis: "第 7 轮（收官）：组合体（backIn*/backOut*/tada，共 9 个）的两段虽然已经被合并进同一个点击组（第 5 轮），但两段**共用同一个 grpId**、<p:bldLst> 里**只有一条 <p:bldP>** ⇒ PowerPoint 按 (spid, build) 判定 build group，把两段折叠成一个效果，MainSequence 只列出一条，第二段永远不播 —— 这正是用户连续两轮反馈「backIn 和 backout 不管用」的原因。本轮 PowerPoint COM 自动化恢复可用，于是改用**播放器的解析结果**（Slide.TimeLine.MainSequence）直接定位与验收，不再依赖肉眼"
test: "已执行：① COM 打开生成的 deck 逐页读 MainSequence —— 组合体页（第 5/9/110 页）只报 1 条效果，其余页报 2 条；② COM 生成真实参照文件（AddEffect：Fade on click + Fly with previous + Zoom after previous）拿到真实 PowerPoint 写法 —— clickEffect=grpId 0、withEffect=grpId 1、afterEffect=grpId 2，<p:bldLst> 三条 <p:bldP>，withEffect 与 clickEffect 同为中层 par 的 <p:childTnLst> 里的兄弟；③ 补丁实验（把 slide5 第二段 grpId 改成 1 并补一条 <p:bldP spid=4 grpId=1>）后 COM 立刻报 2 条效果；④ 修 src/animations/engine.ts（每段一个 grpId、每段一条 <p:bldP>、组合体终态隐藏落在整组链终点）+ 更新三个守卫测试；⑤ 回滚重验（RED 28/118）；⑥ 重生成 demo；⑦ COM 全量验收（121 页共 132 条效果 = XML 里 132 个行为节点，9 个组合体页均为 trigger=1 + trigger=2）；⑧ 真实放映验证：SlideShowSettings.Run() + View.Next() + 屏幕截图取证；⑨ COM 方法自校验（真实对照文件 PptxGenJS_Demo_Node.pptx 的 slide1 报 82 条效果 = 真实样本的 82 个行为节点）"
expecting: "全部达成：① 9 个组合体在 PowerPoint 的 MainSequence 里各是 2 条独立效果（clickEffect + withEffect），不再被折叠；② COM 打开生成的 deck 共解析出 132 条效果，与 XML 里 132 个行为节点一一对应；③ 真实放映截图证明 —— 第 5 页 backInDown：放映前不可见 → 动画中（窄条，正在放大+滑入）→ 结束后完整蓝块；第 9 页 backOutDown：放映前完整蓝块 → 动画中（位移+收缩+擦除渐变）→ 3.2 秒后彻底消失；第 4 页 fadeOut：结束后彻底消失；④ npm test 11 个测试文件 0 失败；⑤ 回滚引擎改动后 animation-combo-group RED 28/118（grpIds 相同、bldP 少一条）"
next_action: "会话收官：机器级验收已由真实 PowerPoint 完成并留证（.planning/debug/evidence/node-demo-animation-noop/，6 张放映截屏）。剩余无实证项仅两条：退场/路径的 fill 极性与强调类的 remove 差异（真实样本库无对应样本可比），以及 87 条派生模板的观感确认 —— 留待 Phase 5 的 COM 实测项或用户观感确认"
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
  found: "bash 的 mv/rm 在 .planning/ 下 EPERM，改用 DSH 文件工具 ops_copy 写出 .planning/debug/resolved/node-demo-animation-noop.md（与活动副本逐字节一致），并在归档件追加 ## Archive Note

- 归档时间：2026-11-18T11:30:00Z（第 1 轮）。
- **第 2 轮（2026-11-18T12:00:00Z）：本会话被重新打开。** 第 1 轮定位并修复的 `fill` 极性反转是真缺陷，但**不是唯一阻断因子** —— 用户在该轮修复落地后的人工 UAT 明确反馈「还是不播放」。第 2 轮据此定位到第二个叠加缺陷：mainSeq 的 `<p:seq>` 缺 `<p:prevCondLst>` / `<p:nextCondLst>`（真实 PowerPoint 产物里各恰好 1 个，是「用户点击 → 把推进交给 mainSeq」的条件源；缺了它，点击组 `<p:cond delay="indefinite"/>` 永远等不到触发）。已按真实样本逐字节补齐（`src/animations/engine.ts` 的 `TIMING_BODY_CLOSE`），新增 `tests/animation-seq-conditions.test.cjs`（13 条断言，回滚后 RED 6/13），`npm test` 9 文件全绿。
- 状态由 `awaiting_human_verify` 退回 `investigating`：唯一剩余关卡仍是「用户在真实 PowerPoint 里放映点击确认动画可播放」（本机 COM 自动化不可用 —— `New-Object -ComObject PowerPoint.Application` → `80080005 CO_E_SERVER_EXEC_FAILURE`）。**尚未删除活动副本** `.planning/debug/node-demo-animation-noop.md`，它承载第 2 轮的完整证据链。
- 用户确认播放后：本文件的 frontmatter status 改回 `resolved`、在归档说明里补上最终结论，并删除活动副本 `.planning/debug/node-demo-animation-noop.md`。
- 第 1 轮归档说明里列出的「待执行命令」已由持有 `.git` 写权限的一方执行完毕：
  - `689cb24b fix(animations): correct OOXML fill polarity so entrance/emphasis keep their end state`（`src/animations/engine.ts`、`tests/animation-fill-polarity.test.cjs`、`tests/animation-engine.test.cjs`、`demos/node/demo_animation.js`）
  - `dfe6bdc2 docs(03): record fill-polarity errata and resolve node-demo-animation-noop session`（`knowledge-base.md`、本归档件、`03-CONTEXT.md` 勘误一行、`03-UAT.md`、`03-VERIFICATION.md`）
  - `98112882 fix(animations): add mainSeq prevCondLst/nextCondLst so click events reach the timeline`（`src/animations/engine.ts`、`tests/animation-engine.test.cjs`、`tests/animation-seq-conditions.test.cjs`）
- 未入库的产物：生成物是二进制，不入库。当前最新产物为 `demos/node/PptxGenJS_Animation_Demo.pptx`（388923 字节，121 页，121 段 timing，117 个效果全部拼出 timing，sha256 `0ab8418984c81588031dfdc1b8581f05ea5b4d0085c6dd3898c0f81b3825b45a`）；真实对照组 `demos/node/PptxGenJS_Demo_Node.pptx`（PowerPoint 15.0 导出，82 个效果）同样未入库。

- **第 3 轮（2026-11-18T12:10:00Z）：结构审计收尾。** 子代理 `dbg-sm` 对真实 pptx（`demos/node/PptxGenJS_Demo_Node.pptx`，PowerPoint 15.0 导出、82 个效果）与生成 pptx 做逐文件全包比对 + timing 树节点级/属性级完整 diff，编排者独立复核其结论：
  - 真实样本的 82 个行为全部是 `nodeType="clickEffect"`、0 个 `withEffect`、对应 82 个 `<p:cond delay="indefinite"/>` ⇒ 每个行为独占一个点击组；我们 131 clickEffect + 1 withEffect（demo 刻意做的 click+meantime 用例）与该结构同构，先前对 `withEffect` 的怀疑被证伪。
  - 元素普查（我们 121 页全部 vs 真实 1 页）：`p:timing`/`p:seq`/`p:prevCondLst`/`p:nextCondLst`/`p:bldLst` 我们各 121、真实各 1；`p:bldP` 123/80；`p:iterate` 132/80；行为 cTn 的 presetClass/fill：ours={entr/hold:67, exit/hold:51, emph/hold:13, path/hold:1}、real={entr/hold:52, emph/hold:23, emph/remove:2, emph/(none):5} ⇒ 我们没有任何一条行为 cTn 是 `remove` 或缺 `fill`。
  - 真实独有而我们没有的元素仅 `p:animClr`(31)、`p:clrVal`(9)、`p:hsl`(18)、`p:endCondLst`(9)、`p:tn`(9)，来自真实样本里颜色/强调类效果的载荷与我们 registry 未覆盖的效果种类，不是结构骨架缺失。
  - 属性普查：`nodePh` 0/9、`additive` 24/6、`accel` 49/17、`decel` 113/28、`tmAbs` 1/7 ⇒ 均为效果级属性差异；`presProps.xml` 两边都没有 `<p:showPr>` ⇒ `useTimings` 取默认值，无影响。
  - 结论：两个阻断缺陷（① fill 极性反转 ② mainSeq 点击推进条件源缺失）已闭合，未发现第三类阻断因子。结构层面已与真实 PowerPoint 产物同构，剩余关卡只有用户人工 UAT。

- **第 4 轮（2026-11-18T14:00:00Z）：退场动画的可见性时序。** 第 3 轮的「无第三类阻断因子」结论只覆盖了**结构**层 —— 元素、属性、点击组都对得上，但**行为节点内部载荷的时间轴**从未被比对过。
  - 用户在该轮修复落地后的 UAT 反馈：「**现在能播放了，但大部分退场动画没效果**」（点名 bounceout / fadeout / backout / fxWheekout / rotaeout），并确认真实对照组 `demos/node/PptxGenJS_Demo_Node.pptx` 能正常播放 ⇒ 环境正常，问题在生成产物；点击链已通（第 2 轮的修复生效），只剩退场家族。
  - 新 ground truth：仓外 `E:/test/ppt/analysis/animations/` 有 46 个真实 PowerPoint 导出样本（含 9 个 exit）。visibility set 模式全库一致无例外：**entr 18 个 = 只有开头一个 `visible@0`；exit 9 个 = 只有结尾一个 `hidden@(dur-1)`（dur=500→delay 499、dur=700→delay 699）；emph 4 个 / path 1 个 = 无 visibility set**。真实退场样本 `anim-29_淡出_slide29_preset10_exit.xml` = `<p:animEffect transition="out" filter="fade">` + 结尾 `<p:set>`（`dur="1"`、`fill="hold"`、`<p:cond delay="499"/>`、`style.visibility=hidden`），**开头没有 visible set**。
  - 本仓模板普查：`entrance.ts` 75 个 `entr/hold:visible@0`（与真实一致）、`emphasis.ts` 无 visibility set（与真实一致）、`path.ts` 1 个 `visible@0`（真实无 set，无害）、**`exit.ts` 42 个 `exit/remove:visible@0,hidden@0`** ⇒ 隐藏延时为 0，形状在动画开始前就被隐藏，动画播在不可见的形状上 ⇒ 肉眼「没效果」。根因是退场模板由同族入场模板**派生**（`scripts/derive-templates.cjs`），继承了开头的 `visible@0`，派生器追加的终态 hidden 又用了 `delay="0"`。
  - 修复：`scripts/derive-templates.cjs` 新增 `stripEntranceVisibilitySet(xml)`（在 `deriveExitXml()` 里于 `appendTerminalHide(xml)` 之前摘掉继承来的 visible set），终态隐藏片段改用 `<p:cond delay="__ENDDELAY__"/>`；`src/animations/engine.ts` 新增占位符 `__ENDDELAY__` = `max(0, duration-1)`，在 `renderTemplate()` 与 `renderInnerLayer()` 两处回填（文件头占位符清单已登记）；`src/animations/exit.ts` 用 `node scripts/gen-animation-templates.cjs` 重生成（42/42 条只剩结尾一个 `hidden@__ENDDELAY__`、0 处残留 `val="visible"`；entrance/emphasis/path 逐字节不变）。
  - 守卫测试：新增 `tests/animation-exit-visibility.test.cjs`（95 条断言：模板层 42 条形态 + 端到端 7 个单段退场效果 × duration 500/700/1000 的延时 == duration-1 + 入场对照组仍是 `visible@0`）；回滚修复后 RED 28/95、还原后 GREEN 95/95；`npm test` 10 个文件 0 失败。
  - 产物与比对：重新生成 `demos/node/PptxGenJS_Animation_Demo.pptx`（388497 字节、121 页、121 段 timing、117 效果全部拼出 timing、自检通过）；对**整份产物**做行为级解析（正确处理嵌套 `<p:par>`）：exit 51 条 —— 51/51 恰好一个 `style.visibility=hidden` set、无 visible set、delay == 该效果时长-1；entr 67 条 —— 67/67 恰好一个 `visible@0`；emph 13 条 —— 0 个 visibility set；path 1 条 —— 1 个 visible set（真实 path 样本无 set，已知无害差异）；problems = 0。生成的 slide4 退场行为与真实样本逐段比对：`animEffect`（transition="out" filter="fade" dur=500）与 visibility set（dur=1 / fill=hold / delay=499 / hidden）完全一致，差异只剩我们多出的 `grpId` 与 `iterate`。
  - 提交：`e93cc8cb fix(animations): hide exiting shapes at the end of the effect, not at the start`（`src/animations/engine.ts`、`src/animations/exit.ts`、`scripts/derive-templates.cjs`、`tests/animation-exit-visibility.test.cjs`）。
  - 状态仍为 `investigating`：唯一剩余关卡是用户人工 UAT（退场动画肉眼是否「动完才消失」）。本机 COM 自动化不可用（`New-Object -ComObject PowerPoint.Application` → `80080005 CO_E_SERVER_EXEC_FAILURE`）。**尚未删除活动副本** `.planning/debug/node-demo-animation-noop.md`。
  - 教训：① 「结构差分归零 + 全量回归绿」≠「可播放」（第 1 轮）；② 「结构普查无差异」也不等于「可播放」（第 3 轮）—— 必须比对**载荷的时间轴**；③ 退场这类「与入场语义相反」的效果，必须用**同语义**的真实样本比对，而仓内唯一那份导出样本里根本没有 exit 行为。

- **第 5 轮（2026-11-18T14:20:00Z）：组合体被拆成两个点击组。** 第 4 轮的结论同样只覆盖了**结构**层，而且只查了「一页一个效果」的常态 —— 组合体（一个效果名映射两张模板）从来没被单独审过。
  - 用户在该轮修复落地后的 UAT 反馈：「**大部分都可以了，但 backIn 和 backout 效果不管用**」—— 正好指向注册表里的 9 个组合体（backInDown/Left/Right/Up、backOutDown/Left/Right/Up、tada）。
  - 决定性证据：逐页 dump 121 页产物的「顶层点击组 → 行为」结构，只有 **9 页**出现**两个**各自带 `cond delay="indefinite"` 的顶层组（第 5–12 页与第 110 页），且恰好就是那 9 个组合体。旧结构示例（第 5 页 backInDown）：`2/entr/7@clickEffect` 与 `54/entr/0@clickEffect` 分属两个顶层组。
  - 规范口径：`src/animations/registry.ts:1286` backInDown 的 note「两张模板**同时播放**是 Phase 3 组装的职责」、`:1381` tada 的 note「放大模板与钟摆模板**同时播放**」；`.planning/phases/03-xml/03-03-PLAN.md:161` 口径 5「combo 作为嵌套效果：它的两段内层 par 都插进同一个 click 组的中层 childTnLst（顺序同 presetKeys），仍共用一个 grpId 与一条 bldP」。⇒ 规范从一开始就要「同一个点击组」，旧实现没照做。
  - 真实样本对照：`E:/test/ppt/analysis/animations/` 的 42 个真实 PowerPoint 导出样本**全部**是单个 `clickEffect` 行为（0 个 `withEffect`）⇒ 真实 PowerPoint 里一个动画条目 = 一个行为 = 一个点击组；组合体是本仓自造的近似（D-13），**没有真实样本可比**，只能按注册表 note + 计划口径 + OOXML 语义（`withEffect` = 与前一个同时播放）判定正确结构。
  - 修复：`src/animations/engine.ts` 的 `renderEffectSegments()` 改为「一个效果一段」—— 第一张模板渲染完整三层骨架（`nodeType="clickEffect"`），其余模板用 `renderInnerLayer()` 只渲染最内层行为 par 且 `nodeType` 固定 `withEffect`，与嵌套效果一起作为**同组兄弟**插进中层 `<p:childTnLst>`（共用组拥有者的 grpId 与那一条 `<p:bldP>`）。同步更正 `src/animations/engine.ts` 文件头与函数 JSDoc 里「combo 展开成多段平级 par」的旧口径。
  - 守卫测试：新增 `tests/animation-combo-group.test.cjs`（101 条断言：9 个组合体各 9 项 + 组合体+meantime 仍 1 个点击组/3 个行为 par + 两个独立 click 效果仍 2 个点击组的对照组）；更正 `tests/animation-engine.test.cjs` SC5 组里把错误结构钉死的断言（「深度 1 的 par 恰有 2 个」→ 1 个，并新增 nodeType clickEffect/withEffect 断言）。回滚修复后 RED 19/101、还原后 GREEN 101/101；`npm test` 11 个文件 0 失败。
  - 产物与复查：重新生成 `demos/node/PptxGenJS_Animation_Demo.pptx`（**388484 字节**、121 页、121 段 timing、117 效果全部拼出 timing、自检通过）；逐页复查：第 5–12 页与第 110 页均为 **1 个点击组 + clickEffect/withEffect 两个行为 par**，其余 120 页各 1 个点击组（仅第 1 页是 demo 刻意放的两个独立 click 效果）。
  - 提交：`90b64492 fix(animations): play combo effects as one click group instead of two`（`src/animations/engine.ts`、`tests/animation-engine.test.cjs`、`tests/animation-combo-group.test.cjs`）。
  - 状态仍为 `investigating`：唯一剩余关卡是用户人工 UAT（9 个组合体页肉眼是否真的同时播）。**尚未删除活动副本** `.planning/debug/node-demo-animation-noop.md`。
  - 教训：① 「结构普查无差异」要按**页面形态**分维度查 —— 组合体页（一个效果多张模板）与单模板页的结构根本不同，不能只普查「一页一效果」的常态；② 组合体这类「自己拼出来的效果」没有真实样本可比，判定依据必须回到**注册表 note 与计划口径**（本仓里这两处都写着「同时播放」）；③ 用户点名「哪几个效果不行」是最高价值的定位线索 —— 直接反查注册表里同名效果的模板数即可锁定范围。

- **第 6 轮（2026-11-18T15:10:00Z）：多段递进退场的隐藏时刻早于动画链结束。** 第 4 轮的结论同样只覆盖了**单段**退场 —— 它把隐藏延时定成「duration-1」，这对单段成立，对多段递进就不成立。
  - 触发：在第 5 轮修复落地、等待用户 UAT 的间隙，继续对生成产物做「隐藏时刻 vs 动画链终点」的全量统计（.tmp-exit-timing.cjs），发现 51 条 exit 行为里有 **17 条 hide < 链终点-1**（preset 26×5 链到 2334、25×4 链到 1000、30×4、34×2 链到 1100、38×2 链到 1364；hide 一律是 499）。
  - 机理：这些退场模板由同族入场模板派生，动画被拆成多段递进（每段 dur=500、段起点 500/600/800/864/1834ms 递增）；而第 4 轮引入的 `__ENDDELAY__` 占位符按「配置 duration - 1」回填 ⇒ 形状在**第 1 段结束（499ms）**就被隐藏，后半段动画播在不可见的形状上 —— 症状与第 3 个缺陷一样（「点了触发、但看不到动画」），但机制是「藏得太早」。
  - 真实口径：`E:/test/ppt/analysis/animations/` 的 42 个真实样本里 **9/9 退场样本的隐藏延时恰好 == 链终点-1**（dur=500→499、dur=700→699）；`E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml` 的 42 页退场行为逐一核对（slide6 p23、slide22-25 p21、slide26/27 p2、slide28 p22、slide29 p10）无一例外。真实退场样本都是单段（animEffect d0+700 或 anim d0+700 ×2 串行），所以「多段递进退场」没有真实样本可比 —— 只能沿用同一条不变式：**隐藏 == 整条链终点 - 1**。
  - 修复：`src/animations/engine.ts` 新增 `maxLiteralDelay(xml)`（扫描模板里 `<p:cond delay="N"/>` 的**字面数值**取最大，占位符与 `indefinite` 自动忽略），`__ENDDELAY__` 的回填值从 `duration - 1` 改为「模板内最晚段起点 + duration - 1」，`renderTemplate()` 与 `renderInnerLayer()` 两处同步；文件头 D3-17 注释与 `scripts/derive-templates.cjs` 的派生规则 5 文案一起改成新口径（并写明「放太早会让形状播一半就没了」）。
  - 为何不动模板库：两种链终点算法（「最晚段起点 + duration」vs「逐段 delay+dur 最大值」）在 duration 500/700/1000 下对 42 条模板**全部一致** ⇒ 引擎侧单点改动即可，不必改 42 条模板、不必给 registry 加字段。
  - 守卫测试：重写 `tests/animation-exit-visibility.test.cjs`（34 条断言）—— 不变式从「延时 == duration-1」改为「延时 == 该行为动画链终点 - 1」，并新增工具 `behaviorBlocks()` / `animationSegments()` / `chainEnd()`；EXIT-03 覆盖注册表里**全部**退场效果 × duration 500/700/1000，EXIT-06 断言 5 个多段退场的隐藏延时必须 > 499。回滚 `engine.ts` ⇒ **RED 6 项**（EXIT-03 的 17 条多段行为 + EXIT-06 的 5 个效果），还原后 GREEN 34/34 ⇒ 非空跑成立。
  - 产物与复查：重生成 `demos/node/PptxGenJS_Animation_Demo.pptx`（**388507 字节**、121 页、121 段 timing、117 效果全部拼出 timing、自检通过）；整产物逐行为复查（.tmp-verify-r6.cjs，132 个行为）—— **exit 51/51 全部满足「隐藏延时 == 链终点 - 1」**、entrance 67/67 仍 visible@0、emphasis 13 条无 visibility set、path 1 条（presetID=52）带 visible@0 是已登记的无害差异（真实 path 样本无 set）。
  - 提交：`b08800ba fix(animations): hide exiting shapes at the end of the whole animation chain`（`src/animations/engine.ts`、`scripts/derive-templates.cjs`、`tests/animation-exit-visibility.test.cjs`）。
  - 状态仍为 `investigating`：唯一剩余关卡是用户人工 UAT（退场效果是否「动完才消失」、组合体是否一次点击同时播）。**尚未删除活动副本** `.planning/debug/node-demo-animation-noop.md`。
  - 教训：① 「按单一维度对齐真实样本」要分层 —— 真实样本只给了单段退场，多段退场只能沿用不变式而非样本；② 派生模板的**继承**会把入场族的结构带进退场族（第 4 轮的 visible set、第 6 轮的多段 delay 链都是继承来的），派生规则本身要显式「摘掉」不该继承的部分；③ 隐藏/显示这类**终态副作用**必须锚在「整条动画链的终点」上，而不是「配置时长」。

- **第 7 轮（2026-11-18T15:30:00Z）：组合体两段被 PowerPoint 折叠成同一个 build group。** 第 5 轮把两段合并进同一个点击组是对的，但漏了**分组粒度** —— 两段共用 grpId="0"、<p:bldLst> 里只有一条 <p:bldP>，PowerPoint 认定它们属于同一个 build group。
  - 触发：用户在第 6 轮修复落地后的 UAT 反馈「**backin和backout 还是不对**」—— 与第 5 轮反馈的是同一组效果，说明第 5 轮的修复只解决了结构的一半。
  - 突破口：**PowerPoint COM 自动化在本轮恢复可用**（此前一直报 80080005 CO_E_SERVER_EXEC_FAILURE）⇒ 第一次可以直接读播放器的解析结果，而不是比 XML 形状。
  - 决定性证据：COM 打开生成的 deck 逐页读 Slide.TimeLine.MainSequence —— 组合体页（第 5/9/110 页）只报 **1 条**效果；用 COM 生成的真实参照文件证明真实 PowerPoint 的写法是 **每段一个 grpId（0/1/2）+ 每段一条 <p:bldP>**，且 withEffect 与 clickEffect 同为中层 par 的 <p:childTnLst> 里的兄弟（与我们第 5 轮的结构一致）；补丁实验（改 grpId + 补 bldP）后 COM 立刻报 2 条效果。
  - 修复：`src/animations/engine.ts` 的 `PreparedEffect` 增加 `segmentGrpIds: number[]`（每个效果段一个 grpId）；`prepareEffects()` 用 `grpCounter` 逐段分配；`renderEffectSegments()` 给组合体后续段与嵌套子效果各传自己的 grpId；`renderBuildParagraph()` 改为**每段一条** <p:bldP spid grpId animBg="1"/>；组合体各段同时播放 ⇒ 终态隐藏落在**整组**链终点（新增 `TemplateValues.endDelay`），否则退场组合体的第一段（500ms）会先把形状隐藏掉、第二段（2334ms）全播在看不见的形状上。
  - 守卫测试：`tests/animation-combo-group.test.cjs` 扩到 118 项（两段各拿一个 grpId 且互不相同、每段一条 bldP、组合体+meantime 时 3 个 grpId + 3 条 bldP、4 个 backOut* 的两段隐藏时刻相同且 == 整组链终点-1）；`tests/animation-engine.test.cjs` SC5 组同步更正（grpId 期望 [0,1]、bldP 期望 2 条）；`tests/animation-exit-visibility.test.cjs` EXIT-03 的链终点改为整组口径。回滚引擎改动后 RED 28/118、还原后 GREEN 118/118。
  - 机器级验收（不再依赖肉眼）：COM 打开生成的 deck，121 页共解析出 **132 条效果 = XML 里 132 个行为节点**（修复前组合体页各少 1 条）；9 个组合体页（第 5–12 页、第 110 页）均为 **trigger=1 + trigger=2**；方法自校验：真实对照文件 PptxGenJS_Demo_Node.pptx 的 slide1 报 **82 条效果** = 真实样本的 82 个行为节点。
  - 放映级验收（真实 PowerPoint 放映 + 屏幕截图取证，证据见 `.planning/debug/evidence/node-demo-animation-noop/`）：第 5 页 backInDown —— 放映前不可见 → 动画中（窄条，正在放大+滑入）→ 结束后完整蓝块；第 9 页 backOutDown —— 放映前完整蓝块 → 动画中（位移+收缩+擦除渐变）→ 3.2 秒后彻底消失；第 4 页 fadeOut —— 结束后彻底消失。
  - 提交：`f86a9b2b fix(animations): give each combo segment its own grpId and share one end-of-chain hide`。
  - 状态：**resolved** —— 六个根因全部修复并验证（其中第 7 轮由真实 PowerPoint 的解析结果与放映截屏双重取证）。剩余无实证项：退场/路径的 fill 极性、强调类的 remove 差异、87 条模板的观感。
  - 教训：① 「同组」不等于「同 build group」—— grpId 与 <p:bldP> 才是 build group 的粒度；② 判定「播放器会不会播」要看**播放器的解析结果**（MainSequence 的条数），不是看 XML 形状；③ COM 自动化一旦可用，就该把它当成**验收工具**而不是「有则用之」—— 本轮它直接定位了前六轮都漏掉的折叠问题。

## Resolution
<!-- OVERWRITE as understanding evolves -->

root_cause: "六个叠加缺陷。① fill 极性反转（第 1 轮）：D3-13 把仓外规范 animation-format.md §2.6 的 CSS animation-fill-mode 规则（in/attention ⇒ remove）移植到 OOXML 的 <p:cTn fill>（ST_TLTimeFillState：hold=终态保留、remove=终态丢弃）上，两者恰好相反；src/animations/engine.ts 的 deriveFillForEffect 把模板自带的 fill=hold 覆写成 remove。② mainSeq 的点击推进条件源缺失（第 2 轮）：<p:seq> 上没有 <p:prevCondLst> / <p:nextCondLst>，而 mainSeq 下挂的点击组用的是 <p:cond delay=indefinite/>（等一次点击）—— 把「用户点击」推进进 mainSeq 的条件源正是 <p:nextCondLst> 的 evt=onNext + <p:sldTgt/>；缺了它点击组永远等不到触发。③ 退场动画的可见性时序错误（第 4 轮）：退场模板由同族入场模板派生，带着开头那个 style.visibility=visible 的 <p:set>（延时 0），派生器追加的 style.visibility=hidden 的 <p:set> 延时也是 0 ⇒ 形状在动画开始前就被隐藏，动画播在看不见的形状上。④ 组合体被拆成两个点击组（第 5 轮）：renderEffectSegments 对 owner.templates 里的每张模板各渲染一份完整三层骨架，于是组合体的两段变成两个各自 delay=indefinite 的顶层点击组 —— 第二段要再点一次才播。⑤ 多段递进退场的隐藏时刻早于动画链结束（第 6 轮）：第 4 轮把隐藏延时定成 duration-1，只对单段退场成立；多段递进退场的链上最晚段起点高达 500~1834ms，于是形状在第 1 段结束（499ms）就被隐藏；真实口径是「隐藏 == 整条链终点 - 1」。⑥ 组合体两段被 PowerPoint 折叠（第 7 轮，用户连续两轮反馈 backIn/backout 不管用后由 COM 实测定位）：两段虽在同一个点击组里，却共用同一个 grpId、<p:bldLst> 里只有一条 <p:bldP> ⇒ PowerPoint 按 (spid, build) 判定 build group，把两段折叠成一个效果（MainSequence 只列一条），第二段永远不播；真实 PowerPoint 是每段一个 grpId + 每段一条 <p:bldP>。另：退场组合体的终态隐藏必须落在**整组**链终点，否则第一段（500ms）会先把形状隐藏掉、第二段（2334ms）全播在看不见的形状上。① ② 表现为「动画窗格有条目、点击不播放」，③④⑤ 表现为「点了触发、但看不到动画 / 只动一半」，⑥ 表现为「只播组合体的第一段」"

fix: "① src/animations/engine.ts 新增 FILL_BY_FAMILY（in/out/attention/path 全部 hold），deriveFillForEffect 返回该表（显式 config.fill 仍优先、模板无 fill 时不注入保持不变）；② src/animations/engine.ts 的 TIMING_BODY_CLOSE 补上与真实样本逐字节一致的 <p:prevCondLst> / <p:nextCondLst>；③ scripts/derive-templates.cjs 新增 stripEntranceVisibilitySet() 摘掉退场模板继承来的 visible set，终态隐藏片段的延时改用新占位符 __ENDDELAY__；src/animations/exit.ts 用 node scripts/gen-animation-templates.cjs 重生成（42 条）；④ src/animations/engine.ts 的 renderEffectSegments 改为「一个效果一段」：第一张模板渲染完整三层骨架，其余模板用 renderInnerLayer 只渲染最内层行为 par 且 nodeType 固定 withEffect，作为同组兄弟插进中层 <p:childTnLst>；⑤ src/animations/engine.ts 新增 maxLiteralDelay(xml)，__ENDDELAY__ 的回填值从 duration-1 改为「模板内最晚段起点 + duration - 1」，renderTemplate 与 renderInnerLayer 两处同步；scripts/derive-templates.cjs 的派生规则文案同步更新；⑥ src/animations/engine.ts 的 PreparedEffect 增加 segmentGrpIds（每段一个 grpId），prepareEffects 用 grpCounter 逐段分配，renderEffectSegments 给组合体后续段与嵌套子效果各传自己的 grpId，renderBuildParagraph 改为每段一条 <p:bldP>；TemplateValues 增加 endDelay，组合体各段同时播放 ⇒ 终态隐藏落在整组链终点；⑦ 新增 tests/animation-fill-polarity.test.cjs、tests/animation-seq-conditions.test.cjs、tests/animation-exit-visibility.test.cjs、tests/animation-combo-group.test.cjs 四个守卫测试；⑧ 修正 tests/animation-engine.test.cjs 的 D3-14 断言（只统计 <p:stCondLst> 内的 <p:cond>）、6 处钉死反极性的断言，以及 SC5 组把组合体钉成「两个顶层点击组 / 共用一个 grpId / 一条 bldP」的错误断言；⑨ 重写 tests/animation-exit-visibility.test.cjs 的端到端不变式：从「延时 == duration-1」改为「延时 == 该行为动画链终点 - 1」（退场组合体按整组），并覆盖注册表里全部退场效果 × 3 个 duration"

verification: "① 守卫测试 RED→GREEN：回滚 fill 修复后 animation-fill-polarity RED 25/30、animation-engine RED 238/247；回滚 seq 修复后 animation-seq-conditions RED 6/13；回滚退场可见性修复后 animation-exit-visibility RED 28/95；回滚组合体点击组修复后 animation-combo-group RED 19/101；回滚链终点修复后 animation-exit-visibility RED 6/34；回滚 grpId 修复后 animation-combo-group RED 28/118 ⇒ 六处修复各自都有非空跑信号；② npm test 11 个测试文件全部通过；③ 重新生成 demos/node/PptxGenJS_Animation_Demo.pptx（388565 字节、121 页、121 段 timing、117 效果全部拼出 timing、自检标签配平/spid 命中/cTn id 无重复）；④ 与真实 PowerPoint 产物逐字节比对：<p:seq> 头尾一致、两个条件表各恰好 1 个、退场行为段与 anim-29_淡出_slide29_preset10_exit.xml 一致；⑤ 整产物结构复查：121 页里只有第 1 页有 2 个顶层点击组（demo 刻意放的两个独立 click 效果），9 个组合体页均为 1 个点击组 + clickEffect/withEffect 两个行为 par + 每段一条 bldP；⑥ 整产物可见性时序复查：132 个行为中 exit 51/51 满足「隐藏延时 == 链终点 - 1」、entrance 67/67 仍是 visible@0、emphasis 13 条无 visibility set、path 1 条是已登记的无害差异；⑦ **真实 PowerPoint 验收（第 7 轮起 COM 可用）**：COM 打开生成的 deck，121 页共解析出 132 条效果，与 XML 里 132 个行为节点一一对应，9 个组合体页均为 trigger=1 + trigger=2；方法自校验 —— 真实对照文件 PptxGenJS_Demo_Node.pptx 的 slide1 报 82 条效果 = 真实样本的 82 个行为节点；⑧ **放映级验收**（SlideShowSettings.Run + View.Next + 屏幕截图，证据见 .planning/debug/evidence/node-demo-animation-noop/）：第 5 页 backInDown 放映前不可见 → 动画中（窄条，放大+滑入）→ 结束后完整蓝块；第 9 页 backOutDown 放映前完整蓝块 → 动画中（位移+收缩+擦除渐变）→ 3.2 秒后彻底消失；第 4 页 fadeOut 结束后彻底消失"

files_changed: ["src/animations/engine.ts", "src/animations/exit.ts", "scripts/derive-templates.cjs", "tests/animation-fill-polarity.test.cjs", "tests/animation-seq-conditions.test.cjs", "tests/animation-exit-visibility.test.cjs", "tests/animation-combo-group.test.cjs", "tests/animation-engine.test.cjs", "demos/node/demo_animation.js", ".planning/phases/03-xml/03-VERIFICATION.md", ".planning/phases/03-xml/03-UAT.md", ".planning/debug/resolved/node-demo-animation-noop.md", ".planning/debug/knowledge-base.md", ".planning/debug/evidence/node-demo-animation-noop/"]
