---
status: awaiting_human_verify
trigger: "demo中node版本生成带动画的示例中动画无效"
created: 2026-11-18T02:33:11Z
updated: 2026-11-18T15:10:00Z
---

## Current Focus
<!-- OVERWRITE on each update - reflects NOW -->

hypothesis: "第 6 轮：多段递进退场效果的隐藏时刻早于动画链结束 —— 引擎回填 __ENDDELAY__ 时只按单段 duration 算（duration-1），而这些退场模板（弹跳 / 旋转 / 擦除 / 滑动等）的动画被拆成多段递进（段起点 500 / 600 / 800 / 864 / 1834ms），整条链远比 duration 长 ⇒ 形状在第 1 段结束（499ms）就被隐藏，后半段动画播在不可见的形状上，肉眼仍是「没效果」"
test: "已执行：逐行为统计生成的 deck（.tmp-exit-timing.cjs）—— exit 行为 51 条里 17 条 hide < 链终点-1（preset 26×5、25×4、30×4、34×2、38×2）；扫真实样本库 E:/test/ppt/analysis/animations/ 的全部 42 个样本（.tmp-real-samples.cjs）—— 9/9 退场样本的隐藏延时恰好 == 链终点-1（dur=500→499、dur=700→699），真实退场样本都是单段，没有多段递进退场的可比样本；读真实解包 E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml 的 42 页退场行为逐一核对（slide6/22-29）；核对本仓模板库（.tmp-probe-exit.cjs）—— 42 条退场模板里 12 条的链上最晚起点 > 0（exit:26:0=1834、exit:38:0=864、exit:30:*=800、exit:34:*=600、exit:25:*=500），其余 30 条是单段；改 src/animations/engine.ts（新增 maxLiteralDelay()，__ENDDELAY__ = 最晚段起点 + duration - 1，renderTemplate 与 renderInnerLayer 两处）+ 改 scripts/derive-templates.cjs 的派生规则文案 + 重写 tests/animation-exit-visibility.test.cjs 的不变式（按「链终点-1」而不是「duration-1」判定）；回滚重验；重生成 demo 并逐页复查"
expecting: "机器可验证部分已全部达成：① 引擎回填的隐藏延时 = 该行为动画链真正结束时刻 - 1（与 9/9 真实退场样本同口径）；② 守卫测试改为按链终点判定后全部 34 项通过；③ 回滚 engine.ts 后 RED 6 项（EXIT-03 的 17 条多段行为 + EXIT-06 的 5 个效果）、还原后 GREEN 34/34；④ npm test 11 个测试文件 0 失败；⑤ 重生成的 deck（388507 字节）里 51 条 exit 行为全部满足「隐藏延时 == 链终点 - 1」，entrance 67 条仍是 visible@0、emphasis 13 条无 visibility set、path 1 条是已知无害差异。剩余：人工 UAT 结账（退场效果是否「动完才消失」）"
next_action: "请用户关闭所有 PowerPoint 窗口后重新打开 E:/git/PptxGenJS/demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节，第 6 轮构建）→ 放映 → 重点看第 4 页（fadeOut）与第 5 页起各类退场效果页（bounceOut / rotateOut / slideOutUp / lightSpeedOutRight 等），确认退场动画是否**播完整段动画后才消失**（而不是播一半就没了）；同时确认第 5–12 页与第 110 页的组合体（backIn*/backOut*/tada）是否一次点击同时播出来；若仍有效果不动，请指出具体页码与效果名"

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
  found: "bash 的 mv/rm 在 .planning/ 下 EPERM，改用 DSH 文件工具 ops_copy 写出 .planning/debug/resolved/node-demo-animation-noop.md（与活动副本逐字节一致：161 行 / 25625 字节，sha256 580d6382c917cb40b05bd418046f4dea67ef721428fb711514e5dbe06321a21e），并在归档件追加 ## Archive Note，写明归档方式、status 仍为 awaiting_human_verify 的原因、以及待执行的 git add/commit 与 gsd_run query commit 命令清单；提交动作本身仍被 .git 写权限阻塞（bash git add 报 index.lock Permission denied）"
  implication: "交付物齐备（代码修复 + 回归测试 + 文档更新 + KB 条目 + 归档件），仅剩两条需他人完成：由持有 .git 写权限的一方执行提交、由用户在 PowerPoint 中目视确认播放"

- timestamp: 2026-11-18T12:00:00Z
  checked: 用户第 1 轮修复后的人工 UAT 结果
  found: "用户选择「还是不播放」——fill 极性修好后动画依旧不触发，说明 fill 不是唯一阻断因子；会话状态从 awaiting_human_verify 退回 investigating"
  implication: "第 1 轮的 AND 门（fill 差异归零 + 全量回归绿）不足以保证可播放；必须继续按真实样本逐层比对整棵 timing 树，而不是只比对带 presetID 的行为节点"

- timestamp: 2026-11-18T12:00:00Z
  checked: 仓内第二份真实 PowerPoint 产物 demos/node/PptxGenJS_Demo_Node.pptx（未跟踪，23765 字节）及其解包目录
  found: "docProps/app.xml = <Application>Microsoft Office PowerPoint</Application>、<AppVersion>15.0000</AppVersion>；docProps/core.xml = cp:lastModifiedBy zhang chuanlong、dcterms:created 2026-11-04T08:03:09Z；ppt/slides/slide1.xml 135912 字节 = 仓根 动画示例.xml（135913 字节）的同一份内容，含 82 个效果"
  implication: "这是一份真实 PowerPoint 导出的、可正常播放的完整 pptx，既是 ground truth，也可直接当对照组交给用户验证环境"

- timestamp: 2026-11-18T12:00:00Z
  checked: 真实 slide1.xml 与生成 slide1.xml 的整页结构化 diff（timing 标签序列逐层比对）
  found: "<p:seq concurrent=1 nextAc=seek> 的子节点数真实 = 3、生成 = 1：真实在 mainSeq 的 </p:cTn> 之后、</p:seq> 之前还挂着 <p:prevCondLst> 与 <p:nextCondLst>；生成缺失。真实全文 <p:prevCondLst> 与 <p:nextCondLst> 各恰好 1 次，都在这一处"
  implication: "第 2 个根因定位：mainSeq 的点击推进条件源缺失 ⇒ 点击组（<p:cond delay=indefinite/>）永远等不到触发"

- timestamp: 2026-11-18T12:00:00Z
  checked: 真实样本里两个条件表的字节
  found: "<p:prevCondLst><p:cond evt=onPrev delay=0><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt=onNext delay=0><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>；OOXML schema（ECMA-376 CT_TLTimeNodeSequence）把两者定义为 minOccurs=0，所以少写不会让文件非法 —— 但 PowerPoint 自己的产物从不省"
  implication: "schema 层面合法但运行期失效，属于「合法但无效」的典型缺陷；必须按真实样本字节补齐"

- timestamp: 2026-11-18T12:00:00Z
  checked: 第 2 轮修复落地与守卫测试
  found: "src/animations/engine.ts 的 TIMING_BODY_CLOSE 补上两个条件表；新增 tests/animation-seq-conditions.test.cjs（13 条断言：seq 头/尾逐字节比对、全文各恰好 1 个、挂在 seq 上、顺序 prev→next、evt=onPrev/onNext + p:sldTgt、不在 stCondLst 内、骨架未变）；tests/animation-engine.test.cjs 的 D3-14 断言改为只统计 <p:stCondLst> 内的 <p:cond>（新增 stCondDelays 辅助函数），否则会把序列级条件算进去而误报"
  implication: "守卫测试在回滚修复后 RED 6/13、修复后 GREEN 13/13 ⇒ 非空跑成立"

- timestamp: 2026-11-18T12:00:00Z
  checked: 重新生成产物与全量回归
  found: "npm test = 9 个测试文件 / 0 失败（animation-direction / animation-engine / animation-exit / animation-fill-polarity / animation-params / animation-registry / animation-seq-conditions / animation-templates / custom-id）；生成 demos/node/PptxGenJS_Animation_Demo.pptx（388923 字节、121 页、121 段 timing、117 个效果全部拼出 timing、自检通过），sha256 0ab8418984c81588031dfdc1b8581f05ea5b4d0085c6dd3898c0f81b3825b45a；与真实样本比对：<p:seq> 头一致 = true、尾一致 = true"
  implication: "机器可验证的部分已全部对齐真实 PowerPoint 产物；播放表现仍需人工 UAT 结账"

- timestamp: 2026-11-18T12:00:00Z
  checked: 次要差异项复核（additive=base 是否需要补）
  found: "真实样本里 <p:anim calcmode=lin valueType=num><p:cBhvr additive=base> 只出现 5 次，同形态的 <p:cBhvr> 不带 additive 的有 84 次 ⇒ additive 是效果级而非普遍属性，且 OOXML 里其默认值本就是 base"
  implication: "additive 缺失不是阻断因子，本轮不动；避免为对齐字节而做无依据的批量改写"

- timestamp: 2026-11-18T12:05:00Z
  checked: 子代理 dbg-sm 的全包级 + timing 树节点级/属性级完整审计（真实 pptx vs 生成 pptx 逐文件 + 结构 diff）
  found: "真实样本的 82 个行为全部是 nodeType=clickEffect、0 个 withEffect、且对应 82 个 <p:cond delay=indefinite/> ⇒ 真实 PowerPoint 把每个行为放进各自的点击组；我们的 131 clickEffect + 1 withEffect 与该结构一致（唯一的 withEffect 是 demo 里刻意做的 click+meantime 用例 slide2）⇒ 先前对 withEffect 的怀疑被证伪"
  implication: "点击组划分与真实产物同构，无阻断级问题"

- timestamp: 2026-11-18T12:05:00Z
  checked: 元素普查（我们 121 页全部 timing 拼接 vs 真实 1 页）
  found: "p:timing/p:seq/p:prevCondLst/p:nextCondLst/p:bldLst 我们各 121、真实各 1；p:bldP 123/80；p:iterate 132/80；p:cTn 1341/547；行为 cTn 的 presetClass/fill：ours={entr/hold:67, exit/hold:51, emph/hold:13, path/hold:1}、real={entr/hold:52, emph/hold:23, emph/remove:2, emph/(none):5} ⇒ 我们没有任何一条行为 cTn 是 remove 或缺 fill。真实独有而我们没有的元素只有 p:animClr(31)、p:clrVal(9)、p:hsl(18)、p:endCondLst(9)、p:tn(9)，来自真实样本里颜色/强调类效果的载荷与我们 registry 未覆盖的效果种类"
  implication: "两个阻断缺陷都已闭合；剩余差异是「我们没实现的效果种类」而非「骨架缺失」"

- timestamp: 2026-11-18T12:05:00Z
  checked: 属性普查与 presProps 核查
  found: "nodePh 0/9、additive 24/6、accel 49/17、decel 113/28、tmAbs 1/7、p:style 0/1 ⇒ 都是效果级属性差异（真实样本效果种类更丰富），非结构阻断；presProps.xml 我们是空的 <p:presentationPr/>、真实只有 extLst，两边都没有 <p:showPr> ⇒ useTimings 取默认值，无影响"
  implication: "无第三类阻断因子；结构层面已与真实 PowerPoint 产物对齐"

- timestamp: 2026-11-18T13:40:00Z
  checked: 用户第 2 轮修复后的人工 UAT 结果
  found: "用户反馈「现在能播放了，但大部分退场动画没效果」（点名 bounceout / fadeout / backout / fxWheekout / rotaeout），并确认真实对照组 demos/node/PptxGenJS_Demo_Node.pptx 的动画**能正常播放** ⇒ 环境正常，问题在生成产物；退场是唯一还坏的家族"
  implication: "前两个缺陷确实修好了（点击能触发）；第 3 轮的「结构审计无第三类阻断因子」结论对骨架成立，但审计只比对到 presetID 行为节点层，没有比对行为节点内部的载荷时序"

- timestamp: 2026-11-18T13:43:00Z
  checked: 仓外真实样本库 E:/test/ppt/analysis/animations/（46 个真实 PowerPoint 导出样本，含 9 个 exit）与解包目录 extracted/
  found: "visibility set 模式全库一致无例外 —— entr 18 个：只有开头一个 visible@0；exit 9 个：只有结尾一个 hidden@(dur-1)（dur=500→delay499、dur=700→delay699）；emph 4 个、path 1 个：无 visibility set。真实 exit 样本 anim-29_淡出_slide29_preset10_exit.xml 的完整结构 = <p:animEffect transition=\"out\" filter=\"fade\"> + 结尾 <p:set>（dur=1、fill=hold、<p:cond delay=\"499\"/>、style.visibility=hidden），**开头没有 visible set**"
  implication: "退场的 visibility 时序规范确定：隐藏必须发生在动画结束前一毫秒，而不是开头"

- timestamp: 2026-11-18T13:44:00Z
  checked: 本仓模板库四家族的 visibility set 模式（统计 src/animations/{entrance,emphasis,exit,path}.ts 全部模板）
  found: "entrance.ts 75 个 entr/hold:visible@0（与真实一致）；emphasis.ts 无 visibility set（与真实一致）；path.ts 1 个 path/hold:visible@0（真实无 set，无害）；exit.ts 42 个 exit/remove:visible@0,hidden@0 ⇒ **两个 set 的延时都是 0，隐藏发生在动画开始前**"
  implication: "第 3 个根因坐实：退场模板从入场模板继承了开头那个 visible@0，派生器又追加了延时 0 的 hidden ⇒ 形状在动画开始前就被隐藏，动画播在不可见的形状上，肉眼就是「没效果」"

- timestamp: 2026-11-18T13:50:00Z
  checked: 整份产物的可见性时序普查（生成物本身，不是模板）
  found: "对 demos/node/PptxGenJS_Animation_Demo.pptx 的全部 121 页做行为级解析（正确处理嵌套 <p:par>）：exit 51 条 —— 51/51 恰好一个 style.visibility=hidden set、无 visible set、其 delay == 该效果时长-1；entr 67 条 —— 67/67 恰好一个 visible@0 且无 hidden；emph 13 条 —— 0 个 visibility set（与真实样本一致）；path 1 条 —— 有 1 个 visible set（真实 path 样本无 set，属已知无害差异）。problems = 0"
  implication: "产物层面逐条对齐真实样本的 visibility 模式，退场家族的「动完才消失」结构已全面成立"
- timestamp: 2026-11-18T13:47:00Z
  checked: 第 4 轮修复落地、守卫测试与真实样本比对
  found: "scripts/derive-templates.cjs 新增 stripEntranceVisibilitySet()（摘掉继承来的 visible set）+ 终态隐藏片段改用 __ENDDELAY__ 占位符；src/animations/engine.ts 在 renderTemplate 与 renderInnerLayer 里回填 __ENDDELAY__ = max(0, duration-1)；重生成 src/animations/exit.ts（42/42 条只剩结尾一个 hidden@__ENDDELAY__、0 处残留 val=visible、42 处 __ENDDELAY__；entrance/emphasis/path 重生成后逐字节不变）；新增 tests/animation-exit-visibility.test.cjs（95 条断言：模板层 42 条形态 + 端到端 7 个单段退场效果 × 3 种 duration 的延时 == duration-1 + 入场对照组仍是 visible@0）；回滚重验：stash 掉 engine.ts + exit.ts 后该测试 RED 28/95、还原后 GREEN 95/95；npm test = 10 个测试文件 / 0 失败；重新生成 demos/node/PptxGenJS_Animation_Demo.pptx（388497 字节、121 页、121 段 timing、117 效果全部拼出 timing、自检通过）；生成的 slide4 退场行为与真实样本 anim-29_淡出_slide29_preset10_exit.xml 逐段比对：animEffect 与 visibility set 完全一致（dur=500 / delay=499 / dur=1 / fill=hold / hidden），差异只剩我们多出的 grpId 与 iterate"
  implication: "第 3 个根因已闭合且有非空跑守卫；退场动画在 XML 层面已与真实 PowerPoint 产物对齐，剩下的只有人眼确认"

- timestamp: 2026-11-18T14:20:00Z
  checked: 第 4 轮修复后的人工 UAT 反馈
  found: "用户答：大部分都可以了，但 backIn 和 backout 效果不管用（用户自定义回答，原文「大部分都可以了，backIn 和 backout 效果不管用」）"
  implication: "前 4 轮的修复覆盖了单段效果；剩下的失败集中在**组合体**（注册表里一个效果名映射两张模板的那 9 个：backIn* / backOut* / tada）—— 于是按用户点名的效果名反查注册表"
- timestamp: 2026-11-18T14:20:00Z
  checked: 逐页 dump 产物的「顶层点击组 → 行为」结构（121 页）
  found: "只有 9 页出现**两个**各自带 cond delay=indefinite 的顶层组（第 5–12 页与第 110 页）；这 9 页恰好是注册表里 presetKeys.length>1 的 9 个组合体（第 5–8 页 backInDown/Left/Right/Up，第 9–12 页 backOutDown/Left/Right/Up，第 110 页 tada）。第 5 页旧结构：2/entr/7@clickEffect 与 54/entr/0@clickEffect 分属两个顶层组"
  implication: "第 4 个根因坐实：组合体的两段被拆成了两个点击组 —— 第二段要再点一次才播（用户看到的就是「点了没反应」），退场组合体还会因为第一段结束时已把形状隐藏而彻底看不见"
- timestamp: 2026-11-18T14:20:00Z
  checked: 规范口径核对（注册表 note + 03-03 计划）
  found: "src/animations/registry.ts:1286 backInDown 的 note 写「两张模板同时播放是 Phase 3 组装的职责」；:1381 tada 的 note 写「放大模板（emph:6:0）与钟摆模板（emph:32:0）同时播放」；.planning/phases/03-xml/03-03-PLAN.md:161 口径 5 写「combo 作为嵌套效果：它的两段内层 par 都插进同一个 click 组的中层 childTnLst（顺序同 presetKeys），仍共用一个 grpId 与一条 bldP」"
  implication: "规范从一开始就要「同一个点击组」；旧实现（每张模板各渲染一份完整三层骨架）没照做 —— 是实现偏离规范，不是规范缺失"
- timestamp: 2026-11-18T14:20:00Z
  checked: 真实样本库能否提供组合体对照
  found: "E:/test/ppt/analysis/animations/ 的 42 个真实 PowerPoint 导出样本全部是**单个** clickEffect 行为（grep nodeType 计数：42 个 clickEffect、0 个 withEffect）"
  implication: "真实 PowerPoint 里一个动画条目 = 一个行为 = 一个点击组；组合体是本仓自造的近似（D-13），没有真实样本可比 ⇒ 本轮只能按注册表 note + 计划口径 + OOXML 语义（withEffect = 与前一个同时）来判定正确结构"
- timestamp: 2026-11-18T14:20:00Z
  checked: 第 5 轮修复落地、守卫测试与整产物复查
  found: "src/animations/engine.ts 的 renderEffectSegments 改为：第一张模板撑起三层骨架（clickEffect），其余模板用 renderInnerLayer 只渲染最内层行为 par、nodeType 固定 withEffect，与嵌套效果一起作为同组兄弟插进中层 childTnLst；tests/animation-engine.test.cjs 的 SC5 断言随结构更正（深度 1 的 par 从 2 改为 1 + 新增 nodeType 断言）；新增 tests/animation-combo-group.test.cjs（101 条断言：9 个组合体各 9 项 + 组合体+meantime + 两个独立 click 的对照组）；回滚重验：stash 掉 engine.ts 后 RED 19 项（点击组数 got 2 expected 1、nodeType got clickEffect/clickEffect）、还原后 GREEN 101/101；npm test = 11 个测试文件 / 0 失败；重生成 demos/node/PptxGenJS_Animation_Demo.pptx（388484 字节、121 页、121 段 timing、117 效果全部拼出 timing、自检通过）；逐页复查：第 5–12 页与第 110 页均为 1 个点击组 + clickEffect/withEffect 两个行为 par，其余 120 页全部只有 1 个点击组（仅第 1 页是 demo 刻意放的两个独立 click 效果）"
  implication: "第 4 个根因已闭合且有非空跑守卫；组合体在 XML 层面已是「同一个点击组里的同时播放两段」，剩下的只有人眼确认"

- timestamp: 2026-11-18T15:10:00Z
  checked: 第 5 轮 UAT 反馈之后的第 6 轮排查 —— 多段递进退场效果的隐藏时刻（.tmp-exit-timing.cjs 逐行为统计生成的 deck）
  found: "exit 行为 51 条中 17 条「隐藏延时 < 链终点-1」：preset 26（5 条，hide=499 而链到 2334）、preset 25（4 条，hide=499 链到 1000）、preset 30（4 条）、preset 34（2 条，hide=499 链到 1100）、preset 38（2 条，hide=499 链到 1364）—— 即这些退场模板的动画被拆成多段递进（每段 dur=500、段起点 500/600/800/864/1834ms 递增），总时长远大于配置的 duration（500）"
  implication: "第 4 轮把隐藏从「开头」挪到「duration-1」只解决了单段退场；多段退场仍会在第 1 段结束时就把形状隐藏 ⇒ 需要按「整条动画链的结束时刻」回填隐藏延时"

- timestamp: 2026-11-18T15:10:00Z
  checked: 真实样本库 E:/test/ppt/analysis/animations/ 的全部 42 个样本（.tmp-real-samples.cjs）
  found: "9/9 退场样本的隐藏延时恰好 == 链终点-1（dur=500→delay 499、dur=700→delay 699），且真实退场样本都是**单段**（animEffect d0+700 或 anim d0+700 ×2 串行），没有多段递进退场的可比样本；真实**入场**样本里存在多段递进（anim-34_弹跳 preset26 entr：段 dur 各不相同 203/638/232/116/57/9/58…，delay 累加递进，链终点 700）"
  implication: "真实口径 = 「隐藏发生在整条动画链真正结束的前一毫秒」；但真实样本只提供单段退场，多段退场的具体分段比例无样本可比"

- timestamp: 2026-11-18T15:10:00Z
  checked: 真实解包 E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml（42 页全扫）的退场行为
  found: "slide6 p23/exit maxEnd=700 hide=699；slide22-25 p21/exit maxEnd=700 hide=699；slide26/27 p2/exit maxEnd=700 hide=699（两个 anim d0+700 串行）；slide28 p22/exit maxEnd=700 hide=699；slide29 p10/exit maxEnd=500 hide=499 —— 无一例外"
  implication: "「隐藏 == 链终点 - 1」是真实 PowerPoint 的稳定口径，可直接作为守卫测试的不变式"

- timestamp: 2026-11-18T15:10:00Z
  checked: 本仓 42 条退场模板的链结构普查（.tmp-probe-exit.cjs）+ 两种链终点算法的交叉验证（.tmp-probe-chain.cjs）
  found: "42 条模板每条恰好 1 个 visibility set、0 处残留 val=visible、全部带 __ENDDELAY__；其中 12 条链上最晚起点 > 0（exit:26:0=1834、exit:38:0=864、exit:30:0-3=800、exit:34:0-1=600、exit:25:0-3=500），其余 30 条是单段（起点 0）；唯一的字面 dur 例外是 exit:38:0 的 style.rotation set（dur=455）；两种链终点算法（maxLiteralDelay+duration vs 逐段 delay+dur 最大值）在 duration 500/700/1000 下 42 条模板全部一致"
  implication: "引擎只要按「模板内最晚段起点 + duration」回填 __ENDDELAY__，就与逐段精确算法等价 ⇒ 不需要改模板库、不需要给 registry 加字段"

- timestamp: 2026-11-18T15:10:00Z
  checked: 第 6 轮修复落地与守卫测试重写（tests/animation-exit-visibility.test.cjs）
  found: "守卫测试的不变式从「延时 == duration-1」改为「延时 == 该行为动画链终点 - 1」，并覆盖注册表里全部退场效果 × duration 500/700/1000（EXIT-03）+ 单段退场仍是 duration-1（EXIT-04）+ 多段退场必须晚于 duration（EXIT-06）+ 入场对照组仍 visible@0（EXIT-05）；src/animations/engine.ts 新增 maxLiteralDelay() 并在 renderTemplate / renderInnerLayer 两处按「最晚段起点 + duration - 1」回填 __ENDDELAY__；回滚 engine.ts 后 RED 6 项、还原后 GREEN 34/34；npm test = 11 个测试文件 / 0 失败"
  implication: "第 5 个根因已有非空跑守卫，单段退场的行为没有被改动（duration-1 不变）"

- timestamp: 2026-11-18T15:10:00Z
  checked: 重新生成后的整产物复查（.tmp-verify-r6.cjs，121 页逐行为解析）
  found: "132 个行为：entrance 67 条全部 visible@0；exit 51 条全部满足「隐藏延时 == 链终点 - 1」；emphasis 13 条无 visibility set；path 1 条（presetID=52）带 visible@0（真实 path 样本无 set，已登记的已知无害差异）；问题数 1，仅上述 path 项"
  implication: "产物层的第 6 个根因已闭合，剩下的只有人眼确认"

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

root_cause: "五个叠加缺陷。① fill 极性反转（第 1 轮）：D3-13 把仓外规范 animation-format.md §2.6 的 CSS animation-fill-mode 规则（in/attention ⇒ remove）移植到 OOXML 的 <p:cTn fill>（ST_TLTimeFillState：hold=终态保留、remove=终态丢弃）上，两者恰好相反；src/animations/engine.ts 的 deriveFillForEffect 把模板自带的 fill=hold 覆写成 remove。② mainSeq 的点击推进条件源缺失（第 2 轮，用户 UAT 反馈「还是不播放」后定位）：<p:seq> 上没有 <p:prevCondLst> / <p:nextCondLst>，而 mainSeq 下挂的点击组用的是 <p:cond delay=indefinite/>（等一次点击）—— 把「用户点击」推进进 mainSeq 的条件源正是 <p:nextCondLst> 的 evt=onNext + <p:sldTgt/>；缺了它点击组永远等不到触发。③ 退场动画的可见性时序错误（第 4 轮，用户 UAT 反馈「能播放了但退场没效果」后定位）：退场模板由同族入场模板派生，带着开头那个 style.visibility=visible 的 <p:set>（延时 0），派生器追加的 style.visibility=hidden 的 <p:set> 延时也是 0 ⇒ 形状在动画开始前就被隐藏，动画播在看不见的形状上；真实 PowerPoint 的 9 个退场样本只有结尾一个 hidden，延时 = dur-1。④ 组合体被拆成两个点击组（第 5 轮，用户 UAT 反馈「backIn 和 backout 不管用」后定位）：renderEffectSegments 对 owner.templates 里的每张模板各渲染一份完整三层骨架，于是组合体（backIn*/backOut*/tada）的两段变成两个各自 delay=indefinite 的顶层点击组 —— 第二段要再点一次才播，退场组合体还会因为第一段结束时已把形状隐藏而彻底看不见；注册表 note 与 03-03-PLAN 口径 5 都要求两段是同一个点击组里的兄弟行为 par（第二段 withEffect = 同时播放）。⑤ 多段递进退场的隐藏时刻早于动画链结束（第 6 轮）：第 4 轮把隐藏延时定成 duration-1，只对**单段**退场成立；多段递进退场（弹跳 / 旋转 / 擦除 / 滑动这类由多段 anim/animScale 串起来的模板）的链上最晚段起点高达 500~1834ms，整条链远长于 duration（500），于是形状在第 1 段结束（499ms）就被隐藏，后半段动画播在不可见的形状上 —— 与第 3 个缺陷同样的症状（「点了触发、但看不到动画」），但机制是「藏得太早」而非「藏得太早之前」。真实样本给出的口径是「隐藏 == 整条链终点 - 1」（9/9 退场样本无例外）。① ② 表现为「动画窗格有条目、点击不播放」，③④⑤ 表现为「点了触发、但看不到动画 / 只动一半」"

fix: "① src/animations/engine.ts 新增 FILL_BY_FAMILY（in/out/attention/path 全部 hold），deriveFillForEffect 返回该表（显式 config.fill 仍优先、模板无 fill 时不注入保持不变）；② src/animations/engine.ts 的 TIMING_BODY_CLOSE 补上与真实样本逐字节一致的 <p:prevCondLst> / <p:nextCondLst>；③ scripts/derive-templates.cjs 新增 stripEntranceVisibilitySet() 摘掉退场模板继承来的 visible set，终态隐藏片段的延时改用新占位符 __ENDDELAY__；src/animations/exit.ts 用 node scripts/gen-animation-templates.cjs 重生成（42 条）；④ src/animations/engine.ts 的 renderEffectSegments 改为「一个效果一段」：第一张模板渲染完整三层骨架，其余模板用 renderInnerLayer 只渲染最内层行为 par 且 nodeType 固定 withEffect，与嵌套效果一起作为同组兄弟插进中层 <p:childTnLst>（共用组拥有者的 grpId 与那一条 <p:bldP>）；⑤ src/animations/engine.ts 新增 maxLiteralDelay(xml)（扫描模板里 <p:cond delay="N"/> 的字面数值取最大），__ENDDELAY__ 的回填值从 duration-1 改为「模板内最晚段起点 + duration - 1」，renderTemplate 与 renderInnerLayer 两处同步；scripts/derive-templates.cjs 的派生规则文案同步更新；⑥ 新增 tests/animation-fill-polarity.test.cjs、tests/animation-seq-conditions.test.cjs、tests/animation-exit-visibility.test.cjs、tests/animation-combo-group.test.cjs 四个守卫测试；⑦ 修正 tests/animation-engine.test.cjs 的 D3-14 断言（只统计 <p:stCondLst> 内的 <p:cond>）、6 处钉死反极性的断言，以及 SC5 组把组合体钉成「两个顶层点击组」的错误断言；⑧ 重写 tests/animation-exit-visibility.test.cjs 的端到端不变式：从「延时 == duration-1」改为「延时 == 该行为动画链终点 - 1」，并覆盖注册表里全部退场效果 × 3 个 duration"

verification: "① 守卫测试 RED→GREEN：回滚 fill 修复后 animation-fill-polarity RED 25/30、animation-engine RED 238/247；回滚 seq 修复后 animation-seq-conditions RED 6/13；回滚退场可见性修复后 animation-exit-visibility RED 28/95；回滚组合体修复后 animation-combo-group RED 19/101；回滚第 6 轮链终点修复后 animation-exit-visibility RED 6/34 ⇒ 五处修复各自都有非空跑信号；② npm test 11 个测试文件全部通过（修复后）；③ 重新生成 demos/node/PptxGenJS_Animation_Demo.pptx（388507 字节、121 页、121 段 timing、117 效果全部拼出 timing、自检标签配平/spid 命中/cTn id 无重复）；④ 与真实 PowerPoint 产物逐字节比对：<p:seq> 头尾一致、两个条件表各恰好 1 个且位置正确、退场行为段（animEffect + visibility set）与 anim-29_淡出_slide29_preset10_exit.xml 一致；⑤ 整产物结构复查：121 页里只有第 1 页有 2 个顶层点击组（demo 刻意放的两个独立 click 效果），9 个组合体页（5–12、110）均为 1 个点击组 + clickEffect/withEffect 两个行为 par + 1 条 bldP，其余页各 1 个点击组；⑥ 整产物可见性时序复查：132 个行为中 exit 51/51 满足「隐藏延时 == 链终点 - 1」、entrance 67/67 仍是 visible@0、emphasis 13 条无 visibility set、path 1 条是已登记的无害差异；⑦ 播放表现本机无法自动验证（PowerPoint COM 报 0x80080005 CO_E_SERVER_EXEC_FAILURE）：第 1 轮 UAT「还是不播放」、第 2 轮「能播放了但退场没效果」、第 4 轮「大部分可以了但 backIn/backout 不管用」，第 5、6 轮修复后需再次人工 UAT 确认"

files_changed: ["src/animations/engine.ts", "src/animations/exit.ts", "scripts/derive-templates.cjs", "tests/animation-fill-polarity.test.cjs", "tests/animation-seq-conditions.test.cjs", "tests/animation-exit-visibility.test.cjs", "tests/animation-combo-group.test.cjs", "tests/animation-engine.test.cjs", "demos/node/demo_animation.js", ".planning/phases/03-xml/03-VERIFICATION.md", ".planning/phases/03-xml/03-UAT.md", ".planning/debug/node-demo-animation-noop.md", ".planning/debug/knowledge-base.md"]
