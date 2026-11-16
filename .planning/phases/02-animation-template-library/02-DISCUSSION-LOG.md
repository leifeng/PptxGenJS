# Phase 2: 动画模板库与效果命名映射 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-16
**Phase:** 2-动画模板库与效果命名映射
**Areas discussed:** 模板形态与来源、计数与验收口径、方向变体与 subtype、查询接口与映射表（含计数修正确认）

---

## 模板形态与来源

### Q1 模板形态

| Option | Description | Selected |
|--------|-------------|----------|
| 统一成样本的三层 par 骨架 | 注册表 row_xml 包进 外层 delay=indefinite / 中层 delay=0 / 内层 行为树 | ✓ |
| 保留注册表 row_xml 原样 | 每条模板只有内层 cTn，拼接时再补外层 | |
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

### Q3 修复环节

| Option | Description | Selected |
|--------|-------------|----------|
| 生成脚本里统一修复并加断言 | 无 spid="2"、无硬编码 nodeType、ns0:→p: 归一、无内联 xmlns:p | ✓ |
| 运行时修复 | 读取模板时即时修补 | |
| 不修复只记录 | 保留缺陷形态并写说明 | |

**User's choice:** 生成脚本里统一修复并加断言

### Q4 path 范围

| Option | Description | Selected |
|--------|-------------|----------|
| 不做，path 明确列为不支持 | Phase 2 只覆盖 entr/emph/exit，查询 path 报「暂不支持」 | ✓ |
| 一并补齐 path | 同步覆盖 64 条 motion path | |
| 只做几条主流 path | 部分 path 覆盖 | |

**User's choice:** 不做，path 明确列为不支持

**Freeform note:** 「传入的动画参数说明 E:\test\ppt\analysis\传入参数说明文档 。映射关系也在这个文档中。 还需讨论我如何吧动画数据传给你，需要加个 pptxSlide.addAnimate 吗?」
**处理:** 该目录 4 份文档纳入 canonical refs；对外 API 口径在本区末尾与 Area 4 一并确认。

---

## 计数与验收口径

### Q1 presetKey 定义

| Option | Description | Selected |
|--------|-------------|----------|
| 三元组 presetClass:presetID:presetSubtype | 如 entr:2:8，PowerPoint 侧原生标识 | ✓ |
| ppt-master key 名 | 如 entrance_fly | |
| 两者都保留 | key 名为主、三元组为辅 | |

**User's choice:** 三元组 `presetClass:presetID:presetSubtype`

### Q2 补齐范围

| Option | Description | Selected |
|--------|-------------|----------|
| 实测缺失条目 | 按解析脚本实测的缺失 presetKey 补齐（当时口径 30，修正后 29） | ✓ |
| 按 ROADMAP 原 28 条 | 沿用文档里写的 28 | |
| 全量补齐 | 203 条注册表全部入库 | |

**User's choice:** 实测缺失条目

### Q3 库内模板总数

| Option | Description | Selected |
|--------|-------------|----------|
| 样本 + 补齐 | 样本 82 + 补齐 = 库内总数（当时口径 112，修正后 111） | ✓ |
| 只保留样本 82 条 | 不补齐 | |
| 全量 203+ | 注册表全量入库 | |

**User's choice:** 样本 + 补齐

### Q4 文档数字处理

| Option | Description | Selected |
|--------|-------------|----------|
| 用实测值更新 REQUIREMENTS/ROADMAP | 走 gsd query handler 更新，不手改状态字段 | ✓ |
| 只在 CONTEXT.md 里记录 | 文档暂不动 | |
| 保留旧数字 | 以文档为准 | |

**User's choice:** 用实测值更新 REQUIREMENTS/ROADMAP

**后续修正（本区之后实测发现，已与用户确认）：** 初版解析脚本有 3 个 bug（单元格索引差一、把「降级表」当主表、退场表整张被过滤掉），导致当时口径 96 名 / 50 个 presetKey / 缺失 30 / 总数 112 有误。修正后为 **92 名 / 44 个 presetKey / 缺失 29 / 总数 111 / PowerPoint 专属 67**，其中 44 与 67 与原 ROADMAP 完全一致，仅「缺失 28」改为 **29**。

---

## 方向变体与 subtype

### Q1 损坏方向片段的处理方式

| Option | Description | Selected |
|--------|-------------|----------|
| 生成脚本内做闭合标签还原 | 按标签栈回填 </p:X>，修复后与同族 base 结构对齐并加断言 | ✓ |
| 不用损坏片段，改由 base 派生 | 同族 base + 方向→(轴, 起始公式) 映射表派生 | |
| 两条路都走 | 修复为主、派生做交叉校验，不一致即报错 | |

**User's choice:** 生成脚本内做闭合标签还原

### Q2 exit 家族公式缺 # 前缀

| Option | Description | Selected |
|--------|-------------|----------|
| 按样本修正为带 # 前缀 | 与入场家族及样本真实 PowerPoint 输出一致，Phase 5 COM 实测确认 | ✓ |
| 保留注册表原样 | 照抄不带 # 的写法 | |
| 两种写法都入库 | 模板同时提供两个版本 | |

**User's choice:** 按样本修正为带 # 前缀

### Q3 模板粒度

| Option | Description | Selected |
|--------|-------------|----------|
| 每 presetKey 一份模板 + 公式占位符化 | ppt_x/ppt_y 起始值抽成占位符，运行期按 presetKey 选模板并填空 | ✓ |
| 每 presetKey 一份模板，公式原样写死 | 行为树本体零改动 | |
| 每家族一份模板 | 方向全部运行期参数化，库更小 | |

**User's choice:** 每 presetKey 一份模板 + 公式占位符化

### Q4 方向降级处理

| Option | Description | Selected |
|--------|-------------|----------|
| 映射表标注「方向降级」并给近似关系，查得到但会警告 | 与映射文档 ✅/⚠️ 匹配度一致 | ✓ |
| 视为不可映射并报错 | 严格模式 | |
| 静默降级到最近 subtype | 无感知降级 | |

**User's choice:** 映射表标注「方向降级」并给近似关系，查得到但会警告

---

## 查询接口与映射表

### Q1 计数口径修正确认

| Option | Description | Selected |
|--------|-------------|----------|
| 采用 44/29/111，ROADMAP 改 28→29 | 44 与 67 保持原样，只改 28 | ✓ |
| 采用 44/29/111，文档完全不动 | 数字只写进 CONTEXT.md | |
| 保持 28 条口径 | flipInX/flipOutX 列为不支持 | |

**User's choice:** 采用 44/29/111，ROADMAP 改 28→29

### Q2 映射表条目结构

| Option | Description | Selected |
|--------|-------------|----------|
| 结构化条目 + alternates | { effect, type, presetKeys[], direction?, match, paramsRules?, alternates[] } | ✓ |
| 精简条目 + 独立降级表 | 主表只留 effect/presetKey/match | |
| 扁平字符串行 | 'fadeInLeft|entr:2:8|exact' | |

**User's choice:** 结构化条目 + alternates

### Q3 combo 效果建模

| Option | Description | Selected |
|--------|-------------|----------|
| 映射表标 combo + 双模板，Phase 3 顺序拼接 | 记 presets:[fly, bounce]，不改模板本体 | ✓ |
| 合成单个新模板 | 自造结构，风险是 PowerPoint 不认 | |
| 暂不支持 combo | 退化为 fly 单模板 + 警告 | |

**User's choice:** 映射表标 combo + 双模板，Phase 3 顺序拼接

### Q4 存储形态

| Option | Description | Selected |
|--------|-------------|----------|
| TS 模块 + 字符串常量 | src/animations/{entrance,emphasis,exit}.ts + registry.ts，浏览器可用 | ✓ |
| 独立 .xml 文件 + 运行时读取 | 仅 Node 可用 | |
| .xml 源文件 + 构建期转 TS | 可读性最好，但要改 gulp 构建链 | |

**User's choice:** TS 模块 + 字符串常量

### Q5 查询接口形态

| Option | Description | Selected |
|--------|-------------|----------|
| 三个函数 | resolveEffect / getTemplateByPresetKey / listEffects | ✓ |
| 一个 resolve + 一个索引对象 | query 可传名或 presetKey | |
| 类 + 静态方法 | 对齐库里其它 API 风格 | |

**User's choice:** 三个函数：resolveEffect / getTemplateByPresetKey / listEffects

**对外 API 口径（Area 1 遗留问题，已在此确认）:** 对外 API 落在 Phase 4 的 `slide.addAnimation(elId, opts)`，opts 字段沿用 `animation-format.md` 的 PPTAnimation；不使用 `pptxSlide.addAnimate`。

---

## Claude's Discretion

- `src/animations/` 下的具体文件名与目录层级；
- 占位符 token 的最终拼写；
- 映射表 `alternates` 备注文案与 `match` 枚举字面量；
- 生成脚本的存放目录与是否接入 gulp 构建链。

## Deferred Ideas

- path / motion path（64 条）—— Phase 2 明确不支持，后续再议
- pptist TurningMode（12 种转场）—— 属幻灯片切换，不属动画映射
- 颜色类 / 3D 类强调（`emphasis_change_*`）—— PPTist 侧无对应能力
- `slide.addAnimation` 的实现与写盘注入 —— Phase 4
- `types/index.d.ts` 的 `ObjectOptions` TS2320 —— 既有技术债
