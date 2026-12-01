# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-18（首轮） / 2026-12-01（修订轮）
**Phase:** 4-幻灯片动画 API、写盘注入与扩展参数
**Areas discussed:** A API 形态与合并语义, B 写盘注入与旧 API 去留, C 方向落地（PRM-02）, D 扩展参数与 easing/params 渲染 ｜ 修订轮：E 上游 PPTist 效果名怎么接, F 方向 / PRM-02 还留不留, G easing 与 extensions 的上游口径, H bldLst 开关与 SC1/SC5 口径, I 开放点 A/B/C/D

---

## A API 形态与合并语义

| Option | Description | Selected |
|--------|-------------|----------|
| addAnimation(elId, config): this | 与 addShape/addText 一致；config 接受单条或数组 | ✓ |
| addAnimation(elId, config): void | 不返回 this；与本库其它 slide 方法风格不一致 | |
| addAnimation({elId, ...config}): this | elId 塞进配置对象 | |
| 整页汇成一条序列，跨调用可依附 | 写盘时汇总本页全部配置；meantime/auto 可挂到前一个效果 | ✓ |
| 只同一次调用内可依附 | 触发树严格限定在单次调用的数组内（D3-11 现行口径） | |
| 整页汇总但跨调用只允许 click | 跨调用时 trigger 非 click 就报错 | |
| 保留并标 @deprecated | genXmlAnimation 继续能用，内部改成收集配置 → 统一渲染 | ✓ |
| 两者都是公开 API | genXmlAnimation 立即出 XML，addAnimation 收集后写盘注入 | |
| 移除 genXmlAnimation | 只留一个入口，demos/tests 全改写 | |
| 调用即验（除 elId），写盘时解析元素 | 效果名/参数/时长当场验；elId → spid 推迟到写盘 | ✓ |
| 全部推到写盘时校验 | addAnimation 只存配置 | |
| 调用时全验（含 elId） | elId 必须已存在 | |

**User's choice:** `addAnimation(elId, config): this`；整页汇成一条序列、跨调用可依附；`genXmlAnimation` 保留并标 `@deprecated`；调用即验、elId 解析推迟到写盘。

**Notes:** 允许 `addAnimation` 的 `config` 数组里每条自带 `elId`（按条取 elId，缺省用参数 elId），以便上游 JSON 整段传入；写盘时 elId 找不到元素 → 抛错，不静默丢弃。

---

## B 写盘注入与旧 API 去留

| Option | Description | Selected |
|--------|-------------|----------|
| makeXmlSlide() 里拼 | 在 `src/gen-xml.ts:1937` 的 `</p:sld>` 前拼 `<p:timing>` | ✓（已修订：改插在 `</p:clrMapOvr>` 之后，见 D-07） |
| 写盘后用 jszip 二次注入 | 沿用 demos/node/demo_animation.js 的做法 | |
| gen-xml 出片段，pptxgen.ts 拼 | 改 makeXmlSlide 的返回契约 | |
| 复用同一份收集配置 | genXmlAnimation 把 config 加入收集区并返回当前整页 timing XML | ✓ |
| 独立渲染，不进收集区 | 保持现在行为，两套并存 | |
| 只渲染已收集的配置 | 不再接受 config 参数，纯预览 | |
| 写盘时抛错 | elId 找不到 → `ERROR: addAnimation() error: …` | ✓ |
| 跳过该动画 + 警告 | 文件照常产出，坏动画丢弃 | |
| 回到调用时全验 | 推翻 A 区 D-05 | |
| 按条取 elId，缺省用参数 elId | 数组里每条可带自己的 elId | ✓ |
| 整组共用参数 elId，带了就报错 | 语义最窄 | |
| 不接受数组，只接单条 | 多个效果靠多次调用 | |

**User's choice:** 在 `makeXmlSlide()` 里拼；`genXmlAnimation` 复用同一份收集配置；写盘时找不到元素直接抛错；数组按条取 elId。

**Notes:** 成功标准 5（未调用 `addAnimation` 的页逐字节不变）由「没配置就一个字节都不拼」保证，需回归测试逐字节比对。

---

## C 方向落地（PRM-02）—— **本区在 2026-12-01 修订轮被 F 区推翻**

| Option | Description | Selected |
|--------|-------------|----------|
| `config.direction` 顶层 + 兼容 `extensions.effectOptions.direction` | 顶层优先；引擎当前完全没读 `direction`，需接线到 `resolveEffect` | ~~✓（Claude 代定）~~ → **2026-12-01 作废** |
| 写法 B 三档落地 | ①换 presetKey（wipe up→`entr:12:4`、right→`entr:29:0`）②`fxMotionPathLine` 改 motion 目标偏移 ③无对应模板则 warning | ~~✓（Claude 代定）~~ → **2026-12-01 作废** |
| 幅度类参数只校验不落地 | `--ppt-slat` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` 等不改模板体 | ✓（Claude 代定）· 保留 |

**User's choice:** 交互界面在提出本区问题时卡住，改由 Claude 按推荐项定稿（C 区 4 个问题未逐题确认）。

**Notes:** 依据：样本 `动画示例.xml` 里方向变体的真实落位（wipe down=22/entr/4、wipe up=12/entr/4、wipe right=29/entr/0）；`entr:12:4` 与 `entr:29:0` 模板已存在但未挂效果名。幅度类参数落地要动模板体，会威胁「逐字节可还原」不变量。

**2026-12-01 修订：** Phase 3 的 D3-38 已把 `direction` / `params` 面**物理退役**（`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 删除、`tests/animation-direction.test.cjs` 改成拒绝套件），本区的写法 A / 写法 B 都失去了实现面。方向改由实例键名承载（`entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`），见 CONTEXT.md D-10 / D-11。

---

## D 扩展参数与 easing/params 渲染 —— **部分在 2026-12-01 修订轮被 G 区收窄**

| Option | Description | Selected |
|--------|-------------|----------|
| 顶层优先 + `extensions.*` 兜底 | 两个位置都收 | ✓ · 保留（`extensions` 读取路径保留兼容，见 D-13 / D-17） |
| OOXML 映射 | `repeatCount`→`<p:cTn repeatCount>`、`autoReverse`→`autoRev="1"`、`accelerate`→`accel`、`decelerate`→`decel` | ✓ · 落点已细化：repeatCount 落效果级 cTn（`N*1000` 千分之一编码），accel/decel/autoRev 落 `<p:cBhvr>` 层 cTn（D-14） |
| easing → accel/decel | linear 不写；easeIn→accel=50000；easeOut→decel=50000；easeInOut→accel+decel=25000；swing→decel=30000 | ~~✓（Claude 代定）~~ → **2026-12-01 作废**（D3-37 改为只收数值面） |
| 未知 extensions 字段静默忽略 | 不抛错、不记 warning | ✓ · 保留 |

**User's choice:** 交互界面卡住，改由 Claude 按推荐项定稿（D 区 4 个问题未逐题确认）。

**Notes:** D3-15 写的「easing/params 写 inline style」在本阶段改写为「写 accel/decel」——OOXML 没有 CSS inline style 概念，这一改写需在计划阶段写进决策记录。

**2026-12-01 修订：** `easing` 的 CSS 字符串映射已被 D3-37 取代（只收数值 `{accel?, decel?}`，CSS 字符串在渲染前抛错并点名）；`extensions` 整体退役为「上游不需要该字段」，扩展参数退化为顶层四个字段（D-13 / D-16 / D-17）。

---

# 2026-12-01 修订轮

> 触发原因：上游 `pptist-react` 契约已简化（删除 `extensions` / `effectOptions.direction`），且 Phase 3 已按 104 页 WPS/Office 语料重建口径（103 条模板 / 103 个实例键 / `params` 与 `direction` 退役 / easing 只收数值 / `<p:bldLst>` 缺省不输出），Phase 04 的多条已锁决策被推翻。本轮以「Update it」方式重写 04-CONTEXT.md。

## E 上游 PPTist 效果名怎么接

| Option | Description | Selected |
|--------|-------------|----------|
| 库内加 PPTist名→实例键 映射表 | 数据驱动，生成脚本产出；上游 `pptist-react/doc/animation-names.json` 是权威来源 | |
| 库内不认 PPTist 名，上游直接产实例键 | 上游改协议 | ✓ |
| 库内只认实例键 + 报错时给「最接近的实例键」提示 | 不做自动映射，只改善错误信息 | |
| **上游名集合 = 库内实例键集合（零映射）** | 实测两侧各 103 条、集合完全相等（`in lib not upstream: []` / `in upstream not lib: []`） | ✓ |

**User's choice:** 「1a= 这是 pptist 动画键值 `E:\git\pptist-react\doc\animation-names.json`」「1b= 已经去掉了 direction，只根据该文件中的名称来判断方向」。

**Notes:** 实测确认上游 103 个键与库内 103 条实例键**一一对应**；上游自己有 `LEGACY_EFFECT_ALIASES`（`pptist-react/src/configs/animation.ts:336`）把 `fadeIn` 等旧名归一掉，那层归一在上游完成，库内不建映射表也不接受旧名。→ CONTEXT.md D-18。

---

## F 方向 / PRM-02 还留不留

| Option | Description | Selected |
|--------|-------------|----------|
| PRM-02 判为「方向已折进实例键」⇒ 改需求措辞 | 方向不再是配置面，是效果名的组成部分 | ✓ |
| 复活 direction→实例键 查表面 | 在键名带方向的族里做匹配 | |
| PRM-02 整个挪到 v2 | 方向能力留待模板补全后再议 | |

**User's choice:** 「2a= a」「2b= 不用考虑」。

**Notes:** D3-38 已把 `direction` 面物理退役并保留拒绝行为（渲染前抛错点名）；库内约 50 条实例键是方向变体，方向由键名判定，**不存在「未命中方向」的分支**。→ CONTEXT.md D-10 / D-11 / D-12。

---

## G easing 与 extensions 的上游口径

| Option | Description | Selected |
|--------|-------------|----------|
| easing 保持数值面 | 上游用 accelerate/decelerate 布尔表达曲线 | ✓ |
| 恢复 CSS 字符串面作友好入口 | 内部翻译成数值 accel/decel | |
| extensions 字段整体退役 | 上游已删除该字段 | ✓ |
| extensions 继续静默忽略未识别键 | 现行 D-17 | |
| 部分落地（restart → `p:cTn@restart` 等） | OOXML 原生支持的属性补上 | |
| 对 `afterEffect` 做同名不同义保护 | 它与 `trigger:'auto'` 的内部概念撞名 | |

**User's choice:** 「3a= 不需要 extensions 字段了。」

**Notes:** 上游现行 `PPTAnimation` 只有 `id`/`elId`/`effect`/`type`/`duration`/`trigger` 六个字段，**无 `extensions`、无 `direction`、无 `easing`、无 `delay`**；曲线只能靠 `accelerate`/`decelerate` 布尔位表达（库内 `true → 50000` = 50%）。上游曾有而库未落地的 6 个键（`repeatDuration` / `rewind` / `bounceEnd` / `restart` / `afterEffect` / `sound`）不再有承接义务；`config.extensions` 读取路径保留兼容但不再是上游路径。→ CONTEXT.md D-13 / D-16 / D-17。

---

## H bldLst 开关与 SC1/SC5 口径

| Option | Description | Selected |
|--------|-------------|----------|
| `emitBuildList` 不对外暴露 | 段落构建是文字段落级动画的能力，本库不做（Out of Scope） | ✓ |
| 对外暴露开关 | `slide.addAnimation` 或 `pptx.options` 加开关 | |
| SC1 改成 D3-33/D3-34 口径 | 「grpId 页内唯一；`<p:bldLst>` 缺省不输出，输出时与 `<p:bldP>` 双向覆盖」 | ✓ |
| SC1 整体重判为「Phase 3 已兑现」 | Phase 4 只留写盘与扩展参数部分 | |
| SC5 补一句「写盘闸门默认开启、对无 timing 的页判 na」 | 让 SC5 与 Phase 5 闸门口径对齐 | ✓（并入 D-08） |

**User's choice:** 「4a= a」「4b= a」。

**Notes:** 引擎侧 `buildPageAnimationTiming(host, entries, api, emitBuildList)` 的第四参数已就位但无对外暴露面（`slide.ts` 里 grep `bldLst`/`emitBuildList` 零命中）。ROADMAP 同一份文件里 Phase 3 SC3 已是新口径、Phase 4 SC1 仍是旧口径，**两阶段互相矛盾**。SC5 经核对**成立且与闸门不冲突**（闸门对无 `<p:timing>` 的页判 `na`）。→ CONTEXT.md D-08 / D-23 / D-24 / D-25。

---

## I 开放点 A/B/C/D（修订轮追加）

| Open point | Options | Selected |
|---|---|---|
| **A1** type 字段 | a. 传且不符即抛错 / b. 传但按 effect 推导并 warning / **c. 不传** | **c**（「type 对这个库好像没什么用，可以不传」） |
| **A2** id / elId | 确认 id 被忽略、elId 参与渲染 | ✓（「上游有 id 是动画的唯一 id，还有 elid 是对应元素的 id，我感觉元素 id 没什么用，关键点是 elid 与元素关联」） |
| **B1** duration 语义 | a. 按库内口径（整链总长）/ b. 加单段模式 / **c. 保持现状并写文档** | **a**（「B1=a」） |
| **C1** delay | a. 不做特殊处理（缺省 0） | ✓（「C1=a，不处理，上游目前没有传这个值」） |
| **C2** trigger 口径 | 上游与库内一致（click/meantime/auto；meantime 与上一条同时、auto 上一条结束后自动播），上游 `getFormatedAnimations()` 已把 meantime 合并进前一个 step ⇒ 无需改动 | ✓ |
| **D1** 过期文档 | a. 更新 / b. 只在 CONTEXT 登记 / **c. 可以删除这些过期文档** | **c** |
| **E2a** 删哪些 | **a1** 删「在其他项目中使用本库（含动画）.md」/ **a2** 删「animation-in-generated-json.md」/ **a3** 删 demo README 动画段 | **a1, a2, a3** |
| **E2b** 删除方式 | **真删除**（非归档；两份文档均未被 git 跟踪，无法 git rm） | ✓ |
| **E1b** elId 对应 | 上游 `elements[].id` **直接赋给**库内 `options.id` | ✓ |

**Notes:** A1 触发了**一次真实冲突的发现与解决**：上游把 9 条 `entrance_spin_*` 放在 `in[]`（入场面板），但库内 8 条的 `presetClass="emph"`、`entrance_spinner` 是 `"entr"`；真机语料（`specs/wps-office-animation/动画XML配置/README.md` 第 94-101 页）证实陀螺旋是 `8 / emph / 0`，即**真机产物就是 emph**。若按键名前缀推族，这 9 条会被推成 `in`，与模板本体矛盾 ⇒ 撞 D3-18 校验。故定：**族恒等于 `presetClass`，不按前缀推**（用户选 X1）。→ CONTEXT.md D-19 / D-20 / D-21。

---

## Claude's Discretion

- 动画 `id` 不做页内唯一性校验，只容忍并忽略（记入 Deferred Ideas）。
- D-11 的「方向 → presetKey」具体映射表在计划阶段按模板库实际形态核对后定稿。**（2026-12-01：该映射表整体作废，方向面已退役）**
- 错误文案沿用 `ERROR: <api>() error: <原因>` 契约，`addAnimation` 用 `ERROR: addAnimation() error: …`。
- D-20 的族推导落在注册表查询还是引擎侧，由规划阶段按现有代码结构定；只锁定「族恒等于 `presetClass`」这条语义。

## Deferred Ideas

- 动画 `id` 页内唯一性校验（文档 §8 第④项）。
- 幅度类参数落到行为树数值（需给模板加数值占位符）。
- fx 家族缺失方向变体的模板补充。
- 音效 `sound`、页面切换 `turningMode`、文本段落级动画、表格与媒体元素动画、`trigger_shape`（PROJECT.md Out of Scope）。
- **（2026-12-01 新增）** 上游 `duration` 的单段/整链语义分歧：上游默认 `1000` 是单段直觉，库内按整链总长解释；上游目前没有多段效果的实际用例，风险低，写文档即可。
- **（2026-12-01 新增）** `demos/node/demo_animation_basic.js` 的「基础效果」判定条件仍建立在已退役的 `direction` / `directionEncoding` 字段上，需随 Phase 3 的 registry 重写核对（该脚本本轮**保留**，只更新了 README 的说明）。

---

*Phase: 4-幻灯片动画 API、写盘注入与扩展参数*
*Discussion log: 2026-11-18（首轮） + 2026-12-01（修订轮）*
