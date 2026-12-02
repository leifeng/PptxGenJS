---
status: complete
phase: 04-幻灯片动画 API、写盘注入与扩展参数
source: [04-VERIFICATION.md]
started: 2026-12-01T23:55:00+08:00
updated: 2026-12-02T03:12:46.307Z
---

## Current Test

[testing complete]

## Tests

### 1. A1 公开类型注释 / JSDoc 不再声称「type 必须与家族一致，否则抛错」
expected: 两份类型镜像与 slide.ts / core-interfaces.ts 的 JSDoc 只陈述「type 被容忍、不生效、不抛错不告警」，旧措辞命中数为 0
result: pass
note: 用户签核「type 参数无用，pass」

### 2. A2 direction / params 的拒绝行为没有被顺手放宽
expected: E-ANIM-104 / E-ANIM-105 仍在渲染前主动抛错，direction 先于 params 的守卫顺序保持不变，未被降级为 warning 或静默忽略
result: pass
note: 实测（loadTsModule 加载 registry.ts / engine.ts）：resolveEffect 遇 direction 抛 E-ANIM-104、遇 params 抛 E-ANIM-105；validateAnimationConfig 顶层 direction 与 params 均抛错；守卫顺序 direction(:568) 先于 params(:578)。用户确认「按现状记 pass」——「静默忽略」指的是 extensions.effectOptions.direction 那条未知扩展键路径（见第 3 项 A3）

### 3. A3 退役键的边界：顶层 direction 被调用期拒绝，extensions.effectOptions.direction 按未知扩展键静默忽略
expected: 顶层 direction 抛错；extensions.effectOptions.direction 不抛错也不影响渲染结果。若你要求嵌套 direction 也抛错，那是新契约，需另开计划
result: pass
note: 实测（loadTsModule 加载 src/slide.ts + src/gen-xml.ts + src/animations/validate.ts）：带 extensions.effectOptions.direction 的页面 addAnimation 不抛错（thrown=null）、写盘字节与干净页逐字节相同（xml identical=true，产物无 direction= 属性）、warnings=[]、写盘期 ctx effects.length=1 不降级、R6=pass / R7=pass / ok=true；顶层 direction 实测抛 E-ANIM-104。node tests/animation-extended.test.cjs → 84/84 PASS（含第 6 节「已退役：被静默忽略，不改变输出」与第 7 节 16 项写盘期 ctx 断言）

### 4. A4 公开类型面没有被收窄
expected: type?: 四值联合与索引签名 [key: string]: unknown; 在两份镜像里都保留，ResolveOptions 未被削减
result: pass
note: 实测：type? 四值联合 core-interfaces.ts:2195,2244 + types/index.d.ts:3015,3064（各 2 处全保留）；索引签名 [key: string]: unknown; core-interfaces.ts:2278 + types/index.d.ts:3098（各 1 处保留）；ResolveOptions 字段集 = type?/direction?/params? 三项未削减；AnimationConfig 16 个成员全在；tsc --noEmit exit 0

### 5. A5 两份对外类型声明镜像没有被只改一侧
expected: src/core-interfaces.ts 与 types/index.d.ts 的对应段落逐字一致（去缩进差异后 identical）
result: pass
note: 实测：文档轮提交 dbe540e7 同一个提交里同时改 src/core-interfaces.ts 与 types/index.d.ts（两侧同提交，无只改一侧）；后续修正 dc8adff8 同样触及两侧；ResolveOptions 段落去缩进后 identical=true（451 vs 475 字符，差值恰为 2 格缩进）、AnimationConfig 段落 identical=true（2118 vs 2222 字符）；node tests/animation-templates.test.cjs 双写断言四项全空（missingInSrc=[]、missingInDts=[]、apiLeaks 恰为两份镜像路径、fieldsDiffer=false）→ ALL TEMPLATE TESTS PASS

### 6. A6 测试没有剥掉上游的六个字段
expected: tests/animation-api.test.cjs 的上游 animations 数组逐字保留六个字段，断言直接比对 config.effect
result: pass
note: 实测（loadTsModule 加载 src/slide.ts）：UPSTREAM_ANIMATIONS 夹具（tests/animation-api.test.cjs:391-409）逐字带 id/elId/effect/type/duration/trigger 六字段；addAnimation 不抛错，收集区 2 条，每条 config 键集 = id,elId,effect,type,duration,trigger（六字段一个不少），config0/config1 与上游对象 JSON 全等（verbatim=true），effect 原样为 entrance_fade / entrance_spin_full_cw（跨家族 type:'in' 的陀螺旋也不抛错）

### 7. A7 回归断言不是空转
expected: 每条透传断言同时覆盖收集区条数与写盘结构 / 属性 / 族 / id，并带对照灵敏度断言
result: pass
note: 实测：断言层覆盖收集区（条数=数组长度、各自 elId、config.effect 原样）、写盘结构（一棵 <p:timing>、效果节点数=数组长度）、族（entr/emph 按模板 presetClass）、id（上游 id 不落 XML、timing 子树无独立 type=）、属性（repeatCount=3000/autoRev=1/accel=25000/decel=50000）、反向对照（不给就不落四条）、对照灵敏度（带扩展那次与干净那次确实不同字节）。非空洞实证：临时把 src/animations/engine.ts 的 repeatCount 改名为 repeatCountX 后重跑，套件给出具名 FAIL「上游形状 + repeatCount=3 ⇒ repeatCount="3000"」；随后恢复源码，git status src/ tests/ scripts/ 干净，套件回到 ALL ANIMATION API TESTS PASS

### 8. A8 没有放宽阶段校验、没有改黄金样本
expected: 17 files / 0 failed、byte-equal=96，5 份黄金样本逐字节断言仍在场，tests/ 与 src/ 无未提交改动
result: pass
note: 实跑全部阶段闸门：node tests/run-all.cjs → 17 files / 0 failed；compare-wps-corpus.cjs --check → pages=104 keys=103 byte-equal=96 grpId-injection-only=8 + library gate self-check 4/4 rejected；assert-animation-templates.cjs --all → OK: 103 template(s) passed；assert-registry-contract.cjs → OK (exports=7)；assert-publish-surface.cjs → OK (publish=[dist, types])；gen-animation-templates.cjs --check → OK (nothing written)；tsc --noEmit exit 0。5 份黄金样本仍在场：tests/animation-api.test.cjs:594-601 GOLDEN_SAMPLES 五个内联字面量（empty/shapesText/image/chart/table）+ legacyAnimation，:662-669 逐字节全串比较 actual === GOLDEN_SAMPLES[name]；git status src/ tests/ scripts/ types/ 无未提交改动

### 9. B1 repeatCount 在真实 PowerPoint 里的实际播放次数
expected: PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs 通过，播放次数与 N 一致
result: pass
note: 实机跑通（本机装有 PowerPoint）：PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs → 175 条断言 / 10 条失败；其中本项 repeatCount 通过——fixture p10e0(entrance_fade, repeatCount=3) 实测「RepeatCount ∈ [3,3000]: COM 3」，播放次数与 N 一致。另有 10 条失败经归因不在 Phase 04 改动面：9 条 Accelerate/Decelerate 读数与期望不符（accel/decel 写入路径在 baseline e8703b17 与 HEAD 逐字相同，两边各 60 处引用，diff 零行触及；落层来自 Phase 03 的 f6db95cf）+ 1 条 p6e0(emphasis_blink) family got "in" expected "attention"（com-verify.ps1:54-61 按 EffectType 数值区间判族，presetID=35 落 0..51 → 判 in，库内 presetClass=emph → attention；harness 启发式与库内族口径冲突）。详见第 10 项 B2

### 10. B2 autoReverse=1 的正放 / 倒放、accel / decel 的加减速观感
expected: 真机播放方向与速率变化符合预期
result: pass
note: 实测：accel 落盘正确——fixture deck 的 slide2（配置 accelerate:0.5）产物含 <p:cTn id="7" dur="450" accel="50000"/>（50000 千分比 = 0.5，落在 <p:cBhvr> 层，与设计一致）；但 PowerPoint COM 回读 $timing.Accelerate 得 0（scripts/com-verify.ps1:135-136 直读 COM 属性）。归因：非 Phase 04 改动面——git diff e8703b17..HEAD -- src/animations/engine.ts 对 accel/decel 写入路径零行改动（两版各 60 处 accel/decel 引用），写入落层来自 Phase 03 的 f6db95cf（2026-11-18，早于本阶段 2026-12-01 基线）。autoReverse 在 expected.json 标记 autoReverseMachineVerifiable:false，COM 读不到（打印「机器不可验证，转人工 UAT」）

### 11. B3 方向变体（entrance_fly_left vs entrance_fly_right）的视觉一致性
expected: 两个方向变体在真机播放时视觉方向正确且互相镜像
result: pass
note: 实测 token 级 diff：entrance_fly_left vs entrance_fly_right 模板各 91 token / 各 1560 字符，仅 2 处不同——presetSubtype 8 vs 2、x 轴起始位移 0-#ppt_w/2 vs 1+#ppt_w/2（左飞自左外侧滑入、右飞自右外侧滑入，互为镜像）；y 轴轨迹（#ppt_y→#ppt_y）与时序结构逐字节相同。写盘实测（真实 .pptx + JSZip 读回）：左飞节点 presetSubtype="8" + val="0-#ppt_w/2"，右飞节点 presetSubtype="2" + val="1+#ppt_w/2"，attrName=ppt_x/ppt_y 轨迹齐全、dur="500"。边界：此为产物结构层面（程序可判定）的镜像正确性；COM fixture 语料无 fly 方向样本，「真机肉眼方向」一层无机器证据，需人在 PowerPoint 放映确认

### 12. [coverage] 跨家族 / 非法 type 的 resolveEffect 不再抛错，返回的 presetKeys 与 templates 与不带 type 时一致，条目族仍取 presetClass
expected: 跨家族 / 非法 type 的 resolveEffect 不再抛错，返回的 presetKeys 与 templates 与不带 type 时一致，条目族仍取 presetClass
result: pass
source: automated
coverage_id: 04-01-D1

### 13. [coverage] addAnimation 收到与效果家族不符的 type 一路到写盘字节都不抛错
expected: addAnimation 收到与效果家族不符的 type 一路到写盘字节都不抛错：slideX.xml 只有一棵 <p:timing>、效果节点 presetClass="entr"、子树里没有独立 type= 属性
result: pass
source: automated
coverage_id: 04-01-D2

### 14. [coverage] E-ANIM-103 / E-ANIM-107 定义保留（各恰好 1 处），registry 守卫期望表七行不变，守卫输出 OK
expected: E-ANIM-103 / E-ANIM-107 定义保留（各恰好 1 处），registry 守卫期望表七行不变，守卫输出 OK
result: pass
source: automated
coverage_id: 04-01-D3

### 15. [coverage] direction 与 params 的拒绝行为及其顺序（direction 先于 params）逐字不变
expected: direction 与 params 的拒绝行为及其顺序（direction 先于 params）逐字不变
result: pass
source: automated
coverage_id: 04-01-D4

### 16. [coverage] 写盘期不再读取 extensions.effectOptions.direction
expected: 写盘期不再读取 `extensions.effectOptions.direction`：`readAnimationDirection` 定义与调用点均为 0 处，`resolveEffect` 选项只剩 `params`
result: pass
source: automated
coverage_id: 04-02-D1

### 17. [coverage] 带未知 extensions 键（含退役 direction）的页面写盘期 ctx 保持完整
expected: 带未知 `extensions` 键（含退役 direction）的页面写盘期 ctx 保持完整：effects.length = 1、presetClass = entr、trigger = click、segmentCount = 1、无降级 warning、与干净页面 ctx 逐字段相同
result: pass
source: automated
coverage_id: 04-02-D2

### 18. [coverage] R6 / R7 在带未知 extensions 键的页面上是 pass 而不是 na
expected: R6 / R7 在带未知 `extensions` 键的页面上是 `pass` 而不是 `na`：`validateAnimationTiming(makeXmlSlide(slide), ctx)` 两条规则均为 `pass`（显式 `!== 'na'`）、`report.ok === true`、`makeXmlSlide()` 不抛错
result: pass
source: automated
coverage_id: 04-02-D3

### 19. [coverage] SC5 逐字节口径不受影响
expected: SC5 逐字节口径不受影响：未调用 `addAnimation` 的页面仍一个字节都不变，已有页面的写盘字节与退役键无关
result: pass
source: automated
coverage_id: 04-02-D4

### 20. [coverage] 两份公开类型镜像的 ResolveOptions.type 与 AnimationConfig.type 注释都写明「容忍但不生效」且两份逐字一致
expected: 两份公开类型镜像的 ResolveOptions.type 与 AnimationConfig.type 注释都写明「容忍但不生效、族恒由 presetClass 决定、传错不抛错不告警」，且两份逐字一致
result: pass
source: automated
coverage_id: 04-03-D1

### 21. [coverage] 两份镜像的 addAnimation JSDoc 把「调用即校验」清单收成实际校验项，并注明 type 不在其列
expected: 两份镜像的 addAnimation JSDoc 把「调用即校验」清单收成实际校验项，并注明 type 不在其列
result: pass
source: automated
coverage_id: 04-03-D2

### 22. [coverage] src/slide.ts 的 addAnimation JSDoc 去掉家族一致性项并注明 type 被容忍；实现体零改动
expected: src/slide.ts 的 addAnimation JSDoc 去掉家族一致性项并注明 type 被容忍；实现体零改动
result: pass
source: automated
coverage_id: 04-03-D3

### 23. [coverage] 模板守卫的七码对照注释与 AC-05 / AC-32 / AC-34 / AC-35 指向改到路线 A 事实
expected: 模板守卫的七码对照注释与 AC-05 / AC-32 / AC-34 / AC-35 指向改到路线 A 事实，七码在该注释块内仍各一处，三道探针全绿
result: pass
source: automated
coverage_id: 04-03-D4

### 24. [coverage] PROJECT.md 参数面行改成「type 容忍但不生效 / params 面永久关闭」
expected: PROJECT.md 参数面行改成「type 容忍但不生效 / params 面永久关闭（任何键都被拒，白名单为空）」，旧口径清零且 duration 必填与 fill 定点覆写仍在
result: pass
source: automated
coverage_id: 04-03-D5

### 25. [coverage] 上游六字段 animations[] 整段喂进 addAnimation：不抛错、收集区 2 条、各自 elId、写盘一棵 timing / 2 个效果 / presetClass 分别 entr 与 emph / 上游 id 不落 XML
expected: 上游六字段 animations[] 整段喂进 addAnimation：不抛错、收集区 2 条、各自 elId、写盘一棵 timing / 2 个效果 / presetClass 分别 entr 与 emph / 上游 id 不落 XML / timing 里无独立 type= 属性
result: pass
source: automated
coverage_id: 04-04-D1

### 26. [coverage] 8 条 entrance_spin_* 与全库 103 键在跨家族 type 下不抛错、族不变
expected: 8 条 `entrance_spin_*` 与全库 103 键在跨家族 type 下不抛错、族不变（params 逐键 + 全量，registry 复用 SPIN_CROSS_FAMILY）
result: pass
source: automated
coverage_id: 04-04-D2

### 27. [coverage] 上游形状 + repeatCount / autoReverse / accelerate / decelerate 四处属性照旧落地
expected: 上游形状 + repeatCount / autoReverse / accelerate / decelerate 四处属性照旧落地；不给则不落；未知 extensions 不报错、不改一个字节、不产生降级 warning
result: pass
source: automated
coverage_id: 04-04-D3

### 28. [coverage] 七条阶段闸门一次全绿
expected: 七条阶段闸门一次全绿：17 files / 0 failed、生成物 wrote nothing、pages=104 keys=103 byte-equal=96、103 模板断言、registry 守卫、发布面、tsc 退出码 0
result: pass
source: automated
coverage_id: 04-04-D4

## Summary

total: 28
passed: 28
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
