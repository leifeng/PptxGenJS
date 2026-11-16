# Phase 2: 动画模板库与效果命名映射 - Context

**Gathered:** 2026-11-16
**Status:** Ready for planning

## Phase Boundary

Phase 2 交付「库内动画资产层」，不产出公开 API：

1. **占位符化模板库** —— 每个 presetKey 一份占位符化的 `<p:par>` 三层骨架模板，按 presetClass 分文件落在 `src/animations/`；
2. **名称映射注册表** —— PPTist 92 个效果名 ↔ presetKey ↔ 模板，含方向限定、降级标注与 combo 组合。

为 Phase 3（XML 拼接引擎与触发时序）和 Phase 4（`slide.addAnimation` 公开 API）提供数据。
**本阶段不做**：不实现拼接引擎、不实现公开 API、不支持 path 类效果。

## Implementation Decisions

### 模板形态与来源

- **D-01:** 模板形态统一为样本的**三层 par 骨架** —— 注册表的 `row_xml` 只是内层 `<p:cTn>`，必须包进「外层 delay=indefinite / 中层 delay=0 / 内层行为树」三层结构，与 `动画示例.xml` 的真实 PowerPoint 产物一致。— **Reversibility:** costly —— 模板形态一旦入库，Phase 3 拼接与 Phase 4 写盘都按该骨架解析，改动需重刷全部模板。
- **D-02:** 模板由**抽取脚本生成后入库，脚本本身也入库**（可重跑、可复现）。样本 82 条直接抽取，注册表补齐条目经修复后生成。
- **D-03:** 注册表既有缺陷在**生成脚本内统一修复并加断言**：① 无 `spid="2"` 硬编码；② 无硬编码 `nodeType="afterEffect"`；③ `ns0:` 前缀归一为 `p:`、去掉内联 `xmlns:p`。第四类（退场公式缺 `#`）见 D-09。
- **D-04:** **path 类明确不支持** —— Phase 2 只覆盖 entrance / emphasis / exit；查询 path 时报「暂不支持」。

### 计数与验收口径

- **D-05:** `presetKey` 定义为三元组 `presetClass:presetID:presetSubtype`（如 `entr:2:8`），不是 ppt-master 的 key 名。
- **D-06:** 实测口径（修正后的解析脚本为准）：
  - PPTist 效果名 **92** 个（入场 40 / 退场 40 / 强调 12），其中 43 个带方向限定、8 个是 combo；
  - 这些名所需 presetKey 共 **44** 个（entr 20 / exit 19 / emph 5）；
  - 样本 82 条模板已覆盖其中 15 条，**缺失 29** 条（entr 10 / exit 19 / emph 0）；
  - 库内模板总数 = 82 + 29 = **111**；
  - 样本里 PPTist 用不到的 **67** 条 = PowerPoint 专属效果，可 presetKey 直通命中。
  - ⇒ **ROADMAP 现有的 44 与 67 是对的**（与原 ROADMAP 完全吻合）；只有「缺失 28」要改成 **29**（多出的一条是 flipInX / flipOutX 的 3D Arrive `entr:60:128` / `exit:60:128`，原计数把它归在「入场方向变体」之外）。
  - ⇒ 入场缺失 10 条 = 飞入 7 方向（`entr:2:1/2/3/6/8/9/12`）+ swivel 垂直 `entr:19:5` + zoom out_bottom `entr:23:36` + 3D Arrive `entr:60:128`；退场缺失 19 条 = `exit:10:0 / 19:5 / 23:16 / 26:0 / 30:0 / 31:0 / 34:0 / 42:0 / 47:0 / 49:0 / 60:128` + 飞入镜像 8 方向 `exit:2:1/2/3/4/6/8/9/12`。
- **D-07:** 文档数字以实测值更新（44 / 29 / 111 / 67）。gsd CLI 的 `roadmap` / `requirements` 子命令**没有任何可改正文数字的 handler**（只有 analyze / get-phase / mark-complete / ready-ids 等状态类命令），因此 ROADMAP.md / REQUIREMENTS.md 的正文数字改用 **revision 校验的定点编辑**（逐条 oldText 唯一匹配）更新；**STATE.md 与 ROADMAP.md 的状态字段一律不手改**，状态变更仍走 gsd query handler。
- **D-17:** 本次已同步：ROADMAP.md 4 处（Phase 2 条目 28→29、Phase 2 成功标准 2、Phase 5 成功标准 3、v1.1 补充决策「注册表补 28 条」→ 29）与 REQUIREMENTS.md 1 处（TPL-02）；口径明细见 D-06。

### 方向变体与 subtype

- **D-08:** 122 个注册表 direction 变体片段是**损坏 XML**（闭合标签被写成开标签，涉及 `stCondLst` / `cTn` / `tgtEl` / `attrName` / `tav` / `val` / `anim` 共 7 类；203 个 `row_xml` 基础条目全部合法）。修复方式 = **生成脚本内按标签栈做闭合标签还原**，修复后与同族 base 结构对齐并加断言。29 条缺失里 18 条的唯一来源就是这些损坏片段，公式常量（属性值）未受损，信息可恢复。
- **D-09:** 退场家族公式缺 `#` 前缀（注册表 `exit_fly` 用 `1+ppt_h/2`、`exit_zoom` 用 `4*ppt_w`），而入场家族与样本里真实 PowerPoint 输出都是 `1+#ppt_h/2`。**按样本修正为带 `#` 前缀**，Phase 5 用 COM 实测确认。
- **D-10:** 方向 = `presetSubtype` **与** 行为体公式常量**两处同时变**（飞入八方向分别改 ppt_x / ppt_y 起始值），因此**每个 presetKey 一份模板**、方向公式占位符化（如 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`），subtype 与方向名写入映射表；运行期按 presetKey 选模板并填空。模板占位符清单（与 ROADMAP 一致）：`cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay`。
- **D-11:** PPTist 名带方向但目标 presetKey 没有该方向时（如 bounceInLeft → `entr:26:0`、rotateInUpLeft → `entr:49:0`、zoomInUp → `entr:23:16`），映射表**标注「方向降级」并给出近似关系**，查得到但**会警告**，与映射文档现有 ✅/⚠️ 匹配度标记对齐。

### 查询接口与映射表

- **D-12:** 映射表条目结构化：`{ effect, type, presetKeys[], direction?, match: 'exact'|'approx'|'none', paramsRules?, alternates: [{ presetKey, degrade, note }] }`。降级候选来自映射文档第 10 节降级表（如 rotateIn → entrance_grow_and_turn「缩放成分丢失」、swing → emphasis_3d_swing「近似」）。
- **D-13:** 8 个 combo 效果（`backInUp/Down/Left/Right`、`backOutUp/Down/Left/Right`，每个 = 飞入方向模板 + bounce 模板）建模为 **combo + 双模板**，映射表记 `presets: [fly 模板, bounce 模板]`，Phase 3 拼接引擎按序生成两段 par；不改动任何模板本体。
- **D-14:** 存储形态 = **TS 模块 + 字符串常量**：`src/animations/{entrance,emphasis,exit}.ts` 存模板字符串，`src/animations/registry.ts` 存映射表。PptxGenJS 同时要支持 Node 与浏览器，运行时读文件不可行。
- **D-15:** 对内查询接口 = **三个函数**：`resolveEffect(effect, { type?, params? }) → { presetKeys[], templates[], direction?, degraded?, warnings[] }`、`getTemplateByPresetKey(presetKey)`、`listEffects(type?)`；查不到时抛错并列出可用名（沿用 v1.1 决策「映射不到 → 报错列可用名」）。

### 对外 API 口径（跨阶段约束）

- **D-16:** 对外 API 落在 **Phase 4**：`slide.addAnimation(elId, opts)`，opts 字段沿用 `animation-format.md` 的 PPTAnimation（`effect` / `type` / `duration` / `trigger` / `delay` / `easing` / `fill` / `params`），PPTist 可原样透传 `slide.animations`。**不用 `addAnimate`** —— 与既有 `addText` / `addShape` / `addImage` 动词风格不符。Phase 2 只出内部资产层。

### Claude's Discretion

- `src/animations/` 下的具体文件名与目录层级细节；
- 占位符 token 的最终拼写（如 `{{PPT_X_FROM}}` vs `{{PPT_X_FROM_V}}`）；
- 映射表 `alternates` 的备注文案与 `match` 枚举字面量；
- 生成脚本放在仓库哪个目录（`scripts/` 或 `tools/`）及其是否接入 `gulp` 构建链。

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 样本资产（库内模板基线）

- `动画示例.xml` — 82 条真实 PowerPoint 动画产物（547 个 `p:cTn`、247 个 `<p:par>`、82 个 delay="indefinite"）；**库内模板的形态与占位符来源**
- `xml拆解说明.md` — 占位符规则与约束清单
- `animation-in-generated-json.md` — 上游 JSON 动画契约
- `a.json` — 上游 JSON 片段

### ppt-master 源（补齐来源）

- `E:\git\ppt-master\skills\ppt-master\scripts\pptx_animation_presets.json` — 203 条注册表（325 个 XML 片段 = 203 row_xml + 122 direction 变体；含 `effect_options.direction` 方向变体表）
- `E:\git\ppt-master\ELEMENT_ANIMATIONS.md` — 上游动画规范（§4.6：exit 家族与 entrance 同构、`exit_` 前缀）

### PPTist 侧（命名与映射）

- `E:\git\pptist-react\doc\ELEMENT_ANIMATIONS_MAPPING.md` — PPTist 92 名 ↔ ppt-master key 主表（入场/退场/强调三表）+ 第 10 节降级表；**本阶段映射表的唯一名称来源**
- `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` — PPTAnimation 契约（Phase 4 API 字段来源）
- `E:\test\ppt\analysis\传入参数说明文档\animation-examples.json` — 16 个动画对象样例（13 个 effect 值、12 个 params 键）
- `E:\test\ppt\analysis\传入参数说明文档\动画CSS可行性统计.md` — CSS 效果可行性统计（精确/近似/不可行分级依据）

### 代码库地图

- `.planning/codebase/ANIMATION-SPEC.md` — **已过时（2026-06-10 草稿），不得作为依据**：其 `slide.addAnimation(target: number, AnimationProps)` 与 v1.1 冲突（v1.1 = 字符串 elementId + PPTist 名 + click/meantime/auto）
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
- `src/core-enums.ts` — 冻结常量表；presetClass 常量（entr / emph / exit）适合放这里
- `src/core-interfaces.ts` + `types/index.d.ts` — 新类型的双写位置

### Established Patterns

- builder 模式 + 两阶段：先定义内容对象，再统一序列化 XML
- 命名空间导入（`import * as genCharts from './gen-charts'`）、默认导出主类 + 具名导出工具函数
- 文件名 camelCase、接口 PascalCase（较新接口不带 I 前缀）
- Prettier：printWidth 100、single quotes、semicolons、trailing commas all、arrowParens always
- 错误策略：可恢复问题 `console.warn`，致命问题 `throw`
- 单位 EMU

### Integration Points

- 新目录 `src/animations/`（entrance / emphasis / exit 三个模板模块 + registry）
- `src/animations/registry.ts` 对外导出 D-15 的三个函数，供 Phase 3 拼接引擎与 Phase 4 `slide.addAnimation` 调用
- 模板占位符与 `src/gen-xml.ts` 的写盘流程对接（Phase 4）

## Specific Ideas

- 占位符 token 草案：`{{ID}}` / `{{SPID}}` / `{{GRP_ID}}` / `{{NODE_TYPE}}` / `{{DUR}}` / `{{DELAY}}` + 方向公式 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`
- 映射表条目草案：`{ effect, type, presetKeys[], direction?, match, paramsRules?, alternates[] }`
- combo 条目：`{ effect, combo: true, presets: [flyPresetKey, bouncePresetKey] }`
- 降级条目：`{ effect, degraded: true, degrade: '方向丢失', note: 'PPT Bounce 无方向参数' }`
- `params` 里的方向类参数（--ppt-wipe-top/right/bottom/left、--ppt-motion-x/y、--ppt-motion-distance/-y）决定 subtype；幅度类（--ppt-scale、--ppt-dissolve-levels、--ppt-slat、--ppt-inset）PowerPoint 侧无对应字段 → 进忽略清单

## Deferred Ideas

- **path / motion path（64 条）** —— 明确不支持，Phase 5 之后再议
- **pptist TurningMode（12 种转场）** —— 属 PPT 幻灯片切换，不属动画映射，不纳入本阶段
- **表格 / 媒体对象无法作为动画目标** —— v1.0 已知限制（表格 `<p:cNvPr @id>` 与 shape `idx+2` 冲突）
- **颜色类 / 3D 类强调（`emphasis_change_*`）** —— PPTist 侧无对应能力，不纳入
- **`slide.addAnimation` 的具体实现与写盘注入** —— Phase 4
- **`types/index.d.ts` 的 `ObjectOptions` TS2320** —— 既有技术债，不在本阶段处理

---

*Phase: 2-动画模板库与效果命名映射*
*Context gathered: 2026-11-16*
