# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 - Research

**Researched:** 2026-12-01
**Domain:** TypeScript 生成库内的 OOXML 动画时序装配（上游 JSON 契约 ↔ 库内实例键 ↔ `<p:timing>` 写盘）
**Confidence:** HIGH（全部在-repo 离散值均于本会话用 Read/grep 实读并附逐字引用；基线测试全部实跑）
**Nature:** **RE-PLANNING（重规划）** —— 本阶段代码**已按 2026-11-18 旧口径实现完毕**（`04-01..04-04` 四个 PLAN 已归档至 `.planning/archive/phase-04-2026-11-18/`）。本文件回答的不是「怎么从零建」，而是**「2026-12-01 锁定的 D-01…D-25 与当前磁盘代码之间的差距是什么」**。

---

## User Constraints (from CONTEXT.md)

> 以下三节**逐字抄自** `.planning/phases/04-api/04-CONTEXT.md`（`<decisions>` / `<deferred>` 区块，2026-12-01 修订版）。**规划者必须原样遵守，不得改写。**

### Locked Decisions（CONTEXT.md `## Implementation Decisions`，逐字）

#### 与上游 `pptist-react` 的契约对接（本轮新增，2026-12-01）

- **D-18:** 上游效果名**就是**库内实例键，**一一对应，零映射**。实测：上游 `E:\git\pptist-react\doc\animation-names.json` 的 `effects.{in,out,attention,path}` 合并后 103 条，与 `src/animations/MANIFEST.json` 的 103 条实例键**集合完全相等**（`in lib not upstream: []` / `in upstream not lib: []`）。库内**不建** PPTist→实例键 的映射表，也不接受旧 PPTist 名（`fadeIn` / `zoomIn` 等）。上游自己有 `LEGACY_EFFECT_ALIASES`（`pptist-react/src/configs/animation.ts:336`）把旧名归一掉，那层归一在上游完成，库内不承担。— **Reversibility:** costly — 映射表若日后需要，得从上游那份 JSON 反向生成并常驻库内
- **D-19:** **`type` 字段不传**（上游的 `PPTAnimation.type` 与库内 `AnimationConfig.type` 对齐问题见 D-21）。库内族（`in`/`out`/`attention`/`path`）**一律由 `effect` 查注册表得出**——注册表是唯一真相源，`presetClass` 即族。上游的 `type` 一律不采信、不透传。— **Reversibility:** reversible — 只是少读一个可选字段
- **D-20:** **效果族由 `presetClass` 决定，不由键名前缀决定**。这解决了 9 条 `entrance_spin_*` 的归属冲突：上游把它们放在 `in[]`（入场面板），但库内 8 条的 `presetClass="emph"`、`entrance_spinner` 的 `presetClass="entr"`——真机语料（`specs/wps-office-animation/动画XML配置/README.md` 第 94-101 页）证实陀螺旋的 preset 三元组是 `8 / emph / 0`，即**真机产物就是 emph**。若按前缀推族，这 9 条会被推成 `in`，与模板本体的 `presetClass` 矛盾 ⇒ 撞 D3-18 的「type 与家族一致」校验，或产出与模板不符的 `presetClass`。**库内不接受「按前缀推族」这条路**。— **Reversibility:** costly — 改回前缀推族要同时改 9 条模板的 `presetClass` 或放宽 D3-18
- **D-21:** 上游 `PPTAnimation.type` 的值（`in`/`out`/`attention`/`path`）与库内 `presetClass` **语义不对齐**（上游按 UI 面板分组，库内按 OOXML 家族）。上游这 9 条 `entrance_spin_*` 归 `in`、库内归 `emph`，是唯一实证分歧点。上游这份分类是**冗余**的（可从 `effect` 推出），库内**不采信**、不校验、不透传。**不引入 warning** —— 上游分类对渲染没有影响，报警只会是噪音。— **Reversibility:** reversible
- **D-22:** 上游 `PPTAnimation.id`（动画自身 id，10 位随机串）**继续被忽略**：不落 XML、不做页内唯一性校验（既有 Deferred Ideas 保留）。上游 `elId` 是**关键** —— 它既是「动画挂在谁身上」的关联键，也是**写盘时解析成数字 `spid` 的唯一途径**（D3-02 / D-05：`elId → spid` 推迟到写盘，因为调用期元素可能还没上页面）。上游把 `elements[].id` **直接赋给**库内 `addText`/`addShape` 的 `options.id` 即可，不需要另建 id 映射。— **Reversibility:** reversible


#### API 形态与配置收集

- **D-01:** 公开 API 定为 `slide.addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this`。返回 `this` 以保持与 `addShape` / `addText` 一致的链式风格；`config` 接受单条或数组（数组 = 同一元素上的效果序列，如 click + meantime）。
- **D-02:** 数组里的每条配置**可以带自己的 `elId`**：带了以它为准，不带则整组共用第一个参数的 `elId`。这样上游 JSON 的整段 `animations[]` 可以直接传进来跑。
- **D-03:** 本页所有 `addAnimation` 的配置按**调用顺序**汇总成一条效果序列，写盘时**一次**交给引擎（沿用 D3-08「引擎一次收全部效果」）。跨调用的 `meantime` / `auto` 可以挂到前一个效果上（不论是否在同一次调用里添加）——这是对 D3-11 的口径扩展：D3-11 里的「前一个效果」在 Phase 4 变成「本页上一个已声明的效果」。**Reversibility:** costly — 改回「单次调用内可依附」会连带改触发树规划与写盘时序测试。
- **D-04:** `slide.genXmlAnimation(elId, config)` **保留但标 `@deprecated`**。它不再独立渲染，而是把 `config` 加入同一份收集区，并返回**当前整页**的 `<p:timing>` XML 字符串（预览/调试用）。这样公开面上不会同时存在两棵 timing。
- **D-05:** 校验时机：**调用即验**（效果名 / type / 参数键值 / duration / delay / trigger / easing / fill），错得早；**`elId` → `spid` 的解析推迟到写盘**（元素可能还没被 `addShape` 出来）。
- **D-06:** 写盘时 `elId` 找不到元素 → 抛 `ERROR: addAnimation() error: …`（沿用 D3-03「解析失败一律抛错」与 D3-04 的错误前缀契约）。不静默丢动画。

#### 写盘注入

- **D-07:** `<p:timing>` 在 `src/gen-xml.ts` 的 `makeXmlSlide()` 里拼，插在 `</p:clrMapOvr>` 之后（OOXML `CT_Slide` 子元素顺序：cSld → clrMapOvr → transition → timing → extLst）。
- **D-08:** 成功标准 5（未调用 `addAnimation` 的页 XML **逐字节不变**）靠「没有配置就一个字节都不拼」保证：不写空 `<p:timing>`、不引入多余空白。**该口径与 Phase 5 的写盘静态校验闸门并存且不冲突**：闸门对「无 `<p:timing>` 的页」判 `na`（缺省即不校验，不报警），因此「未调用 `addAnimation` 的页」既逐字节不变、也不会被闸门拦下。闸门默认开启，唯一开关是 `pptx.options.validateAnimations === false`。
- **D-09:** 收集到的配置存在 slide 实例上（私有字段 `_animationEntries`），`makeXmlSlide()` 从 slide 上读；`AnimationConfig` 的公开类型不变，`types/index.d.ts` 与 `src/core-interfaces.ts` 按 D-16 的双写规则同步。

#### 方向落地（PRM-02）—— 本轮判定为「由实例键名兑现」

- **D-10:** **方向不再是一张配置面。** PRM-02 的两种写法在现行口径下均无实现面：写法 A（`fadeIn` + `right` → `fadeInLeft`）与写法 B（`fx*` 家族的 `params` 方向变量）依赖的 `direction` / `params` 面已被 D3-38 **物理退役**（`registry.ts:580` 恒抛错、`engine.ts:1171` 二次拦截、`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 已删除、`tests/animation-direction.test.cjs` 整份改成「拒绝套件」）。**方向已折进实例键名**（`entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`…），库内 103 条里约 50 条是方向变体。判定：**PRM-02 视为「已由实例键名兑现」**，方向是效果名的组成部分，不是可独立传入的字段。— **Reversibility:** costly — 要复活方向面须重新引入查表与冲突消解
- **D-11:** `direction` 与 `params` 的**拒绝行为保持不变**（渲染前抛错并点名，绝不静默忽略、绝不落到 XML 上）。这是上游契约不需要方向字段的直接前提。
- **D-12:** 上游契约已无方向字段（见 D-18），方向只能由**键名**判定：`entrance_fly_left` 即「自左侧飞入」。**不存在「未命中方向」的分支** —— 没有方向参数可传，就没有匹配失败。

#### 扩展参数与 easing（PRM-03 / PRM-04）—— 本轮收窄

- **D-13:** 扩展参数两个位置都收：`config` **顶层优先**，其次 `config.extensions.*`。未知 `extensions` 字段**静默忽略**（不抛错、不记 warning、不影响动画本身）。
- **D-14:** OOXML 映射：`repeatCount` → 效果级 `<p:cTn repeatCount="N*1000">`（千分之一编码，N = 含首次的总播放次数）；`autoReverse` → 行为级 `<p:cBhvr>` 层 cTn 的 `autoRev="1"`；`accelerate` → `accel`；`decelerate` → `decel`。前两者落点不同是**语料事实**：`autoRev="1"` 22/22 在 `cBhvr` 层、效果级 0 次；`repeatCount` 管「这一段播几遍」故必须落在带 `presetID` 的效果级 cTn。
- **D-15:** `accelerate` / `decelerate` 接受布尔（`true` → `50000` 万分比 = 50%）或 0–1 数值（×100000）；越界报错。`repeatCount` 必须是 ≥ 1 的整数。
- **D-16:** `easing` **只接受数值型 `{ accel?, decel? }`**（D3-37），不再接受 CSS 字符串（`linear`/`easeIn`/`easeOut`/`easeInOut`/`swing` 一律抛错并点名）。不给 `easing` 时**不动模板自带的 `accel`/`decel`**（模板曲线是 PowerPoint 原生预设的一部分）。显式 `accelerate`/`decelerate` 优先于 `easing` 推导。
- **D-17:** **`extensions` 字段整体退役。** 上游 `pptist-react` 已删除 `extensions`（现行 `PPTAnimation` 只有 `id`/`elId`/`effect`/`type`/`duration`/`trigger` 六个字段），不需要 `extensions` 字段。库内的扩展参数面**退化为顶层四个字段**（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`），`config.extensions` 的读取路径**保留兼容但不再是上游路径**（上游 `repeatCount` 等本就是顶层）。上游曾有而库未落地的 6 个键（`repeatDuration` / `rewind` / `bounceEnd` / `restart` / `afterEffect` / `sound`）**不再有承接义务**。— **Reversibility:** reversible — 保留 `extensions` 读取路径即可回退

#### `<p:bldLst>` 与成功标准口径（2026-12-01 修订）

- **D-23:** **`emitBuildList` 开关不对外暴露。** 引擎侧 `buildPageAnimationTiming(host, entries, api, emitBuildList)` 的第四个参数保持**内部**布尔（默认 `false`），`slide.addAnimation` 与 `pptx.options` 均**不提供**开关面。理由：段落构建表是**文字段落级动画**的能力，而本库不做段落级动画（PROJECT.md Out of Scope），暴露一个永远用不上的开关是负担。**Reversibility:** reversible — 引擎参数已就位，对外只差一个赋值
- **D-24:** **ROADMAP Phase 4 SC1 的措辞要改**为与 D3-33/D3-34 一致的口径：「`grpId` 页内唯一；`<p:bldLst>` **缺省不输出**，输出时与 `<p:bldP>` 双向覆盖」。现行 SC1 写的「与 `<p:bldLst>` 一一对应」是 Phase 3 之前的旧口径（同一份 ROADMAP 的 Phase 3 SC3 已经是新口径，两阶段互相矛盾）。SC1 的另一半（「页内 `cTn@id` 与 `grpId` 仍唯一」「同一页多次 `addAnimation` 合并进同一棵 `<p:timing>`」）**仍然成立**，是 Phase 4 的核心交付。
- **D-25:** SC5「未调用 `addAnimation` 的页 XML 逐字节不变」**成立且已与写盘闸门对齐**（见 D-08），无需改写措辞。

### Claude's Discretion（CONTEXT.md 逐字）

- 动画 `id` 字段：库内**不实现**页内唯一性校验（`spid` 由元素决定，与动画无关），`id` 被 `AnimationConfig` 的索引签名容忍后忽略 —— 见 Deferred Ideas。
- 错误文案沿用 D3-04 的 `ERROR: <api>() error: <原因>` 格式；`addAnimation` 用 `ERROR: addAnimation() error: …`。
- 新增公开方法的注释与 `types/index.d.ts` 声明按库内既有风格书写（中文 JSDoc + 英文类型注释）。
- D-20 的族推导落在注册表查询（`getEffectByPreset` / `presetClass`）还是引擎侧，**规划阶段按现有代码结构定**；本条只锁定「族恒等于 `presetClass`、不按前缀推」这条语义。

### Deferred Ideas（OUT OF SCOPE，CONTEXT.md 逐字）

- **动画 `id` 的页内唯一性校验**：库内动画身份由元素 `spid` + 序列位置决定，`id` 无渲染语义；本阶段忽略不校验（D-22）。若后续要支持按 `id` 定位/改写动画，再单开需求。
- **幅度类参数落到行为树数值**（`--ppt-slat` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` 等）：需要给模板加数值占位符，会触碰「逐字节可还原」不变量，留给模板演进。
- **fx 家族缺失方向变体的模板补充**：D-11 的第 3 档先用 warning 兜住，模板补充随后。
- **音效 `sound` / 页面切换 `turningMode` / 文本段落级动画 / 表格与媒体元素动画 / `trigger_shape`**：PROJECT.md 明确 Out of Scope，本阶段不做。
- **上游 `duration` 的单段/整链语义分歧**：本阶段按库内口径（整链总长）处理并写进文档；若上游将来接多段效果并需要单段语义，再单开需求（D-18 关联）。

> **补充（CONTEXT.md「过期文档清理」区块，非决策项）**：已在本轮讨论中确认为过期并删除（真删除，非归档）的文档：`在其他项目中使用本库（含动画）.md`、`animation-in-generated-json.md`、`demos/node/README.md` 的动画段。**删除范围只限文档，不删 demo 脚本**（`demos/node/demo_animation.js` / `demo_animation_basic.js` / `demo_animation_minimal.js` 保留；但 `demo_animation_basic.js` 里「基础效果」的判定条件建立在旧 registry 的 `direction`/`directionEncoding` 字段上，需随 Phase 3 的 registry 重写核对）。


## Phase Requirements

| ID | Description（REQUIREMENTS.md 逐字） | Research Support |
|----|-------------|------------------|
| **GEN-03** | 「开发者可调用 `slide.addAnimation(elementId, config)`，写盘时 `<p:timing>` 被写入对应 `slideX.xml`」 | ✅ **已实现且绿** —— `src/slide.ts:316` / `src/gen-xml.ts:1956`；本阶段只做**上游契约对齐**（D-19/D-21 的 `type` 透传拆除）与 `id`/`elId` 兼容性验证 |
| **PRM-02** | 「支持方向 —— 方向折进**效果名本身**（实例键，如 `entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`）；不再有独立的 `direction` 字段，也不再有 `params` 方向变量面（传 `direction` 或任何 `params` 键一律抛错，见 D3-38 / D3-39）」 | ✅ **已实现且绿**（Phase 3 物理退役面已落地）—— 遗留**一处活着的写盘期读取路径**：`src/gen-xml.ts:2097-2114` 的 `readAnimationDirection` 仍读 `extensions.effectOptions.direction` |
| **PRM-03** | 「支持 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`」 | ✅ **已实现且绿** —— `src/animations/engine.ts:888` `pickExtension` / `:976` `resolveExtendedBehavior` / `:573` `applyBehaviorAttributes`；68/68 断言通过 |
| **PRM-04** | 「未识别的 `extensions` 字段被忽略，不报错（上游 `pptist-react` 已删除该字段；扩展参数读顶层 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`，`extensions.*` 保留兼容读取）」 | ⚠️ **部分实现**：引擎层（`engine.ts`）正确忽略；但 `src/gen-xml.ts:2097-2114` 的 `extensions.effectOptions.direction` 读取路径会**让一条配置在写盘期变成「无法解析」**，R6/R7 降级为 `na`（见「差距 #2」） |

---

## Summary

**结论先行：2026-12-01 的锁定决策与当前磁盘代码之间的差距，比预期小得多，但有两处是真实的「写盘期静默降级」缺陷，另有一处决策已经**被上游实际执行**（ROADMAP SC1 措辞已在 2026-12-01 的 commit `16462da2` 里改掉了，不需要再改）。**

**已经对齐、无需重做的部分（Phase 4 的主体交付都在）**：
`slide.addAnimation(elId, config): this` 已实现（`src/slide.ts:316`）；D-02 的「每条配置可带自己的 `elId`」已实现（`src/slide.ts:466` `splitAnimationEntries`）；D-03 的「同页多次调用汇成一棵 `<p:timing>`」已实现（`src/gen-xml.ts:1956` `buildSlideTimingXml` → `engine.ts:2234` `buildPageAnimationTiming`）；D-07 的 `</p:clrMapOvr>` 之后注入已实现（`src/gen-xml.ts:1987-1999`）；D-08/D-25 的 SC5「逐字节不变」有**逐字节黄金样本**钉死（`tests/animation-api.test.cjs:539` 起，5 个样本）；D-13/D-14/D-15 的扩展参数两处读取 + 四属性落层已实现且 68/68 断言绿；D-10/D-11/D-12 的方向面**物理退役**已落地（`registry.ts:580` 恒抛、`engine.ts:1171` 二次拦截、`DIRECTION_PRESET_MAP`/`deriveDirectionFromParams` 已删）；D-23 的 `emitBuildList` **确实**保持内部（唯一活调用方是 `tests/animation-engine.test.cjs:1030`，生产代码零调用）。

**真实的差距（3 项，必须进新计划）**：
1. **D-19 / D-21 的 `type` 语义未落地**（**这是本阶段最大的实质缺口**）。注册表 `src/animations/registry.ts:561-578` 仍把 `options.type` 当**断言**校验，不符即抛 `E-ANIM-103`；引擎 `src/animations/engine.ts:1101` 与写盘校验上下文 `src/gen-xml.ts:2146` 仍把 `config.type` 透传下去。实测：上游 `type:'in'` 落在 `entrance_spin_full_cw`（库内族 `attention`）上**当场抛错**，整个上游 `animations[]` 数组喂不进来 ⇒ 直接违反 ROADMAP Phase 4 概览行「上游动画契约可原样传入」。
2. **`extensions.effectOptions.direction` 是活着的写盘期读取路径**（不是死代码）。`src/gen-xml.ts:2097-2114` `readAnimationDirection` 把该键读出来并塞进 `resolveEffect(..., { direction })`（`:2148`）⇒ 注册表在 `registry.ts:580` 抛 `E-ANIM-104` ⇒ 该条目在 `resolveAnimationContextEffect` 的 `catch` 里变成 `null` ⇒ 整页 ctx 退化为 `{ pageNumber }` ⇒ R6/R7 变 `na`、并写一条 warning。实测证实：`{effect:'entrance_fade', extensions:{effectOptions:{direction:'right'}}}` 让 ctx.effects 从 1 掉到 0。
3. **D-24 的 ROADMAP SC1 措辞修订**已经被上游执行（commit `16462da2` 改了 `.planning/ROADMAP.md`）——**D-24 视为已完成**，新计划不要再改 SC1；但要改的是 **`PROJECT.md:164`**（「`type` 与家族一致」仍写着）。

**Primary recommendation:** 新计划按「**只补三处口径差，不重做 Phase 4 主体**」切分：① `type` 语义从「断言」改为「忽略」（注册表 + 引擎 + 写盘上下文三处同改，且**同步改 6 处现有测试断言**与 `scripts/assert-registry-contract.cjs` 的 `TYPE_MISMATCH` 期望）；② 拆掉 `readAnimationDirection` 这条方向读取路径；③ 补齐 D-17/D-22 的「`id` 被忽略 / `elId` 生效」的**上游整段透传**回归用例。

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|---------------|----------------|-----------|
| 上游 JSON 契约适配（`type`/`id`/`elId`/`duration`/`trigger` 归一） | **Library / API**（`src/animations/registry.ts` + `src/animations/engine.ts`） | 写盘层（`src/gen-xml.ts`） | `type` 的「采信与否」是**解析期**语义；注册表是唯一真相源（`presetClass` 即族）。写盘层只消费注册表结论，不自己判族 |
| 扩展参数读取与落层（`repeatCount`/`autoRev`/`accel`/`decel`） | **Library / Engine**（`src/animations/engine.ts`） | — | 已完成；读取在 `pickExtension`、校验在 `resolveExtendedBehavior`、写入在 `applyBehaviorAttributes` |
| `<p:timing>` 写盘注入 | **Library / Write path**（`src/gen-xml.ts` `renderSlideXml`） | 引擎（`buildPageAnimationTiming`） | `renderSlideXml` 是 write/writeFile/stream 的唯一汇合点（D-15 硬规则） |
| 静态校验上下文构建 | **Library / Validation**（`src/gen-xml.ts:2125` `resolveAnimationContextEffect`） | 注册表 | ctx 必须**独立于渲染结果**地从配置算出，否则 R6/R7 恒真 |
| 契约面守卫（注册表导出面 / 错误码） | **Toolchain**（`scripts/assert-registry-contract.cjs`） | — | 守卫里写死了 `TYPE_MISMATCH: 'E-ANIM-103'`，改语义必须同步改守卫，否则立刻红 |
| 公开类型双写 | **Library / Types**（`src/core-interfaces.ts` + `types/index.d.ts`） | — | D-16；双写断言在 `tests/animation-templates.test.cjs:454` |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | `^5.9`（`package.json` devDeps） | 全部 `src/` 源码 | 仓库既有栈；`npx tsc --noEmit -p tsconfig.json` 是既有闸门 |
| Node.js（plain 脚本，无测试框架） | 本机 `v24.22.1` | `tests/*.test.cjs` 全套 | `package.json:23` `"test": "node tests/run-all.cjs"`；仓库无 jest/vitest |
| `tests/load-animation-module.cjs` | 仓内 | 进程内加载 `src/*.ts`（typescript.transpileModule + `new Function`） | 所有动画套件的唯一加载方式；不依赖 `dist/`、不依赖 `npm run build` |
| jszip | `^3.10.1`（`package.json:48`） | 套件解包 `.pptx` 读 `slideN.xml` | `tests/animation-api.test.cjs:99` `require('jszip')` |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `scripts/gen-animation-templates.cjs` | 仓内 | 模板生成唯一真相源 + `--check` 逐字节幂等闸门 | **本阶段几乎不用**（不动模板体） |
| `scripts/compare-wps-corpus.cjs` | 仓内 | 104 页语料 ↔ 103 条模板逐键比对 | 模板体若被动则必须跑 |
| `scripts/assert-animation-templates.cjs` | 仓内 | 模板断言（--all） | 同上 |
| `scripts/assert-registry-contract.cjs` | 仓内 | **注册表导出面 + 错误码守卫** | **改 `type` 语义必跑**（见「差距 #1」） |
| `scripts/assert-publish-surface.cjs` | 仓内 | 发布面恰 `[dist, types]` | 收口时跑 |

**Installation:** 本阶段**不新增任何外部包**。所有工具已在本机可用（见「Environment Availability」）。

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|------------|-------------|-----|
| 效果名 → 模板查表 | 任何形式的「PPTist 名 → 库内键」映射表 | 直接用库内实例键（D-18，集合已相等） | 上游 `LEGACY_EFFECT_ALIASES`（`pptist-react/src/configs/animation.ts:336`）已在上游归一；库内再建一份就是两份真相 |
| 族（family）推导 | 按键名前缀推（`entrance_*` ⇒ `in`） | `presetClass` ⇒ `FAMILY_BY_CLASS`（`registry.ts:186-191`） | 8 条 `entrance_spin_*` 的 `presetClass` 是 `emph`；按前缀推会与模板本体矛盾（D-20） |
| `<p:bldLst>` 开关面 | 新增 `pptx.options.emitBuildList` / `config.emitBuildList` | 保持 `buildPageAnimationTiming` 第 4 参内部（D-23） | 段落级动画是 Out of Scope；暴露一个永远用不上的开关是负担 |
| OOXML 属性写入 | 字符串 replace 手改模板体 | `applyBehaviorAttributes` 的定点覆写 + `escapeTemplateValue` 转义 | 模板体是生成物，手改会被 `gen:animations:check` 逐字节闸门打回 |
| XML 断言 | 引 XML 解析器（xmldom 等） | 手搓正则 + `check()`/`checkTrue()` 三段式 | 仓内既有风格（`tests/animation-direction.test.cjs:16`「不引 XML 解析器」）；零新依赖 |


## Common Pitfalls

### Pitfall 1: 改 `type` 语义会静默打红 5 处测试 + 1 个守卫

**What goes wrong:** 只改 `registry.ts:561-578` 不改下游断言，`npm test` 直接红。

**Why it happens:** `type` 的 `E-ANIM-103`（TYPE_MISMATCH）语义被**硬编码在 6 个地方**：

| 位置 | 断言内容（逐字） |
|------|------|
| `tests/animation-params.test.cjs:230` | `'entrance_fade 请求成 out 抛 E-ANIM-103'` → `registry.resolveEffect('entrance_fade', { type: 'out' })` 期望 `['E-ANIM-103', '属于 "in"', '请求为 "out"']` |
| `tests/animation-params.test.cjs:234` | `'exit_fade 请求成 in 抛 E-ANIM-103'` |
| `tests/animation-params.test.cjs:239` | `'path_right 请求成 attention 抛 E-ANIM-103'` |
| `tests/animation-params.test.cjs:245` | `'entrance_spin_full_cw 的 type 是 attention（presetClass=emph）'` → `resolveEffect('entrance_spin_full_cw', { type: 'in' })` 期望 `['E-ANIM-103', '属于 "attention"', '请求为 "in"']` |
| `tests/animation-registry.test.cjs:278-282` | `'type 与效果家族不符时报 E-ANIM-103'` |
| `tests/animation-api.test.cjs:314-317` | `'type 与效果家族不符时抛错'`（走 `slide.addAnimation`） |
| `scripts/assert-registry-contract.cjs:78` | `TYPE_MISMATCH: 'E-ANIM-103',` + `:425-431` 断言 `resolveEffect(exit_fade, type="in")` 抛错并点名两个家族 |

**How to avoid:** 把这 6 个位置当作**同一个决策的 6 个镜像**一起改。规划时把「`type` 语义改造」单独作为一个计划（Wave 1），不要与其它改动混在一个 wave。

### Pitfall 2: `resolveAnimationContextEffect` 的 `catch` 会把「配置解析失败」变成「静默降级」

**What goes wrong:** 写盘期 R6/R7 变 `na`、多一条 warning，但**页面照写不误** —— 看起来「通过了」，实际这一页的模板对齐性**没有被校验**。

**Why it happens:** `src/gen-xml.ts:2125-2169` 的 `resolveAnimationContextEffect` 整体包在 `catch (_error) { return null; }` 里（`:2165-2167`）。任何解析抛错（未知效果名、`type` 不符、`direction` 被拒）都让该条目变成 `null`，进而让 `buildAnimationValidationContext`（`:2182-2206`）的 `unresolved > 0` 分支整页 ctx 退化为 `{ pageNumber }`。

**How to avoid:** 任何「让上游 JSON 能原样传进来」的改动，都必须**同时验证 ctx.effects 数量**（不只是「不抛错」）。见「差距 #1 / #2」给出的探针。

### Pitfall 3: 改 `type` 时忘了 `presetKey` 入口也有一个 type 校验

**What goes wrong:** 只改效果名入口的校验，`presetKey` 入口仍会在 `engine.ts:1231-1240` 抛「type 与 presetKey 的家族不符」。

**Why it happens:** `validateAnimationConfig` 的第 3 步（`engine.ts:1230-1240`）对 `resolved.source === 'presetKey'` 单独做了一次 type-vs-presetClass 比对，与注册表的 `resolveEffect` 是**两条独立路径**。

**How to avoid:** D-19/D-21 说「不采信上游 `type`」—— 但**库自己的 `type` 校验语义要单独决定**（见「Open Questions Q1」）。若决定「仍然校验、只是上游那条路不采信」，则需要一条「上游来源」与「库内来源」的区分机制。

### Pitfall 4: `src/bld/` 里的构建产物会被 grep 命中

**What goes wrong:** 搜 `emitBuildList` 时命中 `src/bld/animations/engine.d.ts:431`，误以为是对外公开面。

**Why it happens:** `src/bld` 是构建输出目录，**未被 git 跟踪**（`git ls-files src/bld` = 0 条；`.gitignore:10` 含 `src/bld`）。

**How to avoid:** 一切「对外暴露面」的判断只看 `src/*.ts`（未跟踪的 `src/bld` 不算发布面；发布面由 `scripts/assert-publish-surface.cjs` 钉死为 `[dist, types]`）。

---

## Architecture Patterns

### 现有数据流（写盘路径）

```
slide.addAnimation(elId, config)                     [src/slide.ts:316]
  ├─ assertAnimationTargetId(elId)                   [src/slide.ts:433]
  ├─ validateAnimationEntries(prospective, ...)      [src/slide.ts:408]
  │    └─ preparePageEffects(host, entries, api)     [src/animations/engine.ts]
  │         └─ resolveEffectConfig(config, api)      [engine.ts:1078]
  │              └─ resolveEffect(effect, { type: config.type, params })   ← 差距 #1 的透传点
  │         └─ validateAnimationConfig(...)          [engine.ts:1164]  ← presetKey 入口的第二条 type 校验
  │         └─ resolveExtendedBehavior(config, api)  [engine.ts:976]   ← PRM-03 已完成
  └─ splitAnimationEntries(elId, config)             [src/slide.ts:466]  ← D-02 已完成
       └─ this._animationEntries.push(...)

pptx.write() → makeXmlSlide(slide)                   [src/gen-xml.ts:2290]
  ├─ renderSlideXml(slide)                           [src/gen-xml.ts:1987]
  │    └─ buildSlideTimingXml(slide)                 [src/gen-xml.ts:1956]
  │         └─ buildPageAnimationTiming(host, entries, 'addAnimation')  [engine.ts:2234]
  │              ├─ preparePageEffects → renderEffectSegments → renderTimingEnvelope
  │              └─ bldPs = emitBuildList ? ... : []   [engine.ts:2248]  ← D-23：默认 false
  └─ 写盘闸门（默认开启，pptx.options.validateAnimations !== false）
       └─ buildAnimationValidationContext(slide)     [src/gen-xml.ts:2182]
            └─ resolveAnimationContextEffect(entry)  [src/gen-xml.ts:2125]
                 └─ resolveEffect(config.effect, { type: config.type, params, direction: readAnimationDirection(config) })
                                                  ↑ 差距 #2 的方向读取路径
```

### 推荐改动形态（D-19 / D-21 的落点）

**语义**：`config.type` 从「**断言**（不符即抛）」改为「**不采信**（读了也丢掉）」；族的唯一来源是 `presetClass`。

**改点清单（4 个文件 + 6 处测试 + 1 个守卫）**：

| # | 位置 | 现状（逐字） | 目标 |
|---|------|------|------|
| 1 | `src/animations/registry.ts:561-578` | `if (options.type !== undefined) { … if (options.type !== entry.type) { throw resolverError('resolveEffect', …, ERROR_CODES.TYPE_MISMATCH) } }` | **删掉这段 type 校验**（或整段删除 `options.type` 的处理），保留 `direction`（:580）与 `params`（:590）两段拒绝 |
| 2 | `src/animations/engine.ts:1100-1103` | `const resolved = resolveEffect(effect as string, { type: config.type, params: config.params, });` | 去掉 `type: config.type` 一行 |
| 3 | `src/gen-xml.ts:2145-2149` | `const resolved = resolveEffect(config.effect, { type: config.type, params: config.params, direction: readAnimationDirection(config), });` | 去掉 `type: config.type`；**并去掉 `direction: readAnimationDirection(config)`**（差距 #2） |
| 4 | `src/gen-xml.ts:2097-2114` | `function readAnimationDirection(config) { … const effectOptions = extensions.effectOptions … }` | **整函数删除**（连同 `:2148` 的调用点与 `AnimationDirection` 的 import） |
| 5 | `scripts/assert-registry-contract.cjs:78` + `:425-431` | `TYPE_MISMATCH: 'E-ANIM-103',` + 断言 `resolveEffect(exit_fade, type="in")` 抛错 | 同步改（错误码表删 `TYPE_MISMATCH` 还是保留码但不再抛，需规划决定 —— 见 Q1） |
| 6 | 6 处测试断言（见 Pitfall 1 表格） | 断言「type 不符 ⇒ 抛 E-ANIM-103」 | 翻面为「type 不符 ⇒ **不抛**，且族仍由 `presetClass` 决定」 |

**兼容性保护**：`type` **不落到 XML**（实测：`type:'in'` 与不给 `type` 产出的 XML **逐字节相同**，见「实测证据」节），所以拆除 `type` 校验**不会改变任何产物字节** —— 只解除抛错。这让改动风险面很小。

**Pattern: 「Registry Is The Single Source Of Truth」**
所有族 / 模板 / 时长结论都从注册表派生；调用方给的 `type` 只是**冗余信息**，不应成为第二份真相源。这与 `src/animations/index.ts:29-30` 的既有原则一致：「查找逻辑一律留在 `registry.ts`：库内部模块请直接 `import … from './registry'`，不要绕经这里，也不要在这里补一层索引或缓存 —— 那会让「谁说了算」变成两处。」

### Anti-Patterns to Avoid

- **在 `addAnimation` 里「清洗」上游 config（剥掉 `type`/`id`）**：会让「谁负责」的边界变模糊。既有模式是**读的时候不读**（`pickExtension` 只点名 4 个键，其余不读），不是「先清洗再传」。
- **给 `type` 不符加 warning**：D-21 明确「**不引入 warning** —— 上游分类对渲染没有影响，报警只会是噪音」。
- **改 `src/animations/MANIFEST.json` 或模板模块**：本阶段的差距全在**校验/透传层**，模板层零改动 ⇒ `gen:animations:check` 必然逐字节不变。
- **手改 `src/core-interfaces.ts` 与 `types/index.d.ts` 之一**：D-16 双写规则，`tests/animation-templates.test.cjs:454` 会红。


## 差距清单（2026-12-01 决策 ↔ 当前代码）

> 每条差距都附**本会话实读的逐字引用**与**实测输出**。

### 差距 #1 —— D-19 / D-21：上游 `type` 仍被采信并断言（**主缺口**）

**决策原文**（CONTEXT.md D-19）：「**`type` 字段不传**…库内族…**一律由 `effect` 查注册表得出**——注册表是唯一真相源，`presetClass` 即族。上游的 `type` 一律**不采信、不透传**。」
D-21：「上游这份分类是**冗余**的（可从 `effect` 推出），库内**不采信**、不校验、不透传。」

**现状逐字** —— `src/animations/registry.ts:561-578`：

```ts
  if (options.type !== undefined) {
    if (VALID_TYPES.indexOf(options.type) === -1) {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 的 type "${escapeForMessage(options.type)}" 不是合法的家族名。` +
          `可用 type：${VALID_TYPES.join('、')}。`,
        ERROR_CODES.INVALID_TYPE
      );
    }
    if (options.type !== entry.type) {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 属于 "${entry.type}"，却被请求为 "${options.type}"。` +
          `type 必须与效果家族一致（文档 §8 第②项；可用 type：${VALID_TYPES.join('、')}）。`,
        ERROR_CODES.TYPE_MISMATCH
      );
    }
  }
```

**透传点逐字** —— `src/animations/engine.ts:1100-1103`：

```ts
  const resolved = resolveEffect(effect as string, {
    type: config.type,
    params: config.params,
  });
```

```ts
// src/gen-xml.ts:2144-2149
    if (typeof config.effect === 'string' && config.effect.length > 0) {
      const resolved = resolveEffect(config.effect, {
        type: config.type,
        params: config.params,
        direction: readAnimationDirection(config),
      });
```

**实测（本会话跑，走真实 `src/pptxgen.ts` → `slide.addAnimation` 全链路）**：

```
A) upstream spin + type=in => THREW: ERROR: resolveEffect() error: [E-ANIM-103] 效果 "entrance_spin_full_cw" 属于 "attention"，却被请求为 "in"。type 必须与效果家族一致（文档 §8 第②项；可用 type：in、out、attention、path）。
```

**影响**：上游 `pptist-react` 的 `animations[]` 数组**原样传入会当场抛错**，直接违反 ROADMAP Phase 4 概览行（`.planning/ROADMAP.md:26` 逐字）：

> 「上游 `pptist-react` 的 103 个规范键与库内实例键一一对应，**上游动画契约可原样传入**」

**分歧面恰好 8 条**（本会话实测，按 `effects.{in,out,attention,path}` 合并后逐条比对）：
`entrance_spin_full_cw` / `entrance_spin_full_ccw` / `entrance_spin_quarter_cw` / `entrance_spin_quarter_ccw` / `entrance_spin_half_cw` / `entrance_spin_half_ccw` / `entrance_spin_two_turns_cw` / `entrance_spin_two_turns_ccw` —— 上游 `type='in'`，库内 `presetClass='emph'` ⇒ 库内族 `attention`。
第 9 条 `entrance_spinner` **不分歧**（上游 `in`，库内 `presetClass='entr'` ⇒ 族 `in`），与 D-20 的描述一致。

**D-20 的实证（库内 `presetClass` 逐字，来自 `src/animations/MANIFEST.json`）**：

| 实例键 | `presetClass` | `presetId` | 库内族 | 上游 `type` |
|---------|----------------|-----------|--------|------------|
| `entrance_spin_full_ccw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_full_cw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_half_ccw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_half_cw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_quarter_ccw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_quarter_cw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_two_turns_ccw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spin_two_turns_cw` | `"emph"` | `8` | `attention` | `in` |
| `entrance_spinner` | `"entr"` | `49` | `in` | `in`（**不分歧**） |

逐字引用（`src/animations/MANIFEST.json:210-216`）：

```json
      "key": "entrance_spin_full_ccw",
      "presetClass": "emph",
      "presetId": 8,
      "presetSubtype": 0,
      "slides": [
        95
      ],
```

（`src/animations/MANIFEST.json:1187-1193`）：

```json
      "key": "entrance_spinner",
      "presetClass": "entr",
      "presetId": 49,
      "presetSubtype": 0,
      "slides": [
        93
      ],
```

**族推导的真实落点（回答「Q2」）：**
- `src/animations/registry.ts:186-191` 有一份 `FAMILY_BY_CLASS`（`entr→in` / `emph→attention` / `exit→out` / `path→path`），在 `registry.ts:214-233` 的注册表构建循环里用它给每个条目打 `type`。
- `src/animations/registry.ts:210-232` 是注册表构建循环（**唯一**的族赋值点），逐字：

```ts
export const ANIMATION_REGISTRY: Record<string, EffectMapping> = Object.create(
  null
) as Record<string, EffectMapping>;

for (const className of Object.keys(TEMPLATE_TABLES)) {
  const table = TEMPLATE_TABLES[className];
  const type = FAMILY_BY_CLASS[className];
  for (const key of Object.keys(table)) {
    const template = table[key];
    ANIMATION_REGISTRY[key] = {
      effect: key,
      type,
      presetKeys: [key],
      presetClass: template.presetClass,
```
（`:216` 是 `const type = FAMILY_BY_CLASS[className];`，`:221` 是 `type,`。）

- 引擎侧另有一份**镜像** `TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE`（`src/animations/engine.ts:163-176`），注释自述「全仓唯一一份」但**物理上是两份**（`registry.ts:185` 的注释也写「全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致」）。
- `getEffectByPreset(presetClass, presetID)`（`registry.ts:502-536`）是**只读查询面**，返回 `presetKeys` / `isCombo` / `isPath`，**不返回族**。
- 真正被引擎用来推族的是 `familyOfEffect()`（`src/animations/engine.ts:667-677`），逐字：

```ts
function familyOfEffect(config: AnimationConfig, presetKey: string, api: string = 'genXmlAnimation'): AnimationFamily {
  const effect = config.effect;
  if (typeof effect === 'string' && effect.length > 0) {
    const entry = getRegistryEntry(effect);
    if (entry && entry.type) {
      return entry.type;
    }
  }
  const meta = templateMetaFor(presetKey, api);
  return PRESET_CLASS_TO_TYPE[meta.presetClass] || 'in';
}
```

  ⇒ **结论**：族恒等于 `presetClass`（经 `FAMILY_BY_CLASS` 换算），**不按前缀推** —— D-20 在当前代码里**已经成立**。唯一与 D-20 冲突的是那条**「`type` 必须与族一致」的断言**（差距 #1）。

  ⚠️ 补充发现：`familyOfEffect()` 的返回值目前**只喂给 `deriveFillForEffect(family, config.fill)`**（`engine.ts:1997-1998`），而 `deriveFillForEffect`（`engine.ts:342-350`）**只读 `explicit`，完全不用 `family`**（注释明说「D3-36 的口径：**不再按家族推导**」）。⇒ **族在渲染链路上目前是「算了但没用」**。这条对本阶段无影响，但说明拆掉 `type` 断言对产物**零影响**（与实测吻合）。


### 差距 #2 —— D-10 / D-11：`extensions.effectOptions.direction` 是**活着的**方向读取路径（不是死代码）

**决策原文**（D-11）：「`direction` 与 `params` 的**拒绝行为保持不变**（渲染前抛错并点名，绝不静默忽略、绝不落到 XML 上）。」

**现状逐字** —— `src/gen-xml.ts:2097-2114`：

```ts
/** 读一条配置里的方向键（顶层优先，其次 `extensions.effectOptions.direction`）。 */
function readAnimationDirection(config: AnimationConfig): AnimationDirection | undefined {
  const top = config.direction;
  if (typeof top === 'string') {
    return top.length > 0 ? top : undefined;
  }
  const extensions = config.extensions;
  if (extensions && typeof extensions === 'object') {
    const effectOptions = extensions.effectOptions as { direction?: AnimationDirection } | undefined;
    if (effectOptions && typeof effectOptions === 'object') {
      const nested = effectOptions.direction;
      if (typeof nested === 'string' && nested.length > 0) {
        return nested;
      }
    }
  }
  return undefined;
}
```

调用点 —— `src/gen-xml.ts:2144-2149`：

```ts
    if (typeof config.effect === 'string' && config.effect.length > 0) {
      const resolved = resolveEffect(config.effect, {
        type: config.type,
        params: config.params,
        direction: readAnimationDirection(config),
      });
```

**为什么它是「活的」**：它把方向键喂进 `resolveEffect`，而注册表在 `src/animations/registry.ts:580-588` **恒抛** `E-ANIM-104`：

```ts
  if (options.direction !== undefined) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受 ` +
        `direction="${escapeForMessage(options.direction)}"。要换方向请直接换带方向的键名` +
        `（例：entrance_fly_bottom / exit_zoom_out_right）；可用方向取值：${VALID_DIRECTIONS.join('、')}。`,
      ERROR_CODES.DIRECTION_REJECTED
    );
  }
```

**实测（本会话跑）**：

```
extensions.effectOptions.direction => NO THROW len 1366        ← 引擎层：pickExtension 只点名 4 个键，extensions 里的其它键不读 ⇒ 不抛
unknown extensions key           => NO THROW len 1366
id tolerated                     => NO THROW len 1366
elId in config                   => NO THROW len 1366

CTX with extensions.direction: {"pageNumber":1}               ← 写盘校验上下文：整页 ctx 退化
CTX clean:                      {"effects":[{"presetClass":"entr","presetID":"10","trigger":"click","segmentCount":1}],"pageNumber":1}
```

真实 slide 路径的实测（`buildAnimationValidationContext` + `validateSlideAnimations`）：

```
ok= true | rules: R1:pass R2:na R3:pass R4:pass R5:pass R6:na R7:na
warnings= ["动画静态校验：第 1 页有 1 条动画配置无法解析，已跳过 R6/R7 的模板库与段数对照（其它规则照常校验）。",
           "动画静态校验通过：第 1 页 7 条规则全绿（效果 1 个）"]
```

**结论**：`readAnimationDirection` **不是死代码**，而是**唯一一条会让「未知 `extensions` 键」破坏写盘期校验**的路径。它让「未识别的 `extensions` 字段被忽略、不报错」这条 **PRM-04 / SC4** 在**写盘期**变成「未识别的 `extensions.effectOptions.direction` 让整页 R6/R7 静默降级为 `na`」。

注：`tests/animation-extended.test.cjs:322-325` 已断言这条路径「被静默忽略，不改变输出」—— 但那条断言只覆盖**引擎层输出**，没覆盖**写盘期校验上下文**：

```js
checkTrue(
  'extensions.effectOptions.direction 已退役：被静默忽略，不改变输出',
  unknownExt.xml.indexOf('direction=') === -1 && unknownExt.xml === plainWipe.xml
);
```

⇒ **测试覆盖缺口**：需要一个「写盘期 ctx 仍能解析该条目」的断言。

### 差距 #3 —— D-24：ROADMAP SC1 措辞**已经被改掉**（决策已完成，无需再改）

**D-24 原文**：「**ROADMAP Phase 4 SC1 的措辞要改**为与 D3-33/D3-34 一致的口径…现行 SC1 写的「与 `<p:bldLst>` 一一对应」是 Phase 3 之前的旧口径（同一份 ROADMAP 的 Phase 3 SC3 已经是新口径，两阶段互相矛盾）。」

**现状逐字** —— `.planning/ROADMAP.md:123`：

> `  1. 开发者调用 `slide.addAnimation('card-a', {effect:'entrance_fade', trigger:'click'})` 后写盘，生成的 `slideX.xml` 里含完整 `<p:timing>`；同一页多次 `addAnimation` 的效果合并进同一棵 `<p:timing>`，页内 `cTn@id` 与 `grpId` 仍唯一；`<p:bldLst>` 缺省不输出，输出时与 `<p:bldP>` 双向覆盖（D3-33 / D3-34 口径）`

⇒ **已是 D-24 要求的措辞**。git 证据：`git show 16462da2 -- .planning/ROADMAP.md` 显示同一 commit 把旧行

> `  1. 开发者调用 `slide.addAnimation('card-a', {effect:'fadeIn', trigger:'click'})` 后写盘，…页内 `cTn@id` 与 `grpId` 仍唯一且与 `<p:bldLst>` 一一对应`

改成了当前文本（commit `16462da2`，`docs(04): refresh phase context for upstream contract caliber`，2026-12-01 14:50:42 +0800）。

**⇒ D-24 视为「已完成」。新计划不得再改 ROADMAP SC1。**

**但两阶段措辞是否仍矛盾？（回答「Q7」）**：**不矛盾**。Phase 3 SC3（`.planning/ROADMAP.md:87`）逐字：

> `  3. 同一页上多个效果拼接后，所有 `<p:cTn>` 的 `@id` 由同一个计数器分配、页内不重复；每个效果的 `grpId` 页内唯一（`grpId` 仍分配并写入内层 `<p:cTn>`），且 `<p:bldLst>` **默认不输出**（真实语料 104/104 页无 `bldLst`）—— 需要时由 config 显式开启，输出时 `<p:bldP>` 与该页 `grpId` 集合双向覆盖（每个 `grpId` 恰一条 `<p:bldP>`，每条 `<p:bldP>` 的 `grpId` 都在该页 `grpId` 集合内）（D3-33 / D3-34）`

Phase 4 SC1（`:123`）与之**口径一致**（缺省不输出 + 输出时双向覆盖）。⇒ D-24 说的「两阶段互相矛盾」是**修订前**的状态，现已消除。

**仍然过时的一处（在别处，不是 SC1）**：`.planning/PROJECT.md:164` 仍写：

> `| 参数面 | `duration` 必填（报错带该模板默认时长）/ `delay` / `type` 与家族一致 / `easing` 校验 / `params` 白名单 / `fill` 定点覆写 |`

其中「`type` 与家族一致」与 D-19/D-21 冲突，「`params` 白名单」与 D3-38 冲突（`params` 面**永久关闭**、白名单为空）。⇒ 新计划应把 PROJECT.md 这一行一并订正。

### 差距 #4 —— D-17 / D-22 / D-02：`.planning/PROJECT.md:191` 的上游契约段已订正，但**代码面**的 `type` 未跟进

**PROJECT.md 现状逐字**（`:191`）：

> 「**上游 JSON 契约**（**现行唯一权威：仓外 `E:\git\pptist-react`** …）：`slides[].animations[]`，每项含 `id`（动画自身 id，库内忽略）/ `elId`（元素 id，直接赋给库内 `options.id`）/ `effect`（**规范动画键**，与库内 103 条实例键一一对应）/ `type`（`in`｜`out`｜`attention`｜`path`，**库内不采信，族由 `presetClass` 决定**）/ `duration`（毫秒，按库内口径 = 整条链的总长）/ `trigger`（`click`｜`meantime`｜`auto`）。**上游已删除 `extensions` / `direction` / `params` / `easing` / `delay`**；…」

⇒ **文档已声明「库内不采信 `type`」，但代码仍在采信并断言**（差距 #1）。这正是本阶段要补的核心。

### 差距 #5 —— D-22 / D-02：`id` 被忽略 / `elId` 生效 —— **代码面已实现，但缺回归用例**

**`AnimationConfig` 的索引签名容忍 `id`**（逐字，`src/core-interfaces.ts:2263-2264`）：

```ts
  /** Tolerates the unknown keys a real payload carries (`id` / `groupId`, ...). */
  [key: string]: unknown;
```

`types/index.d.ts:3082-3083` 逐字一致：

```ts
    /** Tolerates the unknown keys a real payload carries (`id` / `groupId`, ...). */
    [key: string]: unknown;
```

**`elId` 覆盖已实现**（逐字，`src/slide.ts:466-475`）：

```ts
function splitAnimationEntries(elId: string, config: AnimationConfig | AnimationConfig[]): AnimationEntry[] {
  const list = Array.isArray(config) ? config : [config];
  const entries: AnimationEntry[] = [];
  for (const item of list) {
    const own = item && typeof item === 'object' ? (item as Record<string, unknown>).elId : undefined;
    const target = typeof own === 'string' && own.length > 0 ? own : elId;
    entries.push({ elId: target, config: item as AnimationConfig });
  }
  return entries;
}
```

**实测（本会话跑）**：

```
id tolerated   => NO THROW len 1366
elId in config => NO THROW len 1366
```

**现有断言已覆盖 D-02**（`tests/animation-api.test.cjs:361-375` 逐字）：

```js
  d2Slide.addAnimation('card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'exit_wipe_left', duration: 600, elId: 'card-b' },
  ]);
  check('数组配置拆成两条收集区条目', d2Slide._animationEntries.length, 2);
  check('没写 elId 的配置跟组里的 elId', d2Slide._animationEntries[0].elId, 'card-a');
  check('写了自己 elId 的配置用自己的 elId', d2Slide._animationEntries[1].elId, 'card-b');
```

⇒ **D-22 / D-02 的实现已在位**。缺的是「**上游整段 `animations[]` 原样传入**」的端到端回归用例（现有断言都是逐字段的，没有一条把上游 JSON 的 6 个字段整体喂进去）。

---

## 已实现且**无需重做**的部分（逐条对照 4 条需求 + 5 条 SC）

| SC / 需求 | 状态 | 证据 |
|-----------|------|------|
| **SC1** 写盘含完整 `<p:timing>`；多次 `addAnimation` 合并一棵；页内 `cTn@id`/`grpId` 唯一 | ✅ 已实现 | `src/gen-xml.ts:1956-1975` `buildSlideTimingXml`；`src/animations/engine.ts:2234-2266` `buildPageAnimationTiming`（`grpId` 按段递增 `engine.ts:2008`）；测试 `tests/animation-api.test.cjs` 全绿 |
| **SC1 的 `<p:bldLst>` 缺省不输出** | ✅ 已实现 | `src/animations/engine.ts:2248` `const bldPs = emitBuildList ? prepared.map(renderBuildParagraph) : [];`；`engine.ts:2187-2190` `if (!emitBuildList) { return body + TIMING_TAIL; }` |
| **D-23** `emitBuildList` 不对外暴露 | ✅ 已实现 | 唯一活调用方是测试：`tests/animation-engine.test.cjs:1030` `const bldEmit = engine.buildPageAnimationTiming(bldHost, bldEntries, 'addAnimation', true).xml;`；生产代码 `src/gen-xml.ts:1960` 与 `src/slide.ts:361` **都只传 3 个参数**；`pptx.options` 只有 `validateAnimations`（`src/pptxgen.ts:325`） |
| **SC2** 方向折进实例键名；`direction`/`params` 一律抛错 | ✅ 已实现 | `src/animations/registry.ts:580-588`（direction 恒抛 `E-ANIM-104`）、`:335-350`（`validateParams` 白名单为空，任何键抛 `E-ANIM-105`）、`src/animations/engine.ts:1171-1180`（二次拦截）；`tests/animation-direction.test.cjs` **44/44** 绿；`tests/animation-params.test.cjs` **158/158** 绿 |
| **SC3** `repeatCount`/`autoReverse`/`accelerate`/`decelerate` 落进行为树 | ✅ 已实现 | `src/animations/engine.ts:888-901` `pickExtension`、`:976-1027` `resolveExtendedBehavior`、`:573+` `applyBehaviorAttributes`；`tests/animation-extended.test.cjs` **68/68** 绿（含 `repeatCount="1000"` / `autoRev="1"` 落 `cBhvr` 层 / `decel="25000"`） |
| **SC4** 未识别 `extensions` 字段被忽略、不抛错、不影响动画 | ⚠️ **引擎层已实现；写盘期有缺口（差距 #2）** | `tests/animation-extended.test.cjs:316` `check('SC4：未识别 extensions 不改变一个字节的渲染结果', unknownExt.xml === plainWipe.xml, true);`；写盘期缺口见差距 #2 |
| **SC5** 未调用 `addAnimation` 的页 XML 逐字节不变 | ✅ 已实现 | `tests/animation-api.test.cjs:539` 起 5 份逐字节黄金样本（`empty` / `shapesText` / `image` / `chart` / `table`），断言在 `:609-617`；写盘层短路在 `src/gen-xml.ts:1958` `if (!entries || entries.length === 0) return '';` |
| **D-01** `addAnimation(elId, config): this` | ✅ 已实现 | `src/slide.ts:316` `public addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this {` |
| **D-04** `genXmlAnimation` 保留 + `@deprecated` | ✅ 已实现 | `src/slide.ts:342` `* @deprecated v4.0 - 用 `addAnimation()`：写盘时由库自动注入 `<p:timing>`。` |
| **D-05/D-06** 调用即验；`elId→spid` 推迟到写盘；写盘解析失败抛错 | ✅ 已实现 | `src/slide.ts:317-324`（校验用占位宿主）、`:433-440` `assertAnimationTargetId`、`:525-533` `stubSlideObjects`；测试 `tests/animation-api.test.cjs:336-347`（调用期不解析）、`:748+`（写盘期抛错） |
| **D-03** 跨调用的 `meantime`/`auto` 可挂到前一个效果 | ✅ 已实现 | 实测：`cross-call meantime => OK len 1987`（两条 entry，跨调用） |


## 上游契约核对（回答「Q6」）

### `PPTAnimation` 接口现状（`E:\git\pptist-react\src\types\slides.ts:695-720`，逐字）

```ts
export type AnimationType = 'in' | 'out' | 'attention' | 'path'
export type AnimationTrigger = 'click' | 'meantime' | 'auto'

/**
 * 元素动画
 * 
 * id: 动画id
 * 
 * elId: 元素ID
 * 
 * effect: 动画效果
 * 
 * type: 动画类型（入场、退场、强调）
 * 
 * duration: 动画持续时间
 * 
 * trigger: 动画触发方式(click - 单击时、meantime - 与上一动画同时、auto - 上一动画之后)
 */
export interface PPTAnimation {
  id: string
  elId: string
  effect: string
  type: AnimationType
  duration: number
  trigger: AnimationTrigger
}
```

**⇒ 回答「`extensions` 真的没了吗？`type` 还在吗？」**：
- `extensions` **已删除** ✅（接口里没有；`E:\git\pptist-react\doc\animation-example.json` 实测 `has extensions? false`）
- `direction` / `easing` / `delay` / `params` **都没有** ✅
- `type` **仍在** ✅（`type: AnimationType`，取值 `in|out|attention|path`）⇒ D-19/D-21 的「不采信」是**库内**的处置决定，不是上游的字段删除

### 103 个效果名的集合相等性（回答「Q6」）

**实测命令与输出**（本会话跑）：

```
upstream 103 lib 103
in lib not up: []
in up not lib: []
lib by presetClass: {"emph":22,"entr":56,"exit":24,"path":1}
up counts: {"in":64,"out":24,"attention":14,"path":1}
```

⇒ **D-18 的集合相等性成立**：上游 `effects.{in,out,attention,path}` 合并 = 103 条；`src/animations/MANIFEST.json` 的 `templates[].key` = 103 条；**双向差集均为空**。

⚠️ **但「分组计数」不等**：上游按 **UI 面板**分组（in 64 / out 24 / attention 14 / path 1），库内按 **presetClass** 分（entr 56 / emph 22 / exit 24 / path 1）。差 8 就是那 8 条 `entrance_spin_*`（上游归 `in` 面板、库内 `presetClass='emph'`）。**集合相等 ≠ 族相等** —— 这正是 D-19/D-21 要处理的点。

**上游清单文件结构**（`E:\git\pptist-react\doc\animation-names.json:1-10`，逐字；全文 837 行 / 20651 字节）：

```json
{
  "generatedFrom": "src/configs/animation.ts",
  "total": 103,
  "counts": {
    "in": 64,
    "out": 24,
    "attention": 14,
    "path": 1
  },
  "effects": {
    "in": [
      "entrance_appear",
```

**上游分组定义的实证**（`E:\git\pptist-react\src\configs\animation.ts:174-186`，逐字）：

```ts
  {
    type: 'in',
    name: '陀螺旋',
    children: [
      { name: '顺时针360°', value: 'entrance_spin_full_cw' },
      { name: '逆时针360°', value: 'entrance_spin_full_ccw' },
      { name: '顺时针90°', value: 'entrance_spin_quarter_cw' },
      { name: '逆时针90°', value: 'entrance_spin_quarter_ccw' },
      { name: '顺时针180°', value: 'entrance_spin_half_cw' },
      { name: '逆时针180°', value: 'entrance_spin_half_ccw' },
```

⇒ 上游的 `type: 'in'` 确实是**UI 面板归属**（`AnimationCategory.type`，见上游 `animation.ts:14-18` 的 `AnimationCategory` 接口），与 OOXML 家族无关。D-21 的判断成立。

**上游 `LEGACY_EFFECT_ALIASES` 位置**（`E:\git\pptist-react\src\configs\animation.ts:336` 逐字）：

```ts
export const LEGACY_EFFECT_ALIASES: Record<string, string> = {
  fadeIn: 'entrance_fade',
  fadeInUp: 'entrance_ascend',
  fadeInUpBig: 'entrance_ascend',
  fadeInDown: 'entrance_descend',
  fadeInDownBig: 'entrance_descend',
  fadeInLeft: 'entrance_fly_left',
  fadeInLeftBig: 'entrance_fly_left',
  fadeInRight: 'entrance_fly_right',
```

（另有 `:433` `export const resolveAnimationEffect = (effect: string): AnimationEffect | undefined => {` 与 `:437` `export const resolveAnimationClass = (effect: string): string => {` 承担上游归一。）

**上游 `getFormatedAnimations()` 与库内 D3-11 口径不冲突**（`E:\git\pptist-react\src\store\slidesStore.ts:329-357` 逐字选）：

```ts
      // Format animations into steps with autoNext flag (Vue parity: slides.ts formatedAnimations getter)
      // - Filter out animations whose elId no longer exists on the current slide
      // - 'click' or first in a group starts a new step
      // - 'meantime' merges into the prior step, replacing any existing entry with the same elId
      // - 'auto' marks the prior step autoNext=true, then starts a new step
      getFormatedAnimations() {
        const slide = get().getCurrentSlide()
        if (!slide?.animations) return []

        const elIds = slide.elements.map(el => el.id)
        const animations = slide.animations.filter(animation => elIds.includes(animation.elId))

        const formated: FormatedAnimation[] = []
        for (const animation of animations) {
          if (animation.trigger === 'click' || !formated.length) {
            formated.push({ animations: [animation], autoNext: false })
          } else if (animation.trigger === 'meantime') {
            const last = formated[formated.length - 1]
            last.animations = last.animations.filter(item => item.elId !== animation.elId)
            last.animations.push(animation)
            formated[formated.length - 1] = last
          } else {
```

⚠️ **注意**：上游把 `meantime` **合并进前一个 step 的 `animations` 数组**（并行），而库内 D3-11/D3-03 是「挂到**前一个效果**的中层 `childTnLst`」（嵌套）。**两者不是同一模型** —— 上游是「一个 step 里的多条并行动画」，库内是「B 嵌套在 A 里」。本阶段不要求对齐（CONTEXT.md 明确「两侧无冲突，无需改动」），但**这是上游 JSON 直接喂进库内时的一个语义落差**，值得在文档里写明（对应 CONTEXT.md「Specific Ideas」第 2、3 条已登记的「duration 语义分歧」同类项）。

**上游示例 JSON 的类型值**（`E:\git\pptist-react\doc\animation-example.json`，实测 3 条动画、**0 条族分歧**）：

```
animations in example: 3
mismatches: []
```

⇒ 上游示例里没有触发分歧的效果（无 `entrance_spin_*`）。**但真实数据里会有** —— 上游 UI 的「陀螺旋」面板（`animation.ts:174-186`）产出的 `type:'in'` 就是那 8 条。

---

## 当前实现状态总表（回答「Q8」）

| 需求 | 已实现且工作正常 | 旧口径下**现已错误** | 真正缺失 |
|------|------------------|------------------|---------|
| **GEN-03** | `slide.addAnimation` 链式返回（`slide.ts:316`）；写盘注入 `<p:timing>`（`gen-xml.ts:1956/1987`）；D-01/D-02/D-03/D-04/D-05/D-06/D-07/D-08/D-09 全部到位 | 无 | **上游整段 `animations[]` 原样传入**的端到端回归用例 |
| **PRM-02** | 方向面物理退役（`registry.ts:580` / `engine.ts:1171`）；`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 已删；`tests/animation-direction.test.cjs` 已改成拒绝套件（44/44） | `src/gen-xml.ts:2097-2114` `readAnimationDirection` **仍读** `extensions.effectOptions.direction` —— 与 D-11「绝不静默忽略」的语义冲突（写盘期变成静默降级） | 拆掉该读取路径 + 写盘期 ctx 断言 |
| **PRM-03** | 四个扩展参数两处读取（顶层优先）+ 四属性落层 + 越界报错；68/68 绿 | 无 | 无（可只补「顶层 vs `extensions.*` 等价」的显式回归，已在 `animation-extended.test.cjs:337`） |
| **PRM-04** | 引擎层忽略未知 `extensions` 键（`engine.ts:888-901` 注释 + 实现）；不抛错、不记 warning、不影响输出 | 写盘期 `readAnimationDirection` 让「未知 `extensions` 键」破坏 R6/R7 | 拆掉读取路径；补「写盘期 ctx 不降级」断言 |
| **（D-19/D-21，跨需求）** | 族恒等于 `presetClass`（`registry.ts:186-191/214-233` + `engine.ts:667-677`）✅ | `registry.ts:561-578` 仍断言 `type` 与族一致 ⇒ **上游 `type:'in'` 落在 8 条 `entrance_spin_*` 上当场抛错**；`engine.ts:1101` / `gen-xml.ts:2146` 仍透传 | 拆掉 `type` 断言 + 翻面 6 处测试 + 改守卫 |


## Validation Architecture

> `.planning/config.json` **没有** `workflow.nyquist_validation` 键 ⇒ 按「缺省即启用」处理，本节保留。

### Test Framework

| Property | Value |
|----------|-------|
| Framework | **无框架** —— plain Node 脚本（`node tests/<name>.test.cjs`），自搓 `check()`/`checkTrue()`/`expectThrow()` 三段式 |
| Config file | **none** —— `tests/run-all.cjs` 自己枚举 17 个文件 |
| 模块加载 | `tests/load-animation-module.cjs` 的 `loadTsModule()`（typescript `transpileModule` + `new Function`，跨模块 import 递归解析） |
| Quick run command | `node tests/animation-api.test.cjs` |
| Full suite command | `node tests/run-all.cjs` |

### 本会话实跑的基线（**全绿**）

```
node tests/run-all.cjs  →  17 files / 0 failed
```

逐文件基线（实测输出）：

| 测试文件 | 基线 | 备注 |
|---------|------|------|
| `animation-api.test.cjs` | **ALL ANIMATION API TESTS PASS** | 含 SC5 逐字节黄金样本（5 份） |
| `animation-direction.test.cjs` | **ALL PASS: 44/44 checks passed** | 退役面拒绝套件 |
| `animation-extended.test.cjs` | **PASS: 68/68** | PRM-03 / PRM-04 |
| `animation-params.test.cjs` | **ALL PASS: 158/158 checks passed** | 含 4 处 `type` 断言（**改语义必改**） |
| `animation-engine.test.cjs` | **143/143 checks passed** | 含 `emitBuildList` 活路径断言（`:1030-1035`） |
| `animation-registry.test.cjs` | **ALL PASS: 1998/1998 checks passed** | 含 `E-ANIM-103` 断言（**改语义必改**） |
| `animation-regression.test.cjs` | **ALL ANIMATION REGRESSION TESTS PASS (61 checks)** | 非空洞反例 |
| `animation-validation.test.cjs` | **合计 209 项检查，失败 0 项** | R1–R7 |
| `animation-templates.test.cjs` | **ALL TEMPLATE TESTS PASS** | 双写断言（`:454`） |
| `animation-seq-conditions.test.cjs` | **21/21 checks passed** | |
| `animation-exit-visibility.test.cjs` | **23/23 项断言通过** | |
| `animation-fill-polarity.test.cjs` | **58/58 项断言通过** | |
| `animation-exit.test.cjs` | **ALL ANIMATION EXIT TESTS PASS (26 checks)** | |
| `animation-combo-group.test.cjs` | **ALL COMBO-GROUP TESTS PASS (30 checks)** | |
| `animation-phase05-audit.test.cjs` | **合计 31 项检查，失败 0 项** | |
| `com-animation.test.cjs` | PASS（exit 0） | 真机 COM；需 PowerPoint，非 CI 门 |
| `custom-id.test.cjs` | PASS（exit 0） | v1.0 回归 |

**五道脚本闸门 + 类型检查基线（本会话全跑，全绿）**：

```
node scripts/gen-animation-templates.cjs --check  → OK: --check wrote nothing (SHA-256 content hashes unchanged)
node scripts/compare-wps-corpus.cjs --check     → OK (check only, nothing written) / pages=104 keys=103 bodies=103 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8
node scripts/assert-animation-templates.cjs --all → OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
node scripts/assert-registry-contract.cjs        → OK: registry contract guard passed (exports=7, tracked key=exit_fade)
node scripts/assert-publish-surface.cjs          → OK: publish surface is exactly [dist, types]
npx tsc --noEmit -p tsconfig.json                → exit 0（干净）
```

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| **GEN-03** | `slide.addAnimation` 写盘产出完整 `<p:timing>`；多调用合并一棵；页内 `cTn@id`/`grpId` 唯一 | unit + integration | `node tests/animation-api.test.cjs` | ✅ |
| **GEN-03**（新） | **上游 `animations[]` 整段原样传入不抛错** | integration | `node tests/animation-api.test.cjs`（**需新增用例**） | ❌ Wave 0 |
| **GEN-03**（新） | **上游 `type` 落在 8 条 `entrance_spin_*` 上不抛错、族仍 = `attention`** | unit | `node tests/animation-params.test.cjs` + `tests/animation-registry.test.cjs`（**需翻面**） | ❌ Wave 0 |
| **PRM-02** | 传 `direction` / 任何 `params` 键**渲染前抛错并点名** | unit | `node tests/animation-direction.test.cjs` | ✅（已绿） |
| **PRM-02**（新） | `extensions.effectOptions.direction` **不再**让写盘期 ctx 降级 | integration | `node tests/animation-extended.test.cjs` + `tests/animation-validation.test.cjs`（**需新增**） | ❌ Wave 0 |
| **PRM-03** | `repeatCount`/`autoRev`/`accel`/`decel` 落进行为树；顶层与 `extensions.*` 等价 | unit | `node tests/animation-extended.test.cjs` | ✅（68/68） |
| **PRM-04** | 未知 `extensions` 键静默忽略、不抛错、不影响输出 | unit + integration | `node tests/animation-extended.test.cjs`（**需补写盘期断言**） | ❌ Wave 0 |
| **SC5** | 未调 `addAnimation` 的页逐字节不变 | unit | `node tests/animation-api.test.cjs`（黄金样本） | ✅（已绿） |
| **D-23** | `emitBuildList` 不对外暴露 | unit | `node tests/animation-engine.test.cjs` + `node scripts/assert-registry-contract.cjs` | ✅（已绿） |

### Sampling Rate

- **Per task commit:** `node tests/animation-api.test.cjs && node tests/animation-params.test.cjs && node tests/animation-extended.test.cjs && node tests/animation-direction.test.cjs`
- **Per wave merge:** `node tests/run-all.cjs && node scripts/assert-registry-contract.cjs && npx tsc --noEmit -p tsconfig.json`
- **Phase gate:** `node tests/run-all.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json`（**沿用 Phase 3 已验证的复合命令，路径不需重新推导**）

### Wave 0 Gaps

- [ ] `tests/animation-api.test.cjs` —— 新增「上游 `animations[]` 整段原样传入」用例（6 字段全带：`id`/`elId`/`effect`/`type`/`duration`/`trigger`）
- [ ] `tests/animation-params.test.cjs` —— 翻面 4 处 `E-ANIM-103` 断言（改为「不抛 + 族由 `presetClass` 决定」）
- [ ] `tests/animation-registry.test.cjs` —— 翻面 1 处（`:278-282`）
- [ ] `tests/animation-api.test.cjs:314-317` —— 翻面 1 处（「type 与效果家族不符时抛错」）
- [ ] `tests/animation-extended.test.cjs` —— 新增「写盘期 ctx 不降级」断言（`buildAnimationValidationContext` 的 `effects.length` 必须仍为 1）
- [ ] `scripts/assert-registry-contract.cjs` —— 同步 `EXPECTED_ERROR_CODES` 与「家族不符」断言段
- Framework install: **不需要**（仓库已有 plain-node 套件与 `run-all.cjs`）

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | 全部测试 / 闸门 | ✓ | `v24.22.1` | — |
| TypeScript (`tsc`) | `npx tsc --noEmit` | ✓ | 5.9（devDep） | — |
| jszip | 套件解包 `.pptx` | ✓ | `^3.10.1` | — |
| `typescript`（运行时 API） | `tests/load-animation-module.cjs` | ✓ | 仓内 devDep | — |
| PowerPoint COM | `tests/com-animation.test.cjs --full` / `npm run test:com` | ⚠️ 需本机 Office 15 | — | 本阶段**不需要**（不涉行为树语义变更） |
| `E:\git\pptist-react`（仓外） | 上游契约核对 | ✓ | 存在（`doc/animation-names.json` 837 行 / 20651 字节） | — |

**Missing dependencies with no fallback:** 无。
**Missing dependencies with fallback:** PowerPoint COM（仅人工 UAT 需要，本阶段代码改动不触及行为树语义）。


## Open Questions (RESOLVED)

1. **库自己的 §type§ 校验语义怎么定？**（这是**唯一需要用户/规划者拍板**的语义点）[RESOLVED → 路线 A（用户决策 D-19 / D-21）：04-01 删掉 registry / engine / gen-xml 三处 type 面并翻面守卫断言，04-03 把两份公开类型镜像的注释改成「被容忍但不生效」；字段本身保留]
   - **What we know:** D-19/D-21 说「上游的 §type§ 一律不采信、不校验、不透传」；D3-18（Phase 3）说「config 的 §type§ 必须与解析出的效果家族一致，不一致报错」；§registry.ts:561-578§ 现按 D3-18 实现；§scripts/assert-registry-contract.cjs:78§ 把 §E-ANIM-103§ 写死为守卫契约。
   - **What's unclear:** D-19/D-21 与 D3-18 **直接冲突**。两条可能路线：
     - **路线 A（完全不看 §type§）**：删掉 §registry.ts:561-578§ 整段 + §engine.ts:1101§ + §gen-xml.ts:2146§ 的透传 + §engine.ts:1231-1240§ 的 presetKey 入口校验。§type§ 变成纯粹被容忍的未知键。**代价**：§E-ANIM-103§ / §E-ANIM-107§ 两个错误码与 6 处断言全部作废或改写；§AnimationConfig.type§ 字段与两份镜像类型的注释要改。
     - **路线 B（区分「上游来源」与「库内来源」）**：保留 §type§ 校验给库内调用方，但上游 JSON 那条路（§elId§+6 字段整体识别）先剥掉 §type§ 再进引擎。**代价**：需要一个「这是上游 payload」的判定信号（新增字段 or 新增入口），复杂度高；且 D-21「不引入 warning」暗示连提示都不做。
   - **Recommendation:** 走**路线 A**，但**保留 §type§ 字段在公开类型里**（标注为「被容忍但不影响族」），并**保留 §E-ANIM-103§/§E-ANIM-107§ 错误码定义**（避免守卫的 §EXPECTED_ERROR_CODES§ 结构被动）。规划时应把这条作为**明确的 Wave 1 任务 + 需要用户确认的 checkpoint**（它改的是公开 API 的错误语义）。
   - ⚠️ 我**没有**在 CONTEXT.md 里找到「库内 §type§ 校验是否也一并退役」的明确表述 —— CONTEXT.md 的 D-19 只说「上游的 §type§」。**这一点必须由 discuss-phase 或用户拍板**，不能由规划者自行推定。

2. **§AnimationConfig.type§ 字段本身要不要从公开类型里删掉？**[RESOLVED → 保留字段（路线 A 边界 (a)）：04-03 Task 1 保留两份镜像的 §type?: 'in' | 'out' | 'attention' | 'path';§ 声明与 §[key: string]: unknown;§ 索引签名，只改注释；删字段会让上游 TS 直接赋值由「容忍」变「编译错」]
   - **What we know:** §src/core-interfaces.ts:2230-2231§ 与 §types/index.d.ts:3049-3050§ 都声明了 §type?: 'in' | 'out' | 'attention' | 'path';§；§ResolveOptions.type§（§registry.ts:166§）与 §core-interfaces.ts:2187§ 也声明了。
   - **What's unclear:** D-19 说「§type§ 字段不传」，但**没说字段是否从类型里移除**。删掉会让上游 JSON（带 §type§）在 TS 编译期报错（虽然索引签名 §[key: string]: unknown§ 会容忍 —— **需实测确认 TS 行为**）。
   - **Recommendation:** **保留字段**（标注 §@deprecated§ / 「被容忍但不影响族」），避免破坏上游 TS 用户的直接赋值。

3. **§PROJECT.md:164§ 的「参数面」行要不要在本阶段一起订正？**[RESOLVED → 04-03 Task 2 订正该行：§type§ 改为「容忍但不生效」、§params§ 白名单旧口径改为「面永久关闭（D3-38）」]
   - **What we know:** 该行仍写「§type§ 与家族一致 / §params§ 白名单」，两处都已过时。
   - **What's unclear:** PROJECT.md 是否属 Phase 4 的可改范围（D-08 提到过「PROJECT.md 硬规则」）。
   - **Recommendation:** 收口计划里加一条「订正 PROJECT.md 的参数面行」，成本极低、无代码风险。

4. **上游 §meantime§ 的「并行 step」模型 vs 库内 D3-11 的「嵌套 childTnLst」模型，要不要在本阶段写文档说明？**[DEFERRED → 不在本阶段：CONTEXT.md 已判「两侧无冲突、无需改动」（只指渲染结果，不指数据结构）；文档说明作为**后续文档任务**处理，owner = Phase 5 规划者（05-powerpoint 的上游契约核对），target = Phase 5 文档小节。本阶段代码与文档均不改动该口径]
   - **What we know:** 上游 §getFormatedAnimations()§ 把 §meantime§ 合并进前一个 step 的 §animations§ 数组；库内 D3-11 是「挂到前一个效果的中层 §childTnLst§」（实测 §cross-call meantime => OK len 1987§）。CONTEXT.md 的「Specific Ideas」说「两侧无冲突，无需改动」。
   - **What's unclear:** 「无冲突」是指**渲染结果**不冲突，还是指**数据结构**一致。实测上二者不同构。
   - **Recommendation:** 计划里加一条「文档口径」任务（与 CONTEXT.md「Specific Ideas」第 2 条的 duration 语义分歧并列），**不改代码**。

5. **§demos/node/demo_animation_basic.js§ 的「基础效果」判定要不要在本阶段修？**[DEFERRED → 不在本阶段：属**文档/示例债**，不是 D-18…D-25 的硬要求；owner = 后续文档/示例债任务（Phase 5 或单开），target = 该单开任务（订正 §demos/node/README.md:104§ 的页数，或修脚本过滤器，二者取其一后同步 README）。本阶段不动 demo 脚本与 README]
   - **What we know:** CONTEXT.md 明确「删除范围只限文档，不删 demo 脚本…但 §demo_animation_basic.js§ 里「基础效果」的判定条件建立在旧 registry 的 §direction§/§directionEncoding§ 字段上，需随 Phase 3 的 registry 重写核对」。实测：该脚本的过滤器（§demo_animation_basic.js:45-51§）在当前 registry 下**返回全部 103 条**（因为 §directionEncoding§ 恒为 §'none'§、§direction§ 恒 undefined ⇒ §!entry.direction && entry.directionEncoding !== 'params'§ 恒真）⇒ 生成的 deck 是 103 页，而 §demos/node/README.md:104§ 仍写「(38 pages)」。
   - **What's unclear:** 该修 README 的页数，还是修脚本的过滤器（或两者）。
   - **Recommendation:** 属**文档/示例债**，可在本阶段收口（或单开）。**不是** D-18…D-25 的硬要求。

6. **上游 §duration§ 的单段/整链语义分歧要不要落成文档？**[DEFERRED → 不在本阶段：CONTEXT.md「Specific Ideas」与 Deferred Ideas 已登记「本阶段按库内口径（整链总长）处理、文档要写明这条差异」；落点留给**后续文档任务**，owner = Phase 5 规划者，target = §demos/node/README.md§ 的 duration 段（不塞进 §src/slide.ts§ 的 §addAnimation§ JSDoc —— 04-03 Task 2 的 JSDoc 改动是签名口径，不承接跨实现语义说明）。本阶段代码口径不变]
   - **What we know:** CONTEXT.md「Specific Ideas」第 2 条已登记：「上游 §duration§ 按库内口径解释 = 整条链的总长…本阶段不做特殊处理，但**文档要写明这条差异**」。
   - **What's unclear:** 该「文档」指哪里（§demos/node/README.md§？库内 README？JSDoc？）。
   - **Recommendation:** 计划里指定一个落点（建议 §src/slide.ts§ 的 §addAnimation§ JSDoc + §demos/node/README.md§），避免遗漏。

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 「上游整段 §animations[]§ 原样传入」是本阶段的**硬交付**（不只是「上游 §type§ 不采信」的副作用） | 差距 #1 / Summary | 若只要求「库内不抛」而不要求「上游数组可用」，则差距 #1 的优先级可降；但 ROADMAP:26 明写「上游动画契约可原样传入」 |
| A2 | 拆掉 §type§ 断言**不会改变任何产物字节** | 差距 #1「兼容性保护」 | 已实测（给/不给 §type§ 产出的 XML 逐字节相同，§contains presetClass attr? true§ / §contains type= attr? false§）；若规划者改动的路径不止 3 处，需重新验证 |
| A3 | §readAnimationDirection§ 的写盘期影响是**必须修**的（不是「无害的额外约束」） | 差距 #2 | 若判定为「保留现状」也说得通 —— 它确实会抛错、只是被 §catch§ 吞了；但这与 PRM-04「未识别字段被忽略，不报错」的措辞冲突 |
| A4 | ROADMAP SC1 的 D-24 修订**已完成**，新计划不必再改 | 差距 #3 | git 证据充分（commit §16462da2§）；若用户认为还需改措辞，则需再动 ROADMAP |
| A5 | Phase 3 的 D3-33/D3-34/D3-37/D3-38/D3-39 在代码里已全部落地 | 「已实现且无需重做」表 | 已逐条实读 + 测试全绿；STATE.md 显示 Phase 3「重规划完成，待执行」但 commit §641e9cee§ 标题是「complete phase execution」，若仍有未落地部分需在计划阶段复核 |
| A6 | 本阶段**不涉及**模板层改动 ⇒ 五道脚本闸门必然仍绿 | Standard Stack | 若规划者决定同时动模板（如为 §type§ 语义加占位符），则 §gen:animations:check§ 与 §compare-wps-corpus --check§ 需重跑并可能重基线 |

---

## Sources

### Primary（本会话实读，HIGH confidence）
- §E:/git/PptxGenJS/.planning/phases/04-api/04-CONTEXT.md§（全文 181 行）—— 锁定决策 D-01…D-25
- §E:/git/PptxGenJS/.planning/ROADMAP.md:118-132§（Phase 4 段）· §:80-108§（Phase 3 段）· §:25-27§（阶段清单）
- §E:/git/PptxGenJS/.planning/REQUIREMENTS.md:26,39-41,93-96§
- §E:/git/PptxGenJS/.planning/STATE.md§（全文 201 行）
- §E:/git/PptxGenJS/.planning/PROJECT.md:164,191,213§
- §E:/git/PptxGenJS/src/animations/registry.ts§（624 行，含 §:186-233§、§:335-350§、§:561-588§）
- §E:/git/PptxGenJS/src/animations/engine.ts§（2287 行，含 §:163-176§、§:667-677§、§:888-901§、§:976-1027§、§:1078-1115§、§:1164-1240§、§:2178-2266§）
- §E:/git/PptxGenJS/src/gen-xml.ts§（2701 行，含 §:1956-1999§、§:2097-2169§、§:2182-2206§、§:2290+§）
- §E:/git/PptxGenJS/src/slide.ts§（572 行，含 §:299-330§、§:332-373§、§:456-475§、§:492-533§）
- §E:/git/PptxGenJS/src/core-interfaces.ts:2184-2281§ 与 §E:/git/PptxGenJS/types/index.d.ts:3003-3100§
- §E:/git/PptxGenJS/src/animations/MANIFEST.json:1-40, 205-330, 1182-1202§
- §E:/git/PptxGenJS/src/animations/validate.ts:27-67, 196-206, 969-995, 1180-1195§
- §E:/git/PptxGenJS/src/pptxgen.ts:310-325§
- §E:/git/PptxGenJS/scripts/assert-registry-contract.cjs:58-80, 190-250, 361-430§
- §E:/git/PptxGenJS/tests/animation-api.test.cjs:296-334, 361-375, 533-632§
- §E:/git/PptxGenJS/tests/animation-direction.test.cjs:1-120§（全文）
- §E:/git/PptxGenJS/tests/animation-extended.test.cjs:280-350§
- §E:/git/PptxGenJS/tests/animation-params.test.cjs:227-250§
- §E:/git/PptxGenJS/tests/animation-templates.test.cjs:120-140, 438-465§
- §E:/git/PptxGenJS/tests/animation-engine.test.cjs:1017-1035§
- §E:/git/PptxGenJS/.planning/archive/phase-04-2026-11-18/04-03-PLAN.md:1-80§、§04-04-PLAN.md:1-80§（旧口径证据）
- §E:/git/PptxGenJS/.planning/phases/04-api/04-DISCUSSION-LOG.md:137, 161, 171, 180-190§
- §E:/git/PptxGenJS/demos/node/README.md:38-105§
- §E:/git/PptxGenJS/demos/node/demo_animation_basic.js:1-90§、§demo_animation_minimal.js:40-69§
- §E:/git/pptist-react/src/types/slides.ts:693-720§（§PPTAnimation§ 接口）
- §E:/git/pptist-react/doc/animation-names.json:1-40§（全文 837 行已 stat）
- §E:/git/pptist-react/src/configs/animation.ts:1-22, 174-186, 336-360, 433-440§
- §E:/git/pptist-react/src/store/slidesStore.ts:326-357§
- §E:/git/PptxGenJS/package.json:1-60§

### Secondary（本会话实测输出，HIGH confidence）
- §node tests/run-all.cjs§ → §17 files / 0 failed§
- 四个指定动画套件逐个实跑 → 全绿（见「基线」表）
- 五道脚本闸门 + §tsc --noEmit§ → 全绿
- 上游↔库内 103 键集合差集 → 双向空
- 上游↔库内族差集 → 恰好 8 条 §entrance_spin_*§
- 5 组运行时探针（type 透传 / extensions 方向 / ctx 降级 / presetKey 入口 / 跨调用 meantime）

### Tertiary（未使用）
- 无。本阶段全部结论来自仓内代码 + 仓外上游源码实读 + 本地执行；**没有依赖任何网络检索或训练记忆**。

---

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** —— 全部来自 §package.json§ 实读 + 本机执行验证（无版本猜测）
- Architecture: **HIGH** —— 全部调用链逐行实读 + 5 组运行时探针实证
- Pitfalls: **HIGH** —— 6 处 §type§ 断言 + 1 个守卫的硬编码位置全部定位到行号
- 决策差距: **HIGH** —— 3 项差距各有 git 证据 / 实测输出 / 逐字引用
- Open Questions: 1 项（§type§ 语义路线 A vs B）**必须由用户拍板**，其余 5 项有推荐但可由规划者定

**Research date:** 2026-12-01
**Valid until:** 2026-12-08（本仓库代码变动频繁；建议计划阶段重跑「基线」表的四道命令确认未漂移）








