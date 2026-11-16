# Phase 2: 动画模板库与效果命名映射 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-16（**修订：2026-11-16**）
**Phase:** 2-动画模板库与效果命名映射
**Areas discussed:** 模板形态与来源、计数与验收口径、方向变体与 subtype、查询接口与映射表（含计数修正确认）

---

## 模板形态与来源

### Q1 模板形态

| Option | Description | Selected |
|--------|-------------|----------|
| 统一成样本的三层 par 骨架 | 模板包进 外层 delay=indefinite / 中层 delay=0 / 内层 行为树 | ✓ |
| 只存内层行为树，拼接时再补外层 | 每条模板只有内层 cTn，Phase 3 负责补骨架 | |
| 两者混用 | 样本条目三层、补齐条目单层 | |

**User's choice:** 统一成样本的三层 par 骨架
**Notes:** 样本 `动画示例.xml` 是真实 PowerPoint 产物，其三层结构是可直接对齐的目标形态。

### Q2 生成方式

| Option | Description | Selected |
|--------|-------------|----------|
| 抽取脚本生成后入库，脚本也入库 | 模板与生成脚本同时入库，可重跑复现 | ✓ |
| 手工整理入库 | 一次性人工整理模板，不留脚本 | |
| 只入库模板 | 脚本不入库 | |

**User's choice:** 抽取脚本生成后入库，脚本也入库
**Notes:** 2026-11-16 修订：抽取来源 = 样本 `动画示例.xml`；新增模板（退场 46 / 路径 1 / 未命中形态）由脚本按同族规则派生或与手写模板并入同一流水线。

### Q3 模板产物不变量（原「修复环节」）

| Option | Description | Selected |
|--------|-------------|----------|
| 生成脚本里统一产出并加断言 | 无硬编码 spid、无硬编码 nodeType、p: 前缀且无内联 xmlns:p、三层骨架完整、标签闭合 | ✓ |
| 运行时修复 | 读取模板时即时修补 | |
| 不校验只记录 | 保留缺陷形态并写说明 | |

**User's choice:** 生成脚本里统一产出并加断言
**Notes:** 2026-11-16 修订：原选项针对外部数据的 XML 缺陷修复，现已改为**生成阶段的不变量断言**，不再涉及外部数据源。

### Q4 path 范围

| Option | Description | Selected |
|--------|-------------|----------|
| 一并纳入本阶段 | 覆盖传入目录里的 1 个 path 效果 `fxMotionPathLine` | ✓ |
| 不做，path 明确列为不支持 | 只覆盖入场 / 退场 / 强调 | |
| 只做几条主流 path | 部分 path 覆盖 | |

**User's choice:** ~~不做，path 明确列为不支持~~ → **2026-11-16 修订：一并纳入本阶段**
**Notes:** 传入参数说明文档第 4 章含 1 个 `type=path` 效果（`fxMotionPathLine`），它属于「需要实现的动画」范围，不能排除。落地方式（新写 path 预设 vs 按文档 §7.3 降级为位移近似）在计划阶段确定并在映射表标注。

**Freeform note:** 「传入的动画参数说明 E:\test\ppt\analysis\传入参数说明文档 。映射关系也在这个文档中。 还需讨论我如何吧动画数据传给你，需要加个 pptxSlide.addAnimate 吗?」
**处理:** 该目录（现为 3 份文档：animation-format.md / animation-examples.json / animation-examples.md）纳入 canonical refs；**2026-11-16 修订：升级为唯一权威来源**（D-18）；对外 API 口径在「查询接口与映射表」区末尾确认。

---

## 计数与验收口径

### Q1 presetKey 定义

| Option | Description | Selected |
|--------|-------------|----------|
| 三元组 presetClass:presetID:presetSubtype | 如 `entr:2:8`，PowerPoint 侧原生标识 | ✓ |
| 效果名直接作为模板主键 | 不用 preset 三元组做索引 | |
| 两者都保留 | key 名为主、三元组为辅 | |

**User's choice:** 三元组 `presetClass:presetID:presetSubtype`
**Notes:** 2026-11-16 修订：选项集合按新权威来源重排（见文末修订记录）。

### Q2 覆盖范围

| Option | Description | Selected |
|--------|-------------|----------|
| 传入目录的 117 个效果全量映射 | 入场 58 / 退场 46 / 强调 12 / 路径 1，每名一条映射 | ✓ |
| 只做样本已覆盖的形态 | 仅 82 条样本可映射的效果 | |
| 只做常用主流效果 | 抽样实现 | |

**User's choice:** ~~实测缺失条目~~ → **2026-11-16 修订：传入目录 117 个效果全量映射**
**Notes:** 「需要实现的动画和传入动画的名称都在传入参数说明文档」——117 个效果全部要能查到；模板侧可按样本 / 派生 / 新写三种来源落地。

### Q3 库内模板总数

| Option | Description | Selected |
|--------|-------------|----------|
| 样本 + 新增 | 82 条样本基线 + 逐条派生 / 新写 = 库内总数（新增条数在计划阶段逐条固化） | ✓ |
| 只保留样本 82 条 | 不补齐退场 / 路径 / 未命中形态 | |
| 全量预设入库 | 覆盖所有 PowerPoint 预设 | |

**User's choice:** ~~样本 + 补齐（旧口径 112 → 111）~~ → **2026-11-16 修订：样本 82 + 新增 N，N 随映射表在计划阶段固化**
**Notes:** 旧口径 112 / 111 来自已作废的外部预设统计；新的模板总数 = 82（入场 52 + 强调 30）+ 退场 46 + 路径 1 + 未命中形态若干，具体条数在 PLAN 阶段逐条列出并作为验收项。

### Q4 文档数字处理

| Option | Description | Selected |
|--------|-------------|----------|
| 用实测值更新 REQUIREMENTS/ROADMAP | 状态字段走 gsd query handler，正文数字用 revision 校验定点编辑 | ✓ |
| 只在 CONTEXT.md 里记录 | 文档暂不动 | |
| 保留旧数字 | 以文档为准 | |

**User's choice:** 用实测值更新 REQUIREMENTS/ROADMAP
**后续修正:** 2026-11-16 修订 —— 按本次指示**只改这 2 个阶段文档**，ROADMAP.md（4 处）与 REQUIREMENTS.md（TPL-02）的数字同步延后到计划阶段；处理方式不变（正文数字定点编辑，状态字段走 handler）。

---

## 方向变体与 subtype

### Q1 方向变体的来源

| Option | Description | Selected |
|--------|-------------|----------|
| 按 PowerPoint 实际 subtype 补写并 COM 实测确认 | 样本每个 presetID 只覆盖 1 个方向，其余按实际 subtype 补齐，Phase 5 验证 | ✓ |
| 运行期参数化，不区分 subtype | 一个家族模板 + 方向变量 | |
| 只做样本已有的方向 | 其余方向报错 | |

**User's choice:** ~~生成脚本内做闭合标签还原~~ → **2026-11-16 修订：按 PowerPoint 实际 subtype 补写**
**Notes:** 原选项针对外部数据中的方向片段标签损坏；该数据源已移除，不再需要修复流程。

### Q2 退场模板的公式写法

| Option | Description | Selected |
|--------|-------------|----------|
| 按样本真实 PowerPoint 输出统一 | 与入场家族和样本逐字段一致（1+#ppt_h/2 形式），Phase 5 COM 实测确认 | ✓ |
| 保留旧写法 | 照抄不带 # 的写法 | |
| 两种写法都入库 | 模板同时提供两个版本 | |

**User's choice:** ~~按样本修正为带 # 前缀~~ → **2026-11-16 修订：按样本真实 PowerPoint 输出统一**
**Notes:** 退场模板整体由同族入场模板派生（D-08），行为体反转 + 终态隐藏 `style.visibility`；「exit 与 entrance 同构」是待 Phase 5 验证的假设。

### Q3 模板粒度

| Option | Description | Selected |
|--------|-------------|----------|
| 每 presetKey 一份模板 + 公式占位符化 | ppt_x/ppt_y 起始值抽成占位符，运行期按 presetKey 选模板并填空 | ✓ |
| 每 presetKey 一份模板，公式原样写死 | 行为树本体零改动 | |
| 每家族一份模板 | 方向全部运行期参数化，库更小 | |

**User's choice:** 每 presetKey 一份模板 + 公式占位符化
**Notes:** 占位符包括 `cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay` + 方向公式 `{{PPT_X_FROM}}` / `{{PPT_Y_FROM}}`。

### Q4 方向降级处理

| Option | Description | Selected |
|--------|-------------|----------|
| 映射表标注「方向降级」并给近似关系，查得到但会警告 | 与传入文档 §7.3「方向不对就换带方向的 key」一致 | ✓ |
| 视为不可映射并报错 | 严格模式 | |
| 静默降级到最近 subtype | 无感知降级 | |

**User's choice:** 映射表标注「方向降级」并给近似关系，查得到但会警告

---

## 查询接口与映射表

### Q1 计数口径修正确认（2026-11-16 已被新口径取代）

| Option | Description | Selected |
|--------|-------------|----------|
| ~~采用 44/29/111，ROADMAP 改 28→29~~ | ~~44 与 67 保持原样，只改 28~~ | ~~✓~~ |
| 保持 28 条口径 | flipInX/flipOutX 列为不支持 | |
| — | **2026-11-16 修订：整区作废，改由「计数与验收口径」区的 D-19 口径 v2 取代（117 条映射 / 82 条基线 / 新增数计划阶段固化）** | |

**Notes:** 原口径（92 名 / 44 presetKey / 缺 29 / 总数 111 / 富余 67）来自外部预设统计与外部效果名映射，已随该依据一并作废。

### Q2 映射表条目结构

| Option | Description | Selected |
|--------|-------------|----------|
| 结构化条目 + alternates | `{ effect, type, presetKeys[], direction?, match, paramsRules?, alternates[] }` | ✓ |
| 精简条目 + 独立降级表 | 主表只留 effect/presetKey/match | |
| 扁平字符串行 | `'fadeInLeft|entr:2:8|exact'` | |

**User's choice:** 结构化条目 + alternates
**Notes:** `alternates` 的候选来源改为传入文档 §7.2「外部叫法 → 建议 effect」对照与 §7.3 兜底原则；`match` 等级语义沿用该文档的 ✅ / ⚠️ / ❌ 三档。

### Q3 combo 效果建模

| Option | Description | Selected |
|--------|-------------|----------|
| 映射表标 combo + 双模板，Phase 3 顺序拼接 | 记 `presets:[fly, bounce]`，不改模板本体 | ✓ |
| 合成单个新模板 | 自造结构，风险是 PowerPoint 不认 | |
| 暂不支持 combo | 退化为单模板 + 警告 | |

**User's choice:** 映射表标 combo + 双模板，Phase 3 顺序拼接
**Notes:** 传入目录里 `backIn*` / `backOut*` 共 8 个 combo 名 = 位移 + 弹跳两段。

### Q4 存储形态

| Option | Description | Selected |
|--------|-------------|----------|
| TS 模块 + 字符串常量 | `src/animations/{entrance,emphasis,exit,path}.ts` + `registry.ts`，浏览器可用 | ✓ |
| 独立 .xml 文件 + 运行时读取 | 仅 Node 可用 | |
| .xml 源文件 + 构建期转 TS | 可读性最好，但要改 gulp 构建链 | |

**User's choice:** TS 模块 + 字符串常量
**Notes:** 2026-11-16 修订：目录补上 `path.ts`（传入目录含 1 个 path 效果）。

### Q5 查询接口形态

| Option | Description | Selected |
|--------|-------------|----------|
| 三个函数 | `resolveEffect` / `getTemplateByPresetKey` / `listEffects` | ✓ |
| 一个 resolve + 一个索引对象 | query 可传名或 presetKey | |
| 类 + 静态方法 | 对齐库里其它 API 风格 | |

**User's choice:** 三个函数：resolveEffect / getTemplateByPresetKey / listEffects
**Notes:** 查不到时抛错并列出可用名；`resolveEffect` 返回 `{ presetKeys[], templates[], direction?, degraded?, warnings[] }`。

**对外 API 口径（Area 1 遗留问题，已在此确认）:** 对外 API 落在 Phase 4 的 `slide.addAnimation(elId, opts)`，opts 字段沿用 `animation-format.md` 的 PPTAnimation；不使用 `pptxSlide.addAnimate`。

---

## Claude's Discretion

- `src/animations/` 下的具体文件名与目录层级；
- 占位符 token 的最终拼写；
- 映射表 `alternates` 备注文案与 `match` 枚举字面量；
- 生成脚本的存放目录与是否接入 gulp 构建链；
- 新增模板（退场 / 路径 / fx 家族）用「同族派生」还是「手写模板文件」落地。

## Deferred Ideas

- path / motion path 的完整家族 —— 本阶段只处理传入目录里的 1 个 `fxMotionPathLine`
- 转场类 TurningMode（12 种）—— 属幻灯片切换，不属动画映射
- 颜色类 / 3D 类强调 —— 传入目录未列，不纳入
- `slide.addAnimation` 的实现与写盘注入 —— Phase 4
- `types/index.d.ts` 的 `ObjectOptions` TS2320 —— 既有技术债

---

## 2026-11-16 修订记录

**触发:** 用户指示「1. 去掉外部动画预设注册表相关的内容；2. 需要实现的动画和传入动画的名称都在 `E:\test\ppt\analysis\传入参数说明文档`」。

**动作:** 重写本文件的全部 Option 表（去掉外部注册表相关选项），并重写 `02-CONTEXT.md`（D-01…D-23 重排 + 新增 D-18 / D-19）。

**权威来源变更:**
- 唯一权威来源 = `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`（+ `animation-examples.json` / `animation-examples.md`）
- 该目录含 117 个效果：入场 58 / 退场 46 / 强调 12 / 路径 1（其中 92 个沿用 animate.css 命名、25 个为本项目 `fx*` 实现）
- 该目录不含任何 preset / PowerPoint 预设信息 → 模板侧必须以样本 `动画示例.xml` 为基线，其余派生 / 新写

**已删除的依据与随之作废的结论:**
- 外部动画预设注册表（预设 JSON）→ 其 XML 缺陷修复、方向片段损坏处理、单层 `row_xml` 结构等结论
- 外部效果名映射文档 → 及其 92 名 / 44 presetKey / 缺 29 / 总数 111 / 富余 67 统计
- 「path 不支持」「方向变体来自外部注册表字段」等结论
- 计数口径 v1（44 / 29 / 111 / 67）→ 由口径 v2（117 条映射 / 82 条基线 / 新增数计划阶段固化）取代

**未在本文件处理的遗留:** `ROADMAP.md`（4 处）与 `REQUIREMENTS.md`（TPL-02）仍写着旧口径（44 / 29 / 111 / 67 与「92 名」），按指示留到计划阶段同步。
