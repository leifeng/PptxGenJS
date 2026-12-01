# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 - Context

**Gathered:** 2026-11-18
**Revised:** 2026-12-01（上游 `pptist-react` 契约已简化 + Phase 3 语料重建口径落地后重讨论；被修订的旧决策见「被修订决策索引」）
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段交付的是「开发者声明动画 → 库把动画写进最终 `.pptx`」这条直通道：

- 公开 API `slide.addAnimation(elementId, config)`，配置在页面上被收集；
- 写盘时把整页收集到的动画渲染成**一棵** `<p:timing>` 注入 `ppt/slides/slideN.xml`；
- 扩展参数（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`）落进行为树；
- 上游 `pptist-react` 的动画契约能**原样**喂进这个入口。

本阶段**不做**：音效 sound、页面切换 turningMode、完整运动路径家族、颜色/字体强调、文本段落级动画、表格/媒体元素动画、运行时可交互触发 trigger_shape（PROJECT.md Out of Scope）；也不做动画 `id` 的页内唯一性校验（见 Deferred Ideas）。

</domain>

<decisions>
## Implementation Decisions

### 与上游 `pptist-react` 的契约对接（本轮新增，2026-12-01）

- **D-18:** 上游效果名**就是**库内实例键，**一一对应，零映射**。实测：上游 `E:\git\pptist-react\doc\animation-names.json` 的 `effects.{in,out,attention,path}` 合并后 103 条，与 `src/animations/MANIFEST.json` 的 103 条实例键**集合完全相等**（`in lib not upstream: []` / `in upstream not lib: []`）。库内**不建** PPTist→实例键 的映射表，也不接受旧 PPTist 名（`fadeIn` / `zoomIn` 等）。上游自己有 `LEGACY_EFFECT_ALIASES`（`pptist-react/src/configs/animation.ts:336`）把旧名归一掉，那层归一在上游完成，库内不承担。— **Reversibility:** costly — 映射表若日后需要，得从上游那份 JSON 反向生成并常驻库内
- **D-19:** **`type` 字段不传**（上游的 `PPTAnimation.type` 与库内 `AnimationConfig.type` 对齐问题见 D-21）。库内族（`in`/`out`/`attention`/`path`）**一律由 `effect` 查注册表得出**——注册表是唯一真相源，`presetClass` 即族。上游的 `type` 一律不采信、不透传。— **Reversibility:** reversible — 只是少读一个可选字段
- **D-20:** **效果族由 `presetClass` 决定，不由键名前缀决定**。这解决了 9 条 `entrance_spin_*` 的归属冲突：上游把它们放在 `in[]`（入场面板），但库内 8 条的 `presetClass="emph"`、`entrance_spinner` 的 `presetClass="entr"`——真机语料（`specs/wps-office-animation/动画XML配置/README.md` 第 94-101 页）证实陀螺旋的 preset 三元组是 `8 / emph / 0`，即**真机产物就是 emph**。若按前缀推族，这 9 条会被推成 `in`，与模板本体的 `presetClass` 矛盾 ⇒ 撞 D3-18 的「type 与家族一致」校验，或产出与模板不符的 `presetClass`。**库内不接受「按前缀推族」这条路**。— **Reversibility:** costly — 改回前缀推族要同时改 9 条模板的 `presetClass` 或放宽 D3-18
- **D-21:** 上游 `PPTAnimation.type` 的值（`in`/`out`/`attention`/`path`）与库内 `presetClass` **语义不对齐**（上游按 UI 面板分组，库内按 OOXML 家族）。上游这 9 条 `entrance_spin_*` 归 `in`、库内归 `emph`，是唯一实证分歧点。上游这份分类是**冗余**的（可从 `effect` 推出），库内**不采信**、不校验、不透传。**不引入 warning** —— 上游分类对渲染没有影响，报警只会是噪音。— **Reversibility:** reversible
- **D-22:** 上游 `PPTAnimation.id`（动画自身 id，10 位随机串）**继续被忽略**：不落 XML、不做页内唯一性校验（既有 Deferred Ideas 保留）。上游 `elId` 是**关键** —— 它既是「动画挂在谁身上」的关联键，也是**写盘时解析成数字 `spid` 的唯一途径**（D3-02 / D-05：`elId → spid` 推迟到写盘，因为调用期元素可能还没上页面）。上游把 `elements[].id` **直接赋给**库内 `addText`/`addShape` 的 `options.id` 即可，不需要另建 id 映射。— **Reversibility:** reversible

### API 形态与配置收集

- **D-01:** 公开 API 定为 `slide.addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this`。返回 `this` 以保持与 `addShape` / `addText` 一致的链式风格；`config` 接受单条或数组（数组 = 同一元素上的效果序列，如 click + meantime）。
- **D-02:** 数组里的每条配置**可以带自己的 `elId`**：带了以它为准，不带则整组共用第一个参数的 `elId`。这样上游 JSON 的整段 `animations[]` 可以直接传进来跑。
- **D-03:** 本页所有 `addAnimation` 的配置按**调用顺序**汇总成一条效果序列，写盘时**一次**交给引擎（沿用 D3-08「引擎一次收全部效果」）。跨调用的 `meantime` / `auto` 可以挂到前一个效果上（不论是否在同一次调用里添加）——这是对 D3-11 的口径扩展：D3-11 里的「前一个效果」在 Phase 4 变成「本页上一个已声明的效果」。**Reversibility:** costly — 改回「单次调用内可依附」会连带改触发树规划与写盘时序测试。
- **D-04:** `slide.genXmlAnimation(elId, config)` **保留但标 `@deprecated`**。它不再独立渲染，而是把 `config` 加入同一份收集区，并返回**当前整页**的 `<p:timing>` XML 字符串（预览/调试用）。这样公开面上不会同时存在两棵 timing。
- **D-05:** 校验时机：**调用即验**（效果名 / type / 参数键值 / duration / delay / trigger / easing / fill），错得早；**`elId` → `spid` 的解析推迟到写盘**（元素可能还没被 `addShape` 出来）。
- **D-06:** 写盘时 `elId` 找不到元素 → 抛 `ERROR: addAnimation() error: …`（沿用 D3-03「解析失败一律抛错」与 D3-04 的错误前缀契约）。不静默丢动画。

### 写盘注入

- **D-07:** `<p:timing>` 在 `src/gen-xml.ts` 的 `makeXmlSlide()` 里拼，插在 `</p:clrMapOvr>` 之后（OOXML `CT_Slide` 子元素顺序：cSld → clrMapOvr → transition → timing → extLst）。
- **D-08:** 成功标准 5（未调用 `addAnimation` 的页 XML **逐字节不变**）靠「没有配置就一个字节都不拼」保证：不写空 `<p:timing>`、不引入多余空白。**该口径与 Phase 5 的写盘静态校验闸门并存且不冲突**：闸门对「无 `<p:timing>` 的页」判 `na`（缺省即不校验，不报警），因此「未调用 `addAnimation` 的页」既逐字节不变、也不会被闸门拦下。闸门默认开启，唯一开关是 `pptx.options.validateAnimations === false`。
- **D-09:** 收集到的配置存在 slide 实例上（私有字段 `_animationEntries`），`makeXmlSlide()` 从 slide 上读；`AnimationConfig` 的公开类型不变，`types/index.d.ts` 与 `src/core-interfaces.ts` 按 D-16 的双写规则同步。

### 方向落地（PRM-02）—— 本轮判定为「由实例键名兑现」

- **D-10:** **方向不再是一张配置面。** PRM-02 的两种写法在现行口径下均无实现面：写法 A（`fadeIn` + `right` → `fadeInLeft`）与写法 B（`fx*` 家族的 `params` 方向变量）依赖的 `direction` / `params` 面已被 D3-38 **物理退役**（`registry.ts:580` 恒抛错、`engine.ts:1171` 二次拦截、`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 已删除、`tests/animation-direction.test.cjs` 整份改成「拒绝套件」）。**方向已折进实例键名**（`entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`…），库内 103 条里约 50 条是方向变体。判定：**PRM-02 视为「已由实例键名兑现」**，方向是效果名的组成部分，不是可独立传入的字段。— **Reversibility:** costly — 要复活方向面须重新引入查表与冲突消解
- **D-11:** `direction` 与 `params` 的**拒绝行为保持不变**（渲染前抛错并点名，绝不静默忽略、绝不落到 XML 上）。这是上游契约不需要方向字段的直接前提。
- **D-12:** 上游契约已无方向字段（见 D-18），方向只能由**键名**判定：`entrance_fly_left` 即「自左侧飞入」。**不存在「未命中方向」的分支** —— 没有方向参数可传，就没有匹配失败。

### 扩展参数与 easing（PRM-03 / PRM-04）—— 本轮收窄

- **D-13:** 扩展参数两个位置都收：`config` **顶层优先**，其次 `config.extensions.*`。未知 `extensions` 字段**静默忽略**（不抛错、不记 warning、不影响动画本身）。
- **D-14:** OOXML 映射：`repeatCount` → 效果级 `<p:cTn repeatCount="N*1000">`（千分之一编码，N = 含首次的总播放次数）；`autoReverse` → 行为级 `<p:cBhvr>` 层 cTn 的 `autoRev="1"`；`accelerate` → `accel`；`decelerate` → `decel`。前两者落点不同是**语料事实**：`autoRev="1"` 22/22 在 `cBhvr` 层、效果级 0 次；`repeatCount` 管「这一段播几遍」故必须落在带 `presetID` 的效果级 cTn。
- **D-15:** `accelerate` / `decelerate` 接受布尔（`true` → `50000` 万分比 = 50%）或 0–1 数值（×100000）；越界报错。`repeatCount` 必须是 ≥ 1 的整数。
- **D-16:** `easing` **只接受数值型 `{ accel?, decel? }`**（D3-37），不再接受 CSS 字符串（`linear`/`easeIn`/`easeOut`/`easeInOut`/`swing` 一律抛错并点名）。不给 `easing` 时**不动模板自带的 `accel`/`decel`**（模板曲线是 PowerPoint 原生预设的一部分）。显式 `accelerate`/`decelerate` 优先于 `easing` 推导。
- **D-17:** **`extensions` 字段整体退役。** 上游 `pptist-react` 已删除 `extensions`（现行 `PPTAnimation` 只有 `id`/`elId`/`effect`/`type`/`duration`/`trigger` 六个字段），不需要 `extensions` 字段。库内的扩展参数面**退化为顶层四个字段**（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`），`config.extensions` 的读取路径**保留兼容但不再是上游路径**（上游 `repeatCount` 等本就是顶层）。上游曾有而库未落地的 6 个键（`repeatDuration` / `rewind` / `bounceEnd` / `restart` / `afterEffect` / `sound`）**不再有承接义务**。— **Reversibility:** reversible — 保留 `extensions` 读取路径即可回退

### `<p:bldLst>` 与成功标准口径（2026-12-01 修订）

- **D-23:** **`emitBuildList` 开关不对外暴露。** 引擎侧 `buildPageAnimationTiming(host, entries, api, emitBuildList)` 的第四个参数保持**内部**布尔（默认 `false`），`slide.addAnimation` 与 `pptx.options` 均**不提供**开关面。理由：段落构建表是**文字段落级动画**的能力，而本库不做段落级动画（PROJECT.md Out of Scope），暴露一个永远用不上的开关是负担。**Reversibility:** reversible — 引擎参数已就位，对外只差一个赋值
- **D-24:** **ROADMAP Phase 4 SC1 的措辞要改**为与 D3-33/D3-34 一致的口径：「`grpId` 页内唯一；`<p:bldLst>` **缺省不输出**，输出时与 `<p:bldP>` 双向覆盖」。现行 SC1 写的「与 `<p:bldLst>` 一一对应」是 Phase 3 之前的旧口径（同一份 ROADMAP 的 Phase 3 SC3 已经是新口径，两阶段互相矛盾）。SC1 的另一半（「页内 `cTn@id` 与 `grpId` 仍唯一」「同一页多次 `addAnimation` 合并进同一棵 `<p:timing>`」）**仍然成立**，是 Phase 4 的核心交付。
- **D-25:** SC5「未调用 `addAnimation` 的页 XML 逐字节不变」**成立且已与写盘闸门对齐**（见 D-08），无需改写措辞。

### Claude's Discretion

- 动画 `id` 字段：库内**不实现**页内唯一性校验（`spid` 由元素决定，与动画无关），`id` 被 `AnimationConfig` 的索引签名容忍后忽略 —— 见 Deferred Ideas。
- 错误文案沿用 D3-04 的 `ERROR: <api>() error: <原因>` 格式；`addAnimation` 用 `ERROR: addAnimation() error: …`。
- 新增公开方法的注释与 `types/index.d.ts` 声明按库内既有风格书写（中文 JSDoc + 英文类型注释）。
- D-20 的族推导落在注册表查询（`getEffectByPreset` / `presetClass`）还是引擎侧，**规划阶段按现有代码结构定**；本条只锁定「族恒等于 `presetClass`、不按前缀推」这条语义。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 需求与阶段范围
- `.planning/ROADMAP.md` §「Phase 4: 幻灯片动画 API、写盘注入与扩展参数」— 5 条成功标准（SC1–SC5）与 Requirement 映射。**注意 SC1 / SC2 措辞已过时**，见 D-24 / D-10
- `.planning/REQUIREMENTS.md` — GEN-03（L26）、PRM-02（L39）、PRM-03（L40）、PRM-04（L41）；追溯表 L93–96。**PRM-02 的措辞**（方向两法）已过时，见 D-10
- `.planning/PROJECT.md` — Core Value「配置进、XML 出」、v1.1 目标、Out of Scope、约束（`cTn@id` 页内唯一 / `grpId` 与 `bldLst` 双向覆盖 / `spTgt@spid` 匹配真实 `cNvPr` id）

### 上游契约（**现行唯一权威，仓外**）
- `E:\git\pptist-react\src\types\slides.ts` — `PPTAnimation` 接口（`id` / `elId` / `effect` / `type` / `duration` / `trigger`）与 `AnimationType` / `AnimationTrigger` 词表（**无 `extensions`、无 `direction`、无 `easing`、无 `delay`**）
- `E:\git\pptist-react\doc\animation-names.json` — **103 个规范动画键**（`effects.{in,out,attention,path}` + `entries` 带中文名/分组）；与库内 103 条实例键集合完全相等（D-18 的证据）
- `E:\git\pptist-react\doc\ANIMATION_CATALOG.md` — 目录总表与**命名规则**（方向 token 表：`bottom`/`left`/`right`/`top`/`down_left`/…）
- `E:\git\pptist-react\src\configs\animation.ts` — 上游效果目录定义（`ENTER_ANIMATIONS` 等）、`ANIMATION_DEFAULT_DURATION = 1000`、`LEGACY_EFFECT_ALIASES`（旧 PPTist 名归一表，在上游完成）
- `E:\git\pptist-react\src\store\slidesStore.ts` — `getFormatedAnimations()`：上游把 `meantime` 合并进前一个 step、`auto` 标记 `autoNext` 的规整逻辑（与库内 D3-11/D3-12 口径一致）

### 承袭决策（Phase 3）
- `.planning/phases/03-xml/03-CONTEXT.md` — D3-01…D3-39（API 形态、spid 规则、错误契约、编号分配、fill 推导、easing/params 退役、实例键单入口等）。**D3-33 / D3-34 / D3-37 / D3-38 / D3-39 是本阶段的口径前提**
- `.planning/phases/03-xml/03-PATTERNS.md` — 已固化的实现模式

### 权威语料（库内模板的唯一来源）
- `specs/wps-office-animation/动画XML配置/` — **104 个逐页 `<p:timing>` XML**（`slide001_…` ~ `slide104_…`），库内 103 条模板的唯一来源
- `specs/wps-office-animation/动画XML配置/README.md` — 逐页对照表（动画键 / WPS 名称 / Office 名称 / 方向 / preset 三元组 / 时长 / 延时）。**第 94-101 页的陀螺旋是 D-20 的证据**（真机 `8 / emph / 0`）
- `specs/wps-office-animation/KEY-MAPPING.md` — 103 键 ↔ 104 实例对照表（生成物，勿手改）
- `specs/wps-office-animation/WPS与Office动画映射说明.md` — 方向编码原理、15 类方向、11 类真方向
- `src/animations/MANIFEST.json` — **库容唯一真相源**（103 条：entr 56 / emph 22 / exit 24 / path 1）

### 代码入口
- `src/slide.ts:316` `addAnimation`（链式、调用即验、收集区 `_animationEntries`）/ `:347` `genXmlAnimation`（`@deprecated`）/ `:380` `getAnimationWarnings` / `:393` `validateAnimations`
- `src/gen-xml.ts:1945` `renderSlideAnimationTiming` / `:1960` `buildPageAnimationTiming` 调用点 / `:2014` 写盘闸门开关（默认开启）
- `src/animations/engine.ts:2234` `buildPageAnimationTiming(host, entries, api, emitBuildList)` / `:2181` `renderTimingEnvelope(segments, bldPs, emitBuildList)` / `:976` `resolveExtendedBehavior` / `:888` `pickExtension`（顶层优先 → `extensions.*`）
- `src/animations/registry.ts:580` `direction` 拒绝面 / `:331` `params` 拒绝面 / `getEffectByPreset`（`presetClass` 查询）
- `src/animations/trigger.ts:27` `NODE_TYPE_BY_TRIGGER` / `:102` 首效果 `afterEffect` 抛错
- `src/core-interfaces.ts:2219` 与 `types/index.d.ts` `AnimationConfig`（双写）
- `tests/animation-api.test.cjs` / `animation-direction.test.cjs`（退役面拒绝套件）/ `animation-extended.test.cjs`（D3-37 easing 拒绝）/ `animation-params.test.cjs` / `tests/run-all.cjs`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `buildPageAnimationTiming(host, entries, api, emitBuildList)` — 引擎的整页入口，已能一次收下**整页**条目并返回一棵完整 `<p:timing>`；`emitBuildList` 已就位（内部开关）。
- `renderTimingEnvelope(segments, bldPs, emitBuildList)` — 外壳拼装（head + segments + body close + bldP + tail）。
- `resolveTargetSpid(host, elId)` — 自定义 ID → 数字 `spid`，精确、大小写敏感，spid = 对象全页索引 + 2（与 `src/gen-xml.ts` 同源）。
- `resolveEffect(effect, { type, params, direction })` — 注册表查询；**`presetClass` 即族**（D-20 的落点）。
- `validateAnimationConfig` — 五项校验（duration → delay → type → easing → params）一次做完。
- `resolveExtendedBehavior` / `applyBehaviorAttributes` — 扩展参数的读取与落层（repeatCount → 效果级 cTn；accel/decel/autoRev → `<p:cBhvr>` 层 cTn）。

### Established Patterns
- 错误契约：`ERROR: <api>() error: <原因>`；注册表抛出的原因原样上抛，引擎只换前缀不改原因文本。
- 降级必须出声：`degraded` 条目在运行期推成 warning，经 `slide.getAnimationWarnings()` 取回，不静默丢弃。
- 退役面必须**主动拒绝**：`direction` / `params` / CSS 字符串 `easing` 一律在渲染前抛错并点名，绝不静默忽略。
- 模板占位符化：模板体只有九个占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`），任何新写入都要走同一套占位符回填，不得手改模板体。
- 公开类型双写：`src/core-interfaces.ts` 与 `types/index.d.ts` 同步，规则只守「动画名两处都在 + 两侧都没有 `addAnimation`」。
- 生成脚本是唯一真相源：`src/animations/*.ts` 由 `scripts/gen-animation-templates.cjs` 发射，`npm run gen:animations:check` 做逐字节幂等闸门。

### Integration Points
- `src/slide.ts` — `addAnimation()`（已实现，本阶段主要是契约面与口径对齐）。
- `src/gen-xml.ts:1945` `renderSlideAnimationTiming()` — 唯一写盘注入点。
- `src/animations/engine.ts` — 扩展参数落层 + 族推导（D-20）。
- `src/animations/registry.ts` — `presetClass` 查询即族推导的唯一真相源。
- `src/core-interfaces.ts` + `types/index.d.ts` — `AnimationConfig` 字段增减须双写。

</code_context>

<specifics>
## Specific Ideas

- **上游 JSON 的 `animations[]` 应当能原样传进 `addAnimation`**（除 `type` 不传外）：`id` 被索引签名容忍后忽略（D-22）、`elId` 生效、`effect` 直接就是实例键（D-18）、`duration` / `trigger` 原样。
- **上游 `duration` 按库内口径解释 = 整条链的总长**（D3-25 / D3-26）。上游默认 `1000`（`ANIMATION_DEFAULT_DURATION`）是单段直觉；多段模板（如 `entrance_bounce`，语料链长 1822）传 `duration: 1000` 时库会**缩放整条链**到 1000ms（逐段按比例、末段吸收舍入余量）。上游目前没有多段效果的实际用例，**风险低**，本阶段不做特殊处理，但**文档要写明这条差异**。
- **上游 `trigger` 词表与库内完全一致**（`click` / `meantime` / `auto`）：`meantime` = 与上一条同时、`auto` = 上一条结束后自动播。上游 `slidesStore.getFormatedAnimations()` 已把 `meantime` 合并进前一个 step，与库内 D3-11「依附前一个效果」的归属口径一致 ⇒ **两侧无冲突，无需改动**。
- **上游没有 `delay` 字段** ⇒ 上游发的动画 `delay` 恒为 0，库内不处理（默认 0 即可）。上游的 `auto` 触发在库内同样受 D3-12 约束（页内首个效果是 `auto` ⇒ 抛错说明缺少触发源）—— 上游 `getFormatedAnimations()` 里「首个效果无论什么 trigger 都开新 step」的逻辑与之不矛盾（上游只是不让它依附到不存在的效果上）。
- **上游 `elements[].id` 直接赋给库内 `options.id`**（D-22）⇒ 上游元素 id 就是库内自定义 ID，`elId` 无需转换。

</specifics>

<deferred>
## Deferred Ideas

- **动画 `id` 的页内唯一性校验**：库内动画身份由元素 `spid` + 序列位置决定，`id` 无渲染语义；本阶段忽略不校验（D-22）。若后续要支持按 `id` 定位/改写动画，再单开需求。
- **幅度类参数落到行为树数值**（`--ppt-slat` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` 等）：需要给模板加数值占位符，会触碰「逐字节可还原」不变量，留给模板演进。
- **fx 家族缺失方向变体的模板补充**：D-11 的第 3 档先用 warning 兜住，模板补充随后。
- **音效 `sound` / 页面切换 `turningMode` / 文本段落级动画 / 表格与媒体元素动画 / `trigger_shape`**：PROJECT.md 明确 Out of Scope，本阶段不做。
- **上游 `duration` 的单段/整链语义分歧**：本阶段按库内口径（整链总长）处理并写进文档；若上游将来接多段效果并需要单段语义，再单开需求（D-18 关联）。

</deferred>

## 过期文档清理（2026-12-01 决定）

以下文档**已在本轮讨论中确认为过期并删除**（真删除，非归档）：

| 文档 | 删除原因 |
|---|---|
| `在其他项目中使用本库（含动画）.md` | §3.2 教 `easing: string`（已改数值面）· §3.2 教 `presetKey: entr:12:0`（已退役）· §3.4 列 117 个旧 PPTist 名（已换 103 实例键）· §3.6 错误文案照抄旧值 · §8 实测记录写「117 个 / 168 presetKey」 |
| `animation-in-generated-json.md` | 上游已删除 `extensions` 整节、`effectOptions.direction`、`original*` —— 描述的是已不存在的契约 |
| `demos/node/README.md` 的动画段 | 「117 effects from registry.ts」已过时（现 103）· 仍在教 `fadeIn` / `zoomIn` / `fxBoxIn` / `pulse` / `tada` / `fadeInUp` / `bounceInLeft` / `backInDown` / `wipeUp` 等旧名 · 「121 pages」「38 registry effects」等基线过时 |

**删除范围只限文档，不删 demo 脚本**（`demos/node/demo_animation.js` / `demo_animation_basic.js` / `demo_animation_minimal.js` 保留；但 `demo_animation_basic.js` 里「基础效果」的判定条件建立在旧 registry 的 `direction`/`directionEncoding` 字段上，需随 Phase 3 的 registry 重写核对）。

---

*Phase: 4-幻灯片动画 API、写盘注入与扩展参数*
*Context gathered: 2026-11-18*
*Context revised: 2026-12-01（上游 pptist-react 契约简化 + Phase 3 语料重建口径落地后重讨论）*
