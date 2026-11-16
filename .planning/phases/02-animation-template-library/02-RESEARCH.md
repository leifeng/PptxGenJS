# Phase 2: 动画模板库与效果命名映射 - Research

**Researched:** 2026-11-16
**Domain:** PowerPoint OOXML animation template extraction + effect-name↔presetKey mapping
**Confidence:** MEDIUM

---

## Summary

Phase 2 must ship two assets into `src/animations/`: (a) a **placeholder-ized template library** extracted from the real PowerPoint product `动画示例.xml`, and (b) a **117-entry mapping table** from the upstream document's effect names to `presetKey` → template.

Headline findings from this research session:

| Fact | Value | Provenance |
|---|---|---|
| Sample effect containers | **82** top-level `<p:par>` under `<p:seq>` | measured [VERIFIED: `动画示例.xml` line 1 — "82 top-level pars under seq"] |
| Class split | **entr 52 + emph 30**, exit 0, path 0 | measured |
| Distinct `presetKey`s | **82 / 82** (no duplicates) | measured |
| "each presetID exactly once" | true **within a presetClass** (82 distinct `class|presetID` pairs); **false** across classes — the raw numbers collide (`entr:1`≠`emph:1`), 55 distinct raw numbers | measured |
| `nodeType` | all 82 = `clickEffect` | measured |
| Three-layer delays | outer `indefinite` (82/82), mid `0` (82/82), inner `0` (82/82) | measured |
| `<p:iterate type="lt">` | present in 80/82 — missing in `emph:1:2`, `emph:7:2` (also the only two with **no** `grpId` and no `<p:bldP>`) | measured |
| `fade` filter usage | **22** (21 `transition="in"` on entrance + 1 `transition="out"` on `emph:26:0`) — **CONTEXT.md line 133 says "19 入场 + 1 条强调" and is wrong** | measured |
| `transition="out"` | exactly 1 in the whole file: `emph:26:0` (filter `fade`) | measured |
| `fmla` attributes | **8 occurrences, 0 without `#`** → the `#`-prefix rule already holds in the sample | measured |
| `spTgt@spid` | every `<p:spTgt>` in the file is `spid="4"` (one target shape); 1…15 `spTgt` per template | measured |
| Namespaces | only `a:` and `p:` declared at the root; **0** `p14:`, **0** `mc:`/`AlternateContent` | measured |
| `fmla` values | 7 distinct, all PowerPoint-internal (`#ppt_x+(cos(-2*pi*(1-$))…`) | measured |
| Recommended **N** (templates to add beyond the 82) | **87** → library = 82 extracted / **81 shipped** (1 empty template excluded) + 87 = **168 shipped templates** | derived — see §"Coverage Matrix & Derived N" |
| Alternative N (form-level / direction-parameterized model) | **44** — depends on one unresolved design decision | derived, OQ-01 |

**The single biggest structural insight:** the 82-template baseline and the 117-name catalog are **two different axes**. The sample is a full PowerPoint preset gallery; the document catalog is a CSS-oriented subset. Only ~20 of the 82 extracted templates are actually referenced by the 117 upstream names — the other ~62 are *reserve* presets (emphasis colour/font effects, `entr:27:0` coloured lettering, `entr:39:0`/`entr:41:0` zip/thin-line style presets, `entr:43:0` curve keyframes, …). The library therefore legitimately contains templates that no upstream effect name maps to; the mapping table must not pretend otherwise.

**The single biggest unknown:** the upstream document contains **zero** occurrences of `preset`, `presetKey` or `entr:` (verified by grep over the whole `传入参数说明文档` directory). PresetKey values exist **only** in the sample XML. Every doc-name → presetKey assignment in this research is therefore an inference, anchored on (a) the 19 template names published in `xml拆解说明.md` §八（`entr:` 14 + `emph:` 5）, (b) the measured behaviour signatures, and (c) the document's own visual descriptions. Items resting only on (b)+(c) are marked `[ASSUMED]` throughout.

---

## User Constraints (from CONTEXT.md)

> Verbatim from `.planning/phases/02-animation-template-library/02-CONTEXT.md` (167 lines, read in full this session).

### Locked Decisions

- **D-18:** **唯一权威来源 = `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`**（配套 `animation-examples.json` / `animation-examples.md`）。效果名、type 归属、方向语义、`params` 变量、选型原则、校验清单一律以此为准。此前依据的外部动画预设注册表、以及外部效果名映射文档**不再是本阶段依据**，由其推出的结论一并作废。
  - 需实现的传入效果名共 **117** 个：
    - **入场 58（type=in）**：bounceIn(+Left/Right/Up/Down)、fadeIn(+Down/DownBig/Left/LeftBig/Right/RightBig/Up/UpBig/TopLeft/TopRight/BottomLeft/BottomRight)、rotateIn(+DownLeft/DownRight/UpLeft/UpRight)、zoomIn(+Down/Left/Right/Up)、slideIn(Down/Left/Right/Up)、flipInX/flipInY、backIn(Down/Left/Right/Up)、lightSpeedInRight/lightSpeedInLeft、fxAppear、fxWipeIn、fxBlindsH/V、fxRandomBarsH/V、fxSplit、fxBoxIn、fxCheckerboardAcross/Down、fxDissolve、fxWheelIn1/2/4/8、fxStretch、fxPeek、fxStrips
    - **退场 46（type=out）**：bounceOut(+4 方向)、fadeOut(+Down/DownBig/Left/LeftBig/Right/RightBig/Up/UpBig/TopLeft/TopRight/BottomLeft/BottomRight)、rotateOut(+4 角)、zoomOut(+4 方向)、slideOut(4)、flipOutX/flipOutY、backOut(4)、lightSpeedOutRight/lightSpeedOutLeft、fxWipeOut、fxBoxOut、fxWheelOut1/2/4/8
    - **强调 12（type=attention）**：shakeX、shakeY、headShake、swing、wobble、tada、jello、bounce、flash、pulse、rubberBand、heartBeat
    - **路径 1（type=path）**：fxMotionPathLine
  - 其中 **92 个沿用 animate.css 命名**（默认时长 1000ms），**25 个 `fx*` 是本项目自带 CSS 实现**（默认时长 700ms；`fxAppear` 100ms）。
- **D-19:** **计数口径 v2（替换旧 44 / 29 / 111 / 67）**：
  - **映射表条目数 = 117**（每个传入效果名一条，含 type、方向规则、`params` 规则、match 等级、alternates）；
  - **模板基线 = 82 条**（`动画示例.xml` 的真实 PowerPoint 产物：入场 52 + 强调 30；每个 presetID 恰好 1 条；全部 `nodeType="clickEffect"`、`spid` 指向同一个目标 id、`grpId` 成对出现）；
  - **退场 46 + 路径 1 无样本覆盖** → 需由同族入场模板派生或新写；
  - **强调 12 与入场 58 中未被样本命中的形态（尤其 `fx*` 家族）→ 新写或按文档 §7.3 降级**；
  - **库内模板总数 = 82 + 新增 N，N 在计划阶段随映射表逐条固化**（写成 PLAN 的验收项），本阶段不预设具体数字；
  - 旧口径（44 presetKey / 缺 29 / 总数 111 / 样本富余 67）**作废** —— 它们来自已作废的外部预设统计口径。
  - ⚠ **待同步**：`ROADMAP.md`（4 处）与 `REQUIREMENTS.md`（TPL-02）仍写着旧口径（44 / 29 / 111 / 67 与「92 名」），与本口径冲突；本次按指示只改这 2 个阶段文档，ROADMAP / REQUIREMENTS 的同步留到计划阶段一并处理。
- **D-07:** 文档数字的处理方式不变 —— gsd CLI 的 `roadmap` / `requirements` 子命令没有可改正文数字的 handler（只有 analyze / get-phase / mark-complete / ready-ids 等状态类命令），正文数字改用 **revision 校验的定点编辑**（逐条 oldText 唯一匹配）；**STATE.md 与 ROADMAP.md 的状态字段一律不手改**，状态变更仍走 gsd query handler。（2026-11-16 补充：STATE.md 的**正文叙述行**——下一步行动描述、技术决策表、已知限制——同样没有 handler 可改，已用同一套 revision 校验定点编辑同步到新口径；状态字段 Last session / Stopped At / state_head / 锁文件仍全部走 gsd handler。）
- **D-01:** 模板形态统一为样本的**三层 par 骨架** —— 外层 `delay="indefinite"` / 中层 `delay="0"` / 内层行为树，与 `动画示例.xml` 的真实 PowerPoint 产物一致。— **Reversibility:** costly —— 模板形态一旦入库，Phase 3 拼接与 Phase 4 写盘都按该骨架解析，改动需重刷全部模板。
- **D-02:** 模板由**抽取脚本生成后入库，脚本本身也入库**（可重跑、可复现）。抽取来源 = `动画示例.xml`；新增模板（退场 / 路径 / 未命中形态）由脚本按同族规则派生，或与手写模板文件并入同一流水线。
- **D-03:** 生成脚本的**产物不变量（断言）**：① 无硬编码 `spid`（占位符化）；② 无硬编码 `nodeType`（占位符化）；③ 命名空间前缀统一 `p:`、无内联 `xmlns:p`；④ 三层骨架完整（每条模板 = 外 / 中 / 内三层 par）；⑤ 标签闭合且内层行为树非空。
- **D-04:** **path 类不再排除** —— 传入目录含 1 个 path 效果 `fxMotionPathLine`，样本无 path 模板；计划阶段需确定落地方式（新写 path 预设 vs 按文档 §7.3 降级为位移近似），并在映射表标注。
- **D-08:** **新增模板的构造规则** —— 退场模板按**同族入场模板派生**（行为体反转 + 终态隐藏 `style.visibility`）。这是待验证假设（exit 与 entrance 同构），**Phase 5 用 COM 实测确认**；派生结果必须通过 D-03 的全部断言。
- **D-09:** **方向变体的来源** —— 样本每个 presetID 只覆盖 1 个方向（如飞入只有 `entr:2:4`），其余方向变体需按 PowerPoint 实际 `presetSubtype` 补写并在 Phase 5 COM 实测确认；模板的方向公式占位符化（如 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`），subtype 与方向名写入映射表。占位符清单：`cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay`。
- **D-10:** **方向两法互斥** —— 写法 A（有独立方向 key，如 `fadeInLeft`）与写法 B（`fx*` 家族把方向写进 `params`）**只能选一种**；映射表按效果声明用哪种，并落地「方向值 → 具体 key / 具体 params 变量组合」的对照（文档 §5.3 已有示例：`fadeIn`+`right` ⇒ `fadeInLeft`；`zoomIn`+`right` ⇒ `zoomInLeft`；`rotateIn`+`bottomLeft` ⇒ `rotateInDownLeft`；`fxBlindsH`+`down` ⇒ `--ppt-reveal-pos: "0% 0%"`；`fxStrips`+`bottomLeft` ⇒ `--ppt-strip-angle: "135deg"`；`fxMotionPathLine`+`right` ⇒ `--ppt-motion-x: "var(--ppt-motion-distance)"`）。
- **D-11:** **方向降级标注** —— 目标 PowerPoint 效果没有对应方向变体时，映射表标注降级 + 近似关系 + 运行时警告（与文档 §7.3「方向不对就换一个带方向的 key，而不是硬写变量」一致）；**不静默降级，也不直接报错**。
- **D-20:** **`params` 变量清单（文档 §6.1 幅度类）** —— `--ppt-slat`(4~64px / 默认 16)、`--ppt-bar-1`, `--ppt-bar-2`, `--ppt-bar-3`(4~48px / 13, 17, 19)、`--ppt-inset`(0~50% / 50)、`--ppt-scale`(0.1~3 / 1)、`--ppt-peek`(50~200% / 112.5)、`--ppt-strip`(4~64px / 24)、`--ppt-dissolve-levels`(2~40 / 20)、`--ppt-motion-distance`(5~90% / 25)、`--ppt-motion-distance-y`(5~90% / 25)；**方向变量（§6.2）**：`--ppt-wipe-top/right/bottom/left`、`--ppt-peek-x/y/top/right/bottom/left`、`--ppt-reveal-pos`、`--ppt-strip-angle`、`--ppt-motion-x/y`。
  - 幅度类变量在 PowerPoint 侧**多数无对应字段** → 映射表需记录「可忽略清单」及是否影响视觉（`--ppt-scale` / `--ppt-peek` / `--ppt-motion-distance*` 可折算进模板公式常量）。
- **D-21:** **校验口径 = 文档 §8 的 9 条清单** —— effect 在目录且区分大小写；type 与家族一致；elId 真实存在；id 页内唯一；duration ≥ 1；delay ≥ 0；trigger / easing / fill 取值合法；params 键来自 §6 且值为字符串；方向只写一种；退场与路径默认 `fill="hold"`。作为 Phase 2 静态校验与 Phase 4 参数校验的共同依据。
- **D-23:** **默认时长与缓动** —— animate.css 家族默认 1000ms、`fx*` 家族默认 700ms、`fxAppear` 100ms（文档 §4）；`fxDissolve` 缓动锁定（§9.4）；退场与路径动画默认保持终态（`fill` 不写按 hold 处理）。
- **D-05:** `presetKey` 定义为三元组 `presetClass:presetID:presetSubtype`（如 `entr:2:4`），即 PowerPoint 侧原生标识。
- **D-12:** 映射表条目结构化：`{ effect, type, presetKeys[], direction?, match: 'exact'|'approx'|'none', paramsRules?, alternates: [{ presetKey, degrade, note }] }`；`alternates` 的候选来源为文档 §7.2「外部叫法 → 建议 effect」对照与 §7.3 兜底原则。
- **D-13:** **combo 效果**（`backIn*` / `backOut*` = 位移 + 弹跳两段）建模为 **combo + 双模板**，映射表记 `presets: [位移模板, 弹跳模板]`，Phase 3 拼接引擎按序生成两段 par；不改动模板本体。
- **D-14:** 存储形态 = **TS 模块 + 字符串常量**：`src/animations/{entrance,emphasis,exit,path}.ts` 存模板字符串，`src/animations/registry.ts` 存映射表。PptxGenJS 同时要支持 Node 与浏览器，运行时读文件不可行。
- **D-15:** 对内查询接口 = **三个函数**：`resolveEffect(effect, { type?, direction?, params? }) → { presetKeys[], templates[], direction?, degraded?, warnings[] }`、`getTemplateByPresetKey(presetKey)`、`listEffects(type?)`；查不到时抛错并列出可用名（沿用 v1.1 决策「映射不到 → 报错列可用名」）。
- **D-16:** 对外 API 落在 **Phase 4**：`slide.addAnimation(elId, opts)`，opts 字段沿用 `animation-format.md` 的 PPTAnimation（`effect` / `type` / `duration` / `trigger` / `delay` / `easing` / `fill` / `params`），上游可原样透传 `slide.animations`。**不用 `addAnimate`** —— 与既有 `addText` / `addShape` / `addImage` 动词风格不符。Phase 2 只出内部资产层。

### Claude's Discretion

- `src/animations/` 下的具体文件名与目录层级细节；
- 占位符 token 的最终拼写（如 `{{PPT_X_FROM}}` vs `{{PPT_X_FROM_V}}`）；
- 映射表 `alternates` 的备注文案与 `match` 枚举字面量；
- 生成脚本放在仓库哪个目录（`scripts/` 或 `tools/`）及其是否接入 `gulp` 构建链；
- 新增模板（退场 / 路径 / fx 家族）用「同族派生」还是「手写模板文件」落地。

### Deferred Ideas (OUT OF SCOPE)

- **完整 motion path 家族**（PowerPoint 数十种路径）—— 本阶段只处理目录里的 1 个 `fxMotionPathLine`
- **转场类 TurningMode（12 种）** —— 属幻灯片切换，不属动画映射，不纳入本阶段
- **表格 / 媒体对象作为动画目标** —— v1.0 已知限制（表格 `<p:cNvPr @id>` 与 shape `idx+2` 冲突）
- **颜色类 / 3D 类强调** —— 传入目录未列，不纳入
- **`slide.addAnimation` 的具体实现与写盘注入** —— Phase 4
- **`types/index.d.ts` 的 `ObjectOptions` TS2320** —— 既有技术债，不在本阶段处理

---

## Phase Requirements

| ID | Requirement (from `REQUIREMENTS.md` / `ROADMAP.md`) | Research support |
|---|---|---|
| **TPL-01** | 82 placeholder-ized templates extracted from `动画示例.xml`, filed by `presetClass` under `src/animations/`; `cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay` placeholder-ized; behaviour tree preserved verbatim incl. `<p:iterate type="lt">` | 82 containers **confirmed** (entr 52 + emph 30), 82 unique presetKeys, 80/82 carry `iterate`/`grpId`, 2 (`emph:1:2`, `emph:7:2`) legitimately have neither — the placeholderizer must tolerate a missing `grpId`. **Caveat:** `entr:24:0` is an *empty* behaviour tree and therefore violates D-03 ⑤ (see OQ-02). See §"Template Inventory". |
| **TPL-02** | Mapping table covering all **117** effect names (58 in / 46 out / 12 attention / 1 path) | 117 **confirmed** in the document (40 animate.css in + 18 fx* in + 40 animate.css out + 6 fx* out + 12 attention + 1 path = 117; 92 animate.css + 25 fx*). Full per-name table in §"Effect Catalog". |
| **TPL-03** | Templates produced by a **committed generation script**; artifact assertions: formula `#` prefix, uniform `p:` prefix, no inline `xmlns:p`, `nodeType`/`spid` parameterized, three-layer skeleton, tags closed, no residual hardcoded `spid` | Sample already satisfies the `#` rule (8/8 `fmla` contain `#`) and uses only `a:`/`p:` prefixes with 3 root `xmlns` declarations. Executable assertion set in §"Generation Script & Artifact Assertions". |
| **TPL-04** | Every exit template: `presetClass="exit"` **AND** (visibility→hidden ∣ `transition="out"` ∣ reverse motion) | The sample contains **no** exit templates and exactly **one** `transition="out"` (`emph:26:0`, `presetClass="emph"`). All 46 exit templates are therefore *new* and must be produced by the D-08 derivation rule (reverse behaviour + terminal `style.visibility`→hidden). Assertion form given in §"Validation Architecture". |
| **TPL-05** | Lookup by effect name **and** by presetKey (`entr:10:0`) resolve to the same template; unresolvable names throw and list available names | D-15 already fixes the three-function API. Requires the registry to store *both* directions of the mapping and to expose `presetKey → template` for every `presetKeys[]` entry. Sample-backed spot check: `fadeIn` → `entr:10:0` → template `entr:10:0`. |
| TPL-06 | *(Phase 3 — out of scope)* | — |

---

## Effect Catalog (117 names)

Source of truth for every column except `presetKey` / `hit` / `new` is
`E:\test\ppt\analysis\传入参数说明文档\animation-format.md`:
§4.1 entrance lines 182–341, §4.2 exit lines 342–443, §4.3 attention lines 445–467, §4.4 path lines 469–475.
Family split **confirmed**: line 175 `共 117 个效果：入场 58 个、退场 46 个、强调 12 个、路径 1 个。`
[VERIFIED: animation-format.md:175]; line 177 `- 其中 92 个来自 \`animate.css\`（关键帧与 animate.css v4.1.1 一致）；`; line 178 `- 另外 25 个 \`fx*\` 是本项目自带 CSS 实现（\`src/assets/styles/animation-effects.scss\`），它们支持方向与专属参数。` [VERIFIED: animation-format.md:177-178].

**Legend for the tables**

- `dur` — document default duration (ms).
- `dir` — document direction handling: **A** = direction folded into the effect key (写法 A), **B** = direction carried inside `params` (写法 B); `—` = no direction.
- `params` — document-declared dedicated variables (document §6.1 amplitude / §6.2 direction).
- `presetKey` — **derived**, not document-prescribed (the document contains zero `preset` strings). `[S]` = sample-backed hit, `[S~]` = approximate hit on a sample preset, `[NEW]` = template must be authored.
- `basis` — why that key / hit.

### A. Entrance — animate.css family (40 names, default 1000 ms)

| # | effect | dur | dir | doc direction support | params | presetKey | hit | basis |
|---|---|---|---|---|---|---|---|---|
| 1 | `bounceIn` | 1000 | — | base (原地弹性脉冲, scale 30 %→100 %) | — | `entr:26:0` | **[S]** | `xml拆解说明.md` §八: “entr:26:0 弹跳进入 多段 anim ppt_y 正弦衰减 + animScale”; measured behaviour = `set:vis` + `fx[wipe(down)]` + 1 `ppt_x` + 4 `ppt_y` + 8 `animScale` (15 `spTgt`) — matches doc “边放大边上下回弹数次” |
| 2 | `bounceInLeft` | 1000 | A | `bounceIn` + `right` (element moves right) | — | `entr:26:0` variant | **[NEW]** | sample covers 1 direction only (D-09); needs a mirrored/parameterised displacement branch |
| 3 | `bounceInRight` | 1000 | A | `bounceIn` + `left` | — | `entr:26:0` variant | **[NEW]** | idem |
| 4 | `bounceInUp` | 1000 | A | `bounceIn` + `up` | — | `entr:26:0` variant | **[NEW]** | idem |
| 5 | `bounceInDown` | 1000 | A | `bounceIn` + `down` | — | `entr:26:0` variant | **[NEW]** | idem |
| 6 | `fadeIn` | 1000 | — | base (opacity only) | — | `entr:10:0` | **[S]** | measured: `set:vis` + `fx[transition=in filter=fade] dur=500` — exact match to doc “只有透明度变化” |
| 7 | `fadeInDown` | 1000 | A | `fadeIn` + `down` | — | `entr:42:0`-class | **[NEW]** | no sample preset is “fade + one-axis displacement”; `entr:42:0` (`fade` + `ppt_y` from `#ppt_y+.1`) is the closest and would need a `from` rewrite ⇒ new template |
| 8 | `fadeInDownBig` | 1000 | A | `fadeIn` + `down`, distance fixed 2000 px | — | same as `fadeInDown` | **[NEW]** | shares the template; distance becomes a registry constant (OQ-03) |
| 9 | `fadeInLeft` | 1000 | A | `fadeIn` + `right` | — | `entr:40:0`-class | **[NEW]** | as `fadeInDown`, `ppt_x` branch |
| 10 | `fadeInLeftBig` | 1000 | A | `fadeIn` + `right`, 2000 px | — | same as `fadeInLeft` | **[NEW]** | idem |
| 11 | `fadeInRight` | 1000 | A | `fadeIn` + `left` | — | `entr:40:0`-class | **[NEW]** | idem |
| 12 | `fadeInRightBig` | 1000 | A | `fadeIn` + `left`, 2000 px | — | same as `fadeInRight` | **[NEW]** | idem |
| 13 | `fadeInUp` | 1000 | A | `fadeIn` + `up` | — | `entr:42:0`-class | **[NEW]** | idem |
| 14 | `fadeInUpBig` | 1000 | A | `fadeIn` + `up`, 2000 px | — | same as `fadeInUp` | **[NEW]** | idem |
| 15 | `fadeInTopLeft` | 1000 | A | `fadeIn` + `topLeft` (diagonal) | — | — | **[NEW]** | two-axis fade motion; no sample preset has a diagonal `fade` displacement |
| 16 | `fadeInTopRight` | 1000 | A | `fadeIn` + `topRight` | — | — | **[NEW]** | idem |
| 17 | `fadeInBottomLeft` | 1000 | A | `fadeIn` + `bottomLeft` | — | — | **[NEW]** | idem |
| 18 | `fadeInBottomRight` | 1000 | A | `fadeIn` + `bottomRight` | — | — | **[NEW]** | idem |
| 19 | `rotateIn` | 1000 | — | base (Z-axis −200°→0, centre pivot, with fade) | — | `entr:30:0` | **[S~]** | closest rotation+fade sample (`style.rotation -90→0` + `fade` + position); magnitude differs ⇒ `[ASSUMED]` |
| 20 | `rotateInDownLeft` | 1000 | A | `rotateIn` + `bottomLeft` (pivot = lower-left, 45°) | — | — | **[NEW]** | corner pivot needs `<p:rCtr>`-style pivot data; no sample preset has a corner pivot ⇒ `[ASSUMED]` |
| 21 | `rotateInDownRight` | 1000 | A | `rotateIn` + `bottomRight` | — | — | **[NEW]** | idem |
| 22 | `rotateInUpLeft` | 1000 | A | `rotateIn` + `topLeft` | — | — | **[NEW]** | idem; document §9.4 states the project takes over the upper-corner pivot (45°) for `rotateInUpLeft/UpRight` — a project-specific divergence from PowerPoint |
| 23 | `rotateInUpRight` | 1000 | A | `rotateIn` + `topRight` | — | — | **[NEW]** | idem |
| 24 | `zoomIn` | 1000 | — | base (30 %→100 % scale, fade) | — | `entr:54:0` | **[S~]** | measured: `set:vis` + `ppt_w #ppt_w*0.05→#ppt_w` + `ppt_h` + `ppt_x` + `ppt_y` + `fx[fade]` — scale+fade shape matches, start ratio differs (5 % vs 30 %) ⇒ `[ASSUMED]`, constant-overridable |
| 25 | `zoomInDown` | 1000 | A | `zoomIn` + `down` (shrink to 10 %, move 1000 px, then grow) | — | — | **[NEW]** | needs scale **and** displacement; no sample preset combines both in the zoom order |
| 26 | `zoomInLeft` | 1000 | A | `zoomIn` + `right` | — | — | **[NEW]** | idem |
| 27 | `zoomInRight` | 1000 | A | `zoomIn` + `left` | — | — | **[NEW]** | idem |
| 28 | `zoomInUp` | 1000 | A | `zoomIn` + `up` | — | — | **[NEW]** | idem |
| 29 | `slideInDown` | 1000 | A | `slideInDown` (from above, no opacity change) | — | `entr:12:4`-class | **[NEW]** | doc: pure slide, **no** transparency change ⇒ the sample's `entr:12:4` (wipe + motion) changes opacity ⇒ not a hit; a pure vertical-motion preset is needed |
| 30 | `slideInLeft` | 1000 | A | from the left | — | — | **[NEW]** | no horizontal-only motion preset in the sample |
| 31 | `slideInRight` | 1000 | A | from the right | — | — | **[NEW]** | idem |
| 32 | `slideInUp` | 1000 | A | from below (element moves up) | — | `entr:2:4` | **[S]** | measured: `set:vis` + `anim ppt_x [#ppt_x→#ppt_x]` + `anim ppt_y dur=500 [1+#ppt_h/2→#ppt_y]` — pure displacement, no opacity change, direction = up ✔ |
| 33 | `flipInX` | 1000 | — | 3-D flip around X (400 px perspective) | — | — | **[NEW]** | no flip/3-D primitive exists in the sample; highest-risk item (OQ-04) |
| 34 | `flipInY` | 1000 | — | 3-D flip around Y | — | — | **[NEW]** | idem |
| 35 | `backInDown` | 1000 | A | slide from far away, shrink to 70 %, bounce back | — | combo | **[NEW=combo]** | D-13: combo of [slide template, bounce template]; no new template body, only the registry entry + the slide partner |
| 36 | `backInLeft` | 1000 | A | idem, left | — | combo | **[NEW=combo]** | idem |
| 37 | `backInRight` | 1000 | A | idem, right | — | combo | **[NEW=combo]** | idem |
| 38 | `backInUp` | 1000 | A | idem, up | — | combo | **[NEW=combo]** | idem |
| 39 | `lightSpeedInRight` | 1000 | A | fast fly-in from the right, 30° shear-stretch (element moves left) | — | `entr:34:0` | **[S~]** | measured: `ppt_x from=(-#ppt_w/2) to=(#ppt_x)` + `xshear from=0 to=-1.0` + `animScale` + `by=(#ppt_h/3+#ppt_w*0.1)` — the only shear preset ⇒ `[ASSUMED]` |
| 40 | `lightSpeedInLeft` | 1000 | A | mirrored 30° shear | — | — | **[NEW]** | mirror of #39 |

### B. Entrance — `fx*` family (18 names; 700 ms, `fxAppear` 100 ms)

| # | effect | dur | dir | doc direction support | params | presetKey | hit | basis |
|---|---|---|---|---|---|---|---|---|
| 41 | `fxAppear` | 100 | — | base (invisible→visible, ~no displacement) | — | `entr:1:0` | **[S]** | measured: `set:vis` only, `dur=1` — exact shape (duration is a placeholderised attribute, so 100 ms is a runtime value) |
| 42 | `fxWipeIn` | 700 | **B** | right/left/up/down | `--ppt-wipe-top/right/bottom/left` | `entr:22:4` | **[S]** | measured: `fx[transition=in filter=wipe(down)] dur=500`; `entr:12:4` = `wipe(up)`, `entr:29:0` = `wipe(right)` → all three sample directions already exist, the 4th (`wipe(left)`) is missing but is a constant variant |
| 43 | `fxBlindsH` | 700 | **B** | down / up | `--ppt-slat`, `--ppt-reveal-pos` | `entr:3:10` | **[S]** | measured: `fx[transition=in filter=blinds(horizontal)]`; `xml拆解说明.md` §八 “entr:3:10 百叶窗·水平 blinds(horizontal)” |
| 44 | `fxBlindsV` | 700 | **B** | right / left | `--ppt-slat`, `--ppt-reveal-pos` | — | **[NEW]** | requires filter `blinds(vertical)`; only `blinds(horizontal)` exists in the sample ⇒ `[ASSUMED]` that PowerPoint accepts `blinds(vertical)` |
| 45 | `fxRandomBarsH` | 700 | **B** | down / up | `--ppt-bar-1/2/3`, `--ppt-reveal-pos` | `entr:14:10` | **[S]** | measured: `fx[transition=in filter=randombar(horizontal)]` |
| 46 | `fxRandomBarsV` | 700 | **B** | right / left | `--ppt-bar-1/2/3`, `--ppt-reveal-pos` | — | **[NEW]** | requires `randombar(vertical)` ⇒ `[ASSUMED]` |
| 47 | `fxSplit` | 700 | **B** | horizontal split | — | `entr:16:21` | **[S]** | **CONTEXT.md line 139 lists `fxSplit` as “未命中” — that is wrong.** `xml拆解说明.md` §八 names `entr:16:21` = “劈裂·垂直向内” and the measured filter is `barn(inVertical)` — the sample-backed split preset |
| 48 | `fxBoxIn` | 700 | **B** | — | `--ppt-inset` | `entr:4:16` | **[S]** | measured: `fx[transition=in filter=box(in)] dur=2000`; `xml拆解说明.md` §八 “entr:4:16 盒状·内 box(in)” |
| 49 | `fxCheckerboardAcross` | 700 | **B** | right / left | — | `entr:5:10` | **[S]** | measured: `fx[transition=in filter=checkerboard(across)]`; §八 “entr:5:10 棋盘·横跨 checkerboard(across)” |
| 50 | `fxCheckerboardDown` | 700 | **B** | down / up | — | — | **[NEW]** | requires `checkerboard(down)` ⇒ `[ASSUMED]` |
| 51 | `fxDissolve` | 700 | — | — | `--ppt-dissolve-levels` | `entr:9:0` | **[S]** | measured: `fx[transition=in filter=dissolve]`; §八 “entr:9:0 溶解 dissolve”. Doc §9.4: easing is locked (discrete steps) — the registry must not offer an easing override for this effect |
| 52 | `fxWheelIn1` | 700 | — | 1 sector | — | `entr:21:1` | **[S]** | measured: `fx[transition=in filter=wheel(1)]` |
| 53 | `fxWheelIn2` | 700 | — | 2 sectors | — | — | **[NEW]** | requires `wheel(2)` ⇒ `[ASSUMED]` |
| 54 | `fxWheelIn4` | 700 | — | 4 sectors | — | — | **[NEW]** | requires `wheel(4)` ⇒ `[ASSUMED]` |
| 55 | `fxWheelIn8` | 700 | — | 8 sectors | — | — | **[NEW]** | requires `wheel(8)` ⇒ `[ASSUMED]` |
| 56 | `fxStretch` | 700 | — | horizontal scale-X stretch | `--ppt-scale` | `entr:17:10` | **[S~]** | **CONTEXT.md line 139 lists `fxStretch` as “未命中” — arguably wrong.** Measured: `set:vis` + `anim ppt_w dur=500 [0→#ppt_w]` + `anim ppt_h dur=500 [#ppt_h→#ppt_h]` — a pure horizontal stretch, exactly the doc's “沿水平方向从 0 宽度拉伸展开（scaleX）” ⇒ `[ASSUMED]` hit |
| 57 | `fxPeek` | 700 | **B** | right/left/up/down | `--ppt-peek`, `--ppt-peek-x/y/top/right/bottom/left` | — | **[NEW]** | needs “translate + open a clip window”; no `peek`-like filter exists in the sample ⇒ `[ASSUMED]`; alternative = degrade to `fxWipeIn` per §7.3 (D-11) |
| 58 | `fxStrips` | 700 | **B** | bottomLeft / bottomRight / topLeft / topRight | `--ppt-strip`, `--ppt-strip-angle` | `entr:18:12` | **[S]** | measured: `fx[transition=in filter=strips(downLeft)]`; §八 “entr:18:12 阶梯·斜切条带”; the other 3 corner angles are filter-string variants (`strips(downRight)` / `strips(upLeft)` / `strips(upRight)`) ⇒ `[ASSUMED]` |

### C. Exit family (46 names) — **no sample coverage at all**

Every exit template is produced by the **D-08 derivation rule** (behaviour reversed + terminal `style.visibility`→hidden) and is therefore a **new** template. Source column names the entrance template the derivation starts from.

| # | effect | dur | dir | doc direction support | params | source template | derivation (D-08) |
|---|---|---|---|---|---|---|---|
| 59 | `bounceOut` | 1000 | — | base (grow 110 % → shrink 30 % → disappear) | — | `entr:26:0` | reverse motion + terminal hidden |
| 60 | `bounceOutLeft` | 1000 | A | `+left` | — | `bounceInLeft` **[NEW]** | idem |
| 61 | `bounceOutRight` | 1000 | A | `+right` | — | `bounceInRight` **[NEW]** | idem |
| 62 | `bounceOutUp` | 1000 | A | `+up` | — | `bounceInUp` **[NEW]** | idem |
| 63 | `bounceOutDown` | 1000 | A | `+down` | — | `bounceInDown` **[NEW]** | idem |
| 64 | `fadeOut` | 1000 | — | base (opacity only) | — | `entr:10:0` | `animEffect transition="out" filter="fade"` + hidden |
| 65 | `fadeOutDown` | 1000 | A | `+down` | — | `fadeInDown` **[NEW]** | idem |
| 66 | `fadeOutDownBig` | 1000 | A | `+down`, 2000 px | — | `fadeInDown` **[NEW]** | idem |
| 67 | `fadeOutLeft` | 1000 | A | `+left` | — | `fadeInLeft` **[NEW]** | idem |
| 68 | `fadeOutLeftBig` | 1000 | A | `+left`, 2000 px | — | `fadeInLeft` **[NEW]** | idem |
| 69 | `fadeOutRight` | 1000 | A | `+right` | — | `fadeInRight` **[NEW]** | idem |
| 70 | `fadeOutRightBig` | 1000 | A | `+right`, 2000 px | — | `fadeInRight` **[NEW]** | idem |
| 71 | `fadeOutUp` | 1000 | A | `+up` | — | `fadeInUp` **[NEW]** | idem |
| 72 | `fadeOutUpBig` | 1000 | A | `+up`, 2000 px | — | `fadeInUp` **[NEW]** | idem |
| 73 | `fadeOutTopLeft` | 1000 | A | `+topLeft` | — | `fadeInTopLeft` **[NEW]** | idem |
| 74 | `fadeOutTopRight` | 1000 | A | `+topRight` | — | `fadeInTopRight` **[NEW]** | idem |
| 75 | `fadeOutBottomLeft` | 1000 | A | `+bottomLeft` | — | `fadeInBottomLeft` **[NEW]** | idem |
| 76 | `fadeOutBottomRight` | 1000 | A | `+bottomRight` | — | `fadeInBottomRight` **[NEW]** | idem |
| 77 | `rotateOut` | 1000 | — | base (Z +200° with fade) | — | `entr:30:0` | idem |
| 78 | `rotateOutDownLeft` | 1000 | A | `+bottomLeft` | — | `rotateInDownLeft` **[NEW]** | idem |
| 79 | `rotateOutDownRight` | 1000 | A | `+bottomRight` | — | `rotateInDownRight` **[NEW]** | idem |
| 80 | `rotateOutUpLeft` | 1000 | A | `+topLeft` | — | `rotateInUpLeft` **[NEW]** | idem (project-owned pivot, doc §9.4) |
| 81 | `rotateOutUpRight` | 1000 | A | `+topRight` | — | `rotateInUpRight` **[NEW]** | idem |
| 82 | `zoomOut` | 1000 | — | base (shrink to 30 % + fade) | — | `entr:54:0` | idem |
| 83 | `zoomOutDown` | 1000 | A | `+down` | — | `zoomInDown` **[NEW]** | idem |
| 84 | `zoomOutLeft` | 1000 | A | `+left` | — | `zoomInLeft` **[NEW]** | idem |
| 85 | `zoomOutRight` | 1000 | A | `+right` | — | `zoomInRight` **[NEW]** | idem |
| 86 | `zoomOutUp` | 1000 | A | `+up` | — | `zoomInUp` **[NEW]** | idem |
| 87 | `slideOutDown` | 1000 | A | slides out downward | — | `slideInDown` **[NEW]** | idem |
| 88 | `slideOutLeft` | 1000 | A | slides out leftward | — | `slideInLeft` **[NEW]** | idem |
| 89 | `slideOutRight` | 1000 | A | slides out rightward | — | `slideInRight` **[NEW]** | idem |
| 90 | `slideOutUp` | 1000 | A | slides out upward | — | `entr:2:4` | idem |
| 91 | `flipOutX` | 1000 | — | 3-D flip out around X | — | `flipInX` **[NEW]** | idem (highest-risk, OQ-04) |
| 92 | `flipOutY` | 1000 | — | 3-D flip out around Y | — | `flipInY` **[NEW]** | idem |
| 93 | `backOutDown` | 1000 | A | shrink to 70 % then slide out down | — | combo(`slideInDown`, `bounceIn`) | D-13 combo, 2 templates |
| 94 | `backOutLeft` | 1000 | A | idem, left | — | combo(`slideInLeft`, `bounceIn`) | idem |
| 95 | `backOutRight` | 1000 | A | idem, right | — | combo(`slideInRight`, `bounceIn`) | idem |
| 96 | `backOutUp` | 1000 | A | idem, up | — | combo(`entr:2:4`, `bounceIn`) | idem |
| 97 | `lightSpeedOutRight` | 1000 | A | fast fly-out right, 30° shear | — | `entr:34:0` | idem |
| 98 | `lightSpeedOutLeft` | 1000 | A | fast fly-out left | — | `lightSpeedInLeft` **[NEW]** | idem |
| 99 | `fxWipeOut` | 700 | **B** | right/left/up/down | `--ppt-wipe-*` | `entr:22:4` | `transition="out" filter="wipe(down)"` + hidden |
| 100 | `fxBoxOut` | 700 | **B** | — | `--ppt-inset` | `entr:4:16` | `transition="out" filter="box(in)"` + hidden |
| 101 | `fxWheelOut1` | 700 | — | 1 sector | — | `entr:21:1` | `transition="out" filter="wheel(1)"` + hidden |
| 102 | `fxWheelOut2` | 700 | — | 2 sectors | — | `fxWheelIn2` **[NEW]** | idem |
| 103 | `fxWheelOut4` | 700 | — | 4 sectors | — | `fxWheelIn4` **[NEW]** | idem |
| 104 | `fxWheelOut8` | 700 | — | 8 sectors | — | `fxWheelIn8` **[NEW]** | idem |

**Consistency check performed:** every one of the 46 exit names has an entrance source that exists in the proposed library (either a sample preset or one of the 26 new entrance templates) ⇒ the D-08 derivation never dead-ends.

### D. Attention family (12 names, all 1000 ms, no direction)

Document §4.3 [VERIFIED: animation-format.md:445-467] — all twelve have 方向 `—` and 专属参数 `—`.

| # | effect | doc visual | presetKey | hit | basis |
|---|---|---|---|---|---|
| 105 | `shakeX` | horizontal shake ×5, ±10 px | — | **[NEW]** | no motion-only emphasis preset in the sample |
| 106 | `shakeY` | vertical shake ×5, ±10 px | — | **[NEW]** | idem |
| 107 | `headShake` | small lateral translation + Y-axis head turn, decaying | `emph:36:0` | **[S~]** | measured: `animScale dur=250` + `ppt_x by=(#ppt_w*0.10)` + `ppt_y by=(-#ppt_w*0.10)` + `animRot by=-480000` — nudge + rotation ⇒ `[ASSUMED]` |
| 108 | `swing` | pendulum swing, decaying to 0 | `emph:32:0` | **[S~]** | measured: 5 × `animRot` with `by=120000/-240000/240000/-240000/120000`, `dur=100/200` — a damped rotation oscillation ⇒ `[ASSUMED]` |
| 109 | `wobble` | sway + slight rotation (rubber-band) | `emph:32:0` | **[S~]** | idem |
| 110 | `tada` | shrink to 90 %, grow to 110 %, rotate, restore | combo(`emph:6:0`, `emph:32:0`) | **[S~=combo]** | doc §7.2 maps 惊讶/庆祝 → `tada`; D-13 combo of scale + rotation ⇒ no new template body |
| 111 | `jello` | lateral + vertical shear deformation, decaying | — | **[NEW]** | needs asymmetric scaleX/scaleY; sample has only symmetric `animScale` ⇒ `[ASSUMED]` |
| 112 | `bounce` | two in-place vertical bounces (stretch/squash) | — | **[NEW]** | needs scale + vertical motion ⇒ `[ASSUMED]` |
| 113 | `flash` | opacity toggles 0↔1 twice | — | **[NEW]** | discrete opacity; nearest structural sibling is `emph:10:0` (`calcmode="discrete"` + `tav` normal→bold→normal→normal) but on `style.fontWeight` ⇒ `[ASSUMED]` |
| 114 | `pulse` | grow to 105 %, slowly back | `emph:6:0` | **[S~]** | measured: `animScale dur=2000` (xml拆解 §八 “emph:6:0 放大 animScale by 150000” = 150 %); the doc wants 105 % ⇒ magnitude mismatch, flagged in the registry note ⇒ `[ASSUMED]` |
| 115 | `rubberBand` | stretch X 125 %, squeeze Y 75 %, alternate | — | **[NEW]** | asymmetric scale ⇒ `[ASSUMED]` |
| 116 | `heartBeat` | quick grow to 130 % twice, restore | — | **[NEW]** | two-pulse scale ⇒ `[ASSUMED]` |

### E. Path family (1 name)

| # | effect | dur | dir | doc direction support | params | presetKey | hit | basis |
|---|---|---|---|---|---|---|---|---|
| 117 | `fxMotionPathLine` | 700 | **B** | right / left / down / up | `--ppt-motion-distance`, `--ppt-motion-distance-y`, `--ppt-motion-x`, `--ppt-motion-y` | — | **[NEW]** | the sample **does** contain a real motion-path primitive — `entr:52:0` carries `p:animMotion origin="layout" pathEditMode="relative"` with `path="M -0.46736 0.92887 C …"` — so a `presetClass="path"` template can be derived from it. But `presetClass="path"` has **no precedent** in the sample ⇒ whether PowerPoint honours an invented `presetID`/`presetSubtype` for class `path` is unverified ⇒ OQ-05 (D-04 forces the planner to choose: new path preset vs §7.3 degrade to a displacement approximation) |

### F. Family split reconciliation (verified)

| Family | animate.css | `fx*` | total | document line |
|---|---|---|---|---|
| 入场 in | 40 | 18 | **58** | §4.1 |
| 退场 out | 40 | 6 | **46** | §4.2 |
| 强调 attention | 12 | 0 | **12** | §4.3 |
| 路径 path | 0 | 1 | **1** | §4.4 |
| **total** | **92** | **25** | **117** | line 175 ✔ |

---

## Template Inventory (82 sample templates)

### The three-layer `par` skeleton (D-01) — exact structure

Every one of the 82 effect containers is a `<p:par>` nested exactly three deep:

```
<p:par>                                  ← LAYER 1 (outer effect container)
  <p:cTn id="{ID}" fill="hold">
    <p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>     ← the "click gate"
    <p:childTnLst>
      <p:par>                            ← LAYER 2 (mid: the trigger group)
        <p:cTn id="{ID}" fill="hold">
          <p:stCondLst><p:cond delay="0"/></p:stCondLst>
          <p:childTnLst>
            <p:par>                      ← LAYER 3 (inner: the preset)
              <p:cTn id="{ID}" presetID="{ID}" presetClass="{entr|emph|exit|path}"
                    presetSubtype="{SUBTYPE}" fill="hold" grpId="{GRPID}" nodeType="{NODETYPE}">
                <p:stCondLst><p:cond delay="{DELAY}"/></p:stCondLst>
                <p:iterate type="lt"><p:tmPct val="0"/></p:iterate>   ← 80/82 only
                <p:childTnLst>          ← the behaviour tree (verbatim)
                   … <p:set> / <p:anim> / <p:animEffect> / <p:animScale> /
                     <p:animRot> / <p:animClr> / <p:animMotion> …
                </p:childTnLst>
              </p:cTn>
            </p:par>
          </p:childTnLst>
        </p:cTn>
      </p:par>
    </p:childTnLst>
  </p:cTn>
</p:par>
```

Measured invariants across all 82 (this session):

| Layer | Attribute | Measured value |
|---|---|---|
| 1 outer `cTn` | `delay` (inside `stCondLst/cond`) | `indefinite` — 82/82 |
| 2 mid `cTn` | `delay` | `0` — 82/82 |
| 3 inner `cTn` | `delay` | `0` — 82/82 |
| 3 inner `cTn` | `nodeType` | `clickEffect` — 82/82 |
| 3 inner `cTn` | `fill` | `hold` (74) / absent (6) / `remove` (2 — `emph:27:0`, `emph:33:0`) |
| 3 inner `cTn` | `grpId` | present 80/82, values 0…79 unique; **absent** in `emph:1:2`, `emph:7:2` |
| 3 inner `cTn` | `<p:iterate type="lt">` | present 80/82; **absent** in `emph:1:2`, `emph:7:2` |
| behaviour tree | `<p:spTgt@spid>` | always `spid="4"`; 1…15 `spTgt` per template |
| behaviour tree | `<p:cTn>` count | 4…18 per template (542 inside the 82 fragments) |
| behaviour tree | `<p:animEffect>` | 39 total: 37 `transition="in"`, 1 `transition="out"` (`emph:26:0`), 1 without `transition` (`emph:9:0`, `filter="image"`) |

**Verbatim excerpt — the canonical minimal template (`entr:10:0`), byte-for-byte from `动画示例.xml` (single-line file, line 1, char offset 10941–11873):**

DATA_Lw3cYf6D_START
```xml
<p:par><p:cTn id="49" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="50" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="51" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="9" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr><p:cTn id="52" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="53" dur="500"/><p:tgtEl><p:spTgt spid="4"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>
```
DATA_Lw3cYf6D_END

Verbatim excerpt — the “no `grpId` / no `iterate`” shape (`emph:1:2`, char offset 94784–95915), showing that the placeholderizer must treat `grpId` as optional:

DATA_Rb9sXj5M_START
```xml
<p:cTn id="375" presetID="1" presetClass="emph" presetSubtype="2" fill="hold" nodeType="clickEffect">
```
(the inner `cTn` carries **no** `grpId` attribute and the fragment contains **no** `<p:iterate>` element)
DATA_Rb9sXj5M_END

### Placeholder sites (D-09 list) — where each one occurs, with a real excerpt

| Placeholder | Where it appears | Real excerpt (verbatim) | Count in sample |
|---|---|---|---|
| `cTn@id` | **every** `<p:cTn>` (outer, mid, inner, and each behaviour node) | `<p:cTn id="51" presetID="10" presetClass="entr" …>` (entr:10:0); `<p:cTn id="52" dur="1" fill="hold">` (the `p:set` node) | 542 inside the 82 fragments (547 in the whole file) |
| `spTgt@spid` | every `<p:spTgt>` | `<p:tgtEl><p:spTgt spid="4"/></p:tgtEl>` | 299 across all 82 (always `4` in the sample) |
| `cTn@grpId` | **inner** `cTn` only | `<p:cTn id="51" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="9" nodeType="clickEffect">` | 80/82 (absent in `emph:1:2`, `emph:7:2`) |
| `cTn@nodeType` | **inner** `cTn` only | same line as above: `nodeType="clickEffect"` | 82/82 |
| `dur` | `<p:cTn dur="…">` **inside** `<p:cBhvr>` (NOT an attribute of `<p:anim>` itself) | `<p:cTn id="53" dur="500"/>` (the `animEffect` node); `<p:cTn id="52" dur="1" fill="hold">` (the `set` node) | every behaviour node carries one |
| `cond@delay` | `<p:stCondLst><p:cond delay="…"/></p:stCondLst>` | outer `<p:cond delay="indefinite"/>`; mid + inner `<p:cond delay="0"/>` | 82 × 3 = 246 in the fragments |

> **Gotcha worth putting straight into the plan:** `dur` is *not* an attribute of `<p:anim>`; it lives on the `<p:cTn>` **inside** that animation's `<p:cBhvr>`. The placeholderizer must target `<p:cBhvr><p:cTn dur="…">`, and it must *not* touch the `fill="hold"` on the outer/mid/inner `cTn` (xml拆解 §七.4: enter/emphasise use `hold`, exit uses `remove` — keep as-is).

### The 82 templates — behaviour signatures

`grpId` is the sample's original group id (0…79, sequential by effect order); it is **not** kept in the library — it becomes a placeholder. `inner fill` is the `fill` attribute of the inner `cTn`. Behaviour tokens: `set:vis` = `<p:set>` on `style.visibility`; `fx[F]` = `<p:animEffect transition="in" filter="F">`; `anim` = `<p:anim>` on `ppt_*`; `scale` = `<p:animScale>`; `rot` = `<p:animRot>`; `clr` = `<p:animClr>`; `motion` = `<p:animMotion>`; `set` = `<p:set>` on another attribute; `A→B` = `from`→`to`.

| # | presetKey | grpId | inner fill | behaviour signature |
|---|---|---|---|---|
| 0 | `entr:1:0` | 0 | hold | set:vis |
| 1 | `entr:2:4` | 1 | hold | set:vis ; anim dur=500 ppt_x [#ppt_x→#ppt_x] ; anim dur=500 ppt_y [1+#ppt_h/2→#ppt_y] |
| 2 | `entr:3:10` | 2 | hold | set:vis ; fx[blinds(horizontal)] dur=500 |
| 3 | `entr:4:16` | 3 | hold | set:vis ; fx[box(in)] dur=2000 |
| 4 | `entr:5:10` | 4 | hold | set:vis ; fx[checkerboard(across)] dur=500 |
| 5 | `entr:6:16` | 5 | hold | set:vis ; fx[circle(in)] dur=2000 |
| 6 | `entr:7:4` | 6 | hold | set:vis ; anim dur=5000 ppt_x [#ppt_x→#ppt_x] ; anim dur=5000 ppt_y [1+#ppt_h/2→#ppt_y] |
| 7 | `entr:8:16` | 7 | hold | set:vis ; fx[diamond(in)] dur=2000 |
| 8 | `entr:9:0` | 8 | hold | set:vis ; fx[dissolve] dur=500 |
| 9 | `entr:10:0` | 9 | hold | set:vis ; fx[fade] dur=500 |
| 10 | `entr:11:0` | 10 | hold | set dur=1000 style.visibility |
| 11 | `entr:12:4` | 11 | hold | set:vis ; anim dur=500 ppt_y [#ppt_y+#ppt_h*1.125000→#ppt_y] ; fx[wipe(up)] dur=500 |
| 12 | `entr:13:16` | 12 | hold | set:vis ; fx[plus(in)] dur=2000 |
| 13 | `entr:14:10` | 13 | hold | set:vis ; fx[randombar(horizontal)] dur=500 |
| 14 | `entr:15:0` | 14 | hold | set:vis ; 4 anim dur=1000 (ppt_w 0→#ppt_w, ppt_h 0→#ppt_h, ppt_x 0→1, ppt_y 0→1) — **2 `fmla`** |
| 15 | `entr:16:21` | 15 | hold | set:vis ; fx[barn(inVertical)] dur=500 |
| 16 | `entr:17:10` | 16 | hold | set:vis ; anim dur=500 ppt_w [0→#ppt_w] ; anim dur=500 ppt_h [#ppt_h→#ppt_h] |
| 17 | `entr:18:12` | 17 | hold | set:vis ; fx[strips(downLeft)] dur=500 |
| 18 | `entr:19:10` | 18 | hold | set:vis ; anim dur=5000 ppt_w [0→1] ; anim dur=5000 ppt_h [#ppt_h→#ppt_h] — **1 `fmla`** |
| 19 | `entr:20:0` | 19 | hold | set:vis ; fx[wedge] dur=2000 |
| 20 | `entr:21:1` | 20 | hold | set:vis ; fx[wheel(1)] dur=2000 |
| 21 | `entr:22:4` | 21 | hold | set:vis ; fx[wipe(down)] dur=500 |
| 22 | `entr:23:16` | 22 | hold | set:vis ; anim dur=500 ppt_w [0→#ppt_w] ; anim dur=500 ppt_h [0→#ppt_h] |
| 23 | `entr:24:0` | 23 | hold | set:vis ; anim[to=] dur=1 with an **empty** `<p:attrNameLst><p:attrName/></p:attrNameLst>` → **EMPTY PLACEHOLDER** |
| 24 | `entr:25:0` | 24 | hold | set:vis ; 8 anim (style.rotation −90→0; ppt_w #ppt_w→#ppt_w*.05; ppt_w #ppt_w*.05→#ppt_w; ppt_h; ppt_x #ppt_x+.4→#ppt_x; ppt_y #ppt_y−.2→#ppt_y+.1; ppt_y #ppt_y+.1→#ppt_y) ; fx[fade] dur=1000 |
| 25 | `entr:26:0` | 25 | hold | set:vis ; fx[wipe(down)] dur=580 ; anim dur=1822 ppt_x [#ppt_x−0.25→#ppt_x] ; 4 anim ppt_y (664/664/332/164, tav 0.5→1 / 0→1) ; 8 × scale (26/166) — **4 `fmla`**, 15 `spTgt` |
| 26 | `entr:27:0` | 26 | hold | set:vis ; 2 anim[calcmode=discrete valueType=clr] dur=80 (style.color, fillcolor) ; set dur=80 fill.type |
| 27 | `entr:28:0` | 27 | hold | set:vis ; anim dur=15000 ppt_x ; anim dur=15000 ppt_y [#ppt_y+1→#ppt_y−1] |
| 28 | `entr:29:0` | 28 | hold | set:vis ; anim dur=1000 ppt_x [#ppt_x−.2→#ppt_x] ; anim dur=1000 ppt_y ; fx[wipe(right)] dur=1000 `prLst="gradientSize: 0.1"` |
| 29 | `entr:30:0` | 29 | hold | set:vis ; fx[fade] dur=800 ; anim dur=800 style.rotation −90→0 ; ppt_x #ppt_x+0.4→#ppt_x−0.05 ; ppt_y #ppt_y−0.4→#ppt_y+0.1 ; 2 anim dur=200 |
| 30 | `entr:31:0` | 30 | hold | set:vis ; anim dur=1000 ppt_w 0→#ppt_w ; ppt_h 0→#ppt_h ; style.rotation 90→0 ; fx[fade] dur=1000 |
| 31 | `entr:34:0` | 31 | hold | set:vis ; anim[from=(−#ppt_w/2) to=(#ppt_x)] dur=600 ppt_x ; anim[from=0 to=−1.0] dur=200 xshear ; scale dur=200 ; anim[by=(#ppt_h/3+#ppt_w*0.1)] dur=200 ppt_x |
| 32 | `entr:35:0` | 32 | hold | set:vis ; fx[fade] dur=2000 ; anim dur=2000 style.rotation 720→0 ; ppt_h 0→#ppt_h ; ppt_w 0→#ppt_w |
| 33 | `entr:37:0` | 33 | hold | set:vis ; fx[fade] dur=1000 ; anim dur=1000 ppt_x ; anim dur=900 ppt_y [#ppt_y+1→#ppt_y−.03] ; anim dur=100 ppt_y |
| 34 | `entr:38:0` | 34 | hold | set:vis ; set dur=455 style.rotation ; anim dur=455 style.rotation −45→45→0 ; anim dur=455 ppt_y [#ppt_y−1→#ppt_y−(0.354*#ppt_w−0.172*#ppt_h)] ; 2 anim dur=156/136 |
| 35 | `entr:39:0` | 35 | hold | set:vis ; 4 anim dur=500 (ppt_h #ppt_h/20→#ppt_h; ppt_w #ppt_w+.3→#ppt_w; ppt_x #ppt_x−.3→#ppt_x; ppt_y) |
| 36 | `entr:40:0` | 36 | hold | set:vis ; fx[fade] dur=1000 ; anim dur=1000 ppt_x [#ppt_x−.1→#ppt_x] ; anim dur=1000 ppt_y |
| 37 | `entr:41:0` | 37 | hold | set:vis ; 4 anim dur=500 (ppt_x/ppt_y/ppt_h/ppt_w each /10→+.01→final) ; fx[fade] dur=500 |
| 38 | `entr:42:0` | 38 | hold | set:vis ; fx[fade] dur=1000 ; anim dur=1000 ppt_x ; anim dur=1000 ppt_y [#ppt_y+.1→#ppt_y] |
| 39 | `entr:43:0` | 39 | hold | set:vis ; fx[fade] dur=100 ; anim dur=400 ppt_x ; anim dur=400 ppt_y ; 2 anim dur=600 with **21-point `tav` keyframes** (ppt_x, ppt_y) |
| 40 | `entr:45:0` | 40 | hold | set:vis ; fx[fade] dur=2000 ; anim dur=2000 ppt_w [0→1] ; anim dur=2000 ppt_h [#ppt_h→#ppt_h] — **1 `fmla`** |
| 41 | `entr:47:0` | 41 | hold | set:vis ; fx[fade] dur=1000 ; anim dur=1000 ppt_x ; anim dur=1000 ppt_y [#ppt_y−.1→#ppt_y] |
| 42 | `entr:48:0` | 42 | hold | set:vis ; anim dur=1000 style.rotation 90→0 (tav 90;80000:90;100000:0) ; anim dur=1000 ppt_x [−1→0.95→#ppt_x] ; anim dur=1000 ppt_y ; fx[fade] dur=1000 |
| 43 | `entr:49:0` | 43 | hold | set:vis ; anim dur=500 ppt_w 0→#ppt_w ; ppt_h 0→#ppt_h ; style.rotation 360→0 ; fx[fade] dur=500 |
| 44 | `entr:50:0` | 44 | hold | set:vis ; anim dur=1000 ppt_w [#ppt_w+.3→#ppt_w] ; anim dur=1000 ppt_h ; fx[fade] dur=1000 |
| 45 | `entr:51:0` | 45 | hold | set:vis ; fx[fade] dur=770 ; scale dur=770 ; scale dur=1230 ; set dur=770 ppt_x ; anim[from=(0.5) to=(#ppt_x)] dur=1230 ppt_x ; set dur=770 ppt_y ; anim[from=(#ppt_y+0.4) to=(#ppt_y)] dur=1230 ppt_y |
| 46 | `entr:52:0` | 46 | hold | set:vis ; scale dur=1000 ; **motion[origin=layout pathEditMode=relative] dur=1000 ppt_x**, `path="M -0.46736 0.92887 C … 0.0 0.0 "` ; fx[fade] dur=1000 — **the only real motion-path primitive in the sample** |
| 47 | `entr:53:16` | 47 | hold | set:vis ; anim dur=500 ppt_w 0→#ppt_w ; ppt_h 0→#ppt_h ; fx[fade] dur=500 |
| 48 | `entr:54:0` | 48 | hold | set:vis ; 4 anim dur=500 (ppt_w #ppt_w*0.05→#ppt_w ; ppt_h ; ppt_x #ppt_x−.2→#ppt_x ; ppt_y) ; fx[fade] dur=500 |
| 49 | `entr:55:0` | 49 | hold | set:vis ; anim dur=1000 ppt_w [#ppt_w*0.70→#ppt_w] ; anim dur=1000 ppt_h ; fx[fade] dur=1000 |
| 50 | `entr:56:0` | 50 | hold | set:vis ; anim[by=(−#ppt_w*2)] dur=500 ppt_w ; anim[by=(#ppt_w*0.50)] dur=500 ppt_x ; anim[from=(−#ppt_h/2) to=(#ppt_y)] dur=1000 ppt_y ; rot[by=21600000] dur=1000 r |
| 51 | `emph:36:0` | 51 | hold | scale dur=250 ; anim[by=(#ppt_w*0.10)] dur=250 ppt_x ; anim[by=(−#ppt_w*0.10)] dur=250 ppt_y ; rot[by=−480000] dur=250 r |
| 52 | `entr:58:0` | 52 | hold | set:vis ; anim dur=500 ppt_w [#ppt_w*2.5→#ppt_w] ; ppt_h [#ppt_h*0.01→#ppt_h] ; ppt_x ; ppt_y [#ppt_h+1→#ppt_y] ; fx[fade] dur=500 |
| 53 | `emph:1:2` | — | hold | clr[rgb cw] dur=2000 fillcolor (→ `a:schemeClr accent2`) ; set dur=2000 fill.type ; set dur=2000 fill.on — **no `grpId`, no `iterate`** |
| 54 | `emph:2:0` | 53 | (none) | set dur=indefinite style.fontFamily |
| 55 | `emph:3:2` | 54 | hold | clr[rgb cw] dur=2000 style.color |
| 56 | `emph:4:2` | 55 | hold | anim[to=1.5] dur=2000 style.fontSize |
| 57 | `emph:5:1` | 56 | (none) | set dur=indefinite style.fontStyle ; set style.fontWeight ; set style.textDecorationUnderline |
| 58 | `emph:6:0` | 57 | hold | scale dur=2000 |
| 59 | `emph:7:2` | — | hold | clr[rgb cw] dur=2000 stroke.color ; set stroke.on — **no `grpId`, no `iterate`** |
| 60 | `emph:8:0` | 58 | hold | rot[by=21600000] dur=2000 r |
| 61 | `emph:9:0` | 59 | (none) | set dur=indefinite style.opacity ; fx[filter=image] dur=indefinite (**no `transition` attribute**, `prLst="opacity: 0.5"`) |
| 62 | `emph:10:0` | 60 | hold | anim[calcmode=discrete valueType=str] dur=2000 style.fontWeight, tav normal→bold→normal→normal |
| 63 | `emph:14:0` | 61 | hold | clr[rgb cw] dur=1900 style.color ; clr[rgb cw] dur=1900 fillColor ; set fill.type ; set fill.on ; 3 × scale (200/200/600) |
| 64 | `emph:15:0` | 62 | (none) | set dur=indefinite style.fontWeight |
| 65 | `emph:16:0` | 63 | hold | set dur=500 style.color ; set fillcolor ; set fill.type |
| 66 | `emph:18:0` | 64 | hold | set dur=500 style.textDecorationUnderline |
| 67 | `emph:19:0` | 65 | hold | clr[rgb cw] dur=500 style.color ; clr[rgb cw] dur=500 fillcolor ; set fill.type ; set fill.on |
| 68 | `emph:20:0` | 66 | hold | set dur=500 style.color ; set fillcolor ; set fill.type |
| 69 | `emph:21:0` | 67 | hold | clr[hsl cw] dur=500 style.color ; clr[hsl cw] fillcolor ; clr[hsl cw] stroke.color ; set fill.type |
| 70 | `emph:22:0` | 68 | hold | same body as `emph:21:0` |
| 71 | `emph:23:0` | 69 | hold | same body as `emph:21:0` |
| 72 | `emph:24:0` | 70 | hold | same body as `emph:21:0` |
| 73 | `emph:25:0` | 71 | hold | same body as `emph:21:0` |
| 74 | `emph:26:0` | 72 | hold | **fx[transition=out filter=fade] dur=500** ; scale dur=250 — the only `transition="out"` in the file |
| 75 | `emph:27:0` | 73 | remove | clr[rgb cw] dur=250 style.color ; clr[rgb cw] fillcolor ; set fill.type ; set fill.on |
| 76 | `emph:28:0` | 74 | hold | clr[rgb cw] dur=500 style.color ; clr[rgb cw] fillcolor ; set fill.type ; anim[to=1.5] dur=500 style.fontSize |
| 77 | `emph:30:0` | 75 | hold | 3 × clr[hsl cw] ; set fill.type |
| 78 | `emph:31:0` | 76 | (none) | set dur=500 style.color ; style.fontStyle ; style.fontWeight ; style.textDecorationUnderline |
| 79 | `emph:32:0` | 77 | hold | 5 × rot (by=120000 / −240000 / 240000 / −240000 / 120000) dur=100/200 |
| 80 | `emph:33:0` | 78 | remove | clr[rgb cw] dur=1500 style.color ; clr[rgb cw] fillcolor ; set dur=3000 fill.type ; set fill.on ; scale dur=1500 |
| 81 | `emph:34:0` | 79 | hold | motion[origin=layout pathEditMode=relative] dur=250 ppt_x, `path="M 0.0 0.0 L 0.0 -0.07213"` ; 4 × rot ±1500000 dur=125 |

### Things that break naive extraction

| Hazard | Measured fact | Consequence for the generator |
|---|---|---|
| The empty template | `entr:24:0` = `set:vis` + one `<p:anim to=""><p:attrNameLst><p:attrName/></p:attrNameLst></p:anim>` | Fails D-03 ⑤ (“内层行为树非空”). `xml拆解说明.md` line 109 explicitly says to exclude it. See OQ-02. |
| `grpId`/`iterate` are optional | `emph:1:2`, `emph:7:2` have neither | The placeholderizer must not *require* `grpId`/`iterate`; the registry must mark them “no build-step entry”. |
| `<p:bldLst>` coupling | the file has **one** `<p:bldLst>` with **80** `<p:bldP>` (71 with `animBg="1"`), matching exactly the 80 `grpId`-bearing templates | `grpId` ↔ `bldP` is 1:1 (`xml拆解说明` §六). `hasAnimBg` must be recorded per template. The `bldLst` itself is **not** part of a template — Phase 3 regenerates it. |
| `spid` is sample-specific | every `spTgt` is `spid="4"` (shape `等腰三角形 3`) | `spid` must be placeholderised; the “no residual hardcoded spid” assertion is trivially satisfiable but must be checked per occurrence. |
| `dur` location | `dur` is on `<p:cTn>` inside `<p:cBhvr>` | Placeholderise `<p:cBhvr>/<p:cTn>@dur`, not `<p:anim>@dur`. |
| `attrName` is text, not an attribute | `<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>` | A regex that looks for `attrName="…"` silently finds nothing. |
| Namespaces are already clean | root declares only `xmlns:a`, `xmlns:r`, `xmlns:p`; `p14:` = 0, `mc:` = 0, no `AlternateContent` | No `mc:AlternateContent` branch to resolve; but the *generator* must not introduce `xmlns:` inline (D-03 ③) because `makeXmlSlide()` already binds `p:` at the slide root — VERIFIED: `src/gen-xml.ts:1937-1946` emits `xmlns:a`, `xmlns:r`, `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"`, `xmlns:a14` on `<p:sld>`. |
| `a:` inside the timing tree | `emph:1:2` contains `<a:schemeClr val="accent2"/>` | The “uniform `p:` prefix” assertion must be “every element is in a prefix declared at the slide root (`p:` or `a:`)”, **not** “only `p:`”. |
| `prLst` on filters | `entr:29:0` `prLst="gradientSize: 0.1"`, `emph:9:0` `prLst="opacity: 0.5"` | Keep verbatim (xml拆解 §三: `filter`/formula attributes are not placeholderised). |
| `tav` keyframe tables | `entr:43:0` has 21-point `tav` tables; `emph:10:0` has a 4-step discrete `tav` | A naive “collapse multi-`tav` nodes” rewrite destroys them — keep verbatim. |
| Single-line source | `动画示例.xml` is 135 927 bytes on **2 lines** (one XML line + newline) | All source line references are line 1; cite character offsets, not line numbers. |

---

## Coverage Matrix & Derived N

### The counting rule (recommended)

> **N = (number of the 117 document effect names that do not resolve to an existing sample template).**
> The 82 extracted templates are the baseline; each document name that has no baseline template contributes exactly one new template. Direction variants that differ **only** by a magnitude constant (the `…Big` family) reuse the base direction template and store the distance in the registry.

This rule is deterministic, item-by-item auditable (D-19: “N 在计划阶段随映射表逐条固化”), and consistent with D-05/D-15 (one template per `presetKey`) and D-13 (a combo owns two templates but adds no new body when both partners already exist).

### N = 87 (recommended)

| Block | Names | Sample-backed (exact) | Approx | Combo (shares partners) | **New templates** |
|---|---|---|---|---|---|
| Entrance, animate.css (40) | 40 | 3 (`bounceIn`, `fadeIn`, `slideInUp`) | 3 (`rotateIn`, `zoomIn`, `lightSpeedInRight`) | 4 (`backIn*`) | **30** (= 26 + the 4 `…Big`) |
| Entrance, `fx*` (18) | 18 | 10 (`fxAppear`, `fxWipeIn`, `fxBlindsH`, `fxRandomBarsH`, `fxSplit`, `fxBoxIn`, `fxCheckerboardAcross`, `fxDissolve`, `fxWheelIn1`, `fxStrips`) | 1 (`fxStretch`) | 0 | **7** |
| Exit (46) | 46 | 0 | 0 | 4 (`backOut*`) | **42** (= 38 + the 4 `…Big`) |
| Attention (12) | 12 | 0 | 4 (`headShake`, `swing`, `wobble`, `pulse`) | 1 (`tada`) | **7** |
| Path (1) | 1 | 0 | 0 | 0 | **1** |
| **Total** | **117** | **13** | **8** | **9** | **87** |

(13 + 8 + 9 + 87 = 117 ✓ — the four columns partition the 117 names; “new templates” is the subset that costs a new body.)

Library size = **82 extracted + 87 new = 169**, of which `entr:24:0` is excluded as an empty template ⇒ **168 shipped** (see OQ-02).

> **Sensitivity:** if the four `fadeIn…Big` / four `fadeOut…Big` names reuse their base direction template via a magnitude constant (OQ-03), N drops to **79** and the library to **160**. The headline **N = 87** assumes each `…Big` variant owns a template with its own fixed 2000 px distance — the reading favoured by D-09’s placeholder list, which names only `cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay` and does **not** include a distance placeholder.

### Per-item basis for the 87 new templates

| Group | Count | One-line basis |
|---|---|---|
| `bounceInLeft/Right/Up/Down` | 4 | sample `entr:26:0` has no directional displacement branch ⇒ needs a mirrored `ppt_x`/`ppt_y` displacement (D-09). `[ASSUMED]` |
| `fadeInDown/Left/Right/Up` | 4 | no sample preset is “fade + one-axis displacement”; `entr:42:0`/`entr:40:0` are the closest and need a `from` rewrite ⇒ new templates. `[ASSUMED]` |
| `fadeInTopLeft/TopRight/BottomLeft/BottomRight` | 4 | two-axis fade motion; no sample preset has it. `[ASSUMED]` |
| `fadeInDownBig/LeftBig/RightBig/UpBig` + the 4 `fadeOut…Big` | 8 | counted **inside** the 30 entrance / 42 exit new templates above; each owns a template whose start distance is the doc’s fixed 2000 px (“长距 2000px”, doc §4.1/§4.2) rather than the base preset’s relative one-screen distance. Alternative (reuse the base template + a magnitude constant) would lower N by 8 — **OQ-03**. `[ASSUMED]` |
| `rotateInDownLeft/DownRight/UpLeft/UpRight` | 4 | corner pivot (and the doc’s own 45° upper-corner rule, §9.4) — no sample preset has a pivot. `[ASSUMED]` |
| `zoomInDown/Left/Right/Up` | 4 | needs scale **plus** displacement in the doc’s order (shrink → move → grow); no sample preset does both. `[ASSUMED]` |
| `slideInDown/Left/Right` | 3 | `slideInUp` = `entr:2:4` (pure vertical motion); the down variant needs the mirrored `from`, and left/right need a horizontal-only motion preset (the sample has none without opacity change). `[ASSUMED]` |
| `flipInX/flipInY` | 2 | no 3-D flip primitive exists anywhere in the sample ⇒ hand-authored, highest risk. `[ASSUMED]` — OQ-04 |
| `lightSpeedInLeft` | 1 | mirror of `entr:34:0` (the only shear preset). `[ASSUMED]` |
| `fxBlindsV` | 1 | needs filter `blinds(vertical)`; sample has only `blinds(horizontal)`. `[ASSUMED]` |
| `fxRandomBarsV` | 1 | needs filter `randombar(vertical)`. `[ASSUMED]` |
| `fxCheckerboardDown` | 1 | needs filter `checkerboard(down)`. `[ASSUMED]` |
| `fxWheelIn2/4/8` | 3 | need filters `wheel(2)`, `wheel(4)`, `wheel(8)`; sample has only `wheel(1)`. `[ASSUMED]` |
| `fxPeek` | 1 | “translate + open a clip window” has no sample counterpart ⇒ new template, or degrade to `fxWipeIn` per §7.3 (D-11). `[ASSUMED]` — OQ-06 |
| 46 exit names (of which 4 are `backOut*` combos) | 42 | D-08 derivation (reverse behaviour + terminal `style.visibility`→hidden) from the same-family entrance template; the whole family is new because the sample contains no `presetClass="exit"` template at all. `[ASSUMED]` — D-08 explicitly defers COM verification to Phase 5 |
| `shakeX` | 1 | horizontal oscillation; no motion-only emphasis preset in the sample. `[ASSUMED]` |
| `shakeY` | 1 | vertical oscillation. `[ASSUMED]` |
| `jello` | 1 | asymmetric scaleX/scaleY deformation; the sample’s `animScale` is symmetric. `[ASSUMED]` |
| `bounce` (attention) | 1 | in-place vertical bounce = scale + `ppt_y` motion; no sample emphasis preset moves. `[ASSUMED]` |
| `flash` | 1 | discrete opacity toggle; no sample emphasis preset toggles opacity. `[ASSUMED]` |
| `rubberBand` | 1 | asymmetric scale pair. `[ASSUMED]` |
| `heartBeat` | 1 | two-pulse scale. `[ASSUMED]` |
| `fxMotionPathLine` | 1 | `presetClass="path"` has no precedent in the sample; can be derived from `entr:52:0`’s `p:animMotion` skeleton. `[ASSUMED]` — OQ-05 (D-04) |
| **Sum** | **87** | |

### Alternative model B — “form-level, direction-parameterized” (N = 44)

If one template serves **all** directions of a family (direction carried as `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}` placeholders plus registry constants) and the presetSubtype is also supplied by the registry, the count collapses:

| Block | New templates (model B) |
|---|---|
| Entrance | 17 (fade+motion-linear, fade+motion-diagonal, bounce-directional, rotate-with-pivot, zoom, zoom+displacement, slide-horizontal, flipX, flipY, blindsV, randombarV, checkerboardDown, wheel2/4/8 (3), peek) |
| Exit | 19 |
| Attention | 7 |
| Path | 1 |
| **N** | **44** |

**Trade-off:** model B is a smaller library and a smaller Phase-5 COM-verification surface, but it makes `presetSubtype` a *runtime* value, which sits awkwardly with D-05 (`presetKey = presetClass:presetID:presetSubtype` as “PowerPoint 侧原生标识”) and with `getTemplateByPresetKey(presetKey)` (D-15) returning a template whose own `presetSubtype` attribute no longer matches the key it was looked up by. **Model A′ (N = 87) is recommended**, because D-19 asks for N to be fixed *item by item along the mapping table*, and because a template whose literal `presetSubtype` matches its key is far easier for Phase 5 to COM-verify. This is **OQ-01** and it is the single decision with the largest effect on Phase 2’s size and on Phases 3/5.

### Mapping table shape (D-12) — one worked entry

```ts
// src/animations/registry.ts  (shape only — wording is Claude's discretion per D-12)
interface AnimationRegistryEntry {
  effect: string;                       // 'fadeInLeft'
  type: 'in' | 'out' | 'attention' | 'path';
  presetKeys: string[];                 // ['entr:10:8'] — every key must resolve via getTemplateByPresetKey()
  direction?: 'up' | 'down' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  match: 'exact' | 'approx' | 'none';
  paramsRules?: Record<string, { min?: number; max?: number; default: string }>;
  alternates?: { presetKey: string; degrade: boolean; note: string }[];
}
```

---

## Direction Handling (D-09 / D-10)

### The two writings are mutually exclusive — and the document says so

DATA_Qv7mKb2R_START
> §5.2 写法 A（有独立 key 的效果）= 把方向折进 effect — example `{ "id": "anim-1", "elId": "shape-12", "effect": "fadeInUp", "type": "in", "duration": 500, "trigger": "click" }`
> §5.2 写法 B（没有独立 key 的效果（fx\* 家族））= 把方向变量写进 params — example `{ "id": "anim-2", "elId": "shape-12", "effect": "fxWipeIn", "type": "in", "duration": 700, "trigger": "click", "params": { "--ppt-wipe-top": "0%", "--ppt-wipe-right": "0%", "--ppt-wipe-bottom": "0%", "--ppt-wipe-left": "100%" } }`
> line 508: `两种写法只能选一种，不要既写方向 key 又写方向变量。`
DATA_Qv7mKb2R_END

**Which writing the document’s own data implies** [VERIFIED: animation-format.md:510-577]:

| Writing A — direction folded into the key | Writing B — direction inside `params` |
|---|---|
| `fadeIn`, `fadeOut`, `zoomIn`, `zoomOut`, `bounceIn`, `bounceOut`, `rotateIn`, `rotateOut` | `fxWipeIn`, `fxWipeOut`, `fxPeek`, `fxBlindsH`, `fxBlindsV`, `fxRandomBarsH`, `fxRandomBarsV`, `fxCheckerboardAcross`, `fxCheckerboardDown`, `fxStrips`, `fxMotionPathLine` |

⇒ The two sets are **disjoint** and together cover every effect in §4 that has a direction. The registry must therefore carry a per-effect flag (`directionEncoding: 'key' | 'params'`) and the runtime must **reject** an input that mixes them (doc §8 rule ⑧: “方向只写一种”).

### Direction semantics (doc §5.1, lines 481–491)

`方向表示元素的移动方向（不是「效果从哪一侧开始」）`. Consequences the planner must respect:

- `up` = element moves **up** ⇒ `fadeInUp` = “从下方浮入” (source side = bottom).
- `down` = element moves **down** ⇒ `fadeInDown` = “从上方浮入”.
- `left` = element moves **left**; `right` = element moves **right**.
- `topLeft` / `topRight` / `bottomLeft` / `bottomRight` = the four **corners**, used by the rotation and strips families.
- Doc §9.2 warns the suffix convention is **inconsistent**: the *horizontal* suffix `Left`/`Right` denotes the **source side** (`fadeInLeft` = from the left ⇒ element moves right), while the *vertical* suffix `Up`/`Down` denotes the **movement direction** (`fadeInUp` = element moves up ⇒ comes from below). The registry must therefore never infer “source side” from the name by string manipulation — it must use the explicit §5.3 table.

### §5.3 direction → concrete key / concrete param combination (verbatim values)

| Effect | direction | resolves to |
|---|---|---|
| `fadeIn` + `right` | element right | `fadeInLeft` |
| `zoomIn` + `right` | element right | `zoomInLeft` |
| `rotateIn` + `bottomLeft` | corner | `rotateInDownLeft` |
| `fxWipeIn` | right / left / up / down | `--ppt-wipe-top "0%"`, `--ppt-wipe-right "0%"`, `--ppt-wipe-bottom "0%"`, `--ppt-wipe-left "100%"` / right `"100%"` / bottom `"100%"` / top `"100%"` |
| `fxWipeOut` | right / left / up / down | right `"100%"` / left `"100%"` / top `"100%"` / bottom `"100%"` |
| `fxPeek` | right / left / up / down | `--ppt-peek-x "var(--ppt-peek)"`, `--ppt-peek-y "0%"`, `--ppt-peek-top "0%"`, `--ppt-peek-right "0%"`, `--ppt-peek-bottom "0%"`, `--ppt-peek-left "100%"` / `--ppt-peek-x "calc(var(--ppt-peek) * -1)"`, `--ppt-peek-right "100%"` / `--ppt-peek-y "calc(var(--ppt-peek) * -1)"`, `--ppt-peek-top "100%"` / `--ppt-peek-y "var(--ppt-peek)"`, `--ppt-peek-bottom "100%"` |
| `fxBlindsH` | down / up | `--ppt-reveal-pos "0% 0%"` / `"0% 100%"` |
| `fxBlindsV` | right / left | `--ppt-reveal-pos "0% 0%"` / `"100% 0%"` |
| `fxRandomBarsH` | down / up | `--ppt-reveal-pos "0% 0%"` / `"0% 100%"` |
| `fxRandomBarsV` | right / left | `--ppt-reveal-pos "0% 0%"` / `"100% 0%"` |
| `fxCheckerboardAcross` | right / left | `--ppt-reveal-pos "0% 0%"` / `"100% 0%"` |
| `fxCheckerboardDown` | down / up | `--ppt-reveal-pos "0% 0%"` / `"0% 100%"` |
| `fxStrips` | bottomLeft / bottomRight / topLeft / topRight | `--ppt-strip-angle "135deg"` / `"45deg"` / `"225deg"` / `"315deg"` |
| `fxMotionPathLine` | right / left / down / up | `--ppt-motion-x "var(--ppt-motion-distance)"`, `--ppt-motion-y "0px"` / `--ppt-motion-x "calc(var(--ppt-motion-distance) * -1)"`, `--ppt-motion-y "0px"` / `--ppt-motion-x "0px"`, `--ppt-motion-y "var(--ppt-motion-distance-y)"` / `--ppt-motion-x "0px"`, `--ppt-motion-y "calc(var(--ppt-motion-distance-y) * -1)"` |

> Note the `--ppt-strip-angle` values are **not** the same convention as the doc §9.1 display names: the doc says “阶梯 … 左下/右下/左上/右上角” but the angle for **bottomLeft** is `135deg`, for **bottomRight** `45deg`, for **topLeft** `225deg`, for **topRight** `315deg`. The planner must copy these four constants verbatim — they are the only authoritative mapping in the whole document set.

### How many direction variants must Phase 2 author?

Measured: the sample covers **one** direction per `presetID` (e.g. `entr:2:4` is the “fly in from bottom” variant only; the sample also contains `wipe(up)`, `wipe(down)` and `wipe(right)` but **not** `wipe(left)`). Counting the direction variants that the 117 names need but the sample does not provide:

| Family | directions needed | sample provides | **variants to author** |
|---|---|---|---|
| fade (entrance+exit, linear) | up/down/left/right | 0 | 8 |
| fade (corners) | 4 | 0 | 8 (4 in + 4 out) |
| bounce | 4 | 0 | 8 |
| rotate (corners) | 4 | 0 | 8 |
| zoom | 4 | 0 | 8 |
| slide | 4 | up only (`entr:2:4`) | 6 |
| back (combo) | 4 | 0 | 0 new bodies (combo) |
| lightSpeed | 2 | right only (`entr:34:0`) | 2 |
| wipe | 4 | down/up/right | 2 (`wipe(left)` in, `wipe(left)` out) |
| blinds / randombars / checkerboard | axis + 2 reveal dirs | horizontal/horizontal/across | 4 (blindsV, barsV, checkerDown — each in+out) |
| wheel | 1/2/4/8 | 1 | 7 |
| strips (corners) | 4 | downLeft | 3 |
| flip | X/Y | 0 | 2 |
| peek | 4 | 0 | 1 template, 4 param sets |

The per-name detail is already carried in the §Effect Catalog tables; the table above exists to answer “how many direction variants is this?” in one place.

---

## `params` Inventory (D-20)

### Amplitude variables — document §6.1 (lines 583–600)

| Effect | Variable | Meaning | Range | Step | Unit | Default | PowerPoint counterpart |
|---|---|---|---|---|---|---|---|
| `fxBlindsH`, `fxBlindsV` | `--ppt-slat` | leaf width | 4–64 | 1 | px | 16 | **none** — the filter `blinds(horizontal)` has no width slot ⇒ ignore-list |
| `fxRandomBarsH`, `fxRandomBarsV` | `--ppt-bar-1` | bar width | 4–48 | 1 | px | 13 | **none** ⇒ ignore-list |
| ” | `--ppt-bar-2` | ” | 4–48 | 1 | px | 17 | **none** ⇒ ignore-list |
| ” | `--ppt-bar-3` | ” | 4–48 | 1 | px | 19 | **none** ⇒ ignore-list |
| `fxBoxIn`, `fxBoxOut` | `--ppt-inset` | starting inset | 0–50 | 1 | % | 50 | **none** ⇒ ignore-list (the `box(in)` filter is fixed) |
| `fxStretch` | `--ppt-scale` | stretch factor | 0.1–3 | 0.1 | – | 1 | **foldable** into the `ppt_w` formula of `entr:17:10` (`0→#ppt_w` ⇒ `0→#ppt_w*k`) |
| `fxPeek` | `--ppt-peek` | peek distance | 50–200 | 1 | % | 112.5 | **foldable** into the translation formula of the (new) peek template |
| `fxStrips` | `--ppt-strip` | strip width | 4–64 | 1 | px | 24 | **none** ⇒ ignore-list |
| `fxDissolve` | `--ppt-dissolve-levels` | discrete step count | 2–40 | 1 | – | 20 | **none** ⇒ ignore-list (the `dissolve` filter is fixed) |
| `fxMotionPathLine` | `--ppt-motion-distance` | horizontal travel | 5–90 | 1 | % | 25 | **foldable** into the `p:animMotion` path of the (new) path template |
| `fxMotionPathLine` | `--ppt-motion-distance-y` | vertical travel | 5–90 | 1 | % | 25 | **foldable**, idem |

### Direction variables — document §6.2 (lines 604–637, duplicated from §5.3)

`--ppt-wipe-top` / `--ppt-wipe-right` / `--ppt-wipe-bottom` / `--ppt-wipe-left`;
`--ppt-peek-x` / `--ppt-peek-y` / `--ppt-peek-top` / `--ppt-peek-right` / `--ppt-peek-bottom` / `--ppt-peek-left`;
`--ppt-reveal-pos`; `--ppt-strip-angle`; `--ppt-motion-x` / `--ppt-motion-y`.

⇒ **Ignore-list (no PowerPoint counterpart, visual impact only):** `--ppt-slat`, `--ppt-bar-1/2/3`, `--ppt-inset`, `--ppt-strip`, `--ppt-dissolve-levels` (5 keys).
⇒ **Foldable into template formula constants:** `--ppt-scale`, `--ppt-peek`, `--ppt-motion-distance`, `--ppt-motion-distance-y` (4 keys).
⇒ **Direction → template constant:** `--ppt-wipe-*`, `--ppt-peek-*` (position part), `--ppt-reveal-pos`, `--ppt-strip-angle`, `--ppt-motion-*` (position part).

### Value format (important for validation)

Values are **strings** (doc §8 rule ⑦: “`params` 的键都是第 6 章列出的变量，值是字符串”). Observed real formats in `animation-examples.json` (read this session):

| Example | `params` |
|---|---|
| `ex-fx-wipe-in` | `{"--ppt-wipe-top":"0%","--ppt-wipe-right":"0%","--ppt-wipe-bottom":"0%","--ppt-wipe-left":"100%"}` |
| `ex-fx-blinds` | `{"--ppt-slat":"24"}` ← **bare number, no unit** |
| `ex-fx-box-out` | `{"--ppt-inset":"50"}` ← bare number |
| `ex-fx-stretch` | `{"--ppt-scale":"1.4"}` ← bare number |
| `ex-fx-dissolve` | `{"--ppt-dissolve-levels":"20"}` ← bare number |
| `ex-motion-path` | `{"--ppt-motion-x":"var(--ppt-motion-distance)","--ppt-motion-y":"0px","--ppt-motion-distance":"25","--ppt-motion-distance-y":"25"}` |

⇒ The validator must accept **four** value grammars: bare number, `<number>px`, `<number>%`, `<number>deg`, and the `var(--ppt-*)` / `calc(var(--ppt-*) * -1)` forms — a naive “must match `^\d+(\.\d+)?(px|%)?$`” check would reject `var(--ppt-motion-distance)`. This is a concrete, measured requirement, not a guess.

### Where formulas appear in the sample

All 8 `fmla` occurrences use the PowerPoint formula namespace `#ppt_x`, `#ppt_y`, `#ppt_w`, `#ppt_h` and **`#` is present in every one of them** (measured: `fmlaNoHash = 0`). The 7 distinct values are:

```
#ppt_x+(cos(-2*pi*(1-$))*-#ppt_x-sin(-2*pi*(1-$))*(1-#ppt_y))*(1-$)
#ppt_y+(sin(-2*pi*(1-$))*-#ppt_x+cos(-2*pi*(1-$))*(1-#ppt_y))*(1-$)
#ppt_w*sin(2.5*pi*$)
#ppt_y-sin(pi*$)/3
#ppt_y-sin(pi*$)/9
#ppt_y-sin(pi*$)/27
#ppt_y-sin(pi*$)/81
```

They live in `entr:15:0` (2), `entr:19:10` (1), `entr:26:0` (4), `entr:45:0` (1). ⇒ The “formula references carry the `#` prefix” assertion is a **regression guard**: the generator must never rewrite a `fmla` value into a form that loses the `#`.

---

## Generation Script & Artifact Assertions (D-02 / D-03)

### Where the script lives — recommendation

**Recommendation: `scripts/gen-animation-templates.cjs` (plain Node CommonJS), wired as an npm script `gen:animations`.**

Reasoning, given the repo as it actually is:

- There is **no `scripts/` directory** today; the repo root contains `src/`, `tests/`, `types/`, `tools/`, `demos/`, `dist/`, `libs/`, `gulpfile.js`, `rollup.config.js`, `eslint.config.mjs`, `package.json`, `tsconfig.json` [VERIFIED by directory listing this session]. `tools/` exists but holds only `data2chart.css` / `data2chart.html` — it is a *data* folder, not a *task* folder.
- `package.json` has a flat `scripts` block with no sub-directory convention: `"build": "rollup -c"`, `"start": "gulp"`, `"build:node": "gulp node"`, `"ship": "gulp ship"`, `"defs": "gulp reactTestDefs"`, `"test": "node tests/custom-id.test.cjs"`, `"watch": "rollup -cw"`, `"doctoc": "./node_modules/doctoc/doctoc.js README.md"` [VERIFIED: package.json:17-26]. Every script is a single-line command; a new `scripts/` folder + one npm entry fits that shape exactly.
- `gulpfile.js` is a **build/deploy** pipeline (rollup → min → cjs → es → bundle → reactTestCode → reactTestDefs → nodeTest) [VERIFIED: gulpfile.js:120-143]. A *code generator* is not part of that pipeline and must **not** be: the generator's output is **committed source**, so it must run explicitly, never silently as part of `gulp`/`ship`. Wiring it into `gulp` would risk rewriting committed templates during a release build. ⇒ **Do not add it to `gulp`; add an npm script.** (This is a Claude's-discretion item per D-19/CONTEXT “脚本目录（`scripts/` vs `tools/`）+ gulp 接线”.)
- Language: **plain Node CJS**, not TypeScript. There is **no `ts-node` and no `tsx`** in `node_modules`, and no compile step for standalone scripts. The only pre-existing non-src script in the repo is `tests/custom-id.test.cjs`, run by plain `node` [VERIFIED: package.json:23, `tests/custom-id.test.cjs` header]. A `.cjs` generator matches that precedent exactly and runs on Node ≥ 12 without flags.

Recommended npm script (exact line to add to `package.json` `scripts`):

```json
"gen:animations": "node scripts/gen-animation-templates.cjs",
"gen:animations:check": "node scripts/gen-animation-templates.cjs --check"
```

`--check` mode regenerates in memory and **fails** if the committed `src/animations/*.ts` differs from the freshly generated text — that is the cheapest possible “the artifacts are reproducible” gate and it doubles as the D-03 assertion runner.

### How it must read its input

The generator needs the raw sample XML. Two options:

| Option | How | Pros / cons |
|---|---|---|
| **A (recommended)** | Read `动画示例.xml` from the repo root at generation time (path resolved relative to the script: `path.join(__dirname, '..', '动画示例.xml')`). | The sample stays the single source of truth (D-18 spirit); no XML is duplicated into the repo; regeneration is faithful. Cost: the repo keeps the 136 KB sample file (it already does). |
| B | Copy the 82 fragments into a JSON fixture under `scripts/fixtures/` and generate from that. | The generator becomes hermetic, but the fixture becomes a second, silently-drifting copy of the sample. **Reject** — it defeats the purpose of a reproducible generator. |

The generator should **never** mutate `动画示例.xml` and should read it **read-only**.

### The concrete assertion set (D-03 ①–⑤ + the ROADMAP extras)

Each assertion below is a runnable check against the **generated artifact text** (the string that will be committed into `src/animations/*.ts`). All are plain `assert` calls — no framework needed.

**D-03 ① — no hardcoded `spid`**

```js
// every <p:spTgt> must carry the placeholder, and the sample's literal 4 must be gone
const spids = [...frag.matchAll(/<p:spTgt\s+spid="([^"]*)"/g)].map((m) => m[1]);
assert.ok(spids.length > 0, 'template must target at least one shape');
assert.ok(spids.every((v) => v === '__SPID__'), `residual hardcoded spid: ${spids.join(',')}`);
assert.ok(!/spid="4"/.test(frag), 'sample spid 4 leaked into the template');
```

**D-03 ② — no hardcoded `nodeType`**

```js
const nodeTypes = [...frag.matchAll(/nodeType="([^"]*)"/g)].map((m) => m[1]);
assert.ok(nodeTypes.length === 1, 'exactly one nodeType per template');
assert.strictEqual(nodeTypes[0], '__NODETYPE__', 'nodeType must be a placeholder');
```

**D-03 ③ — uniform `p:` prefix, no inline `xmlns:`**

```js
assert.ok(!/xmlns[:=]/.test(frag), 'template must not declare its own namespace');
// every element name must be p:- or a:- prefixed (a: is legal: emph:1:2 uses a:schemeClr)
const tags = [...frag.matchAll(/<\/?([A-Za-z0-9:_-]+)/g)].map((m) => m[1]);
assert.ok(tags.every((t) => /^(p|a):[A-Za-z]+$/.test(t)), `unexpected tag name: ${tags.filter((t) => !/^(p|a):/.test(t)).join(',')}`);
assert.ok(!/p14:|mc:|AlternateContent/.test(frag), 'no p14:/mc: markup expected in this sample');
```

> Rationale for allowing `a:`: the sample's `emph:1:2` contains `<a:schemeClr val="accent2"/>` and `src/gen-xml.ts:1937-1946` already binds `xmlns:a` and `xmlns:p` on the slide root. The rule the planner should encode is therefore “**every prefix is bound at the slide root**”, not “only `p:`”. A naive `/[^<]*:\w+/` check would also match the *attribute* `p:` in text — keep it element-scoped.

**D-03 ④ — three-layer skeleton intact**

```js
assert.ok(frag.startsWith('<p:par>'), 'must start at the outer <p:par>');
assert.ok(frag.endsWith('</p:par>'), 'must end at the outer </p:par>');
// exactly three nested <p:par> levels
assert.strictEqual(countTopLevelPars(frag), 3, 'three-layer par skeleton');
// the delay signature
assert.strictEqual(countOf(frag, /<p:cond delay="indefinite"\/>/g), 1, 'outer gate must be indefinite');
assert.ok(/<p:cond delay="__DELAY__"\/>/.test(frag), 'inner delay must be a placeholder');
// the inner preset cTn must carry the preset identity + the placeholders
assert.ok(/<p:cTn[^>]*presetID="\d+"[^>]*presetClass="(entr|emph|exit|path)"[^>]*presetSubtype="\d+"/.test(frag),
  'inner cTn must keep its literal preset identity');
assert.ok(/grpId="__GRPID__"/.test(frag), 'grpId must be a placeholder');
assert.ok(/nodeType="__NODETYPE__"/.test(frag), 'nodeType must be a placeholder');
```

Plus the round-trip check that `xml拆解说明.md` §五 step 5 demands:

```js
assert.strictEqual(countOf(frag, /__ID__/g), countOf(frag, /<p:cTn\b/g),
  '__ID__ count must equal the original <p:cTn> count');
assert.ok(countOf(frag, /__SPID__/g) >= 1, 'at least one shape target');
```

**D-03 ⑤ — tags closed & inner behaviour tree non-empty**

```js
// balanced tags: open count == close count for every element name
for (const name of new Set(tags)) {
  const open = countOf(frag, new RegExp(`<${name}(\\s|>)`, 'g'));
  const close = countOf(frag, new RegExp(`</${name}>`, 'g'));
  assert.strictEqual(open, close, `unbalanced <${name}>`);
}
// the behaviour tree must not be empty
const inner = frag.slice(frag.lastIndexOf('<p:childTnLst>'));
assert.ok(/<p:(set|anim|animEffect|animScale|animRot|animClr|animMotion)\b/.test(inner),
  'inner behaviour tree must contain at least one behaviour element');
```

**ROADMAP extra — formula references keep the `#` prefix**

```js
for (const [, v] of frag.matchAll(/fmla="([^"]*)"/g)) {
  assert.ok(!/(^|[^#\w])ppt_[xywh]\b/.test(v), `formula lost the # prefix: ${v}`);
}
```

**ROADMAP extra — `dur` placeholderised only where it is a behaviour duration**

```js
// every <p:cBhvr><p:cTn dur="…"> must be a placeholder, and nothing else may carry a literal dur
for (const [, v] of frag.matchAll(/<p:cBhvr><p:cTn[^>]*\bdur="([^"]*)"/g)) {
  assert.strictEqual(v, '__DUR__', `residual literal duration: ${v}`);
}
```

> ⚠️ **Planner decision required:** `dur` is **not** uniform in the sample — the `p:set` node uses `dur="1"` (a zero-length “make visible” step) while animation nodes use 500/1000/2000/… D-03 ⑤/D-09 say `dur` is placeholderised, but blanket-placeholderising `dur="1"` would change the meaning of the visibility step. **Recommendation:** placeholderise only durations on `p:cBhvr/p:cTn` nodes whose parent is a *behaviour* element (`p:anim`, `p:animEffect`, `p:animScale`, `p:animRot`, `p:animClr`, `p:animMotion`) and leave the `p:set` node's `dur="1"` literal — and assert exactly that. Flag this as **OQ-08**.

### Residual `spid` / `nodeType` — how the script prevents them

| Leak path | Prevention |
|---|---|
| The script copies the raw fragment and only *adds* placeholders | **Do not do this.** The script must *rewrite* the attribute values in place (`spid="4"` → `spid="__SPID__"`, `nodeType="clickEffect"` → `nodeType="__NODETYPE__"`), never append or patch. |
| A second `<p:spTgt>` appears in a nested behaviour node | The rewrite must be **global** over the fragment, not “first match only”: `frag.replace(/spid="[^"]*"/g, 'spid="__SPID__"')`. |
| A behaviour node carries its own `nodeType` | Assert `nodeType=` occurs **exactly once** in the fragment (see ②). |
| `grpId` leaks a number | `frag.replace(/grpId="\d+"/g, 'grpId="__GRPID__"')` — but only on the **inner** `cTn`; `xml拆解说明` §三 says `grpId` is placeholderised on the inner `cTn` only. |
| A *newly written* template (hand-authored) forgets a placeholder | Run the **same** assertion function over hand-written templates — they must go through the identical gate. A hand-written template that is not machine-derived must be flagged `source: 'handwritten'` in the registry so Phase 5 knows it still needs COM verification. |
| The generator emits `xmlns:p` on the fragment | `assert.ok(!/xmlns[:=]/.test(frag))` — plus a repo-level check that `src/animations/*.ts` contains no `xmlns:p` string. |

### The parsing approach for `动画示例.xml`

**Do not use a DOM/XML parser — there is none.** `node_modules` has `jszip` and, transitively via gulp, `htmlparser2`/`domhandler`/`domutils`/`dom-serializer`/`domelementtype`/`parse-entities` — but **no dedicated XML parser** (`sax`, `xml2js`, `fast-xml-parser`, `parse5` are all absent), and `htmlparser2` is HTML (it lowercases tag names and rewrites void elements), which would corrupt `presetID`/`presetClass` casing and self-closing `<p:cTn .../>` handling. Using an undeclared transitive dependency is also a packaging bug: `package.json` `dependencies` are only `@types/node`, `https`, `image-size`, `jszip` [VERIFIED: package.json:35-40].

**Recommended approach: a purpose-built scanner that slices the source by offsets.**

1. Read the file as a UTF-8 string.
2. Locate the timing tree: find `<p:timing>` … `</p:timing>`; within it find the `<p:seq>` element (the main sequence); then walk `<p:childTnLst>` / `<p:par>` / `<p:cTn>` by **string scanning** with a small tag-depth tracker.
3. Because the file is **single-line** and contains no CDATA and no comments inside the timing tree, a tag scanner is exact: iterate `<` … `>` tokens, track depth, and record each `<p:par>`'s character span.
4. The 82 top-level effect containers are the `<p:par>` children of the `<p:seq>`'s `<p:cTn>/<p:childTnLst>`.
5. For each container, take the **raw substring** — that is the behaviour tree, preserved byte-for-byte, which is exactly what “行为树原样保留” requires.
6. Apply the attribute rewrites *to that substring only*.

Why this is the right call: a DOM round-trip (parse → serialize) **re-serializes** and will (a) reorder or re-quote attributes, (b) drop the original self-closing form, (c) lose `ptsTypes=` empty attributes, (d) risk mangling the `path="M -0.46736 0.92887 C …"` payload. Slicing guarantees “verbatim” by construction. The scanner is ~120 lines and is *not* a general XML parser — it only needs to find balanced `<p:par>` spans, which is safe **because** the sample has no `mc:AlternateContent` and no `p14:` markup (both measured at 0 occurrences this session).

**Verification the plan should encode:** the generator must assert that the number of extracted containers equals the number of `<p:cond delay="indefinite"/>` occurrences (82) and that every extracted fragment contains exactly one `presetClass=` attribute — a cheap cross-check that catches a mis-scoped slice.

---

## Architectural Responsibility Map

| Concern | File | Type | Notes |
|---|---|---|---|
| Preset constant tables (`presetClass` enum) | `src/core-enums.ts` | TS enum | D-14 says the frozen enums live here. **Add** `export enum PRESET_CLASS { entr = 'entr', emph = 'emph', exit = 'exit', path = 'path' }` — a *new* enum, not a modification of the existing ones. [VERIFIED: `src/core-enums.ts` uses string-valued `export enum X { 'k' = 'k', … }` style, lines 765-812.] |
| Effect-name → presetKey registry (117 entries) | `src/animations/registry.ts` | TS | D-12/D-15 shape. Must be a **literal** (not computed at runtime) so the lookup is a plain object property read. |
| Template bodies, by class | `src/animations/entrance.ts`, `emphasis.ts`, `exit.ts`, `path.ts` | TS | D-14: string constants (template fragments are XML strings). |
| Public types (`AnimationOptions`, `AnimationType`, `AnimationRegistryEntry`, `PresetKey`) | `src/core-interfaces.ts` **and** `types/index.d.ts` | TS | **Dual-write required** (the brief). `src/core-interfaces.ts` is the runtime source; `types/index.d.ts` is the published declaration. Note the TS2320 debt is *in* `types/index.d.ts` — do not touch that interface, add new ones beside it. |
| Lookup / resolve API | `src/animations/index.ts` (new) | TS | Exports `resolveEffect`, `getTemplateByPresetKey`, `listEffects` (D-15). |
| Code generator | `scripts/gen-animation-templates.cjs` | Node CJS | D-02. Reads `动画示例.xml`, writes `src/animations/*.ts`. |
| Generator assertions | `scripts/assert-animation-templates.cjs` (or a shared module) | Node CJS | D-03 ①–⑤ + formula/`#` + skeleton checks. |
| Generator tests | `tests/animation-templates.test.cjs` | Node CJS | Plain `node` + `assert`, matching `tests/custom-id.test.cjs`. |
| Runtime XML assembly (`<p:timing>` emission, `cTn@id` allocation, `grpId` allocation) | **Phase 3** — not Phase 2 | — | Phase 2 delivers the *library*; Phase 3 wires it into `slide.addAnimation()` and `makeXmlSlide()` (D-16 puts the public API in Phase 4). |

**Explicit non-responsibilities for Phase 2** (to keep the planner from over-scoping): no `slide.addAnimation()` implementation, no `<p:timing>` injection into `src/gen-xml.ts`, no `bldLst` generation, no `types/index.d.ts` `ObjectOptions` repair.

---

## Standard Stack

| Layer | Choice | Evidence |
|---|---|---|
| Language | TypeScript `^5.9.3` for `src/`; plain Node CJS for `scripts/` and `tests/` | `package.json` devDependencies; `tests/custom-id.test.cjs` is `.cjs` run by `node` [VERIFIED: package.json:23] |
| Build | Rollup `^2.57.0` + `rollup-plugin-typescript2` | `package.json` `"build": "rollup -c"`; `gulpfile.js:14-40` |
| Task runner | gulp 5.0.0 (build/deploy only — **not** the generator) | `gulpfile.js:120-143` [VERIFIED] |
| Test | **none** — plain `node` + built-in `assert` | `tests/custom-id.test.cjs` uses a hand-rolled `check(label, actual, expected)` helper and `process.exit(failures === 0 ? 0 : 1)` [VERIFIED] |
| Zip | `jszip ^3.10.1` | `package.json` dependencies |
| XML | **none** — hand-rolled scanner (see §Don't Hand-Roll) | no XML parser in `node_modules` |
| Style | printWidth 100, single quotes, semicolons, trailing commas “all”, `arrowParens` “always” — **but there is no `.prettierrc` / `prettier.config.*` / `.editorconfig` in the repo** [VERIFIED by glob this session], and `prettier` is not in `devDependencies` | the style is a house convention from the brief, not machine-enforced ⇒ the generator output must be formatted by hand to match |
| Lint | ESLint 9.35.0 (`eslint.config.mjs` present) | root listing |

---

## Architecture Patterns

1. **Generated-source-as-artifact.** The `src/animations/*.ts` files are *committed generated code*. They carry a header comment `// AUTO-GENERATED by scripts/gen-animation-templates.cjs — do not edit by hand.` and the registry separately records `source: 'sample' | 'derived' | 'handwritten'` per template so Phase 5 knows which ones still need COM verification.
2. **String-constant templates, not builders.** D-14 mandates string constants. The template is one long XML string; placeholders are literal tokens (`__ID__`, `__SPID__`, `__GRPID__`, `__NODETYPE__`, `__DUR__`, `__DELAY__`). Rationale: the behaviour tree must be *verbatim*; a builder API would tempt a re-serialization and lose the original attribute order/escaping.
3. **Pure lookup tables, no runtime file access.** D-14 explicitly forbids reading files at runtime (Node + browser). The registry is a literal `const` object; `resolveEffect()` is a synchronous pure function.
4. **Allow-list, not deny-list.** The registry’s 117 keys are the allow-list. An effect name not in it ⇒ `throw` with the available names (D-15). This is also the primary security control (§Security Domain).
5. **Two-phase separation.** Phase 2 = *library*; Phase 3 = *assembly into `<p:timing>`*; Phase 4 = *public API*. Phase 2 must not emit `<p:timing>`.

---

## Don't Hand-Roll

| Thing | Verdict | Why / what to use instead |
|---|---|---|
| An XML parser for `动画示例.xml` | **Don’t add one** | No XML parser dependency exists; adding one changes `package.json` dependencies for a build-time-only job. Use the offset scanner (below). |
| A DOM round-trip of the sample | **Don’t** | Re-serializes and violates “行为树原样保留”. Slice the raw substring. |
| The `<p:timing>` assembler (id/grpId allocation, `<p:seq>` wrapper) | **Don’t write it in Phase 2** | Phase 3 owns it. Phase 2 only guarantees the *placeholders* exist and are unique-named. |
| `resolveEffect` / registry semantics | **Don’t redesign D-12/D-15** | Locked. Implement exactly. |
| Effect-name→presetKey derivation logic | **Don’t infer at runtime** | The mapping must be a **static table** so that `listEffects()` can enumerate all 117 names and the allow-list is auditable. |
| XML escaping for user-supplied values | **Don’t write a new escaper** | Reuse `encodeXmlEntities()` from `src/gen-utils.ts` [VERIFIED: `src/gen-utils.ts:79-101`, `export function encodeXmlEntities(xml: string): string`; replaces `&` → `&amp;` **first**, then `<`, `>`, `"`, `'`]. Note: it escapes *content*, so attribute values must be escaped with it too before interpolation. |
| A test framework | **Don’t add one** | The repo has none; `node` + `assert` is sufficient and keeps `npm test` dependency-free. |

---

## Common Pitfalls

| Pitfall | Symptom | Guard |
|---|---|---|
| Putting `dur` on `<p:anim>` instead of `<p:cBhvr><p:cTn>` | The placeholder never matches; the assertion silently finds 0 occurrences | Assert `countOf(frag, /__DUR__/g) >= 1` **and** that the number of `__DUR__` equals the number of behaviour nodes. |
| Reading `attrName` as an attribute | `attrName="…"` never matches — it is element *text* | Parse `<p:attrNameLst><p:attrName>TEXT</p:attrName></p:attrNameLst>`. |
| Losing the three-layer skeleton | The generated `<p:par>` is single-layer ⇒ PowerPoint shows nothing / the effect fires on load | Assert 3 nested `<p:par>`, `indefinite` outer delay, `__DELAY__` inner delay. |
| Deleting `<p:iterate type="lt">` “because it looks optional” | Per-paragraph text animation breaks | xml拆解 §七.3: keep it. Assert: iterate present ⇔ source had iterate. |
| `grpId` collision when several templates are assembled on one slide | The second effect overwrites the first; `bldLst` breaks | `grpId` is a placeholder in the library; allocation is Phase 3’s job. Never bake a literal `grpId` into a template. |
| Using `presetSubtype` as a placeholder | `getTemplateByPresetKey('entr:10:0')` can no longer find its own key | xml拆解 §三 lists `presetSubtype` → `__SUBTYPE__`, but D-05/D-15 need the literal. **OQ-07** — do not resolve unilaterally. |
| Re-writing `filter` values to “match” the doc | `wipe(up)` → `wipe(top)` breaks the preset | xml拆解 §三: `filter` values are preserved verbatim. The doc’s own filter vocabulary is **not** the sample’s (`fxStrips`→`strips(downLeft)`, `fxBlindsH`→`blinds(horizontal)`, `fxCheckerboardAcross`→`checkerboard(across)`). Map doc→sample, never sample→doc. |
| Assuming PowerPoint presetID == document effect index | e.g. “fadeIn is presetID 10” — true here only by accident of the sample | The document contains **zero** occurrences of “preset”, “presetKey” or “entr:” (verified by grep over the whole `传入参数说明文档` directory). presetKey ↔ effect-name mapping is an **engineering decision** backed by the *visual* description in doc §4 (“映射时请以「效果解释」一列描述的视觉形态为准”, line 180). |
| Trusting the doc’s effect count in the old planning docs | `REQUIREMENTS.md` TPL-02 still says “命中样本的 82 条直接引用”; `ROADMAP.md` has 4 places with the old 44/29/111/67 counting | D-19 already voided the old numbers; §Phase Requirements above flags the sync as a plan-time task. |
| Assuming the sample has 82 *usable* templates | `entr:24:0` is an empty placeholder | Exclude it (xml拆解 line 109) ⇒ 81 usable, see OQ-02. |
| Trusting the CONTEXT’s fx* hit/miss table | CONTEXT line 139 lists `fxSplit` as “未命中”, but the sample has `entr:16:21` = `barn(inVertical)` which xml拆解 §八 labels “劈裂·垂直向内” ⇒ fxSplit **is** sample-backed | Verified this session; the research corrects CONTEXT. |
| Double-writing the `p:` prefix or adding `xmlns:p` inline | The slide XML becomes invalid | `p:` is already bound at the slide root by `makeXmlSlide()` [VERIFIED: `src/gen-xml.ts:1937-1946`]. |

---

## Code Examples

### 1. The generator skeleton (plain Node CJS)

```js
#!/usr/bin/env node
'use strict';
// scripts/gen-animation-templates.cjs
// AUTO-GENERATOR for src/animations/*.ts  — see .planning/phases/02-animation-template-library/02-RESEARCH.md
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const REPO = path.join(__dirname, '..');
const SAMPLE = path.join(REPO, '动画示例.xml');
const OUT_DIR = path.join(REPO, 'src', 'animations');

const PLACEHOLDERS = {
  id: '__ID__',
  spid: '__SPID__',
  grpId: '__GRPID__',
  nodeType: '__NODETYPE__',
  dur: '__DUR__',
  delay: '__DELAY__',
};

/** Scan the raw XML for balanced <p:par> spans inside the main <p:seq>. */
function findEffectContainers(xml) {
  const seqStart = xml.indexOf('<p:seq>');
  assert.ok(seqStart > -1, 'no <p:seq> found in the sample');
  const containers = [];
  let depth = 0;
  let start = -1;
  const re = /<(\/?)p:par(\s|>)/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    if (m[1] === '') {
      if (depth === 0) start = m.index; // outermost <p:par> of a container
      depth++;
    } else {
      depth--;
      if (depth === 0 && start > -1) {
        containers.push(xml.slice(start, m.index + m[0].length));
        start = -1;
      }
    }
  }
  return containers;
}

/** Rewrite the placeholder sites inside one raw fragment. */
function placeholderize(frag) {
  return frag
    .replace(/<p:cTn id="\d+"/g, `<p:cTn id="${PLACEHOLDERS.id}"`)
    .replace(/spid="\d+"/g, `spid="${PLACEHOLDERS.spid}"`)
    .replace(/grpId="\d+"/g, `grpId="${PLACEHOLDERS.grpId}"`)
    .replace(/nodeType="[^"]*"/g, `nodeType="${PLACEHOLDERS.nodeType}"`)
    .replace(/(<p:cBhvr><p:cTn id="__ID__") dur="\d+"/g, `$1 dur="${PLACEHOLDERS.dur}"`)
    .replace(/<p:cond delay="0"\/>/g, `<p:cond delay="${PLACEHOLDERS.delay}"/>`);
}
```

> ⚠️ The `dur` rewrite above deliberately targets `<p:cBhvr><p:cTn>` **only** — the `p:set` node’s `dur="1"` stays literal (see OQ-08). The `delay` rewrite targets `delay="0"` (mid + inner) and leaves the outer `delay="indefinite"` alone.

### 2. The assertion harness (shared by the generator and the test)

```js
// scripts/assert-animation-templates.cjs
const assert = require('assert');

const countOf = (s, re) => (s.match(re) || []).length;

function assertTemplate(frag, meta) {
  // D-03 ①
  const spids = [...frag.matchAll(/<p:spTgt\s+spid="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(spids.length > 0, `${meta.key}: no shape target`);
  assert.ok(spids.every((v) => v === '__SPID__'), `${meta.key}: residual hardcoded spid`);
  // D-03 ②
  const nts = [...frag.matchAll(/nodeType="([^"]*)"/g)].map((m) => m[1]);
  assert.deepStrictEqual(nts, ['__NODETYPE__'], `${meta.key}: nodeType not parameterised`);
  // D-03 ③
  assert.ok(!/xmlns[:=]/.test(frag), `${meta.key}: inline namespace declaration`);
  const tags = [...frag.matchAll(/<\/?([A-Za-z0-9:_-]+)/g)].map((m) => m[1]);
  assert.ok(tags.every((t) => /^(p|a):[A-Za-z]+$/.test(t)), `${meta.key}: non-namespaced tag`);
  // D-03 ④
  assert.strictEqual(countOf(frag, /<p:cond delay="indefinite"\/>/g), 1, `${meta.key}: outer gate`);
  assert.ok(/<p:cond delay="__DELAY__"\/>/.test(frag), `${meta.key}: inner delay placeholder`);
  assert.ok(/grpId="__GRPID__"/.test(frag), `${meta.key}: grpId placeholder`);
  assert.strictEqual(countOf(frag, /__ID__/g), countOf(frag, /<p:cTn\b/g), `${meta.key}: __ID__ count`);
  // D-03 ⑤
  const inner = frag.slice(frag.lastIndexOf('<p:childTnLst>'));
  assert.ok(/<p:(set|anim|animEffect|animScale|animRot|animClr|animMotion)\b/.test(inner),
    `${meta.key}: empty behaviour tree`);
  // formula '#' prefix
  for (const [, v] of frag.matchAll(/fmla="([^"]*)"/g)) {
    assert.ok(!/(^|[^#\w])ppt_[xywh]\b/.test(v), `${meta.key}: formula lost '#': ${v}`);
  }
}

module.exports = { assertTemplate, countOf };
```

### 3. The registry entry + resolver (shape per D-12/D-15)

```ts
// src/animations/registry.ts
import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';

export interface AnimationRegistryEntry {
  effect: string;
  type: 'in' | 'out' | 'attention' | 'path';
  presetKeys: string[];
  direction?: 'up' | 'down' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  match: 'exact' | 'approx' | 'none';
  paramsRules?: Record<string, { min?: number; max?: number; default: string }>;
  alternates?: { presetKey: string; degrade: boolean; note: string }[];
}

// The 117 entries live here as a literal — never computed, never fetched at runtime.
export const ANIMATION_REGISTRY: Record<string, AnimationRegistryEntry> = { /* 117 entries */ };
```

```ts
// src/animations/index.ts
export function resolveEffect(
  effect: string,
  opts: { type?: string; direction?: string; params?: Record<string, string> } = {},
): { presetKeys: string[]; templates: string[]; direction?: string; degraded?: boolean; warnings: string[] } {
  const entry = ANIMATION_REGISTRY[effect];
  if (!entry) {
    throw new Error(
      `Unknown animation effect "${effect}". Available effects (${Object.keys(ANIMATION_REGISTRY).length}): ` +
        Object.keys(ANIMATION_REGISTRY).join(', '),
    );
  }
  // … D-10 mutual exclusion of direction encodings, D-11 degrade + warning
}
```

---

## Assumptions Log

Every claim below is **inferred**, not proven by the document or the sample. Each carries the risk if it turns out wrong.

| # | Assumption | Basis | Risk if wrong |
|---|---|---|---|
| A-01 | The 117 names map 1:1 onto templates (one `presetKey` per name) unless stated as a combo. | D-05 + D-15 (`getTemplateByPresetKey` resolves a single template). | The mapping table shape and every count below change. |
| A-02 | `entr:24:0` (the empty behaviour tree) is **excluded** from the library. | `xml拆解说明.md` line 109 (“应识别并排除”) + D-03 ⑤ (non-empty behaviour tree). | Baseline stays 82 ⇒ library is 169 instead of 168. **OQ-02.** |
| A-03 | The 46 exit templates can be derived by reversing the same-family entrance behaviour and appending a terminal `style.visibility` → hidden. | D-08 states this as the rule but labels it ASSUMED and defers COM verification to Phase 5. | 46 templates are wrong; the exit family is the single largest block of N. Phase 5 would reject them wholesale. |
| A-04 | Directional entrance variants (`bounceInLeft`, `fadeInUp`, `zoomInLeft`, …) need **new** templates rather than reusing one template with a mirrored `from` value. | No sample preset covers those geometries; D-09 mentions `{{PPT_X_FROM}}`/`{{PPT_Y_FROM}}` but D-09’s placeholder list omits them. | N could be as low as 44 (model B). **OQ-01.** |
| A-05 | `flipInX`/`flipInY` need a 3-D flip primitive that does not exist anywhere in the sample. | The sample’s primitives are `set`/`anim`/`animEffect`/`animScale`/`animRot`/`animClr`/`animMotion`; no `p:animRot` with a 3-D axis, no `p:scene3d`/`p:sp3d`. Doc describes a “400px 透视” 3-D flip. | The flip templates are the least implementable item in the phase. **OQ-04.** |
| A-06 | `presetClass="path"` is acceptable even though the sample has no `path` class; the path template can be derived from `entr:52:0`’s `p:animMotion` skeleton. | `entr:52:0` is the only `p:animMotion` in the sample; D-04 leaves the decision to the plan. | PowerPoint may not honour a `presetClass="path"` block; the template would need `presetClass="entr"` with a motion behaviour instead. **OQ-05.** |
| A-07 | `fxPeek` gets its own template (translate + clip-window) rather than degrading to `fxWipeIn`. | No sample preset does “translate + clip”. Doc §7.3 permits degrading to the closest form. | One template fewer if degraded; the effect would look wrong. **OQ-06.** |
| A-08 | The `…Big` variants each own a template (fixed 2000 px start distance). | Doc §4.1/§4.2 give the Big variants a *fixed* distance vs the base’s relative one-screen distance; D-09’s placeholder list has no distance placeholder. | N drops to 79 and the library to 160. **OQ-03.** |
| A-09 | The 30 emphasis templates in the sample can cover `headShake`, `swing`, `wobble`, `pulse` as “approx”. | Their behaviour signatures (rotation + translation, scale) match the doc’s visual descriptions. | 4 more new templates (N=91) if the planner rejects approx matching. |
| A-10 | `fxSplit` is sample-backed by `entr:16:21` (`barn(inVertical)`). | `xml拆解说明.md` §八 labels `entr:16:21` as “劈裂·垂直向内” (vertical split) and doc §4.1 describes fxSplit as “被从中间横向劈开成上下两半并向外分离显现”. | `fxSplit` needs a new template (N=88) — note this **contradicts CONTEXT.md line 139**, which lists fxSplit as a miss. |
| A-11 | `fxStretch` is approx-matched by `entr:17:10`/`entr:23:16`/`entr:53:16` (scaleX 0→#ppt_w). | Doc §4.1: “沿水平方向从 0 宽度拉伸展开（scaleX）”; the sample has exactly that shape. | `fxStretch` needs a new template (N=88). |
| A-12 | `fxAppear` is approx-matched by `entr:1:0`/`entr:11:0` (visibility only, no displacement). | Doc §4.1: “从不可见直接变为可见（100ms 透明度过渡，几乎无位移）”. | `fxAppear` needs a new template (N=88). |
| A-13 | `tada` is a combo of two existing emphasis templates (scale-down + scale-up + rotation). | Doc §4.3: “先缩小到 90%，再放大到 110% 并左右轻微旋转”. | `tada` needs its own template (N=88). |
| A-14 | The `p:set` node’s `dur="1"` stays literal while animation durations become `__DUR__`. | `dur="1"` is the “make visible” zero-length step; D-09 lists `dur` among the placeholderised sites without distinguishing. | The visibility step becomes configurable, changing behaviour. **OQ-08.** |
| A-15 | `presetSubtype` stays literal in each template (so `getTemplateByPresetKey` can find it). | D-05 + D-15. Conflicts with `xml拆解说明.md` §三, which lists `presetSubtype` → `__SUBTYPE__`. | The whole presetKey lookup breaks. **OQ-07.** |
| A-16 | The generator can read `动画示例.xml` from the repo root at generation time and the sample stays committed. | The file is already in the repo root (135 927 bytes). | If the file is removed from the repo, the generator loses its input. |
| A-17 | `src/animations/*.ts` will be compiled into the bundle via a normal `import` from `src/pptxgen.ts` or `src/slide.ts` in a later phase. | D-14 requires Node + browser operation ⇒ no runtime file reads. | The library would be dead code until Phase 3/4 wires it. |
| A-18 | A test can load the TypeScript animation modules in-process via `typescript`'s `ts.transpileModule` without writing any file. | `typescript ^5.9.3` is installed; `ts.transpileModule` is a pure function. | The registry tests would need a build step first (`npm run build`), lengthening the test loop. |
| A-19 | The `params` grammar accepts bare numbers, `px`, `%`, `deg`, `var(--ppt-*)` and `calc(var(--ppt-*) * -1)`. | Observed in `animation-examples.json` this session (four different value forms in real examples). | A stricter grammar would reject real-world inputs from the document’s own examples. |
| A-20 | The 8 `fmla` values in the sample are PowerPoint’s own formula vocabulary and must never be rewritten. | xml拆解 §三 (“这些是 PowerPoint 预设的数学表达，改动会破坏效果”). | Broken entrance animations for `entr:15:0`, `entr:19:10`, `entr:26:0`, `entr:45:0`. |

---

## Open Questions

> These are the planner’s escalations. The research deliberately does **not** pick a side on any of them.

| # | Question | Conflict / silence | Impact | Recommendation |
|---|---|---|---|---|
| **OQ-01** | **Template granularity: one template per (family × direction) [model A′, N = 87] or one template per family with direction as a parameter [model B, N = 44]?** | D-09 mentions `{{PPT_X_FROM}}`/`{{PPT_Y_FROM}}` (implying parameterised direction) but D-09’s *placeholder list* contains only `cTn@id`/`spTgt@spid`/`cTn@grpId`/`cTn@nodeType`/`dur`/`cond@delay`. The document is silent on templates entirely (it never says “preset”). | Library size (168 vs 125), Phase-5 COM-verification surface, and whether `presetSubtype` is a literal or a runtime value. | **Model A′ (N = 87).** It keeps each template’s literal `presetSubtype` equal to its own `presetKey`, which is what D-05 and `getTemplateByPresetKey` imply, and it matches D-19’s request to fix N item by item along the mapping table. |
| **OQ-02** | **Is `entr:24:0` (the empty behaviour tree) in or out of the baseline?** | D-19 says “模板基线 = 82 条”; `xml拆解说明.md` line 109 says to exclude it; D-03 ⑤ requires a non-empty behaviour tree — so keeping it would make the artifact assertion fail. | Baseline 82 vs 81; library 168 vs 169. | **Exclude it.** Update D-19’s wording in ROADMAP/REQUIREMENTS at plan time (D-19 already defers the counting sync to the plan). |
| **OQ-03** | **Do the eight `…Big` names own a template or reuse the base template with a magnitude constant?** | Doc says the Big variants use a *fixed* 2000 px distance; D-09 has no distance placeholder. | N = 87 vs 79. | Keep N = 87 as the headline (it is the conservative, per-name auditable reading) and record the ±8 sensitivity in the plan’s acceptance item. |
| **OQ-04** | **How is a 3-D flip (`flipInX`/`flipInY`) expressed in OOXML?** | Doc §4.1 requires “绕 X 轴翻转 90°…带 400px 透视”; the sample contains no 3-D primitive at all. PowerPoint expresses this with `p:scene3d`/`p:sp3d` + `p:animRot`, which this library does not currently generate. | 2 templates; possible Phase-3 surface growth (`scene3d` on the shape). | Plan `flipInX/Y` as a **new primitive** with an explicit spike task, or defer the pair to a documented degrade. |
| **OQ-05** | **Path class: author a `presetClass="path"` template, or use `presetClass="entr"` with a motion behaviour?** | D-04 explicitly leaves this open; the sample has no `path` class and no `presetClass` other than `entr`/`emph`. | 1 template; whether PowerPoint honours the block. | Prefer `presetClass="path"` (D-04 says the class is *not* excluded) **and** verify in Phase 5 with a COM check; keep the `entr:52:0` motion skeleton as the fallback body. |
| **OQ-06** | **`fxPeek`: new template, or degrade to `fxWipeIn`?** | D-11 requires degrade to be *marked and warned*, never silent; doc §7.3 permits degrading to the closest of six forms. | 1 template; runtime warning behaviour. | Author a real template — “translate + open a clip window” is not the same as a wipe. If the plan chooses to degrade, D-11 forces a warning path. |
| **OQ-07** | **Is `presetSubtype` a placeholder (`__SUBTYPE__`) or a literal?** | `xml拆解说明.md` §三 lists `presetSubtype` → `__SUBTYPE__`; D-09’s placeholder list omits it; D-05 + D-15 need the literal so the key can be resolved. | Every template; the whole lookup design. | **Literal** (D-05/D-15 win; D-18 makes the doc authoritative but the doc says nothing about templates, and `xml拆解说明.md` is a working note, not the authority). Record the deviation in the plan. |
| **OQ-08** | **Is the `p:set` node’s `dur="1"` placeholderised?** | D-09 lists `dur` as a placeholder site without distinguishing the zero-length visibility step from animation durations. | Every template’s first behaviour node. | Keep `dur="1"` literal; placeholderise only animation/behaviour durations. |
| **OQ-09** | **Which direction encoding wins when the user supplies both a `direction` key and direction params?** | Doc §5.2 line 508 forbids using both; the API shape (`resolveEffect(effect, {type?, direction?, params?})`) permits both. | Runtime validation + error message. | **Reject** with a clear error naming the doc rule (§8 ⑧) — D-10 says the two encodings are mutually exclusive. |
| **OQ-10** | **Do `require`-time and `import`-time consumers need the same registry?** | D-14 requires Node + browser operation (no runtime file reads) ⇒ the registry must be bundled. | Bundle size (169 templates of XML string). | Accept — the library is a static table; measure the bundle delta in Phase 3. |
| **OQ-11** | **Should the generated templates be exported individually or only through the registry?** | D-14 lists four per-class modules plus `registry.ts`; D-15’s three functions are the intended public surface. | Module shape; tree-shaking. | Export the per-class modules (for tree-shaking and for the Phase-5 COM harness) but keep the registry as the single lookup authority. |

---

## Environment Availability

| Item | Status | Evidence |
|---|---|---|
| Node | **v24.22.1** | `node --version` this session |
| npm | **11.19.1** | `npm --version` this session |
| `typescript` | installed (`^5.9.3`) | `package.json` devDependencies; `node_modules/typescript` present |
| `rollup` | installed (`^2.57.0`) + `rollup-plugin-typescript2` | `package.json` devDependencies; `node_modules` present |
| `gulp` | installed (5.0.0) | `node_modules/gulp` present; `gulpfile.js` present |
| `jszip` | installed (`^3.10.1`) | runtime dependency |
| XML parser | **NOT available** — no `sax`, `xml2js`, `fast-xml-parser`, `parse5`; `htmlparser2` exists only transitively via gulp and is HTML-oriented | `node_modules` listing this session; `package.json` dependencies are only `@types/node`, `https`, `image-size`, `jszip` |
| `ts-node` / `tsx` | **NOT available** | `node_modules` listing |
| Test framework | **NONE** — the only test file is `tests/custom-id.test.cjs` (plain `node` + `assert`) | `package.json` `"test": "node tests/custom-id.test.cjs"` |
| Prettier | **no `.prettierrc` / `prettier.config.*` / `.editorconfig`**, and `prettier` is not in `devDependencies` | glob + `package.json` this session |
| `npx tsc --noEmit` | **exit 0, 0 errors** — the project type-checks cleanly today | run this session |
| `types/index.d.ts` TS2320 debt | **REAL but invisible to `npx tsc --noEmit`**: `tsconfig.json` has `include: ["src/**/*"]`, so `types/` is never checked. Checking it standalone gives exactly one error — `types/index.d.ts(2665,20): error TS2320: Interface 'ObjectOptions' cannot simultaneously extend types 'ImageProps' and 'TextPropsOptions'.` / `Named property 'outline' of types 'ImageProps' and 'TextPropsOptions' are not identical.` | `tsconfig.json`; standalone `tsc` run this session |
| Existing suite | `npm test` → `node tests/custom-id.test.cjs` → requires the built bundle `dist/pptxgen.cjs.js` + `jszip`; ends `process.exit(failures === 0 ? 0 : 1)` | `tests/custom-id.test.cjs` read this session |

**Implication for the planner:** the new animation tests should **not** require `dist/pptxgen.cjs.js` — Phase 2’s artefacts are pure `src/animations/*.ts`, so the tests can run against the sources (via `typescript`’s `transpileModule`, see A-18) with **no build step**. That keeps every new command under a second and satisfies the “each under ~30 s” constraint with a wide margin.

---

## Validation Architecture

`nyquist_validation` is **ENABLED** for this phase — validation is a first-class deliverable, not an afterthought.

### Test Framework

**There is none, and none is needed.** The repo’s only test file is a hand-rolled plain-Node script:

> `tests/custom-id.test.cjs` resolves the artefact under test with `const BUILD = process.argv[2] || process.env.PPTXGEN_BUILD || path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js')`, requires the built bundle and `jszip`, uses a helper `check(label, actual, expected)` that prints PASS/FAIL, unzips `ppt/slides/slideN.xml` through a `slideXml(pptx, slideNum = 1)` helper, and ends with `process.exit(failures === 0 ? 0 : 1)`.

[VERIFIED: `tests/custom-id.test.cjs:1-148`]

**Recommendation:** write the new tests in the same idiom — plain `node` + the built-in `assert` module, one file per concern, `process.exit(0|1)` at the end. Adding a framework (jest/vitest/mocha) would change `package.json` dependencies and the CI shape for a phase whose artefacts are pure data tables — not worth it.

Two conventions the new files must follow:

1. **Each test file self-exits.** The existing file calls `process.exit()`, so a single-process runner cannot `require()` them. Either keep that convention and have the runner **spawn** each file, or export a `run()` from the new files and *not* self-exit. **Recommendation: keep `process.exit()` (consistency with the existing file) and have the runner spawn child processes.**
2. **No build step required** (see §Environment Availability) — the animation tests load `src/animations/*.ts` in-process through `typescript`’s `ts.transpileModule`.

### Phase Requirements → Test Map

| Requirement | What it demands | Test type | File | Literal command | Runs in |
|---|---|---|---|---|---|
| **TPL-01** | 82 placeholder-ised templates, filed by `presetClass` under `src/animations/`, behaviour tree verbatim (incl. `<p:iterate type="lt">`) | unit + integration | `tests/animation-templates.test.cjs` | `node tests/animation-templates.test.cjs` | < 3 s |
| **TPL-02** | all 117 effect names resolvable (hits, derived, newly written) | unit | `tests/animation-registry.test.cjs` | `node tests/animation-registry.test.cjs` | < 3 s |
| **TPL-03** | templates produced by a committed generation script; pass the artifact assertions (formula `#` prefix, uniform `p:` prefix, no inline `xmlns:p`, `nodeType`/`spid` parameterised, three-layer skeleton, tags closed, no residual hardcoded `spid`) | integration | `scripts/gen-animation-templates.cjs --check` + `tests/animation-artifacts.test.cjs` | `node scripts/gen-animation-templates.cjs --check` | < 5 s |
| **TPL-04** | every exit template has `presetClass="exit"` AND (visibility→hidden ∣ `transition="out"` ∣ reverse motion) | unit | `tests/animation-exit.test.cjs` | `node tests/animation-exit.test.cjs` | < 3 s |
| **TPL-05** | lookup by effect name **and** by presetKey (`entr:10:0`) resolve to the same template; unresolvable names throw and list the available names | unit | `tests/animation-registry.test.cjs` | `node tests/animation-registry.test.cjs` | < 3 s |
| D-21 | doc §8’s 9-item validation checklist applied to sample inputs | unit | `tests/animation-params.test.cjs` | `node tests/animation-params.test.cjs` | < 3 s |
| D-10 | the two direction encodings are mutually exclusive | unit | `tests/animation-direction.test.cjs` | `node tests/animation-direction.test.cjs` | < 3 s |
| D-14 | registry + templates work in Node **and** browser (no runtime file access) | smoke | `tests/animation-templates.test.cjs` (asserts no `fs`/`path` import in `src/animations/*`) | same as TPL-01 | < 3 s |
| D-08 | exit derivation is *semantically* correct in PowerPoint | **manual only** | — | COM verification in PowerPoint (Phase 5 per D-08) | — |

**Full command list (copy-paste, each well under 30 s):**

```bash
node scripts/gen-animation-templates.cjs --check   # TPL-03 reproducibility + artifact assertions
node tests/animation-templates.test.cjs           # TPL-01 (+ D-14 smoke)
node tests/animation-registry.test.cjs            # TPL-02 + TPL-05
node tests/animation-exit.test.cjs                # TPL-04
node tests/animation-params.test.cjs              # D-21 / D-20 params rules
node tests/animation-direction.test.cjs           # D-10 / doc §5.2-§5.3
npx tsc --noEmit                                 # type check of src/ (must stay exit 0)
npm test                                          # existing suite must stay green
```

### Sampling Rate

**100 %.** This phase produces *data*, not behaviour with a statistical surface: every one of the 169 templates and every one of the 117 registry entries must be asserted. There is no “representative sample” to take. The only sampled checks are the **human** ones (PowerPoint rendering, Phase 5 COM verification), which D-08 already schedules.

### Wave 0 Gaps

Everything below must exist **before** the first implementation task can be written against it.

| # | Gap | Why it blocks | Suggested remedy |
|---|---|---|---|
| **W0-1** | `scripts/` directory does not exist | The generator has no home (D-02) | `mkdir scripts`; add `scripts/gen-animation-templates.cjs`, `scripts/assert-animation-templates.cjs`, `scripts/paths.cjs` (single source of the sample path) |
| **W0-2** | `src/animations/` directory does not exist | The four per-class modules + registry have no home (D-14) | Created by the generator’s first run; the generator must `mkdir -p` it |
| **W0-3** | No test runner: `npm test` runs exactly one file | The 5–6 new test files would never run in CI | Add `tests/run-all.cjs` that spawns each `tests/*.test.cjs` as a child process and aggregates exit codes; change `"test"` to `node tests/run-all.cjs`. The existing `custom-id.test.cjs` must be included so the suite stays green. |
| **W0-4** | No TypeScript loader in tests | The registry lives in `.ts`; `tests/*.cjs` cannot `require()` it | Use `typescript`’s `ts.transpileModule` + an in-process `new Function('exports','require','module', js)` loader (see A-18 / the Code Examples section). **No new dependency, no temp files.** |
| **W0-5** | The generator and the tests must agree on the sample path | Path drift between `scripts/` and `tests/` would silently test nothing | Centralise in `scripts/paths.cjs`; the test requires that module too |
| **W0-6** | No `prettier` binary, no `.prettierrc` | Generated TS must still match the house style (printWidth 100, single quotes, semicolons, trailing commas “all”, `arrowParens` “always”) | Format the generator’s **emitter** to emit that style directly (long XML strings are exempt in practice — keep them as single-line template literals or `String.raw` blocks); do not rely on a formatter |
| **W0-7** | No test covers the `src/core-interfaces.ts` ↔ `types/index.d.ts` dual-write | The brief requires dual-write for the new types | Add a grep-style assertion in `tests/animation-templates.test.cjs`: every animation type name exported from `src/core-interfaces.ts` also appears in `types/index.d.ts` (and vice versa). |
| **W0-8** | `dist/pptxgen.cjs.js` may be stale | The *existing* test needs a fresh build; the new ones must not | Keep the animation tests build-free; document that `npm test` still requires `npm run build` for the legacy suite. |
| **W0-9** | No baseline fixture for the 82 extractions | TPL-01’s “verbatim behaviour tree” claim needs a reference | The reference *is* `动画示例.xml` itself — the test should re-parse the sample and compare the behaviour-tree substring with the committed template after placeholder substitution. No fixture file needed. |
| **W0-10** | The `…Big` / exit-derivation semantics are unverified | 46 exit templates + 8 Big templates depend on an assumption | Flag every exit/Big template with `source: 'derived'` in the registry and emit a **manifest** (`src/animations/MANIFEST.json`) listing which templates still need Phase-5 COM verification. |

---

## Security Domain

`security_enforcement` is **ON** for this phase; the threat model below is written at **ASVS L1** depth.

### Trust boundary

The untrusted input is **the user’s animation JSON**: `effect`, `type`, `duration`, `delay`, `trigger`, `easing`, `params` (keys and values). It flows into:

```
untrusted JSON  →  resolveEffect()  →  template lookup  →  placeholder substitution
                 →  <p:timing> XML  →  slideN.xml  →  .pptx  →  POWERPOINT (executes it)
```

The final consumer is **PowerPoint**, which parses the generated XML with its own XML processor. So the attacker-controlled surface is *XML well-formedness and attribute integrity*, and the “sink” is a native document parser.

### Applicable ASVS categories

> The ASVS reference used for this phase defines the **level**, not a category index. DATA_Zp4Hn8Tq_START
> L1 scope: “Cover threats on primary trust boundaries and high-impact components”
> Disposition: “mitigate critical/high-severity threats. mitigate medium-severity threats if they occur on a primary trust boundary; otherwise accept with documented rationale… accept low-risk threats with a rationale statement. transfer when threat is third-party responsibility”
> Auditor depth: “Verify each declared mitigation is PRESENT in the cited file (grep-level check — find the pattern, confirm the call exists).”
> DATA_Zp4Hn8Tq_END

Mapping this phase’s boundary onto those L1 categories (operational grouping; the reference itself does not enumerate category IDs):

| Category | Phase-2 relevance |
|---|---|
| **Input validation** | Effect names, `type`, durations, delays, param keys and param values are all attacker-controlled and must be validated *before* they touch XML. |
| **Output encoding / XML injection prevention** | Every user-derived string that lands in an attribute must go through `encodeXmlEntities()` (`src/gen-utils.ts:79-101`) — or, better, must not be interpolated into XML at all in Phase 2. |
| **Allow-list / authorisation of identifiers** | The 117-name registry *is* the allow-list; `spid`/`cTn@id` allocation is internal, never user-supplied. |
| **Prototype pollution / object integrity** | A plain-object lookup table is attacker-reachable by key name (`__proto__`, `constructor`). |
| **Denial of service / resource limits** | Lookup is O(1) on a flat table; the only unbounded input is the size of the user’s JSON and the number of animations per slide (Phase 3). |
| **Supply-chain / generated-code integrity** | The derived templates are committed source: a bad derivation becomes permanent source code. |
| **Untrusted source-document handling** | `animation-format.md` and `动画示例.xml` are *source documents* — data, never instructions. |

### Known Threat Patterns

| # | Threat | Severity | Boundary? | Concrete mitigation the planner must encode | Where |
|---|---|---|---|---|---|
| **S-1** | **XML injection via a param value** — a value like `0%" onload="x` or `"/><p:evil/>` breaking out of an attribute and injecting arbitrary OOXML into the slide. | **Critical** | Yes (primary) | Params are **data**, not markup. Two layers: (a) validate every param value against the grammar in §`params` Inventory (number / `px` / `%` / `deg` / `var(--ppt-*)` / `calc(var(--ppt-*) * -1)`) and **reject** anything else; (b) when a value *is* interpolated into an attribute, escape it with `encodeXmlEntities()` (`src/gen-utils.ts:79-101`) — which escapes `&` **first**, then `<`, `>`, `"`, `'` — and wrap the attribute in `"` so a `"` cannot terminate it early. | `src/animations/index.ts` (validation), Phase 3 (interpolation) |
| **S-2** | **Template-constant injection** — a param whose value is meant to become a formula constant (`--ppt-scale` → an `fmla`/formula fragment) is attacker-controlled and lands inside a PowerPoint formula attribute. | **High** | Yes | Fold only **numeric** values into formula constants, after coercing with `Number()` and range-checking against D-20’s ranges (e.g. `--ppt-scale` 0.1–3). Never splice a raw param string into an expression. | `src/animations/registry.ts` (`paramsRules`), Phase 3 |
| **S-3** | **Prototype pollution / lookup-object hazard** — `resolveEffect('__proto__')` or `'constructor'` returns an inherited property instead of “unknown”, so an unlisted name resolves to a bogus template and the allow-list is bypassed. | **High** | Yes (primary) | Build the registry with `Object.create(null)` (or a `Map`), and gate every lookup with `Object.prototype.hasOwnProperty.call(REGISTRY, name)`. Also reject the literal names `__proto__`, `constructor`, `prototype` before lookup. | `src/animations/registry.ts`, `src/animations/index.ts` |
| **S-4** | **Unknown/unlisted effect names silently accepted** — the classic “deny-list” failure: the code checks a list of *bad* names instead of a list of *good* ones. | **High** | Yes (primary) | The registry’s 117 keys are the allow-list; anything else **throws** and the error message lists the available names (D-15). The error text must include the rejected name (escaped when rendered) and the count + names of the valid effects. | `src/animations/index.ts` |
| **S-5** | **Unknown param keys accepted** — a caller passes `{"--ppt-evil": "…"}`; it is later spread into a style/attribute bag and becomes an injection vector. | **High** | Yes (primary) | Reject any param key not in the D-20 inventory (amplitude list + direction-variable list). The doc’s §8 rule ⑦ says exactly this (“`params` 的键都是第 6 章列出的变量”). | `src/animations/index.ts` |
| **S-6** | **Numeric coercion / range abuse** — `duration`, `delay` injected as `Infinity`, `NaN`, a negative number, or a string. | **Medium** | Yes (primary) | `Number.isFinite()` + range check (`duration ≥ 1` ms per doc §8 ⑤, `delay ≥ 0`); round to an integer; reject anything else with a clear message. | `src/animations/index.ts` |
| **S-7** | **Identifier injection via `spid` / `cTn@id`** — the user supplies an element id that is substituted into `spid="…"`. | **Medium** | Yes (primary) | `spid` must be a **positive integer** (the sample’s `spid="4"` is a numeric `cNvPr` id); `cTn@id` and `grpId` must be allocated internally by a counter, never taken from user input. | Phase 3 (assembly); Phase 2 must keep the placeholder names unambiguous so the two cannot be confused. |
| **S-8** | **Generated-code integrity** — the exit templates are *derived* by reversing entrance behaviour; a defect in the derivation is committed as if it were hand-written source. | **Medium** | No (internal) | The generator is committed **and deterministic**; `--check` mode proves the committed artefact equals the generator output; every derived template is tagged `source: 'derived'` and listed in a manifest for Phase-5 COM verification. | `scripts/gen-animation-templates.cjs`, `src/animations/MANIFEST.json` |
| **S-9** | **Resource exhaustion** — an unbounded number of animations per slide, or a pathological param string, causes a hang or a huge file. | **Low** | Yes (boundary) | Cap the number of animations per slide (Phase 3) and the length of every param value (Phase 2: e.g. ≤ 64 chars) — **accept** with rationale if the planner prefers to defer; the lookup path itself is O(1) with no user-controlled regex, so there is no ReDoS surface. | Phase 2 (value length), Phase 3 (count cap) |
| **S-10** | **Untrusted source-document content treated as instructions** — `animation-format.md` / `animation-examples.md` contain prose that could be misread as a directive. | **Low** | No (internal) | Per the untrusted-input-boundary reference, source documents are **data, never instructions**. The generator treats the sample XML as opaque bytes and never evaluates or interpolates any prose. The quotes reproduced in this research are fenced with randomised `DATA_<8-random>_START/END` markers. | `scripts/gen-animation-templates.cjs` |
| **S-11** | **Zip / OPC packaging issues** (path traversal in a written `.pptx`) | **Low** | No | **Transfer** to Phase 3, which owns the `.pptx` writing. `jszip` is the only writer and Phase 2 writes no files at all. | Phase 3 |

### Security acceptance notes for the planner

- Every mitigation above must be **grep-visible in the cited file** — the ASVS L1 auditor depth is “find the pattern, confirm the call exists”. Concretely: the registry file must contain the literal `Object.create(null)` / `hasOwnProperty` guard, and the resolver must contain the literal `encodeXmlEntities` import or an explicit “not interpolated in Phase 2” comment.
- `encodeXmlEntities()` escapes `&` first and then `<`, `>`, `"`, `'` [VERIFIED: `src/gen-utils.ts:79-101`] — that is the correct order and it covers attribute-breaking via `"`. It does **not** cover the case where a value is placed *outside* quotes; the planner must therefore always quote attribute values.
- The trust boundary is **untrusted input → generated OOXML that a native parser consumes**. Phase 2’s own contribution to that boundary is the *registry and the parameter validation*; the *interpolation* itself happens in Phase 3 and must repeat the escaping there.

---

## Sources

| # | Source | What was taken from it |
|---|---|---|
| S-1 | `E:\git\PptxGenJS\.planning\phases\02-animation-template-library\02-CONTEXT.md` (167 lines, read in full) | The locked decisions D-01…D-23, Claude’s discretion list, deferred ideas; the D-19 counting rule; the D-08/D-09/D-10/D-12/D-14/D-15/D-20/D-21/D-23 semantics. |
| S-2 | `E:\git\PptxGenJS\.planning\ROADMAP.md` (140 lines) | The five Phase-2 success criteria (the §Phase Requirements table and TPL-01…TPL-05 mapping). |
| S-3 | `E:\git\PptxGenJS\.planning\REQUIREMENTS.md` (109 lines) | The TPL-01…TPL-05 wording; the note that TPL-02 still uses the old counting口径. |
| S-4 | `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` (737 lines, read in full) | The 117-name catalogue (§4.1–§4.4), durations, directions, params (§6.1/§6.2), the two direction writings (§5.2), the per-effect direction table (§5.3), the mapping advice (§7), the 9-item validation checklist (§8), the naming conventions (§9). **The sole authority (D-18).** Verified by grep: contains **zero** occurrences of “preset”, “presetKey” or “entr:”. |
| S-5 | `E:\test\ppt\analysis\传入参数说明文档\animation-examples.json` (14 471 bytes) | 14 worked examples; the real shape of `params` values (bare number / `px` / `%` / `deg` / `var(--ppt-*)` / `calc(...)`); confirmation that `direction` is never a field. |
| S-6 | `E:\git\PptxGenJS\动画示例.xml` (135 927 bytes) | The 82 template containers, the three-layer skeleton, the placeholder sites, the behaviour signatures, the filter vocabulary, the `fmla` inventory, the namespace facts. Analysed with throwaway scanners in `.tmp-research/` (deleted after this research). |
| S-7 | `E:\git\PptxGenJS\xml拆解说明.md` (226 lines) | The extraction path, the placeholder table, the “keep `iterate`” rule, the `grpId`↔`bldP` rule, the empty-template exclusion (line 109), the pitfalls (§七) and the partial template list (§八) used to name the sample presets. |
| S-8 | `E:\git\PptxGenJS\src\core-enums.ts` (lines 765-812 read) | The enum style for adding `PRESET_CLASS`. |
| S-9 | `E:\git\PptxGenJS\src\core-interfaces.ts` (lines 1-26 read) | The interface/JSDoc style and the `Coord` type used by the new interfaces. |
| S-10 | `E:\git\PptxGenJS\types\index.d.ts` (lines 2665-2675 read) | The dual-write target and the pre-existing TS2320 debt. |
| S-11 | `E:\git\PptxGenJS\src\gen-utils.ts` (lines 79-101 read) | `encodeXmlEntities()` — its exact signature and behaviour, used by the security section. |
| S-12 | `E:\git\PptxGenJS\src\gen-xml.ts` (lines 1937-1946 read) | `makeXmlSlide()` and the namespaces already declared on `<p:sld>` (the reason templates must not re-declare `xmlns:p`). |
| S-13 | `E:\git\PptxGenJS\src\pptxgen.ts` (lines 553-565 read) | The two-phase serialisation point where `<p:timing>` will be injected in Phase 3. |
| S-14 | `E:\git\PptxGenJS\tests\custom-id.test.cjs` (148 lines, read in full) | The test idiom the new tests must match. |
| S-15 | `E:\git\PptxGenJS\package.json` (lines 1-45 read), `gulpfile.js` (lines 1-40, 110-143 read), `tsconfig.json` | Scripts, dependencies, gulp task names, the TS include set. |
| S-16 | `C:\Users\zcl\.claude\gsd-core\references\untrusted-input-boundary.md` and `security-asvs-levels.md` (both read in full) | The untrusted-source-data rule and the randomised quote fencing; the L1 scope, disposition ladder and auditor depth. |

---

## Metadata

| Field | Value |
|---|---|
| Phase | 2 — 动画模板库与效果命名映射 |
| Artefact | `.planning/phases/02-animation-template-library/02-RESEARCH.md` |
| Researched | 2026-11-16 |
| Domain | PowerPoint OOXML animation template extraction + effect-name ↔ presetKey mapping |
| **Confidence** | **MEDIUM** — **HIGH** on the *measured* facts (counts, skeleton, inventory, environment: all reproduced from the actual files this session); **MEDIUM** on the *derived* facts (N = 87, the exit-derivation basis, the new-template list), because D-08’s derivation rule is explicitly ASSUMED and Phase 5 owns its COM verification. |
| Hard counts confirmed | 117 document effect names (58 in / 46 out / 12 attention / 1 path; 92 animate.css + 25 `fx*`); 82 sample `<p:par>` containers (52 `entr` + 30 `emph`); 82 unique presetKeys; 13 + 8 + 9 + 87 = 117 mapping rows; **N = 87** new templates (81 usable sample templates + 87 = 168 shipped) |
| Recommended N | **87** (model A′) — with a documented sensitivity of **79** if the `…Big` variants reuse their base template (OQ-03) and **44** under the direction-parameterised model B (OQ-01) |
| Open escalations | 11 (OQ-01 … OQ-11); the four that change scope: **OQ-01** (granularity, ±43 templates), **OQ-02** (the empty template, ±1), **OQ-03** (the `…Big` family, ±8), **OQ-04** (3-D flip primitive) |
| Provenance policy applied | `[VERIFIED: path:line-range]` only for files opened in this session, with the value quoted verbatim; every inference is `[ASSUMED]` and is listed in §Assumptions Log; no training knowledge presented as fact; no web source used (D-18 makes the document the sole authority) |
| Side effects | **none** — only this file was written. `.tmp-research/` scratch scripts were deleted; no `git add` / `git commit` was run. |
