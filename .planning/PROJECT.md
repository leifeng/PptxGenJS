# PptxGenJS 动画支持

**创建日期:** 2026-06-10
**项目状态:** v1.0 已交付
**团队:** 个人开发

---

## What This Is

PptxGenJS 的**自定义 ID 支持**能力：用户为幻灯片上的各类对象（形状 / 文本 / 图片 / 图表）设置一个字符串 ID，该 ID 出现在生成的 OOXML 中，供**后端服务**据此定位元素并自行注入 PowerPoint 动画（`<p:timing>`）。

本库**不实现动画效果本身** —— 这是 2026-06-11 的明确范围缩减（见 `phases/01-phase-1/01-CONTEXT.md`）：动画效果由后端实现，库只负责提供稳定可定位的锚点。

> 原始项目设想是为库添加完整的 `slide.addAnimation()` API。该设想已推迟（见 REQUIREMENTS.md §3），设计稿保留在 `.planning/codebase/ANIMATION-SPEC.md`。

---

## Core Value

**给后端一个可编程定位的稳定锚点。**

后端拿到生成的 `.pptx`，用自定义 ID 找到目标元素，再用该元素上的数字 `id` 作为 `<p:spTgt spid="N">` 的动画目标 —— 库不需要知道任何动画语义。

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

（v1.0 交付后暂无新增需求，等待 `/gsd-new-milestone` 开启下一里程碑）

- [ ] 表格单元格级定位方案 —— 表格整体只有一个 `<p:cNvPr>`，单元格级锚点需另设机制（如 `descr` 或行列索引）
- [ ] 媒体（音/视频）自定义 ID —— 其 `@id` 锁定在预览图 `rId` 上，需在不破坏该绑定的前提下另寻落点

### Out of Scope

- 在库内实现动画效果（`addAnimation()` API、入场/退场/强调效果、触发方式、计时参数）—— 后端负责，范围缩减见 `01-CONTEXT.md`
- 动画路径（Motion Path）、多元素序列动画、音视频同步动画 —— 随动画实现整体推迟
- 表格 / 媒体的 `@id` 方案重构 —— 既有问题，与自定义 ID 无关

---

## Key Decisions

| 决策 | 结果 | 状态 |
|------|------|------|
| 只做自定义 ID，动画效果交给后端 | 交付范围从 5 个阶段缩到 1 个 | ✓ Good |
| 自定义 ID 用**字符串**，由用户指定 | 后端可用语义化 ID 定位 | ✓ Good |
| 自定义 ID 落在 `<p:cNvPr title>`，`@id` 恒为数字 | 2026-11-04 修订 —— 原设计落在 `@id`，实测会让 PowerPoint 拒绝打开文件 | ✓ Good（已修正） |
| 文本项级 ID 携带进形状 options，且**复制** options 对象 | 调用方对象不被改动，跨页复用不会串 ID | ✓ Good |
| 图片 options 逐字段重建 → 必须显式透传 `id` | 否则 ID 在到达 XML 前被静默丢弃 | ✓ Good |
| 后端契约：按 `title` 定位，用数字 `id` 做动画目标 | 字符串 ID 本就无法用作 `spid` | ✓ Good |
| `<p:cSld id>` 保持现状 | 该属性 `cNvSl` 并无正式定义，但 PowerPoint 容忍（实测可打开） | ⚠️ Revisit —— 若将来 PowerPoint 收紧，需改为 `<p:sld>` 根元素上的数字 id |
| 表格 `<p:cNvPr @id>` 的冲突自增方案 | 既有问题，本次未改动 | — Pending |

---

## Context

**已交付 v1.0**（1 个阶段 / 1 个计划）：`src/core-interfaces.ts`、`types/index.d.ts`、`src/gen-objects.ts`、`src/gen-xml.ts` 改动，src/types/tests 共 12 文件 +975 / −715。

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

---

## 相关资源

- [ECMA-376 Part 1 Section 19.7.2](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) — Animation Timing
- 动画设计稿（已推迟）：`.planning/codebase/ANIMATION-SPEC.md`
- v1.0 需求与交付范围：`.planning/REQUIREMENTS.md`（归档后为 `milestones/v1.0-REQUIREMENTS.md`）
- 调试知识库：`.planning/debug/knowledge-base.md`

---

*Last updated: 2026-11-04 after v1.0 milestone*
