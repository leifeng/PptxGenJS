# PptxGenJS 动画支持

**创建日期:** 2026-06-10
**项目状态:** v1.1 进行中
**团队:** 个人开发

---

## What This Is

PptxGenJS 的**动画支持**能力：用户为幻灯片上的对象（形状 / 文本 / 图片 / 图表）设置一个字符串自定义 ID，再用动画配置描述该对象要播放的效果（PPTist 风格的 `fadeIn` / `zoomOut` 等 92 个命名，或 PowerPoint 的 `presetKey`），库负责把它渲染成合法的 OOXML `<p:timing>` 行为树，直接产出**能被 PowerPoint 正常放映**的 `.pptx`。

v1.0 只交付了"可编程定位的稳定锚点"（自定义 ID），动画本身交给后端实现；**v1.1 把动画实现收回库内** —— 自定义 ID 从"后端的定位手段"变成"库自身的查表键"。

---

## Core Value

**让用户用配置描述动画，库直接产出能放映的 `<p:timing>`。**

配置进、XML 出，中间没有需要调用方自己拼 OOXML 的环节 —— 这是 v1.1 与 v1.0 的分水岭：v1.0 交付的是**锚点**，v1.1 交付的是**成品**。

---

## Current Milestone: v1.1 库内动画支持

**Goal:** 让 PptxGenJS 能把元素动画配置渲染成合法的 `<p:timing>`，直接产出带动画的 `.pptx`。

**Target features:**
- 动画模板库：从真实 PowerPoint 产物 `动画示例.xml` 拆解出 82 条效果模板（`src/animations/` 按 presetClass 分文件），并补齐缺失的 28 个 presetKey（9 个入场方向变体 + 19 个退场）
- 效果命名：沿用上游 PPTist 92 个效果名为主，同时支持 PowerPoint `presetKey`（`entr:10:0`）直通
- 拼接方法：`genXmlAnimation(elementId, config｜config[])` —— 传入 v1.0 的字符串自定义 ID 与动画配置（单个或数组），返回拼接后的 XML
- 自动注入：`slide.addAnimation(elementId, config)`，写盘时把 `<p:timing>` 写进 `slideX.xml`
- 三种触发方式：`clickEffect` / `withEffect` / `afterEffect`（含 with/after 的嵌套拼接结构）
- 扩展参数：duration / delay / trigger / type + `effectOptions.direction` + repeatCount / autoReverse / accelerate / decelerate
- 静态校验 + PowerPoint COM 实测验证（可打开 + `MainSequence` 效果计数回读）

---

## Requirements

### Validated

- ✓ 形状自定义 ID（`ShapeProps.id`）—— v1.0
- ✓ 幻灯片自定义 ID（`PresSlide.id`）—— v1.0
- ✓ 文本项自定义 ID（`TextProps.id` / `TextPropsOptions.id`）—— v1.0
- ✓ 图片自定义 ID（`ImageProps.id`）—— v1.0
- ✓ 图表自定义 ID（`IChartPropsBase.id`）—— v1.0
- ✓ 自定义 ID 输出到 XML（`<p:cNvPr title>`）—— v1.0
- ✓ 生成的 `.pptx` 可被 PowerPoint 正常打开 —— v1.0
- ✓ XML 转义防注入 —— v1.0
- ✓ 回归测试锁定契约（`npm test`）—— v1.0

### Active

- [ ] 动画模板库（82 条拆解基线 + 28 条补齐，按 presetClass 分文件）
- [ ] PPTist 92 名 → presetKey 映射表，同时支持 presetKey 直通
- [ ] `genXmlAnimation(elementId, config｜config[])` 拼接方法
- [ ] `slide.addAnimation(elementId, config)` 与写盘自动注入
- [ ] 三种触发方式的结构拼接（clickEffect / withEffect / afterEffect）
- [ ] 扩展参数渲染（duration / delay / direction / repeatCount / autoReverse / accelerate / decelerate）
- [ ] 静态校验清单（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect）
- [ ] 退场动画支持（注册表 exit + 缺陷修复 + 特征校验兜底派生）
- [ ] 表格单元格级定位方案 —— 表格整体只有一个 `<p:cNvPr>`，单元格级锚点需另设机制（如 `descr` 或行列索引）
- [ ] 媒体（音/视频）自定义 ID —— 其 `@id` 锁定在预览图 `rId` 上，需在不破坏该绑定的前提下另寻落点

### Out of Scope

- 音效 `sound` —— 需 `<p:audio>` + 媒体关系与 `ppt/media` 资源，v1.1 不做
- 页面切换 `turningMode`（12 种翻页方式）—— 属于 `<p:transition>`，与元素动画是两条独立链路
- 运动路径（`path_*`，64 条）—— pptist 92 个效果无一映射到路径效果，结构性缺口
- 颜色 / 字体类强调（ppt-master 强调家族 33 条中的 24 条）—— PPTist 侧无对应能力
- 文本段落级动画 —— 上游 JSON 的动画只挂在元素级，无段落索引
- 表格 / 媒体元素动画 —— 二者尚无自定义 ID，无 `spid` 定位依据
- 表格 / 媒体的 `@id` 方案重构 —— 既有问题，与本里程碑无关
- 动画的运行时可交互控制（如点击某形状触发）—— 属 `trigger_shape` 能力，本里程碑只做三种基础触发

---

## Key Decisions

| 决策 | 结果 | 状态 |
|------|------|------|
| 动画效果回到库内实现 | v1.0 的"只做 ID、动画交给后端"被**范围反转** —— v1.1 交付完整动画链路 | ✓ Good（v1.1 已反转） |
| 自定义 ID 落在 `<p:cNvPr title>`，`@id` 恒为数字 | 2026-11-04 修订 —— 原设计落在 `@id`，实测会让 PowerPoint 拒绝打开文件 | ✓ Good（已修正） |
| 文本项级 ID 携带进形状 options，且**复制** options 对象 | 调用方对象不被改动，跨页复用不会串 ID | ✓ Good |
| 图片 options 逐字段重建 → 必须显式透传 `id` | 否则 ID 在到达 XML 前被静默丢弃 | ✓ Good |
| `<p:cSld id>` 保持现状 | 该属性 `cNvSl` 并无正式定义，但 PowerPoint 容忍（实测可打开） | ⚠️ Revisit —— 若将来 PowerPoint 收紧，需改为 `<p:sld>` 根元素上的数字 id |
| 表格 `<p:cNvPr @id>` 的冲突自增方案 | 既有问题，本次未改动 | — Pending |
| 模板库以**样本 82 条**为基线，注册表补 28 条 | 样本是真实 PowerPoint 产物；样本与注册表的 82 个效果本体已实测**逐字节一致**，两源同源可信 | ✓ Good |
| 退场模板：注册表 exit + 修复 3 类缺陷 + 特征校验兜底派生 | 注册表 exit 家族 29 个 key 公式引用缺 `#` 前缀（非法 OOXML），必须修复；特征校验不过则从入场模板派生 | ✓ Good |
| 效果命名沿用上游 PPTist 92 名 + presetKey 直通 | 上游 JSON 直接给 PPTist 名；presetKey 直通覆盖样本中 67 条无 PPTist 对应的 PowerPoint 效果 | ✓ Good |
| 元素 id 用字符串自定义 ID，库内查表解析为数字 `spid` | 与上游 JSON 的 `elId` 字段直接对齐；v1.0 交付的锚点成为库自身的查表键 | ✓ Good |
| 映射不到的效果名 → 报错并列出可用名 | 不静默降级、不跳过 —— 上游 JSON 里出现未覆盖名时应立刻暴露 | ✓ Good |
| 三种触发方式全支持 | with/after 不是顶层 `p:par` 而是嵌进上一个效果的中层 `childTnLst`，结构与 click 不同，必须一并实现 | ✓ Good |
| 模板按 presetClass 分文件（`src/animations/`） | 加新类型不污染已有文件；单文件需承载 130KB+ 模板常量 | ✓ Good |

---

## Context

**已交付 v1.0**（1 个阶段 / 1 个计划）：`src/core-interfaces.ts`、`types/index.d.ts`、`src/gen-objects.ts`、`src/gen-xml.ts` 改动，src/types/tests 共 12 文件 +975 / −715。

**v1.1 前置调研（2026-11-04，已实测）：**

| 事实 | 数值 |
|------|------|
| `动画示例.xml` 效果数 | 82（52 入场 + 30 强调，**0 退场**），全部 `nodeType="clickEffect"`，全部指向同一形状 `spid="4"` |
| `bldLst` 条目 | 80 条 `bldP`（`grpId` 0–79，多数带 `animBg="1"`） |
| 模板 XML 总量 | 131 KB（单条最大 5.2 KB） |
| PPTist 92 个效果的 presetKey 需求 | 入场 20 + 退场 19 + 强调 5 = **44 个** |
| 样本覆盖 | 16 个 → **缺 28 个**（9 个入场方向变体 + 19 个退场） |
| 样本富余 | 67 条无 PPTist 对应名（纯 PowerPoint 效果，靠 presetKey 直通暴露） |
| 样本 ↔ 注册表一致性 | 82 个效果本体**逐字节一致**（归一化 id/spid/dur/nodeType/命名空间前缀后） |

**注册表（`ppt-master/skills/ppt-master/scripts/pptx_animation_presets.json`，203 canonical key）已知缺陷：**

1. `exit_*` 家族 29 个 key 的公式引用漏 `#` 前缀（`val="ppt_x"` 不是合法 OOXML 公式引用）
2. 122 / 325 个 XML 实例用 `ns0:` 命名空间前缀，需归一化为 `p:`
3. 全部 325 个实例硬编码 `nodeType="afterEffect"` 与 `spid="2"`，需参数化

**上游 JSON 契约**（`animation-in-generated-json.md` / `a.json`）：`slides[].animations[]`，每项含 `elId`（元素 id）/ `effect`（PPTist 名）/ `type`（`in`｜`out`｜`attention`）/ `duration`（毫秒）/ `trigger`（`click`｜`meantime`｜`auto`）/ `extensions`（`effectOptions.direction`、`repeatCount`、`autoReverse`、`accelerate`、`decelerate` 等）。

**技术栈：** TypeScript 5.9 / Rollup 2 / Gulp 5 / ESLint 9（flat config），纯前端库，产物为 IIFE / CJS / ES / min / browser bundle 五种。

**代码库规模：** `src/` 约 20 个模块，XML 生成集中在 `src/gen-xml.ts`，对象定义在 `src/gen-objects.ts`。

**已知技术债：**
- 仓库此前**没有任何测试套件**，v1.0 补入首个回归测试（`tests/custom-id.test.cjs`）与 `npm test` 脚本
- `gulp build min cjs es bundle` 作为独立 CLI 参数会**并发执行**，导致 `cjs`/`es`/`bundle` 拷到上一版 `src/bld`（"构建成功"却发陈旧产物）—— 必须用 `gulp --series` 或 `yarn ship`
- `rollup-plugin-typescript2` 的诊断缓存按**文件自身内容**哈希，依赖变更不会让依赖方失效 → 已用 `clean: true` 关闭缓存

**用户反馈主题：** 后端需要用语义化 ID 定位元素做动画；发现自定义 ID 未生效后追查出的更深问题是"生成的文件根本打不开"。

---

## Constraints

- `<p:cNvPr id>` 受 ECMA-376 `ST_DrawingElementId` 约束必须为数字 —— 非数字值会让 PowerPoint 拒绝打开文件（实测，PowerPoint 15.0）
- `<p:cNvPr @title>` 是 `xsd:string`，可安全承载任意用户字符串（需 `encodeXmlEntities()` 转义）
- 媒体对象的 `<p:cNvPr id>` 必须等于预览图的 `rId`，不可改动
- 保持向后兼容：未使用自定义 ID 的 deck 生成的 XML 必须与改动前逐字节一致
- **`<p:cTn @id>` 在同一 `<p:timing>` 内全局唯一** —— 必须由统一计数器分配，不能各效果独立从 1 开始
- **`<p:grpId>` 在同一幻灯片内唯一，且与 `<p:bldLst>` 的 `<p:bldP>` 一一对应**
- **`<p:spTgt @spid>` 必须匹配真实存在的 `<p:cNvPr id>`**
- **`withEffect` / `afterEffect` 不是顶层 `<p:par>`**，而是嵌进上一个效果的中层 `childTnLst` —— 结构与 `clickEffect` 不同
- 公式引用必须带 `#` 前缀（`#ppt_x`），否则不是合法 OOXML
- 内层 `<p:cTn>` 的 `<p:iterate type="lt">` 是文本逐字动画设置，必须保留

---

## 相关资源

- [ECMA-376 Part 1 Section 19.7.2](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) — Animation Timing
- 动画拆解说明：`xml拆解说明.md`（占位符化规则、约束检查清单）
- 动画样本：`动画示例.xml`（82 条真实 PowerPoint 产物）
- 上游 JSON 契约：`animation-in-generated-json.md` / `a.json`
- PPTist ↔ PowerPoint 映射：`E:\git\pptist-react\doc\ELEMENT_ANIMATIONS_MAPPING.md`（92 个 PPTist 效果的逐条对照）
- PowerPoint 效果注册表（203 条）：`E:\git\ppt-master\skills\ppt-master\scripts\pptx_animation_presets.json`
- v1.0 需求与交付范围：`.planning/REQUIREMENTS.md`（归档后为 `milestones/v1.0-REQUIREMENTS.md`）
- 调试知识库：`.planning/debug/knowledge-base.md`

---

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---

*Last updated: 2026-11-04 after starting milestone v1.1 库内动画支持*
