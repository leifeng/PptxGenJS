# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 - Context

**Gathered:** 2026-11-18
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段交付的是「开发者声明动画 → 库把动画写进最终 `.pptx`」这条直通道：

- 新增公开 API `slide.addAnimation(elementId, config)`，配置在页面上被收集；
- 写盘时把整页收集到的动画渲染成**一棵** `<p:timing>` 注入 `ppt/slides/slideN.xml`；
- 方向（文档 §5.2 的两种写法）在 OOXML 产物里真正生效；
- `repeatCount` / `autoReverse` / `accelerate` / `decelerate` 渲染进行为树属性；
- 未识别的 `extensions` 字段被忽略，不抛错。

本阶段**不做**：音效 sound、页面切换 turningMode、完整运动路径家族、颜色/字体强调、文本段落级动画、表格/媒体元素动画、运行时可交互触发 trigger_shape（PROJECT.md Out of Scope）；也不做动画 `id` 的页内唯一性校验（见 Deferred Ideas）。

</domain>

<decisions>
## Implementation Decisions

### API 形态与配置收集

- **D-01:** 公开 API 定为 `slide.addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this`。返回 `this` 以保持与 `addShape` / `addText` 一致的链式风格；`config` 接受单条或数组（数组 = 同一元素上的效果序列，如 click + meantime）。
- **D-02:** 数组里的每条配置**可以带自己的 `elId`**：带了以它为准，不带则整组共用第一个参数的 `elId`。这样上游 JSON 的整段 `animations[]` 可以直接传进来跑。
- **D-03:** 本页所有 `addAnimation` 的配置按**调用顺序**汇总成一条效果序列，写盘时**一次**交给引擎（沿用 D3-08「引擎一次收全部效果」）。跨调用的 `meantime` / `auto` 可以挂到前一个效果上（不论是否在同一次调用里添加）——这是对 D3-11 的口径扩展：D3-11 里的「前一个效果」在 Phase 4 变成「本页上一个已声明的效果」。**Reversibility:** costly — 改回「单次调用内可依附」会连带改触发树规划与写盘时序测试。
- **D-04:** `slide.genXmlAnimation(elId, config)` **保留但标 `@deprecated`**。它不再独立渲染，而是把 `config` 加入同一份收集区，并返回**当前整页**的 `<p:timing>` XML 字符串（预览/调试用）。这样公开面上不会同时存在两棵 timing。
- **D-05:** 校验时机：**调用即验**（效果名 / type / 参数键值 / duration / delay / trigger / easing / fill），错得早；**`elId` → `spid` 的解析推迟到写盘**（元素可能还没被 `addShape` 出来）。
- **D-06:** 写盘时 `elId` 找不到元素 → 抛 `ERROR: addAnimation() error: …`（沿用 D3-03「解析失败一律抛错」与 D3-04 的错误前缀契约）。不静默丢动画。

### 写盘注入

- **D-07:** `<p:timing>` 在 `src/gen-xml.ts` 的 `makeXmlSlide()` 里拼，插在 `</p:sld>` 之前；顺序 cSld → clrMapOvr → timing（OOXML 要求 timing 在 clrMapOvr 与 transition 之后）。
- **D-08:** 成功标准 5（未调用 `addAnimation` 的页 XML **逐字节不变**）靠「没有配置就一个字节都不拼」保证：不写空 `<p:timing>`、不引入多余空白。由回归测试拿改动前的产物做逐字节比对。
- **D-09:** 收集到的配置存在 slide 实例上（私有字段，如 `_animationEntries`），`makeXmlSlide()` 从 slide 上读；`AnimationConfig` 的公开类型不变，`types/index.d.ts` 与 `src/core-interfaces.ts` 按 D-16 的双写规则同步。

### 方向落地（PRM-02）

- **D-10:** 写法 A：新增 `config.direction`（顶层），并兼容 `config.extensions.effectOptions.direction`（顶层优先）。当前 `src/animations/engine.ts` **完全没有读过 `direction`**（`resolveEffect` 已支持 `opts.direction` + `DIRECTION_LANDINGS`），本阶段要把这条线接上：`fadeIn` + `right` → `fadeInLeft`（文档 §5.3 口径）。
- **D-11:** 写法 B（`fx*` 家族的 `params` 方向变量）按三档落地：
  1. **换模板** —— 样本里有对应方向变体的，改用那个 `presetKey`（例：`fxWipeIn` 的 down → `entr:22:4`、up → `entr:12:4`、right → `entr:29:0`；`entr:12:4` 与 `entr:29:0` 现成存在于模板库但目前没挂任何效果名）；
  2. **改几何** —— 仅 `fxMotionPathLine` 家族允许把 `--ppt-motion-x` / `--ppt-motion-y` 落到 motion 行为的目标偏移；
  3. **不落地 + 警告** —— 样本里没有对应方向变体的（如 `fxCheckerboardDown`、部分 `fxPeek` 方向），产出可用但记一条 warning，绝不静默（D-11 精神）。
- **D-12:** 幅度类参数（`--ppt-slat` / `--ppt-bar-1..3` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` / `--ppt-motion-distance` / `--ppt-motion-y`）本阶段**只校验不落地**（记 warning），不修改模板体 —— 改模板体会威胁 D3 的「逐字节可还原」不变量。

### 扩展参数与 easing（PRM-03 / PRM-04）

- **D-13:** 扩展参数两个位置都收：`config` **顶层优先**，其次 `config.extensions.*`（上游 JSON 的位置，见 `animation-in-generated-json.md` 的 `extensions` 表）。
- **D-14:** OOXML 映射：`repeatCount` → `<p:cTn repeatCount="N">`（N = 含首次的总播放次数）；`autoReverse` → `<p:cTn autoRev="1">`；`accelerate` → `<p:cTn accel="…">`；`decelerate` → `<p:cTn decel="…">`。四者都落在**最内层行为 par 的 `cTn`**（与 `__DUR__` / `__DELAY__` 同一层）——只有那一层有时长语义。
- **D-15:** `accelerate` / `decelerate` 接受布尔（`true` → `50000` 万分比 = 50%）或 0–1 数值（×100000）；越界报错。`repeatCount` 必须是 ≥ 1 的整数。
- **D-16:** `easing` 落到 OOXML 仅有的 `accel` / `decel`（**D3-15 的「写 inline style」在本阶段改写为「写 accel/decel」**——OOXML 没有 CSS inline style 概念）：`linear` → 不写；`easeIn` → `accel=50000`；`easeOut` → `decel=50000`；`easeInOut` → `accel=25000` + `decel=25000`；`swing` → `decel=30000`。
- **D-17:** 未识别的 `extensions` 字段**静默忽略**（PRM-04 / 成功标准 4）：不抛错、不记 warning、不影响动画本身。上游 JSON 的 `originalEffect` / `sound` / `originalTrigger` 等天然被容忍。

### Claude's Discretion

- 动画 `id` 字段：库内**不实现**页内唯一性校验（`spid` 由元素决定，与动画无关），`id` 被 `AnimationConfig` 的索引签名容忍后忽略 —— 见 Deferred Ideas。
- D-11 的具体「方向 → presetKey」映射表与新增模板键，在计划阶段按模板库实际形态逐条核对后定稿；本文只锁定「三档落地」的规则。
- 错误文案沿用 D3-04 的 `ERROR: <api>() error: <原因>` 格式；`addAnimation` 用 `ERROR: addAnimation() error: …`。
- 新增公开方法的注释与 `types/index.d.ts` 声明按库内既有风格书写（中文 JSDoc + 英文类型注释）。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 需求与阶段范围
- `.planning/ROADMAP.md` §「Phase 4: 幻灯片动画 API、写盘注入与扩展参数」— 5 条成功标准（SC1–SC5）与 Requirement 映射
- `.planning/REQUIREMENTS.md` — GEN-03（L26）、PRM-02（L39）、PRM-03（L40）、PRM-04（L41）；追溯表 L93–96
- `.planning/PROJECT.md` — Core Value「配置进、XML 出」、v1.1 目标、Out of Scope、约束（`cTn@id` 页内唯一 / `grpId` 与 `bldLst` 一一对应 / `spTgt@spid` 匹配真实 `cNvPr` id）

### 权威参数文档（仓外）
- `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` — §2.1 / §2.3 / §2.5（easing）/ §2.6（fill 默认）/ §2.7 / §5.2（方向两法）/ §5.3（方向落地）/ §6.1（专属参数与范围）/ §6.2（方向变量）/ §8（错误提示清单）
  - 与 `C:\Users\zcl\Desktop\动画格式说明.md` 逐行相同（仅前者多 2 行索引说明），引用章节号可互换

### 上游契约与样本
- `animation-in-generated-json.md` — `slides[].animations[]` 字段表与 `extensions` 结构（`repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `effectOptions.direction` / `original*` / `sound`）
- `动画示例.xml` — 82 条真实样本模板；方向变体的真实落位证据（wipe down=22/entr/4、wipe up=12/entr/4、wipe right=29/entr/0、blinds=3/entr/10、randombar=14/entr/10、checkerboard=5/entr/10）
- `xml拆解说明.md`、`demos/node/demo_animation.js` — 现状「jszip 二次注入」写法（Phase 4 要被库内注入取代）

### 承袭决策（Phase 3）
- `.planning/phases/03-xml/03-CONTEXT.md` — D3-01…D3-24（API 形态、spid 规则、错误契约、编号分配、fill 推导、easing/params 不进 timing、combo 展开等）
- `.planning/phases/03-xml/03-PATTERNS.md` — 已固化的实现模式

### 代码入口
- `src/slide.ts:291` `genXmlAnimation` / `:304` `getAnimationWarnings` — 现公开面
- `src/animations/engine.ts:1233` `buildAnimationTiming` / `:946` `prepareEffects` / `:609` `validateAnimationConfig` / `:533` `resolveEffectConfig` / `:398` `resolveTargetSpid` / `:285` `deriveFillForEffect` / `:178` `EASING_VALUES` / `:1195` `renderTimingEnvelope` / `:1210` `renderBuildParagraph`
- `src/animations/trigger.ts:27` `NODE_TYPE_BY_TRIGGER` / `:88` 首效果 `afterEffect` 抛错
- `src/animations/registry.ts:2052` `resolveEffect`（已支持 `opts.direction`）/ `:1559` `DIRECTION_LANDINGS` / `:1404` `D20_PARAMS_RULES` / `:1550` `DIRECTION_KEY_FORBIDDEN`
- `src/gen-xml.ts:1937` `makeXmlSlide` — 注入点
- `src/core-interfaces.ts:2162` 与 `types/index.d.ts:2982` `AnimationConfig`（双写）
- `tests/load-animation-module.cjs` — 进程内 `.ts` → JS 加载器（测试用）
- `tests/animation-*.test.cjs`、`tests/run-all.cjs` — 回归套件

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `buildAnimationTiming(host, elId, config)` — 引擎入口，已能一次收下**同一元素**的一组效果并返回一棵完整 `<p:timing>`；Phase 4 需要的是把它扩成「整页多元素一条序列」的入口，而不是重写它。
- `renderTimingEnvelope(segments, bldPs)` — 外壳拼装（head + segments + body close + bldP + tail），注入点只需给它拼好的 segments。
- `resolveTargetSpid(host, elId)` — 自定义 ID → 数字 `spid`，精确、大小写敏感，spid = 对象全��索引 + 2（与 `src/gen-xml.ts` 同源）。
- `resolveEffect(effect, { type, params, direction })` — 注册表已支持方向解析与 `DIRECTION_LANDINGS` 落地，Phase 4 只要把 `direction` 传进去。
- `DIRECTION_LANDINGS` / `D20_PARAMS_RULES` — 方向与参数规则的全部数据已在注册表里，不需要新建表。
- `validateAnimationConfig` — 五项校验（duration → delay → type → easing → params）一次做完，Phase 4 直接复用。

### Established Patterns
- 错误契约：`ERROR: <api>() error: <原因>`；注册表抛出的原因原样上抛，引擎只换前缀不改原因文本。
- 降级必须出声：`degraded` 条目在运行期推成 warning，经 `slide.getAnimationWarnings()` 取回，不静默丢弃（D3-21 / D-11）。
- 模板占位符化：模板体只有六个占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`），任何新写入都要走同一套占位符回填，不得手改模板体。
- 公开类型双写：`src/core-interfaces.ts` 与 `types/index.d.ts` 同步，规则只守「动画名两处都在 + 两侧都没有 `addAnimation`」。
- 生成脚本是唯一真相源：`src/animations/*.ts` 由 `scripts/gen-animation-templates.cjs` 发射，`npm run gen:animations:check` 做逐字节幂等闸门。

### Integration Points
- `src/slide.ts` — 新增 `addAnimation()`，与 `genXmlAnimation()` 共用同一份收集区。
- `src/gen-xml.ts:1937` `makeXmlSlide()` — 唯一需要改的写盘点（当前输出 cSld + clrMapOvr + `</p:sld>`）。
- `src/pptxgen.ts` — `makeXmlSlide()` 的唯一调用方，写盘路径不需要改（除非要做「写盘前统一渲染」的重活）。
- `src/animations/engine.ts` — 扩展成整页入口 + 渲染扩展属性（accel/decel/repeatCount/autoRev）。
- `src/animations/trigger.ts` — 触发树规划从「单次调用的配置数组」扩展到「整页序列」。
- `src/core-interfaces.ts` + `types/index.d.ts` — `AnimationConfig` 增加 `direction` 等字段并双写。

</code_context>

<specifics>
## Specific Ideas

- 用户 m00001 给的样例 JSON（`id` / `elId` / `effect` / `type` / `duration` / `trigger` / `delay` / `easing` / `fill` / `params`）应当能**原样**作为 `config` 传进 `addAnimation`：`id` 与 `elId` 被索引签名容忍（`elId` 在数组场景下按 D-02 生效），`params` 里的 `--ppt-wipe-*` 按 D-11 落到模板方向。
- 上游 `animation-in-generated-json.md` 里的整段 `animations[]`（含 `extensions`）应当能整段传进 `addAnimation`，按 D-02 / D-13 逐条落位。
- 成功标准 1 要求的「同页多次 `addAnimation` 合并进同一棵 timing，页内 `cTn@id` 与 `grpId` 唯一且与 `<p:bldLst>` 一一对应」——编号分配（D3-06）原本「不跨调用续接」，Phase 4 整页一次渲染时天然满足。

</specifics>

<deferred>
## Deferred Ideas

- **动画 `id` 的页内唯一性校验**（文档 §8 第④项）：库内动画身份由元素 `spid` + 序列位置决定，`id` 无渲染语义；本阶段忽略不校验。若后续要支持按 `id` 定位/改写动画，再单开需求。
- **幅度类参数落到行为树数值**（`--ppt-slat` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` 等）：需要给模板加数值占位符，会触碰「逐字节可还原」不变量，留给 Phase 5 之后的模板演进。
- **fx 家族缺失方向变体的模板补充**（`entr:12:4` / `entr:29:0` 已可用，其余方向要新派生）：D-11 的第 3 档先用 warning 兜住，模板补充随后。
- **音效 `sound` / 页面切换 `turningMode` / 文本段落级动画 / 表格与媒体元素动画 / `trigger_shape`**：PROJECT.md 明确 Out of Scope，本阶段不做。

</deferred>

## Phase 5 实测修订

> 本节由 Phase 5（05-06）回写：Phase 5 用真实 PowerPoint（COM 自动化）实测后，这里记录扩展参数在**播放器侧**的实测口径与新基线。历史决策（D-xx）原文保留不改写。

### 实测基线（2026-11-19，PowerPoint 15.0 COM）

- 完整 demo：**122 页 / 134 效果**（= 134 个行为节点 = COM `Slide.TimeLine.MainSequence` 效果条数）、triggerType **1:123、2:11、3:0**（1:click=123、2:with=11、3:after=0）。旧读数 **121 页 / 132 效果作废**（D-83）。
- 真实语料（05-03 入库的 42 页）：**42 页 / 42 行为节点 / 0 条 bldP**（没有 `<p:bldLst>`，即 0 条 bldLst 元素）；旧「82 行为 / 80 条 bldP」作废。
- **已由 Phase 5 COM 实测修订：新口径是** —— 扩展参数在播放器侧的口径见下表：基线 **122 页 / 134 效果 / triggerType 1:123、2:11、3:0**，真实语料 **42 页 / 42 行为节点 / 0 条 bldP**；旧 121/132 与「82 行为 / 80 条 bldP」作废。
- COM 打开生成 deck：harness errors = []、无 `file-rewritten`、运行后无残留 POWERPNT.EXE、临时目录已删除。

### 扩展参数的 COM 侧口径

| 参数 | XML 写法 | COM 读回 | 实测结论 |
| --- | --- | --- | --- |
| `repeatCount` | `repeatCount="N*1000"`（千分之一编码） | **N** | 机器化通过：`RepeatCount ∈ [1,1000]`，配置 N=1 时读回 1 |
| `autoReverse` | `autoRev="1"`（行为级 `<p:cBhvr>` 层 cTn） | 读不到 | COM 读不到行为级 `autoRev` ⇒ 机器不可验证，**留 UAT** |
| `accelerate` / `decelerate` | `accel` / `decel` 千分比 | **0–1 浮点**（XML ÷ 100000） | `zoomIn` / `backInDown` / `backOutUp` 等模板带 PowerPoint 原生曲线（实测 accel = 1 / 0.5）⇒ 这类页 `accelerateMachineVerifiable=false`，跳过机器比对；**加减速观感留 UAT** |
| `duration` | 毫秒 | 秒（÷1000） | 比对容差 ±0.05 s；「`duration` 不缩放整条链」是**已知缺陷**，Phase 5 未修复（D-90） |
| `delay` | 毫秒 | `TriggerDelayTime` 读回**恒为 0** | 不参与差异判定 |
| `direction`（写法 A / B） | 换效果名 / 换 presetKey | — | 落点由静态断言核对；**方向视觉一致性留 UAT** |

### 结论

- 扩展参数中**机器可判定**的部分（`repeatCount` 的 N 口径、时长换算与容差、`delay` 的 COM 侧恒 0）已在 `tests/com-animation.test.cjs` 的 full 用例中钉死。
- **观感类**（加减速节奏、方向视觉一致性、`autoRev` 倒放）与**第三方播放器**（WPS / Impress）机器判别不了，**留 UAT**。

---

*Phase: 4-幻灯片动画 API、写盘注入与扩展参数*
*Context gathered: 2026-11-18*
