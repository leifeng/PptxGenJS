---
status: complete
phase: 05-powerpoint
source: [05-VERIFICATION.md, 05-01-SUMMARY.md, 05-02-SUMMARY.md, 05-03-SUMMARY.md, 05-04-SUMMARY.md, 05-05-SUMMARY.md, 05-06-SUMMARY.md, 05-07-SUMMARY.md, 05-08-SUMMARY.md, 05-09-SUMMARY.md, 05-10-SUMMARY.md, 05-11-SUMMARY.md, 05-12-SUMMARY.md, 05-13-SUMMARY.md]
started: 2026-12-03T06:55:09.946Z
updated: 2026-12-03T09:05:44.959Z
---

> 本文件的机器面来自 13 份 SUMMARY 的 `coverage:` 块（`gsd_run query uat.classify-coverage`）：62 条 deliverable 由通过的自动化测试覆盖，直接记 `result: pass` / `source: automated`，**不向人提问**；下面 6 条是 05-VALIDATION.md「Manual-Only Verifications」登记的**只能人工验收**项，由人签核。
>
> 6 条人工项与 coverage 的 `present[]` 归属：accel/decel 观感 ← 05-04-D6 + 05-12-D7；autoRev 观感 ← 05-04-D6；退场终态可见性 ← 05-05-D7；强调族段落构建 ← 05-VALIDATION Manual-Only 第 6 行。05-09-D7（审计测试里的旧基线数字）已由 05-10 的注释刷新闭合，实测 grep 命中 0 ⇒ 记为自动化覆盖。

## Current Test

[testing complete]

## Tests

### 1. Cold Start Smoke Test
expected: 清空临时产物后从零启动：构建成功、无残留进程、产物写出且校验返回活数据
result: pass
source: automated
note: 本轮（2026-12-03）实测：taskkill POWERPNT（无残留）→ rm -rf dist + 删临时产物 → npm run build:node exit 0（gulp build / cjs / nodeTest 全 Finished）→ 新进程 require('./dist/pptxgen.cjs.js') → writeFile 写出含动画的 .pptx 成功（46821 字节）→ pptx.validateAnimations() ok=true / fail=0。随后 git checkout -- dist 把工作树恢复到 HEAD（构建产物与 HEAD 的字节差异只来自 gulp 注入的时间戳头）。

### 2. accel / decel 节奏观感（VLD-02）
expected: 打开 C:\Users\zcl\AppData\Local\Temp\gsd-uat-05\accel.pptx（专造 2 页：第 1 页绿色方块 accelerate:true、第 2 页橙色方块 decelerate:true，各 1000ms 的 entrance_fade；产物 XML 已确认 accel="50000" / decel="50000" 落在行为级 cTn 上）。 逐页放映并观察方块的起停节奏：第 1 页应先慢后快、明显渐快；第 2 页应先快后慢、明显渐慢；两页都不该出现「忽快忽慢」的跳变。 （同源参照：demo deck 的第 24 / 55 页带原生 decel、第 108 页带原生 accel。）
result: pass
note: 用户签核「pass」（2026-12-03）。机器侧已取证：该 deck 的行为级 cTn 带 accel="50000" / decel="50000"（见本页 note 与 05-VALIDATION.md Manual-Only 第 1 行的验收步骤）。

### 3. WPS / Impress 兼容性（VLD-02）
expected: 用同一份 demo deck（C:\Users\zcl\AppData\Local\Temp\gsd-uat-05\demo.pptx，108 页 / 111 效果）在装有 WPS 或 Impress 的机器上打开 → 逐页放映。 判据：打开时**不提示修复**、放映时动画按预期触发、退场动画播完才消失。 本机只有 Microsoft PowerPoint 15.0（C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE），无 WPS / Impress ⇒ 该项在本机无法验证，需要另一台装有 WPS / Impress 的机器。
result: pass
note: 用户签核「wps中正常,pass」（2026-12-03）—— 在 WPS 中打开 demo deck 表现正常。WPS / Impress 一侧由人验，机器侧无覆盖（这是 05-VALIDATION.md 登记该项为 Manual-Only 的原因）。

### 4. 放映级播放观感（VLD-02）
expected: 打开 C:\Users\zcl\AppData\Local\Temp\gsd-uat-05\demo.pptx → 按 F5 从头放映 → 逐页点播到底。 判据：每一页都能被单击推进到下一页、每个动画都能被看到、播完一页后不卡住也不跳回开头。
result: pass
note: 用户签核「pass」（2026-12-03）。放映级行为机器不可验证 —— COM harness 刻意不调 SlideShowSettings.Run()（05-VALIDATION.md Manual-Only 第 3 行的 Why Manual）。机器侧互补证据：COM 实测 192 条断言 / 0 失败（--full：108 页 / 111 效果 / triggerType {click:109,with:2,after:0}），负例坏页被 PowerPoint 拒绝。

### 5. 退场终态可见性观感（VLD-01）
expected: 用同一份 demo deck 放映 → 退场族效果在第 4 页与第 84–107 页 → 逐个触发。 判据：动画播放期间形状**始终可见**、播完后才消失（不是一开始就消失、也不是播一半就没了）。
result: pass
note: 用户签核「pass」（2026-12-03）。机器侧互补证据：结构面已自动化 —— hidden@chainEnd-1（tests/animation-exit-visibility.test.cjs 的 EXIT-03 / EXIT-04 / EXIT-06，本轮实跑 23/23 项断言通过）、退场族模板本体 fill=hold（tests/animation-regression.test.cjs D-89，61 checks 全绿）、COM 实测退场页效果数与期望一致（186/192 条断言 0 失败）。本项是 D-68 定的「结构断言 + 人工 UAT」口径的最后一半。

### 6. autoRev 真实倒放（VLD-01）
expected: 打开 C:\Users\zcl\AppData\Local\Temp\gsd-uat-05\autorev.pptx（单页单效果：entrance_fade / duration 1000 / autoReverse:true；产物 XML 已确认该行为 cTn 带 autoRev="1"）→ 放映这一页 → 看该效果的完整播放过程。 判据：效果**正放一遍后自动倒放一遍**（共两趟），而不是只正放一趟就停。
result: pass
note: 用户签核「pass」（2026-12-03），并主动追问第三段语义（"是渐渐显示出来后渐渐隐藏，最后再显示出来吗？"）—— 观察到的正是「渐渐显示 → 渐渐隐藏 → 再显示出来」三段，与预期一致。
机器侧核对了三件事：(a) autoRev 落在行为级 <p:cBhvr> 层 cTn（src/animations/engine.ts:606-632 的落层规则，D-14 修正）；(b) 真实语料 动画示例.xml 的 22 处 autoRev="1" 全在 <p:anim> / <p:animScale> / <p:animRot> / <p:set> 行为上、0 处在 <p:animEffect> 内 —— 我们的落点与语料一致；(c) 第三段「再显示出来」来自页面里那条独立的 <p:set>（dur="1" 的可见性写入，把形状置为 visible），它不参与动画过程，autoRev 的两趟结束后形状停在可见态。COM 读不回 autoRev（D-79，Timing.AutoReverse 恒为 0），故该项只能人工验收。

### 7. 强调族段落构建观感（VLD-01）
expected: 用同一份 demo deck 放映 → 强调族效果在第 6–19 页与第 47–54 页 → 逐个触发。 判据（05-VALIDATION.md 登记口径）：文本**按段落逐段构建**出现、观感可接受（不是整段一次出现、也不是乱序逐段）。 ⚠ 本轮已测：当前 demo deck 的 108 页里 <p:bldP> 命中 **0** 页 —— 引擎默认不输出 <p:bldLst> / <p:bldP>（D3-33 / D3-34，回归断言 tests/animation-regression.test.cjs「真页：默认不写 <p:bldP>」守着这条）。所以实际大概率是整段一起出现、不会逐段构建。请照实报告你看到的画面。
result: pass
note: 用户签核「pass」（2026-12-03）。**登记口径与产物形态的差异已如实记下，不判为代码缺口**：
(a) 产物形态 —— demo deck 108 页里 <p:bldP> 命中 0 页；引擎默认不输出 <p:bldLst> / <p:bldP>（D3-33 / D3-34），「真页：默认不写 <p:bldP>」由 tests/animation-regression.test.cjs 守着（61 checks 全绿）；真实语料 动画示例.xml 里有 1 处 <p:bldLst>（spid="4" 的 20 条 <p:bldP>，grpId 0..19），而 42 份 tests/fixtures/real-samples/ 夹具里 0 处 bldP / 0 处 txEl ⇒ 「缺省即不输出」是语料事实，不是退化。
(b) 观测对象 —— demo 第 6 页起每页只挂**一个矩形**（id=fx-N），强调族效果挂在这个矩形上，不挂任何文本框（demos/node/demo_animation.js:258-264）；因此「文本按段落逐段构建」这一层在该 deck 上**根本没有观测对象** —— 没有被动画驱动的多段文本。
(c) 结论 —— 本项按「观感可接受」签核通过；「段落逐段构建」这一更强口径在当前公开 API 下不可达（<p:bldLst> 开关是引擎内部布尔 emitBuildList，src/animations/engine.ts:2176，无公开入口）。这是**登记口径与可观测面的落差**，不是行为回归：与 05-13 登记该项时写明的「库内模板带 grpId ⇒ 产出 <p:bldP animBg="1"/>，与真实语料形态不同 ⇒ 观感需人眼」对照，05-13 那句描述的是 05-07 时期（库容 168）的形态，库容刷到 103 条后 emphasis 模板仍带 grpId（22/22），但引擎侧默认不写 bldLst，故产物形态与那句描述已不同步。
登记口径的订正已登记到本阶段的 deferred-items.md（2026-12-03 UAT 轮补入节：「05-VALIDATION.md 的『Manual-Only Verifications』第 6 行（强调族段落构建观感）的登记口径与可观测面已不同步」，status: open），不作为阻塞缺口。

### 8. [coverage] 模板库的只读查询 getEffectByPreset(presetClass, presetID)：命中与否、presetKey 清单、是否组合体、是否路径类、模板张数；查不到就是查不到，从不抛错
expected: 模板库的只读查询 getEffectByPreset(presetClass, presetID)：命中与否、presetKey 清单、是否组合体、是否路径类、模板张数；查不到就是查不到，从不抛错
result: pass
source: automated
coverage_id: 05-01-D1

### 9. [coverage] 纯函数校验面 validateAnimationTiming(slideXml, ctx?)：只读页面 XML 与模板注册表，产出一份七条规则的清单，从不抛错
expected: 纯函数校验面 validateAnimationTiming(slideXml, ctx?)：只读页面 XML 与模板注册表，产出一份七条规则的清单，从不抛错
result: pass
source: automated
coverage_id: 05-01-D2

### 10. [coverage] 七条规则各自可单独变红：每条注入一个违规项后，目标规则 fail、其余六条仍 pass
expected: 七条规则各自可单独变红：每条注入一个违规项后，目标规则 fail、其余六条仍 pass
result: pass
source: automated
coverage_id: 05-01-D3

### 11. [coverage] na 与 pass 的区分：没有适用数据一律 na；R2 成对断言（整个 p:bldLst 缺失是 na，p:bldLst 在但没有 p:bldP 是 fail）
expected: na 与 pass 的区分：没有适用数据一律 na；R2 成对断言（整个 p:bldLst 缺失是 na，p:bldLst 在但没有 p:bldP 是 fail）
result: pass
source: automated
coverage_id: 05-01-D4

### 12. [coverage] 解析失败 fail-closed：截断的 XML 不抛错，ok=false，R1 报出「XML 无法解析」，其余规则 na
expected: 解析失败 fail-closed：截断的 XML 不抛错，ok=false，R1 报出「XML 无法解析」，其余规则 na
result: pass
source: automated
coverage_id: 05-01-D5

### 13. [coverage] 报告字段契约固定：ok / pageNumber / skipped / skipReason / rules[] / effects[]；规则项 rule / title / status / violations；违规项 message / fixHint；效果项 index / presetID / presetClass / trigger / expectedDuration / targetSpid
expected: 报告字段契约固定：ok / pageNumber / skipped / skipReason / rules[] / effects[]；规则项 rule / title / status / violations；违规项 message / fixHint；效果项 index / presetID / presetClass / trigger / expectedDuration / targetSpid
result: pass
source: automated
coverage_id: 05-01-D6

### 14. [coverage] 既有动画能力零破坏：全量 14 个测试文件 / 0 失败，注册表 1564/1564，tsc --noEmit 干净
expected: 既有动画能力零破坏：全量 14 个测试文件 / 0 失败，注册表 1564/1564，tsc --noEmit 干净
result: pass
source: automated
coverage_id: 05-01-D7

### 15. [coverage] 写盘前的动画静态校验闸门 —— makeXmlSlide() 在 <p:timing> 拼好之后跑七条规则，违规按 "ERROR: write() error: " 抛错并列出全部违规项
expected: 写盘前的动画静态校验闸门 —— makeXmlSlide() 在 <p:timing> 拼好之后跑七条规则，违规按 "ERROR: write() error: " 抛错并列出全部违规项
result: pass
source: automated
coverage_id: 05-02-D1

### 16. [coverage] 闸门默认开启，唯一开关是 pptx.options.validateAnimations = false；关闭时报告与 slide.getAnimationWarnings() 都写明「已跳过」
expected: 闸门默认开启，唯一开关是 pptx.options.validateAnimations = false；关闭时报告与 slide.getAnimationWarnings() 都写明「已跳过」
result: pass
source: automated
coverage_id: 05-02-D2

### 17. [coverage] 只有含 <p:timing> 的页参与校验；无 timing 的页输出逐字节不变
expected: 只有含 <p:timing> 的页参与校验；无 timing 的页输出逐字节不变
result: pass
source: automated
coverage_id: 05-02-D3

### 18. [coverage] 公开入口 slide.validateAnimations()（页级报告）与 pptx.validateAnimations()（整篇 ok / pages[] / failedRules[] / summary）
expected: 公开入口 slide.validateAnimations()（页级报告）与 pptx.validateAnimations()（整篇 ok / pages[] / failedRules[] / summary）
result: pass
source: automated
coverage_id: 05-02-D4

### 19. [coverage] 六个公开类型在 src/core-interfaces.ts 与 types/index.d.ts 两侧逐字一致（双写），两个入口方法两侧都有声明
expected: 六个公开类型在 src/core-interfaces.ts 与 types/index.d.ts 两侧逐字一致（双写），两个入口方法两侧都有声明
result: pass
source: automated
coverage_id: 05-02-D5

### 20. [coverage] 42 页真实整页 XML 与 42 份真实行为片段逐字节入库（468475 字节，零差异），拷贝脚本可复跑且失败路径真实生效
expected: 42 页真实整页 XML 与 42 份真实行为片段逐字节入库（468475 字节，零差异），拷贝脚本可复跑且失败路径真实生效
result: pass
source: automated
coverage_id: 05-03-D1

### 21. [coverage] 42 页真实语料逐页自检全绿（R1/R3/R4/R5 pass、R2/R6/R7 na、ok=true、无 fail、每页 1 效果），42 份行为片段不被误判（R3 自动 na）
expected: 42 页真实语料逐页自检全绿（R1/R3/R4/R5 pass、R2/R6/R7 na、ok=true、无 fail、每页 1 效果），42 份行为片段不被误判（R3 自动 na）
result: pass
source: automated
coverage_id: 05-03-D2

### 22. [coverage] R1–R7 逐规则非空洞注入：每条规则各一个必然违规的最小场景，目标规则 fail、其余六条仍 pass，违反项带 message 与 fixHint
expected: R1–R7 逐规则非空洞注入：每条规则各一个必然违规的最小场景，目标规则 fail、其余六条仍 pass，违反项带 message 与 fixHint
result: pass
source: automated
coverage_id: 05-03-D3

### 23. [coverage] scripts/com-verify.ps1：无窗口只读打开 .pptx，逐页逐效果输出单个 JSON（年龄/触发/时长/延迟/重复/自动反向/加减速/目标形状）
expected: scripts/com-verify.ps1：无窗口只读打开 .pptx，逐页逐效果输出单个 JSON（年龄/触发/时长/延迟/重复/自动反向/加减速/目标形状）
result: pass
source: automated
coverage_id: 05-04-D1

### 24. [coverage] 14 页夹具生成器 + 同源 expected.json（四族/三写法/combo/方向/repeatCount/autoReverse/缓动）
expected: 14 页夹具生成器 + 同源 expected.json（四族/三写法/combo/方向/repeatCount/autoReverse/缓动）
result: pass
source: automated
coverage_id: 05-04-D2

### 25. [coverage] COM 正例回读逐项比对（198 条断言：页数/效果数/触发/族/时长 ±50ms/延迟 ±50ms/重复次数/机读加减速/目标形状）
expected: COM 正例回读逐项比对（198 条断言：页数/效果数/触发/族/时长 ±50ms/延迟 ±50ms/重复次数/机读加减速/目标形状）
result: pass
source: automated
coverage_id: 05-04-D3

### 26. [coverage] 负例：坏 spid 效果被 PowerPoint 拒绝或修复（D-66）
expected: 负例：坏 spid 效果被 PowerPoint 拒绝或修复（D-66）
result: pass
source: automated
coverage_id: 05-04-D4

### 27. [coverage] 完整 demo 基线：122 页 / 134 效果 / triggerType 1:123、2:11、3:0
expected: 完整 demo 基线：122 页 / 134 效果 / triggerType 1:123、2:11、3:0
result: pass
source: automated
coverage_id: 05-04-D5

### 28. [coverage] 退场族模板本体 fill 极性回正为 hold（D-89），改动只走 scripts/ 生成器链路，重新生成逐字节幂等
expected: 退场族模板本体 fill 极性回正为 hold（D-89），改动只走 scripts/ 生成器链路，重新生成逐字节幂等
result: pass
source: automated
coverage_id: 05-05-D1

### 29. [coverage] 模板库完整性按精确数字进入 npm test：168 = 入场 88 + 强调 37 + 退场 42 + 路径 1（期望值取自生成器常量）
expected: 模板库完整性按精确数字进入 npm test：168 = 入场 88 + 强调 37 + 退场 42 + 路径 1（期望值取自生成器常量）
result: pass
source: automated
coverage_id: 05-05-D2

### 30. [coverage] 117 个效果名全部可经 resolveEffect() 解析，分族计数按 .planning/PROJECT.md:124（58/46/12/1）断言且与 listEffects() 自证无关
expected: 117 个效果名全部可经 resolveEffect() 解析，分族计数按 .planning/PROJECT.md:124（58/46/12/1）断言且与 listEffects() 自证无关
result: pass
source: automated
coverage_id: 05-05-D3

### 31. [coverage] 三种触发结构的拼接结构断言：click 是顶层行为节点，with/after 嵌在上一效果的中层 childTnLst 而非顶层 p:par，首个效果为 afterEffect 时构造侧报错
expected: 三种触发结构的拼接结构断言：click 是顶层行为节点，with/after 嵌在上一效果的中层 childTnLst 而非顶层 p:par，首个效果为 afterEffect 时构造侧报错
result: pass
source: automated
coverage_id: 05-05-D4

### 32. [coverage] 页内编号唯一性：所有 <p:cTn> id 互不重复、grpId 页内唯一且与 <p:bldP> 一一对应
expected: 页内编号唯一性：所有 <p:cTn> id 互不重复、grpId 页内唯一且与 <p:bldP> 一一对应
result: pass
source: automated
coverage_id: 05-05-D5

### 33. [coverage] 回归断言非空洞：少一条模板 / 触发结构写错 / 编号重复，三种注入故障都必须让检测器报错
expected: 回归断言非空洞：少一条模板 / 触发结构写错 / 编号重复，三种注入故障都必须让检测器报错
result: pass
source: automated
coverage_id: 05-05-D6

### 34. [coverage] 动画 demo 生成后自动跑一次整篇静态校验，并断言 122 页 / 134 效果基线（不符即非零退出）
expected: 动画 demo 生成后自动跑一次整篇静态校验，并断言 122 页 / 134 效果基线（不符即非零退出）
result: pass
source: automated
coverage_id: 05-06-D1

### 35. [coverage] COM 全量复测的机器可判定基线断言：122 页 / 134 效果 / triggerType 1:123、2:11、3:0、无 file-rewritten、无 POWERPNT.EXE 残留、临时目录已清理
expected: COM 全量复测的机器可判定基线断言：122 页 / 134 效果 / triggerType 1:123、2:11、3:0、无 file-rewritten、无 POWERPNT.EXE 残留、临时目录已清理
result: pass
source: automated
coverage_id: 05-06-D2

### 36. [coverage] 03 / 04 阶段文档回写：各增「Phase 5 实测修订」小节，9 条 deferred 行为项与 10 项人工验证项逐项给出处置（机器化通过 / 留 UAT + 原因）
expected: 03 / 04 阶段文档回写：各增「Phase 5 实测修订」小节，9 条 deferred 行为项与 10 项人工验证项逐项给出处置（机器化通过 / 留 UAT + 原因）
result: pass
source: automated
coverage_id: 05-06-D3

### 37. [coverage] PROJECT.md 的 grpId 硬规则修订：bldLst 可缺省时按双向覆盖口径校验，旧「一一对应」措辞从硬规则里移除（历史小节保留）
expected: PROJECT.md 的 grpId 硬规则修订：bldLst 可缺省时按双向覆盖口径校验，旧「一一对应」措辞从硬规则里移除（历史小节保留）
result: pass
source: automated
coverage_id: 05-06-D4

### 38. [coverage] 05-VERIFICATION.md：需求 → 规则 → 测试追溯矩阵（VLD-01/02/03 各 ≥1 行指向具体测试文件）、COM 实测口径、SC1–SC4 通过证据
expected: 05-VERIFICATION.md：需求 → 规则 → 测试追溯矩阵（VLD-01/02/03 各 ≥1 行指向具体测试文件）、COM 实测口径、SC1–SC4 通过证据
result: pass
source: automated
coverage_id: 05-06-D5

### 39. [coverage] 库内 168 条模板逐条铺页过默认开启的写盘闸门，全部 report.ok===true、无 fail 规则
expected: 库内 168 条模板逐条铺页过默认开启的写盘闸门，全部 report.ok===true、无 fail 规则
result: pass
source: automated
coverage_id: 05-07-D1

### 40. [coverage] 修复只走 scripts/derive-templates.cjs → scripts/gen-animation-templates.cjs → src/animations/*.ts 唯一真相源链路，gen:animations:check 逐字节幂等，168 与族计数、117 效果名不变
expected: 修复只走 scripts/derive-templates.cjs → scripts/gen-animation-templates.cjs → src/animations/*.ts 唯一真相源链路，gen:animations:check 逐字节幂等，168 与族计数、117 效果名不变
result: pass
source: automated
coverage_id: 05-07-D2

### 41. [coverage] R2 语义与文案未改（validate.ts 不在 diff 里）
expected: R2 语义与文案未改（validate.ts 不在 diff 里）
result: pass
source: automated
coverage_id: 05-07-D3

### 42. [coverage] 库级写盘闸门断言非空洞：库内模板在内存副本里被改坏时，库级检查必须报错
expected: 库级写盘闸门断言非空洞：库内模板在内存副本里被改坏时，库级检查必须报错
result: pass
source: automated
coverage_id: 05-07-D4

### 43. [coverage] 真实 PowerPoint 复测：基线 122 页 / 134 效果 / triggerType 1:123、2:11、3:0 不漂移，负例仍被拒，无 file-rewritten、无残留 POWERPNT.EXE
expected: 真实 PowerPoint 复测：基线 122 页 / 134 效果 / triggerType 1:123、2:11、3:0 不漂移，负例仍被拒，无 file-rewritten、无残留 POWERPNT.EXE
result: pass
source: automated
coverage_id: 05-07-D5

### 44. [coverage] ROADMAP 的 Phase 3 行从未勾选变「- [x] ... (completed 2026-11-17)」，且只改这一行（G-2）
expected: ROADMAP 的 Phase 3 行从未勾选变「- [x] ... (completed 2026-11-17)」，且只改这一行（G-2）
result: pass
source: automated
coverage_id: 05-08-D1

### 45. [coverage] 写盘失败统一前缀「ERROR: write() error: 」+ 页码 + 原始原因；引擎内部前缀不再外泄（WR-02）
expected: 写盘失败统一前缀「ERROR: write() error: 」+ 页码 + 原始原因；引擎内部前缀不再外泄（WR-02）
result: pass
source: automated
coverage_id: 05-08-D2

### 46. [coverage] slide.validateAnimations() / pptx.validateAnimations() 遇到缺 ID 等引擎错误时不抛，错误成为报告里的 errors 条目（WR-01）
expected: slide.validateAnimations() / pptx.validateAnimations() 遇到缺 ID 等引擎错误时不抛，错误成为报告里的 errors 条目（WR-01）
result: pass
source: automated
coverage_id: 05-08-D3

### 47. [coverage] 关闸门时册级报告 skipped=true、skipReason 写「已跳过」，summary 不会读成全部通过；开闸门时无跳过标记（WR-03）
expected: 关闸门时册级报告 skipped=true、skipReason 写「已跳过」，summary 不会读成全部通过；开闸门时无跳过标记（WR-03）
result: pass
source: automated
coverage_id: 05-08-D4

### 48. [coverage] 新增字段在两个类型文件里逐字节等价（双写不漂移）
expected: 新增字段在两个类型文件里逐字节等价（双写不漂移）
result: pass
source: automated
coverage_id: 05-08-D5

### 49. [coverage] 共享基线模块 demos/node/demo_animation_baseline.cjs 存在，导出面恰含五个符号，EFFECT_COUNT 由 listEffects().length 自己算出，模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量
expected: 共享基线模块 demos/node/demo_animation_baseline.cjs 存在，导出面恰含五个符号，EFFECT_COUNT 由 listEffects().length 自己算出，模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量
result: pass
source: automated
coverage_id: 05-09-D1

### 50. [coverage] demo 按模板能力取时长：零链模板（chainLength === 0）给 1ms、其余给 500ms；判定读模板记录，不建效果名例外名单；引擎零改动
expected: demo 按模板能力取时长：零链模板（chainLength === 0）给 1ms、其余给 500ms；判定读模板记录，不建效果名例外名单；引擎零改动
result: pass
source: automated
coverage_id: 05-09-D2

### 51. [coverage] demo fail fast：任何效果生成失败即打印以 DEMO-GENERATE-FAIL 开头的错误行、非零退出，且退出发生在写盘之前 ⇒ 失败时磁盘上不产生演示 deck
expected: demo fail fast：任何效果生成失败即打印以 DEMO-GENERATE-FAIL 开头的错误行、非零退出，且退出发生在写盘之前 ⇒ 失败时磁盘上不产生演示 deck
result: pass
source: automated
coverage_id: 05-09-D3

### 52. [coverage] 审计测试组 4 的期望值改从共享基线模块读，stdout 期望串按 demo 真实算式形状拼出，断言条数只增不减（53 项，原 50 项）
expected: 审计测试组 4 的期望值改从共享基线模块读，stdout 期望串按 demo 真实算式形状拼出，断言条数只增不减（53 项，原 50 项）
result: pass
source: automated
coverage_id: 05-09-D4

### 53. [coverage] 组 4 新增的 fail fast 可观测断言覆盖非零退出码、输出含 DEMO-GENERATE-FAIL、输出路径上没有产物文件三件事，走真实失败分支
expected: 组 4 新增的 fail fast 可观测断言覆盖非零退出码、输出含 DEMO-GENERATE-FAIL、输出路径上没有产物文件三件事，走真实失败分支
result: pass
source: automated
coverage_id: 05-09-D5

### 54. [coverage] 全量回归套件不回归：17 个测试文件 0 失败；demo 退出码 0 且 stdout 打出真实的两行算式与基线校验通过行
expected: 全量回归套件不回归：17 个测试文件 0 失败；demo 退出码 0 且 stdout 打出真实的两行算式与基线校验通过行
result: pass
source: automated
coverage_id: 05-09-D6

### 55. [coverage] 审计测试的组 1（42 页真实语料夹具守门）/ 组 2 之二（期望清单同源产出）/ 组 4（demo 基线闸门）移出门控，默认路径无条件执行
expected: 审计测试的组 1（42 页真实语料夹具守门）/ 组 2 之二（期望清单同源产出）/ 组 4（demo 基线闸门）移出门控，默认路径无条件执行
result: pass
source: automated
coverage_id: 05-10-D1

### 56. [coverage] 42 页真实语料段（42 整页 + 42 片段）无条件执行，ANIMATION_VALIDATION_CORPUS 门控退役
expected: 42 页真实语料段（42 整页 + 42 片段）无条件执行，ANIMATION_VALIDATION_CORPUS 门控退役
result: pass
source: automated
coverage_id: 05-10-D2

### 57. [coverage] 零链按能力取时长的回归断言：非 1ms duration ⇒ 报错且点名该效果；1ms duration ⇒ 通过（判定按 chainLength === 0，引擎零改动）
expected: 零链按能力取时长的回归断言：非 1ms duration ⇒ 报错且点名该效果；1ms duration ⇒ 通过（判定按 chainLength === 0，引擎零改动）
result: pass
source: automated
coverage_id: 05-10-D3

### 58. [coverage] R7 注释的作废实测数字已刷新成当前口径；VALIDATION_RULES 表与返回值键集合未改
expected: R7 注释的作废实测数字已刷新成当前口径；VALIDATION_RULES 表与返回值键集合未改
result: pass
source: automated
coverage_id: 05-10-D4

### 59. [coverage] COM 套件门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ SKIPPED + 退出码 0
expected: COM 套件门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ SKIPPED + 退出码 0
result: pass
source: automated
coverage_id: 05-10-D5

### 60. [coverage] 默认路径全量回归：17 个测试文件 / 0 失败，断言总数从 31 / 209 升到 53 / 806
expected: 默认路径全量回归：17 个测试文件 / 0 失败，断言总数从 31 / 209 升到 53 / 806
result: pass
source: automated
coverage_id: 05-10-D6

### 61. [coverage] WR-01：非动画渲染失败原样冒泡（仍带写盘前缀与页码），动画失败四层全留
expected: WR-01：非动画渲染失败原样冒泡（仍带写盘前缀与页码），动画失败四层全留
result: pass
source: automated
coverage_id: 05-11-D1

### 62. [coverage] WR-02：关闸门 + 渲染失败时页级 ok=false + skipped=true + errors 非空；册级 summary 带渲染错误计数
expected: WR-02：关闸门 + 渲染失败时页级 ok=false + skipped=true + errors 非空；册级 summary 带渲染错误计数
result: pass
source: automated
coverage_id: 05-11-D2

### 63. [coverage] WR-03：注释与当前口径一致；方向面/参数面退役被三条断言钉住（addAnimation 消息 + 注册表 E-ANIM-104 + params E-ANIM-105）
expected: WR-03：注释与当前口径一致；方向面/参数面退役被三条断言钉住（addAnimation 消息 + 注册表 E-ANIM-104 + params E-ANIM-105）
result: pass
source: automated
coverage_id: 05-11-D3

### 64. [coverage] COM harness 的族判定改由**自己解被测 pptx** 读 ppt/slides/slideN.xml 的 presetClass（按 presentation.xml 的 sldIdLst 取页序、按 XML 文档序取行为节点）；Get-EffectFamily 的 EffectType 数值区间表整条退役；每个 effect 条目带非空 presetClass，family 由它换算，effectType 保留为原始读数
expected: COM harness 的族判定改由**自己解被测 pptx** 读 ppt/slides/slideN.xml 的 presetClass（按 presentation.xml 的 sldIdLst 取页序、按 XML 文档序取行为节点）；Get-EffectFamily 的 EffectType 数值区间表整条退役；每个 effect 条目带非空 presetClass，family 由它换算，effectType 保留为原始读数
result: pass
source: automated
coverage_id: 05-12-D1

### 65. [coverage] 4 项 presetClass → 族名换算与 src/animations/registry.ts 的 FAMILY_BY_CLASS 逐项一致（entr→in / emph→attention / exit→out / path→path）；harness 里没有第三份 presetClass+presetID 组合判定表
expected: 4 项 presetClass → 族名换算与 src/animations/registry.ts 的 FAMILY_BY_CLASS 逐项一致（entr→in / emph→attention / exit→out / path→path）；harness 里没有第三份 presetClass+presetID 组合判定表
result: pass
source: automated
coverage_id: 05-12-D2

### 66. [coverage] accel/decel 期望值按 COM 实测重生：行为级（cBhvr 层）曲线的项读回 0 ⇒ 期望值 0 且标机器不可验证；效果级 path_right 期望 0.5 / 0.5 且保持可机读；caliberNotes 写明读回限制与转人工 UAT；src/animations/engine.ts 零改动
expected: accel/decel 期望值按 COM 实测重生：行为级（cBhvr 层）曲线的项读回 0 ⇒ 期望值 0 且标机器不可验证；效果级 path_right 期望 0.5 / 0.5 且保持可机读；caliberNotes 写明读回限制与转人工 UAT；src/animations/engine.ts 零改动
result: pass
source: automated
coverage_id: 05-12-D3

### 67. [coverage] --full 的三个基线改读共享常量与产物统计：页数 / 效果数读 demos/node/demo_animation_baseline.cjs 的 EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL；triggerType 分布从产物 XML 与 COM 两侧统计比对；文件里不再有 122 / 134 / click:123 这一组写死数字
expected: --full 的三个基线改读共享常量与产物统计：页数 / 效果数读 demos/node/demo_animation_baseline.cjs 的 EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL；triggerType 分布从产物 XML 与 COM 两侧统计比对；文件里不再有 122 / 134 / click:123 这一组写死数字
result: pass
source: automated
coverage_id: 05-12-D4

### 68. [coverage] COM 套件的环境门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ 打印 SKIPPED 且退出码 0；设 PPTX_TEST_COM_RUN=1 ⇒ 进入真实 COM 路径
expected: COM 套件的环境门控语义不变：不设 PPTX_TEST_COM_RUN ⇒ 打印 SKIPPED 且退出码 0；设 PPTX_TEST_COM_RUN=1 ⇒ 进入真实 COM 路径
result: pass
source: automated
coverage_id: 05-12-D5

### 69. [coverage] 全量回归不破：node tests/run-all.cjs 17 文件 / 0 失败；node scripts/gen-animation-templates.cjs --check 退出码 0；跑完没有残留 POWERPNT.EXE 进程
expected: 全量回归不破：node tests/run-all.cjs 17 文件 / 0 失败；node scripts/gen-animation-templates.cjs --check 退出码 0；跑完没有残留 POWERPNT.EXE 进程
result: pass
source: automated
coverage_id: 05-12-D6

## Summary

total: 69
passed: 69
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
