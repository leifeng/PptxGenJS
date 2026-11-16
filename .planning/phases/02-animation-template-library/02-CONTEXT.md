# Phase 2: 动画模板库与效果命名映射 - Context

**Gathered:** 2026-11-16
**Revised:** 2026-11-16 — 权威来源切换为传入参数说明文档，删除外部动画预设注册表相关依据（见 D-18 / D-19）
**Status:** Ready for planning

## Phase Boundary

Phase 2 交付「库内动画资产层」，不产出公开 API：

1. **占位符化模板库** —— 每个 PowerPoint 预设一份占位符化的 `<p:par>` 三层骨架模板，按 presetClass 分文件落在 `src/animations/`；
2. **名称映射注册表** —— 传入文档的 **117 个效果名** ↔ presetKey ↔ 模板，含方向处理、`params` 语义、降级标注与 combo 组合。

为 Phase 3（XML 拼接引擎与触发时序）和 Phase 4（`slide.addAnimation` 公开 API）提供数据。
**本阶段不做**：不实现拼接引擎、不实现公开 API、不做写盘注入。

需要实现的动画集合 = `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` 第 4 章的 **117 个效果**（入场 58 / 退场 46 / 强调 12 / 路径 1）。

## Implementation Decisions

### 权威来源与计数口径（2026-11-16 修订）

- **D-18:** **唯一权威来源 = `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`**（配套 `animation-examples.json` / `animation-examples.md`）。效果名、type 归属、方向语义、`params` 变量、选型原则、校验清单一律以此为准。此前依据的外部动画预设注册表、以及外部效果名映射文档**不再是本阶段依据**，由其推出的结论一并作废。
  - 需实现的传入效果名共 **117** 个：
    - **入场 58（type=in）**：bounceIn(+Left/Right/Up/Down)、fadeIn(+Down/DownBig/Left/LeftBig/Right/RightBig/Up/UpBig/TopLeft/TopRight/BottomLeft/BottomRight)、rotateIn(+DownLeft/DownRight/UpLeft/UpRight)、zoomIn(+Down/Left/Right/Up)、slideIn(Down/Left/Right/Up)、flipInX/flipInY、backIn(Down/Left/Right/Up)、lightSpeedInRight/lightSpeedInLeft、fxAppear、fxWipeIn、fxBlindsH/V、fxRandomBarsH/V、fxSplit、fxBoxIn、fxCheckerboardAcross/Down、fxDissolve、fxWheelIn1/2/4/8、fxStretch、fxPeek、fxStrips
    - **退场 46（type=out）**：bounceOut(+4 方向)、fadeOut(+Down/DownBig/Left/LeftBig/Right/RightBig/Up/UpBig/TopLeft/TopRight/BottomLeft/BottomRight)、rotateOut(+4 角)、zoomOut(+4 方向)、slideOut(4)、flipOutX/flipOutY、backOut(4)、lightSpeedOutRight/lightSpeedOutLeft、fxWipeOut、fxBoxOut、fxWheelOut1/2/4/8
    - **强调 12（type=attention）**：shakeX、shakeY、headShake、swing、wobble、tada、jello、bounce、flash、pulse、rubberBand、heartBeat
    - **路径 1（type=path）**：fxMotionPathLine
  - 其中 **92 个沿用 animate.css 命名**（默认时长 1000ms），**25 个 `fx*` 是本项目自带 CSS 实现**（默认时长 700ms；`fxAppear` 100ms）。
- **D-19:** **计数口径 v2（替换旧 44 / 29 / 111 / 67）**：
  - **映射表条目数 = 117**（每个传入效果名一条，含 type、方向规则、`params` 规则、match 等级、alternates）；
  - **模板基线 = 82 个容器**（`动画示例.xml` 的真实 PowerPoint 产物：入场 52 + 强调 30；每个 presetID 恰好 1 条；全部 `nodeType="clickEffect"`、`spid` 指向同一个目标 id、`grpId` 成对出现）；其中 **`entr:24:0` 不入库**（它那条 `<p:anim>` 的 `<p:attrName/>` 为空、不指名任何可动画属性，按产物断言 ⑤-b 排除），故**实际入库的样本模板 = 81 条**；
  - **退场 46 + 路径 1 无样本覆盖** → 需由同族入场模板派生或新写；
  - 强调 12 与入场 58 中未被样本命中的形态（尤其 `fx*` 家族）→ 新写或按文档 §7.3 降级；
  - **库内模板总数 = 81（入库样本）+ 87（新增）= 168 条**；新增 87 = 退场 42 条推导 + 入场方向变体 30 + `fx*` 7 + 强调 7 + 路径 1，按来源计为 **推导 71 + 手写 16**，按类计为 **入场 88 / 强调 37 / 退场 42 / 路径 1**；
  - 旧口径（44 presetKey / 缺 29 / 总数 111 / 样本富余 67）**作废** —— 它们来自已作废的外部预设统计口径。
  - ✅ **已同步**：`ROADMAP.md`（概述条目 + 成功标准 1–4 + v1.1 补充决策）与 `REQUIREMENTS.md`（TPL-01 / TPL-02）的旧口径已在 **02-06** 按本口径同步完成；库内实际条数与文档承诺的 168 由 `tests/animation-registry.test.cjs` 的计数断言在每次回归时守住。
- **D-07:** 文档数字的处理方式不变 —— gsd CLI 的 `roadmap` / `requirements` 子命令没有可改正文数字的 handler（只有 analyze / get-phase / mark-complete / ready-ids 等状态类命令），正文数字改用 **revision 校验的定点编辑**（逐条 oldText 唯一匹配）；**STATE.md 与 ROADMAP.md 的状态字段一律不手改**，状态变更仍走 gsd query handler。（2026-11-16 补充：STATE.md 的**正文叙述行**——下一步行动描述、技术决策表、已知限制——同样没有 handler 可改，已用同一套 revision 校验定点编辑同步到新口径；状态字段 Last session / Stopped At / state_head / 锁文件仍全部走 gsd handler。）

### 模板形态与来源

- **D-01:** 模板形态统一为样本的**三层 par 骨架** —— 外层 `delay="indefinite"` / 中层 `delay="0"` / 内层行为树，与 `动画示例.xml` 的真实 PowerPoint 产物一致。— **Reversibility:** costly —— 模板形态一旦入库，Phase 3 拼接与 Phase 4 写盘都按该骨架解析，改动需重刷全部模板。
- **D-02:** 模板由**抽取脚本生成后入库，脚本本身也入库**（可重跑、可复现）。抽取来源 = `动画示例.xml`；新增模板（退场 / 路径 / 未命中形态）由脚本按同族规则派生，或与手写模板文件并入同一流水线。
- **D-03:** 生成脚本的**产物不变量（断言）**：① 无硬编码 `spid`（占位符化）；② 无硬编码 `nodeType`（占位符化）；③ 命名空间前缀统一 `p:`、无内联 `xmlns:p`；④ 三层骨架完整（每条模板 = 外 / 中 / 内三层 par）；⑤ 标签闭合且内层行为树非空。
- **D-04:** **path 类不再排除** —— 传入目录含 1 个 path 效果 `fxMotionPathLine`，样本无 path 模板；计划阶段需确定落地方式（新写 path 预设 vs 按文档 §7.3 降级为位移近似），并在映射表标注。
- **D-08:** **新增模板的构造规则** —— 退场模板按**同族入场模板派生**（行为体反转 + 终态隐藏 `style.visibility`）。这是待验证假设（exit 与 entrance 同构），**Phase 5 用 COM 实测确认**；派生结果必须通过 D-03 的全部断言。
- **D-09:** **方向变体的来源** —— 样本每个 presetID 只覆盖 1 个方向（如飞入只有 `entr:2:4`），其余方向变体需按 PowerPoint 实际 `presetSubtype` 补写并在 Phase 5 COM 实测确认；模板的方向公式占位符化（如 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`），subtype 与方向名写入映射表。占位符清单：`cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay`。

### 方向与 `params`（依据传入文档 §5 / §6）

- **D-10:** **方向两法互斥** —— 写法 A（有独立方向 key，如 `fadeInLeft`）与写法 B（`fx*` 家族把方向写进 `params`）**只能选一种**；映射表按效果声明用哪种，并落地「方向值 → 具体 key / 具体 params 变量组合」的对照（文档 §5.3 已有示例：`fadeIn`+`right` ⇒ `fadeInLeft`；`zoomIn`+`right` ⇒ `zoomInLeft`；`rotateIn`+`bottomLeft` ⇒ `rotateInDownLeft`；`fxBlindsH`+`down` ⇒ `--ppt-reveal-pos: "0% 0%"`；`fxStrips`+`bottomLeft` ⇒ `--ppt-strip-angle: "135deg"`；`fxMotionPathLine`+`right` ⇒ `--ppt-motion-x: "var(--ppt-motion-distance)"`）。
- **D-11:** **方向降级标注** —— 目标 PowerPoint 效果没有对应方向变体时，映射表标注降级 + 近似关系 + 运行时警告（与文档 §7.3「方向不对就换一个带方向的 key，而不是硬写变量」一致）；**不静默降级，也不直接报错**。
- **D-20:** **`params` 变量清单（文档 §6.1 幅度类）** —— `--ppt-slat`(4~64px / 默认 16)、`--ppt-bar-1`, `--ppt-bar-2`, `--ppt-bar-3`(4~48px / 13, 17, 19)、`--ppt-inset`(0~50% / 50)、`--ppt-scale`(0.1~3 / 1)、`--ppt-peek`(50~200% / 112.5)、`--ppt-strip`(4~64px / 24)、`--ppt-dissolve-levels`(2~40 / 20)、`--ppt-motion-distance`(5~90% / 25)、`--ppt-motion-distance-y`(5~90% / 25)；**方向变量（§6.2）**：`--ppt-wipe-top/right/bottom/left`、`--ppt-peek-x/y/top/right/bottom/left`、`--ppt-reveal-pos`、`--ppt-strip-angle`、`--ppt-motion-x/y`。
  - 幅度类变量在 PowerPoint 侧**多数无对应字段** → 映射表需记录「可忽略清单」及是否影响视觉（`--ppt-scale` / `--ppt-peek` / `--ppt-motion-distance*` 可折算进模板公式常量）。
- **D-21:** **校验口径 = 文档 §8 的 9 条清单** —— effect 在目录且区分大小写；type 与家族一致；elId 真实存在；id 页内唯一；duration ≥ 1；delay ≥ 0；trigger / easing / fill 取值合法；params 键来自 §6 且值为字符串；方向只写一种；退场与路径默认 `fill="hold"`。作为 Phase 2 静态校验与 Phase 4 参数校验的共同依据。
- **D-23:** **默认时长与缓动** —— animate.css 家族默认 1000ms、`fx*` 家族默认 700ms、`fxAppear` 100ms（文档 §4）；`fxDissolve` 缓动锁定（§9.4）；退场与路径动画默认保持终态（`fill` 不写按 hold 处理）。

### 查询接口与映射表

- **D-05:** `presetKey` 定义为三元组 `presetClass:presetID:presetSubtype`（如 `entr:2:4`），即 PowerPoint 侧原生标识。
  - 注记（02-06）：`presetSubtype` 的占位符字面值是 `__SUBTYPE__`（规则见 `xml拆解说明.md` §三），回填时替换为数字 —— 后续阶段不必把 §三 的规则当成新口径重新导入。本阶段交付的模板因每条只对应一个 preset，已把 `presetClass` / `presetID` / `presetSubtype` 固化为具体值，上面这个三段式结构本身未变。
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

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 权威来源（效果名与需求的唯一出处）

- `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` — 738 行；§1 总览与 PPTAnimation 字段、§2 字段说明、§3 运行时、§4 效果目录（117 个）、§5 方向、§6 专属参数、§7 映射建议、§8 校验清单、§9 命名约定与易错点
- `E:\test\ppt\analysis\传入参数说明文档\animation-examples.json` — 样例数据（顶层 `{generatedAt, note, examples}`）
- `E:\test\ppt\analysis\传入参数说明文档\animation-examples.md` — 样例数据的可读版

### 样本资产（库内模板基线）

- `动画示例.xml` — 82 条真实 PowerPoint 动画产物（547 个 `p:cTn`、247 个 `<p:par>`、82 个 `delay="indefinite"`、82 个带 preset 三元组、全部 `nodeType="clickEffect"`）
- `xml拆解说明.md` — 占位符规则与约束清单
- `animation-in-generated-json.md` — 上游 JSON 动画契约
- `a.json` — 上游 JSON 片段

### 效果名与默认时长

- 全部 117 个效果名、type 归属与默认时长以 `animation-format.md` §4 为准（animate.css 家族 1000ms、`fx*` 家族 700ms、`fxAppear` 100ms）
- 本阶段不依赖任何外部动画预设注册表或外部效果名映射文档

### 代码库地图

- `.planning/codebase/ANIMATION-SPEC.md` — **已过时（2026-06-10 草稿），不得作为依据**：其 `slide.addAnimation(target: number, AnimationProps)` 与 v1.1 冲突（v1.1 = 字符串 elementId + 传入文档效果名 + click/meantime/auto）
- `.planning/codebase/CONVENTIONS.md` — 代码风格（Prettier printWidth 100 / single quotes / semicolons / trailing commas all；camelCase 文件名；新属性须同时加到 `src/core-interfaces.ts` 与 `types/index.d.ts`；默认导出主类 + 具名导出工具函数）；其中 TS 4.7.4 / ESLint 8.22 已过时（实际 TS 5.9 / ESLint 9）
- `.planning/codebase/ARCHITECTURE.md` — builder 模式、两阶段序列化、`src/core-enums.ts` 冻结常量、无循环依赖、XML 实体转义 `encodeXmlEntities()`、错误策略（可恢复 console.warn / 致命 throw）、单位 EMU
- `.planning/codebase/TESTING.md`、`.planning/codebase/CONCERNS.md`、`.planning/codebase/INTEGRATIONS.md`、`.planning/codebase/STACK.md`、`.planning/codebase/STRUCTURE.md`

### 源码

- `src/core-interfaces.ts`、`types/index.d.ts` — 接口与类型定义（新属性双写处）
- `src/gen-objects.ts` — 内容定义层
- `src/gen-xml.ts` — `makeXmlSlide()` XML 序列化层
- `src/slide.ts` — `_slideObjects` / `_rels*`
- `src/gen-utils.ts` — `encodeXmlEntities()`
- `src/core-enums.ts` — 冻结常量

## Existing Code Insights

### Reusable Assets

- `encodeXmlEntities()`（`src/gen-utils.ts`）— 模板回填时对注入值的实体转义
- `makeXmlSlide()`（`src/gen-xml.ts`）— 两阶段序列化（内容定义 → XML）的现成范式
- `src/core-enums.ts` — 冻结常量表；presetClass 常量（entr / emph / exit / path）适合放这里
- `src/core-interfaces.ts` + `types/index.d.ts` — 新类型的双写位置

### Established Patterns

- builder 模式 + 两阶段：先定义内容对象，再统一序列化 XML
- 命名空间导入（`import * as genCharts from './gen-charts'`）、默认导出主类 + 具名导出工具函数
- 文件名 camelCase、接口 PascalCase（较新接口不带 I 前缀）
- Prettier：printWidth 100、single quotes、semicolons、trailing commas all、arrowParens always
- 错误策略：可恢复问题 `console.warn`，致命问题 `throw`
- 单位 EMU

### 样本模板行为画像（本次实测，从 `动画示例.xml` 提取；82 条模板共 61 种行为签名）

- **掩码类**（`<p:animEffect transition="in" filter="...">`）：`fade`（22 次 = 21 条入场 `transition="in"` + 1 条 `transition="out"`，后者落在 `emph:26:0`）、`wipe(up)`(`entr:12:4`) / `wipe(down)`(`entr:22:4`) / `wipe(right)`(`entr:29:0`)、`blinds(horizontal)`(`entr:3:10`)、`box(in)`(`entr:4:16`)、`checkerboard(across)`(`entr:5:10`)、`circle(in)`(`entr:6:16`)、`diamond(in)`(`entr:8:16`)、`dissolve`(`entr:9:0`)、`plus(in)`(`entr:13:16`)、`randombar(horizontal)`(`entr:14:10`)、`barn(inVertical)`(`entr:16:21`)、`strips(downLeft)`(`entr:18:12`)、`wedge`(`entr:20:0`)、`wheel(1)`(`entr:21:1`)、`image`(`emph:9:0`)
- **位移类**（`<p:anim>` on `ppt_x` / `ppt_y`）：`entr:2:4`、`entr:7:4`、`entr:15:0`、`entr:17:10`、`entr:19:10`、`entr:23:16`、`entr:24:0`、`entr:27:0`、`entr:28:0`、`entr:34:0`、`entr:38:0`、`entr:39:0`、`entr:56:0`
- **缩放类**（`<p:animScale>` on `ppt_w` + `ppt_h`）：`entr:23:16`、`entr:53:16`、`emph:6:0`、`emph:36:0` 等
- **旋转类**（`<p:animRot>` on `r`）：`entr:56:0`、`emph:8:0`、`emph:32:0`、`emph:36:0`
- **显隐 / 外观类**（`<p:set>`）：入场模板普遍 `style.visibility`；强调类覆盖 `style.color`、`fillcolor`、`fill.type`、`fill.on`、`stroke.color`、`stroke.on`、`style.fontWeight`、`style.fontStyle`、`style.fontFamily`、`style.fontSize`、`style.textDecorationUnderline`
- ⇒ **映射方法**：传入文档 §4 给出每个效果的**视觉形态**，样本给出每个 preset 的**行为原语**，两者按形态对齐即得映射表；无形态对齐者按 §7.3 降级并标注。
- **`fx*` 家族命中情况（实测）**：命中 —— `fxWipeIn/Out` → wipe 三条；`fxBlindsH` → `blinds(horizontal)`；`fxRandomBarsH` → `randombar(horizontal)`；`fxCheckerboardAcross` → `checkerboard(across)`；`fxDissolve` → `dissolve`；`fxBoxIn/Out` → `box(in)`；`fxWheelIn1` → `wheel(1)`；`fxStrips` → `strips(downLeft)`（其余角度需补）；`fxSplit` → `entr:16:21`（滤镜 `barn(inVertical)`，`xml拆解说明.md` §八 命名为「劈裂·垂直向内」）；`fxAppear` → 无等价滤镜（仅透明度）走近似。**近似命中** —— `fxStretch` → `entr:17:10`（行为是 `ppt_w` 从 `0` 到 `#ppt_w` 的纯水平拉伸，与文档描述吻合，但起止比例不同）。**未命中** —— `fxPeek`、`fxBlindsV`、`fxRandomBarsV`、`fxCheckerboardDown`、`fxWheelIn2/4/8`、`fxWheelOut1/2/4/8` → 按 §7.3 降级或新写。

### Integration Points

- 新目录 `src/animations/`（entrance / emphasis / exit / path 模板模块 + registry）
- `src/animations/registry.ts` 对外导出 D-15 的三个函数，供 Phase 3 拼接引擎与 Phase 4 `slide.addAnimation` 调用
- 模板占位符与 `src/gen-xml.ts` 的写盘流程对接（Phase 4）

## Specific Ideas

- 映射表条目草案：`{ effect, type, presetKeys[], direction?, match, paramsRules?, alternates[] }`
- combo 条目：`{ effect, combo: true, presets: [位移PresetKey, 弹跳PresetKey] }`
- 降级条目：`{ effect, degraded: true, degrade: '方向丢失', note: '目标 PowerPoint 效果无该方向变体' }`
- `params` → 模板参数映射：方向类变量决定 subtype / 滤镜方向 / 位移起点；幅度类变量映射到模板公式常量（占位符）或进忽略清单
- 占位符 token 草案：`{{ID}}` / `{{SPID}}` / `{{GRP_ID}}` / `{{NODE_TYPE}}` / `{{DUR}}` / `{{DELAY}}` + 方向公式 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`

## Deferred Ideas

- **完整 motion path 家族**（PowerPoint 数十种路径）—— 本阶段只处理目录里的 1 个 `fxMotionPathLine`
- **转场类 TurningMode（12 种）** —— 属幻灯片切换，不属动画映射，不纳入本阶段
- **表格 / 媒体对象作为动画目标** —— v1.0 已知限制（表格 `<p:cNvPr @id>` 与 shape `idx+2` 冲突）
- **颜色类 / 3D 类强调** —— 传入目录未列，不纳入
- **`slide.addAnimation` 的具体实现与写盘注入** —— Phase 4
- **`types/index.d.ts` 的 `ObjectOptions` TS2320** —— 既有技术债，不在本阶段处理

---

*Phase: 2-动画模板库与效果命名映射*
*Context gathered: 2026-11-16 · revised 2026-11-16*
