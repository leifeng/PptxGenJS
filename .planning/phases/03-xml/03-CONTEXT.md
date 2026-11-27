# Phase 3: XML 拼接引擎与触发时序 - Context

**Gathered:** 2026-11-17
**Revised:** 2026-11-26（语料重建后重讨论：新增 D3-25 ~ D3-39；被修订的旧决策见「被修订决策索引」）
**Status:** Ready for planning（本轮修订后重新规划）

## Phase Boundary

Phase 3 交付「把动画配置拼成合法 `<p:timing>` 的引擎」：

1. **解析层** —— 元素自定义 ID → 数字 spid（与写盘同源编号）；效果名 / presetKey → 模板（复用 Phase 2 的注册表与查询函数）；
2. **拼装层** —— 单条或一组效果 → 一棵完整的 `<p:timing>` 树（tmRoot/mainSeq 骨架 + 三层 par；`<p:bldLst>` **默认不输出**，见 D3-33），含 `cTn@id` 分配、`grpId` 分配、触发时序嵌套、多段链按 `duration` 缩放（D3-25 / D3-28）；
3. **校验层** —— 目标可解析、效果名可解析、触发合法、参数合法（错误一律抛出并带可用名/建议值）。

为 Phase 4（`slide.addAnimation` 公开 API + 写盘注入）提供唯一拼装入口。

**本阶段不做**：不写盘（`<p:timing>` 不进 slide XML —— Phase 4 负责）；不提供公开 `slide.addAnimation`（D-16）；不写 inline style（easing 只落 `<p:cTn>` 的数值 `accel` / `decel`；`params` 面永久关闭 —— 见 D3-37 / D3-38）；不做 COM 实测（Phase 5）。

## Implementation Decisions

> 决策编号 `D3-xx` 与 Phase 2 的 `D-xx`（全局编号，D-01..D-23）区分开，避免引用歧义。

### API 形态与 spid 解析

- **D3-01:** 调用形态 = **Slide 方法 `slide.genXmlAnimation(elId, config)`**。与既有 `slide.addText/addShape/addImage/...` 风格一致，且能直接读到本页对象列表（spid 解析所需）。不采用自由函数形态（`genXmlAnimation(slide, elId, config)` / 自由函数 + ctx）。— **Reversibility:** costly ——
- **D3-02:** spid 编号 = **复用写盘同源编号**：`slide._slideObjects` 索引 + 2（`src/gen-xml.ts:488` / `:677` / `:835` 的 `String(idx + 2)`）。不另建 id→spid 映射表，不由写盘层回调注入编号。理由：两处编号必须恒等，否则 `<p:spTgt spid>` 会指错对象。— **Reversibility:** one-way ——
- **D3-03:** 目标解析失败**一律抛错**：找不到 / 歧义（同页多个对象带同一自定义 ID）/ 类型不支持（表格、媒体）三种都报错；不取第一个、不静默跳过。— **Reversibility:** reversible ——
- **D3-04:** 错误契约沿用 Phase 2：`ERROR: <api>() error: …` 前缀。不新建错误码体系、不抛裸 `Error`、不引入自定义 Error 子类。— **Reversibility:** reversible ——

### XML 形态与页面级合并

- **D3-05:** 返回**整段完整 `<p:timing>`**（含 tmRoot / mainSeq 骨架 + `<p:tnLst>` + `<p:bldLst>`），不返回效果片段，也不把 `<p:bldLst>` 拆成独立输出。— **Reversibility:** costly ——
- **D3-06:** id 分配在**每次调用内部**完成：`tmRoot = 1`、`mainSeq = 2` 固定占位，效果相关的 `cTn@id` 从 **3** 起顺序分配；`grpId` 从 **0** 起按效果顺序递增。计数器不跨调用续接（每次调用产出一棵自洽的树）。
- **D3-07:** `<p:bldLst>` **每效果一条** `<p:bldP spid="<目标 spid>" grpId="<该效果 grpId>" animBg="1"/>`，接在 `<p:tnLst>` 之后（GEN-05：grpId 页内唯一且与 `bldP` 一一对应）。
- **D3-08:** 分工 = **引擎一次收全部效果**（单个 config 对象或 `config[]`）返回一棵完整 timing；**Phase 4 只收集配置，写盘时一次调用**引擎。引擎不提供 append 构建器，也不同时提供两种入口 —— 页内 id / grpId 唯一性由引擎内部统一保证。— **Reversibility:** costly ——

### 触发时序结构

- **D3-09:** with / after 效果嵌进前一个效果的中层 `childTnLst` 时，**只保留模板的内层行为 par**（带 `presetID` / `presetClass` / `presetSubtype` / `nodeType` 的那层）。外层 `cond delay="indefinite"` 会另起一个点击组、中层 `cond delay="0"` 父级已提供，两层都丢弃。
- **D3-10:** meantime 与 auto **只靠 `nodeType` 区分**（`withEffect` / `afterEffect`），`stCondLst` 沿用模板的 `<p:cond delay="…"/>`，不自己发明 `evt` 引用条件。样本 82 个效果全是 `clickEffect`，无 with/after 先例；时序语义交给 PowerPoint 按 OOXML 惯例解释，Phase 5 COM 实测校准。— **Reversibility:** costly ——
- **D3-11:** 「前一个效果」= 配置数组里的前一个效果；其自身是 with / auto 时**向上找到最近的 click 组拥有者**，把内层 par 放进该 click 组中层 par 的 `childTnLst`（与该 click 效果的内层 par 平级）。链式情形下所有效果归到同一个 click 组，各自 `grpId` 递增。
- **D3-12:** 页内第一个效果是 `meantime` 时**按 click 渲染**（`animation-format.md` §2.3「同一页的第一条动画一定按主动触发处理」）；只有首个效果是 `afterEffect` 才报错，说明缺少触发源（TRG-03）。

### 参数与填充渲染

- **D3-13:** 内层行为节点的 `fill` **按 §2.6 推导**：`out` / `path` ⇒ `hold`，`in` / `attention` ⇒ `remove`；config 显式给 `fill` 时以 config 为准；**模板里的 `fill` 在渲染时被覆写**。依据 D-21 §8-⑨「退场与路径默认 hold」与 D-23。
  > ⚠️ **勘误（2026-11-18，debug 会话 `node-demo-animation-noop`）**：D3-13 把**仓外**规范 §2.6 的 **CSS `animation-fill-mode`** 语义（`in` / `attention` ⇒ `remove`，含义是动画结束后清掉动画类与内联样式）错搬到了 **OOXML `<p:cTn fill>`**（`ST_TLTimeFillState`：`hold` = 保留行为终态，`remove` = 丢弃终态，默认 `hold`）。两者在入场/强调上恰好相反 ⇒ 渲染时 `rewriteInnerFill` 把模板里与真实样本一致的 `fill="hold"` 覆写成 `remove`，真实 PowerPoint 里表现为「动画窗格有条目但点击不播放」。**正确映射：四个家族一律 `hold`**（真实 PowerPoint 样本入场 52/52 为 `hold`；模板×样本交叉制表 119/119 一致、0 冲突；注册表 117/117 `defaultFill='hold'`；OOXML 默认值即 `hold`）。不变式保留：config 显式 `fill` 仍优先、模板无 `fill` 属性时仍不注入、`out` / `path` 的既有取值不变。详见 `.planning/debug/resolved/node-demo-animation-noop.md`。
- **D3-14:** `delay` **只落最内层行为 par** 的 `<p:cond delay="…">`，中层 par 的 cond 固定 0。总延迟 = 配置值（不做 2×）。理由：with / after 只保留内层（见 D3-09），它们没有中层可用，规则统一才不必分叉。
- **D3-15:** `easing`（§2.5，CSS 取值）与 `params`（§2.7，CSS 变量 → 元素 inline style）**不进 `<p:timing>`**：`<p:timing>` 里没有对应结构（样本 0 处 easing）。Phase 3 只做校验（easing ∈ `linear/easeIn/easeOut/easeInOut/swing`；params 键 ⊆ §6 白名单、值为字符串）并原样透传，Phase 4 写盘时写 inline style。
- **D3-16:** `duration` **必填**（§2.1），缺失即报错；错误文案带上该模板的 `defaultDuration` 作建议值（如「duration 必填；fadeIn 默认可用 500ms」）。

### 承袭决策（由 Phase 2 已锁决策与文档口径推导，不重新讨论）

- **D3-17:** click 效果沿用模板的**三层 par 骨架**（D-01），引擎只替换占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`，清单见 D-09）并改写 `nodeType`，不重造骨架。
- **D3-18:** config 的 `type` 必须与解析出的效果家族一致（`in`⇒`entr` / `out`⇒`exit` / `attention`⇒`emph` / `path`⇒`path`），不一致报错。依据 D-21 §8-② + D-18 + 「不静默降级」。
- **D3-19:** combo 效果（`backIn*` / `backOut*`，D-13）按序输出**两段 par**，引擎必须支持多 presetKey 展开。
- **D3-20:** 效果名与 presetKey **双入口**（SC1）：效果名走 `resolveEffect`，presetKey 走 `getTemplateByPresetKey`（D-15）。
- **D3-21:** 降级信息（`degraded` / `warnings`，D-11）**不得静默丢弃**；但 D3-05 定的是「返回 XML 字符串」，两者需要一条通道 —— 通道形态留给规划阶段定（见「Specific Ideas」的开放点）。

### 规划阶段补充决策（`/gsd-plan-phase 3` 交互确认，2026-11-17）

> 这三条是 CONTEXT 原文标注「开放点（规划阶段定）」的收口结论，规划与实现阶段按此执行，不再重新讨论。

- **D3-22（警告通道 —— 收口 D3-21 的开放点）:** `slide.genXmlAnimation()` **仍返回 XML 字符串**（ROADMAP SC1 口径不变，不改成对象返回）；降级与警告信息**写入 slide 实例**，并由 slide 上的显式读取口（如 `slide.getAnimationWarnings()`）取出。理由：既满足「返回字符串」，又满足 D3-21「不得静默丢弃」；警告不藏在闭包里、调用方能主动读。— **Reversibility:** costly ——
- **D3-23（combo 效果的 grpId 归属 —— 收口开放点）:** combo 效果（`backIn*` / `backOut*`，D-13 / D3-19）展开成两段 par 时**共用同一个 grpId + 一条 `<p:bldP>`**。理由：符合 D3-07「每效果一条 bldP」与 GEN-05「grpId 页内唯一且与 bldP 一一对应」；整个 combo 作为一次构建步骤。— **Reversibility:** reversible ——
- **D3-24（自定义 ID 的取值与解析规则 —— 收口开放点）:** 解析**直接读 `slide._slideObjects[i].options.id`**（与写盘同源，写盘时该值落到 `<p:cNvPr @title>`），**精确匹配、大小写敏感**；spid = 该对象在 `slide._slideObjects` 中的**全局 idx + 2**（与 `src/gen-xml.ts:488` / `:677` / `:837` 的 `String(idx + 2)` 同源）。明确区分「**未设置自定义 ID**」（`options.id` 未设置 / `undefined`）与「**自定义 ID 为空字符串**」（`options.id === ''`）—— 后者视为无效 ID，报错而不是解析成命中。不解析 slide XML、不回退到 `objectName`。— **Reversibility:** reversible ——

### 语料重建后的修订决策（2026-11-26 重讨论，D3-25 ~ D3-39）

> 前提：模板库已由 **104 页 WPS/Office 真实语料完全重建**（`specs/wps-office-animation/动画XML配置/` 的 104 个 XML 是**唯一**来源），库容 **168 → 103** 条模板、效果名 **117 → 103** 个实例键。语料实测：104 页全部 `nodeType=clickEffect`、0 条 `<p:bldLst>`、0 个组合体（无 multi-presetID）、fill 479 处全 `hold`、缓动为数值 `accel`/`decel`、多段链仅 2 页（`entrance_bounce` / `emphasis_teeter`）、`defaultDuration` 直方图 `{700:81, 2000:9, 500:7, 1000:3, 580:1, 70:1, 1:1}`。下列决策在旧 D3 决策之上重做，冲突处以本节为准。

#### 时长语义与多段模板

- **D3-25:** `duration` = **整条链的总长**（不是「每一段都播这么久」）。引擎按语料里各段的原始时长比例缩放**每一段**（含 `<p:cond delay>` 的字面延时），使整条链渲染后的总长精确等于 config 的 `duration`。— **Reversibility:** costly —— 多段效果（`entrance_bounce` / `emphasis_teeter`）的节奏全部改变，Phase 4/5 的时长断言要按新口径重写；102/103 条单段模板行为不变。**修订 D-90**：Phase 5 记的「`duration` 不缩放整条链」是已知缺陷，本条即其修复口径。
- **D3-26:** `defaultDuration` 的语义同步改为**整条链的总长**：`entrance_bounce` = 1822（MANIFEST 旧记 580 = 首段）、`emphasis_teeter` = 560（旧记 70 = 首段）、`entrance_appear` = 1。生成器必须写「链长」而不是「首个非 `<p:set>` 行为节点的 `dur`」；D3-16 的错误建议值随之取链长。
- **D3-27:** 缩放所需的数据由**生成器逐段占位符化**固化进模板：第 n 段的时长 → `__DUR_n__`、第 n 段的字面延时 → `__DELAY_n__`（n 从 0 起）。引擎据此按比例缩放，**不需要运行时解析模板 XML**。`<p:set dur="1">` 的显隐节点**不参与缩放**（恒 1ms）。
- **D3-28:** 取整规则 = **逐段四舍五入 + 末段吸收误差**：总长精确等于用户给的 `duration`，任何一段都不因取整变成 0ms（下限 1ms）。理由：多段链共享一个总时长，各段独立取整会累积漂移；末段吸收保证「用户给多少就是多少」。

#### 退场隐藏时刻

- **D3-29:** 退场模板里把形状置 `hidden` 的 `<p:set dur="1">`，其延时由**引擎按链终点重算**，不再沿用语料字面值（语料里的 499 / 699 是「500ms / 700ms 链」的产物：499×5 条、699×19 条）。语料**不含** `__ENDDELAY__`（全语料 0 命中）⇒ `engine.ts:1530-1543` 与 `:1597-1609` 的 `__ENDDELAY__` + `maxLiteralDelay()` 机制在本库上是**死路径**，按 D3-31 替换。
- **D3-30:** 隐藏基准 = **效果自身起点（`delay`）+ 渲染后链长 - 1ms**。`delay=0` / `duration=500` ⇒ 499（与语料一致）；`delay=1000` / `duration=2000` ⇒ 2999。旧实现按 `maxLiteralDelay(template) + duration` 计，在多段链上会算错起点。
- **D3-31:** 引擎靠**生成器占位符化 `__HIDEDELAY__`** 认出隐藏时刻，不靠 XML 结构猜测。生成器改动：把退场模板中「`<p:set>` + `style.visibility` + `<p:to>hidden</p:to>`」的 `delay` 替换为 `__HIDEDELAY__`。**修订 D3-17 的占位符清单**：现为 `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`。
- **D3-32:** 占位符化范围**只限 hidden 的那一条**（当前退场 24/24 命中，含 `exit_zoom_out_center` 带 `additive="base"` 的那条，属性原样保留）。入场模板的 `visible` set（56 条，延时为 0）**不碰**；不按 `presetClass` 区分 —— 规则绑在「hidden 语义」上，不绑家族名。

#### `<p:bldLst>` 与 `grpId` 口径

- **D3-33:** **默认不输出 `<p:bldLst>` / `<p:bldP>`**（真实 PowerPoint 形状级动画 104/104 页没有 `bldLst`；Phase 5 实测的 42 页语料同样 0 条）。`grpId` **仍分配并写入内层 `<p:cTn>`**（覆盖模板自带的 `grpId="0"`，含 8 条由生成器补 `__GRPID__` 占位的模板），因此 `grpId` 页内唯一仍成立。需要 `bldLst` 时由 config 显式开启（开关归 Phase 4 暴露）。— **Reversibility:** costly —— 推翻 D3-07 与 D3-23，下游 Phase 4/5 的 bldLst 断言与 `tests/fixtures/com/` 期望产物需同步重写。
- **D3-34:** **SC3 登记为口径修订**：ROADMAP 的「每个效果的 `grpId` 页内唯一，且 `<p:bldLst>` 中有且仅有一个 `<p:bldP>` 与之对应」改为「`grpId` 页内唯一；`<p:bldLst>` **默认不输出**，输出时与 `bldP` 双向覆盖」。理由：改 ROADMAP 成功标准不在本次工具面内（`gsd-tools.cjs` 无改 SC 的 handler），故在本文件登记、下游按新口径写断言。**修订 D3-07 / GEN-05 的一一对应硬性要求**（与「Phase 5 实测修订」节的「`bldLst` 可缺省」一致）。
- **D3-35:** `grpId` **按效果段递增**（从 0 起，每个效果段一个，页内唯一），维持 D3-06 现状；不按点击组、不按目标形状归并。理由：语料全是单效果页（`grpId` 恒 0），无多效果先例可据；按段递增是 Phase 5 COM 实测记录的形态。

#### 参数面收窄后的处置

- **D3-36:** `fill` **保留覆写能力，但默认值改为 `hold`**：config 显式给 `fill` 时按 config（`rewriteInnerFill` 定点覆写保留）；**未给时不再按 §2.6 推导**，保留模板自带的 `fill="hold"`。§2.6 的「`in` / `attention` ⇒ `remove`」推导**作废**（那是 CSS `animation-fill-mode` 语义，已勘误过一轮；语料 479 处全 `hold`），四家族一律 `hold`。— **修订 D3-13**：其勘误结论（「四家族一律 hold」）保留，删掉推导与默认覆写。
- **D3-37:** `easing` **只接受数值型 `accel` / `decel`**（对应语料的 `accel="50000"` / `decel="50000"`，千分比编码），渲染成 `<p:cTn>` 上的同名数值属性；**不再接受 CSS 字符串**（`linear` / `easeIn` / `easeOut` / `easeInOut` / `swing`）。config 不给时不改模板自带的 `accel` / `decel`（语料仅 7 处，其余 96 条无缓动）。— **修订 D3-15**。
- **D3-38:** `params` 面**永久关闭**：config 出现任何 `params` 键一律抛错，错误文案写明「库内 103 条模板无参数面；效果参数已折进实例键名（如 `entrance_fade_from_bottom`）」。同时删除 `engine.ts` 里不可达的分支：`resolveDirectionKey`(:821)、`DIRECTION_IN_BODY_EFFECTS=['fxMotionPathLine']`(:988)、`applyDirectionPreset`(:1011)、`hasMotionParams`(:1115)、`rewriteMotionPath`(:1142)、`resolveEffectConfig` 的 `fxMotionPathLine` 改写分支(:1239-1243)。理由：`fxMotionPathLine` 已不在库内，`direction` / `params` 已被 `registry.resolveEffect` 拒绝 ⇒ 这些分支永远不可达。— **修订 D3-15 的「params 校验透传」**。
- **D3-39:** **只留实例键单入口**：对外只接受实例键（`entrance_fade` / `exit_zoom_out_bottom`）；三元组（`entr:10:0`）**降级为 registry 属性**（可查询、可在错误信息里展示），不再作为可传入的键 —— `resolveEffect('entr:10:0')` 报错并列出可用名。— **修订 D3-20**：效果名 == `presetKey` == 实例键，双入口塌缩成单入口。

#### 被修订决策索引

| 旧决策 | 现状 | 替代 |
|---|---|---|
| D3-07（每效果一条 `bldP`） | 作废 | D3-33 / D3-34 |
| D3-13（按 §2.6 推导 fill） | 推导作废，覆写能力保留 | D3-36 |
| D3-15（easing 走 CSS 字符串校验透传 / params 走白名单透传） | 作废 | D3-37 / D3-38 |
| D3-16（`defaultDuration` 作 error 建议值） | 语义改为链长 | D3-26 |
| D3-17（占位符清单 6 个） | 扩充 | D3-27 / D3-31 |
| D3-19 / D3-23（combo 两段 + 共享 grpId + 一条 bldP） | 悬空（语料 0 组合体；`backIn*` / `backOut*` 已退场） | D3-33 |
| D3-20（效果名 / presetKey 双入口） | 作废 | D3-39 |
| D-90（`duration` 不缩放整条链，Phase 5 已知缺陷） | 修复口径 | D3-25 / D3-28 |

#### 规划阶段必须一并处理的存量债

- `src/animations/engine.ts` 注释仍是旧口径（`:34` / `:36` 的 `__ENDDELAY__` 说明、`:42` 与 `:76-87` 的 combo、`:476` 的 `entr:1:0`、`:1563` 的「库内 168 条模板」），须随 D3-29 / D3-38 一并清理。
- `scripts/paths.cjs` 的 `SAMPLE_XML`(:19) / `assertSampleExists`(:54) / 导出(:82, :89) 仍指向未入库的 `动画示例.xml`，`tests/animation-templates.test.cjs:39` 与 `:538` 仍在读它 ⇒ 本阶段要么保留该文件并注明来源，要么改为读语料并删除这些引用。
- 仍持旧口径（117 / 168 / `fadeIn` / `entr:xx:xx` / combo / direction / params）的测试须在本阶段改写：`tests/animation-engine.test.cjs`、`animation-api`、`animation-params`、`animation-templates`（断言 168 与 `resolveEffect('fadeIn').presetKeys=['entr:10:0']`）、`animation-registry`（`EXPECTED_TOTAL=117`）、`animation-regression`（168=88/37/42/1）、`animation-direction`、`animation-fill-polarity`、`animation-exit`、`animation-exit-visibility`、`animation-combo-group`、`animation-extended`、`animation-seq-conditions`、`animation-validation`、`tests/fixtures/com/generate-fixture.cjs` + `expected.json`。现状：`node tests/run-all.cjs` = **17 个文件 16 失败 1 通过**（仅 `custom-id` 的 19 条全过）。

### Claude's Discretion


本次讨论没有留给 Claude 的自由裁量项；D3-17 ~ D3-21 是按 Phase 2 已锁决策与权威文档推导出的继承项，规划阶段可复核。

## Canonical References

**下游 agent 在规划与实现前 MUST 阅读下列文件。**

### 阶段目标与需求

- `.planning/ROADMAP.md` — "### Phase 3: XML 拼接引擎与触发时序" 的目标与成功标准 1–5（SC1–SC5 是本阶段的验收口径）
- `.planning/REQUIREMENTS.md` — GEN-01 / GEN-02 / GEN-04 / GEN-05 / TRG-01 / TRG-02 / TRG-03 / PRM-01 / TPL-06（Phase 3 全部 Pending）
- `.planning/PROJECT.md` — v1.1「库内动画支持」里程碑的目标与已交付记录

### Phase 2 继承物

- `.planning/phases/02-animation-template-library/02-CONTEXT.md` — Phase 2 的 D-01..D-23 决策全文（本阶段所有「承袭决策」的出处；尤其 D-01 三层骨架、D-03 产物断言、D-09 占位符清单、D-13 combo、D-15 三个查询函数、D-16 公开 API 归 Phase 4、D-18 唯一权威、D-21 §8 校验清单、D-23 默认时长与缓动）
- `.planning/phases/02-animation-template-library/02-RESEARCH.md` — 样本解析过程、模板构造与占位符化细节
- `.planning/phases/02-animation-template-library/02-PATTERNS.md` — 已确立的代码模式
- `.planning/phases/02-animation-template-library/02-VALIDATION.md` — Phase 2 的验证口径与断言位置
- `.planning/phases/02-animation-template-library/02-SECURITY.md` — 威胁与缓解（写盘相关约束在 Phase 4 仍适用）
- `.planning/phases/02-animation-template-library/02-VERIFICATION.md` — Phase 2 的验证结论**（历史口径：当时 168 条模板 / 117 名映射；语料重建后为 103 条模板 / 103 个实例键，见「语料重建后的修订决策」节）**

### 引擎要用的代码

- `src/animations/registry.ts` — 映射表 `ANIMATION_REGISTRY`（由四张模板表派生，103 条）与查询函数 `resolveEffect` / `getRegistryEntry` / `getTemplateByPresetKey` / `listEffects` / `getEffectByPreset` / `comboPresetKeys`，另有 `escapeTemplateValue` / `listParamsKeysForPresetKey`（D-15 / D3-39）
- `src/animations/index.ts` — 对外 barrel（实例键单入口从这里取，D3-39）
- `src/animations/entrance.ts`（56） / `src/animations/emphasis.ts`（22） / `src/animations/exit.ts`（24） / `src/animations/path.ts`（1） — **103 条模板字符串**与占位符集（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`，D3-27 / D3-31）
- `src/animations/MANIFEST.json` — 全库清单 v2（`key` / `presetClass` / `presetId` / `presetSubtype` / `slides[]` / `defaultDuration`（= 链长，D3-26） / `easing` / `hasFormula` / `hasGrpId` / `behaviour`；`counts` = total 103 / entr 56 / emph 22 / exit 24 / path 1 / slides 104 / source corpus）。**生成器独占，不得手改**
- `src/gen-xml.ts` — 写盘层：spid 编号口径（`String(idx + 2)`，:488 / :677 / :835）、自定义 ID 落 `<p:cNvPr @title>`（:489-492）；Phase 3 的 spid 解析必须与之同源（D3-02）
- `src/slide.ts` — 公开 slide API 的落点与风格（D3-01）
- `src/core-enums.ts` — `PRESET_CLASS` 等枚举（家族判定、D3-13 的 fill 推导依据）
- `src/gen-utils.ts` — `encodeXmlEntities` 等 XML 工具（拼装时属性值转义）
- `src/core-interfaces.ts` / `types/index.d.ts` — 公开类型；若新增类型须双写，且 D-16 边界内不得出现 `addAnimation`

### 样本与解析笔记

- `动画示例.xml` — PowerPoint 真实产物样本（**Phase 2 的旧抽取源**，已被语料取代；`tests/animation-templates.test.cjs:39` 与 `:538` 仍读它）。**注意：未被 git 跟踪**，仓内引用它在别的机器上可能缺失

### WPS/Office 真实语料（本阶段模板的唯一来源）

- `specs/wps-office-animation/动画XML配置/` — **104 个逐页 `<p:timing>` XML**（`slide001_…` ~ `slide104_…`），唯一模板来源；每页 1 个 `clickEffect`、0 条 `bldLst`
- `specs/wps-office-animation/动画XML配置/README.md` — 语料来源与抽取说明
- `specs/wps-office-animation/KEY-MAPPING.md` — 页码｜动画键｜三元组｜时长｜延时｜行为节点｜XML 对照表（`npm run corpus:map` 生成）
- `specs/wps-office-animation/WPS与Office动画映射说明.md` — 103 个唯一实例键 / 30 个效果组 / 方向折进键名 的原始说明
- `specs/wps-office-animation/WPS与Office动画参数总表.xlsx` — 参数总表（人工核对用）
- `scripts/gen-animation-templates.cjs` — 语料 → 四模块模板 + `MANIFEST.json` 的生成器（`--check` 是幂等闸门；D3-26 / D3-27 / D3-31 的改动落在这里）
- `scripts/compare-wps-corpus.cjs` — 语料 ↔ 规格文档 ↔ MANIFEST 三方自检（`npm run corpus:check`）
- `scripts/paths.cjs` — `SPECS_DIR` / `WPS_SPEC_DOC` / `WPS_CORPUS_DIR` / `EXPECTED_CORPUS_SLIDES = 104` / `listCorpusFiles()`
- `xml拆解说明.md` — 占位符化规则与约束检查清单
- `tests/load-animation-module.cjs` — 测试侧加载 TS 模块的方式
- `tests/animation-templates.test.cjs` / `tests/animation-registry.test.cjs` / `tests/animation-params.test.cjs` / `tests/animation-direction.test.cjs` / `tests/animation-exit.test.cjs` — 现有断言位置（Phase 3 新增断言沿用同一风格）
- `tests/run-all.cjs` — 测试汇总入口（`npm test`）

### 外部权威文档（仓外，唯一权威）

- `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` — 字段语义唯一权威（D-18）：§2.1 字段表、§2.3 首条动画按主动触发、§5.2 方向两法、§8 校验清单。**注意：§2.5 easing（CSS 取值）与 §2.6 fill 推导、§2.7 params 语义在本阶段已被 D3-36 / D3-37 / D3-38 取代**；该文档的映射说明副本已入库为 `specs/wps-office-animation/WPS与Office动画映射说明.md`
- `E:\test\ppt\analysis\传入参数说明文档\animation-examples.json` / `animation-examples.md` — 同目录配套示例

### 历史草稿（不得照实现）

- `.planning/codebase/ANIMATION-SPEC.md` — 2026-06-10 的旧草稿（`slide.addAnimation(target: number)`、`type: 'entrance'|'exit'|'emphasis'`、`trigger: afterPrevious|beforePrevious`），与 D-16 / D-21 及本次决策冲突，**仅作历史参考**
- `.planning/codebase/ARCHITECTURE.md` — 架构图（参考）

## Existing Code Insights

### Reusable Assets

- `resolveEffect` / `getTemplateByPresetKey` / `listEffects`（`src/animations/registry.ts`）—— 效果名解析、presetKey 直通、可用名列表三件事直接复用，Phase 3 不另建解析器（D3-20）
- 模板字符串 + 六种占位符（`src/animations/*.ts`）—— 拼装原料；`__DUR__` 落在行为节点（`p:anim` / `p:animEffect` / `p:animScale` / `p:animRot` / `p:animClr` / `p:animMotion`），`__DELAY__` 落在中层与内层的 `<p:cond delay="0">`
- `PRESET_CLASS`（`src/core-enums.ts`）—— 家族判定
- `encodeXmlEntities`（`src/gen-utils.ts`）/ `escapeTemplateValue`（`src/animations/registry.ts`）—— 拼装时属性值转义
- `src/gen-xml.ts` 的对象遍历与编号逻辑 —— spid 解析的同源参照（D3-02）

### Established Patterns

- 生成脚本 + `--check` 幂等闸门（D-02）：Phase 3 若产出静态资产，同样要有可重跑校验
- 「映射不到 → 报错并列出全部可用名」—— 效果名解析沿用同一契约
- `ERROR: <api>() error: …` 错误前缀（D3-04）
- 测试用 `.cjs` + `tests/load-animation-module.cjs` 加载 TS 模块，`tests/run-all.cjs` 汇总退出码
- XML 前缀统一 `p:`、不写内联 `xmlns`、属性顺序与实体写法与样本逐字一致

### Integration Points

- `src/slide.ts` 新增方法 → 引擎模块（建议落在 `src/animations/` 下）→ `src/animations/registry.ts`（解析）→ Phase 4 的 `src/gen-xml.ts`（把 `<p:timing>` 注入 slide XML）
- Phase 4 的 `slide.addAnimation` 只收集配置，写盘时**一次调用**引擎（D3-08）

## Specific Ideas

- 最小示例（SC1）：`genXmlAnimation('card-a', {effect:'entrance_fade', duration:500})` 返回一段 `<p:timing>` 字符串；传数组时按顺序拼接多效果（每个元素一个效果段，`grpId` 段内递增）
- 效果名只写实例键（`entrance_fade` / `exit_zoom_out_bottom`）；三元组（`entr:10:0`）作为 registry 属性可查、**不可传**（D3-39）
- **已收口（D3-22）**：**降级 / 警告信息的通道** —— D3-05 / D3-21 要求既返回字符串又不丢 `degraded` / `warnings`（D-11）
- **已收口**：**combo 效果的 grpId 归属** —— `backIn*` 展开成两段 par 时，是共用一个 grpId + 一条 `bldP`，还是两个 grpId + 两条 `bldP`（GEN-05 要求 grpId 页内唯一且与 `bldP` 一一对应）
- **已收口（D3-24）**：**自定义 ID 的取值规则** —— Phase 2 定了自定义 ID 走 `<p:cNvPr @title>`，Phase 3 解析时需确认同一规则，并区分「没有自定义 ID」与「空标题」

## Deferred Ideas

- 公开 API `slide.addAnimation(elId, opts)` 与写盘注入 —— **Phase 4**（D-16；GEN-03 / PRM-02 / PRM-03 / PRM-04 同属 Phase 4）
- ~~easing / params 的 inline style 落地~~ —— **作废**（D3-37 / D3-38：`params` 面永久关闭，easing 只落 `<p:cTn>` 数值属性，无 inline style 落地项）
- with / after 语义、fill 覆写后的实际表现的 **COM 实测** —— **Phase 5**（D-08 / D-11 的验证出口）。**注：87 条推导模板已不存在**（推导流程已删除，库内 103 条全部来自语料）
- Phase 2 遗留 review 项：`src/core-enums.ts` 被整文件改写行尾（WR-01；仓内 EOL 混用且无 `.gitattributes`）—— 属里程碑级 EOL 决策，不由本阶段处理
- ~~模板本体 fill 与 §2.6 推导不一致~~ —— **作废**（语料重建后退场 24 条模板全部 `fill="hold"`，与 D3-36 一致，无冲突）
- ~~方向语义两套并存~~ —— **作废**（方向已折进实例键名，`DIRECTION_PRESET_MAP` 为空表，D3-38 / D3-39）

## Phase 5 实测修订

> 本节由 Phase 5（05-06）回写：Phase 5 用真实 PowerPoint（COM 自动化）实测后，这里记录**被实测推翻的旧口径**与新口径。历史决策（D3-xx）原文保留不改写，被推翻处以「已由 Phase 5 COM 实测修订：新口径是……」标注。

### 实测基线（2026-11-19，PowerPoint 15.0 COM）

- 完整 demo（`demos/node/demo_animation.js` 产物）：**122 页 / 134 效果**（即 134 个行为节点，与 COM `Slide.TimeLine.MainSequence` 的效果条数同口径，D-26）、triggerType 分布 **1:123、2:11、3:0**（1:click=123、2:with=11、3:after=0）。旧读数 **121 页 / 132 效果作废**（D-83）。
- 真实语料（05-03 入库的 42 页）：**42 页 / 42 行为节点 / 0 条 bldP**（页面没有 `<p:bldLst>`，即 0 条 bldLst 元素）—— 真实 PowerPoint 导出的形状级动画**不带** `<p:bldLst>`。旧口径「82 行为 / 80 条 bldP」**作废**。

### 规则修订：`grpId` ↔ `bldLst`

- 旧口径（D3-07 / GEN-05）：「`<p:bldLst>` 每效果一条 `<p:bldP>`，`grpId` 页内唯一且与 `bldP` 一一对应」。
- **已由 Phase 5 COM 实测修订：新口径是** —— `grpId` 在页内唯一；**`<p:bldLst>` 可缺省**（形状级动画无 `<p:bldLst>` 时不校验一一对应），有 `<p:bldLst>` 时与 `<p:bldP>` **双向覆盖**（每个 `grpId` 有对应 `bldP`、每条 `bldP` 有对应 `grpId`）。
- 依据：真实语料 42 页里 0 条 `<p:bldP>`，说明「一一对应」不是 PowerPoint 的硬性要求；COM 实测打开生成的 deck 无修复提示、无 `file-rewritten`（`tests/com-animation.test.cjs` 的 full 用例）。

### 时长与属性口径

- 时长：XML 写毫秒，COM 读回为**秒**（÷1000），比对容差 **±0.05 s**（`tests/com-animation.test.cjs` 的 `nearMs`）。
- `TriggerDelayTime`：COM 侧读回**恒为 0**，不参与差异判定。
- `RepeatCount`：XML 写 `N*1000`（千分之一编码），COM 读回为 **N**。
- `Accelerate` / `Decelerate`：XML 为千分比（D3-37 的编码口径：0–100000 的整数，100000 = 100%），COM 读回为 0–1 浮点（除以 100000 即得 0–1 浮点；该编码按 0–100000 计，不按千分之一计）。
- `AutoReverse`：COM 读不到行为级 `autoRev`（属性写在 `<p:cBhvr>` 层 cTn），观感留人工 UAT。

### 仍留 UAT / 已知缺陷

- 「`duration` 不缩放整条链」是**已知缺陷**，Phase 5 未修复（D-90），不得宣称已修。
- 加减速节奏、放映级观感、WPS / Impress 兼容性、行为级 `autoRev` 观感：**留 UAT**（机器判别不了，逐项处置见 `05-VERIFICATION.md`）。

---

*Phase: 3-XML 拼接引擎与触发时序*
*Context gathered: 2026-11-17*
*Context revised: 2026-11-26（104 页语料重建后重讨论，D3-25 ~ D3-39）*
