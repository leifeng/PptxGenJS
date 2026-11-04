# PptxGenJS 自定义 ID 支持 - 需求文档

**文档日期:** 2026-06-10（初稿） / 2026-11-04（按实际交付范围修订）
**状态:** 已交付 — v1.0 里程碑
**对应里程碑:** v1.0

---

## 修订记录

| 日期 | 变更 |
|------|------|
| 2026-06-10 | 初稿：完整的动画功能需求（`addAnimation()` API、三类动画效果、触发方式、计时参数、`<p:timing>` 框架） |
| 2026-06-11 | **范围缩减**（见 `phases/01-phase-1/01-CONTEXT.md`）：用户明确不需要在本库实现动画效果，只需要"支持用户为形状等对象设置自定义 ID，并在生成的 XML 中输出该 ID，供后端实现动画使用"。动画 API 与效果实现整体推迟到后端 |
| 2026-11-04 | 按实际交付修订需求条目与完成状态；补记 `<p:cNvPr @id>` 必须是数字这一硬约束，以及由此确定的 `@title` 承载方案 |

> ⚠️ 初稿描述的动画 API **不属于本里程碑交付范围**，也未被实现。本文档中它们以"已推迟"记录在 §3，不是遗漏。

---

## 1. 概述

### 1.1 背景

PptxGenJS 是一个纯 JavaScript 的 PowerPoint 生成库。用户（后端服务）需要为幻灯片上的元素打上稳定的、可被程序定位的标识，以便在**后端侧**实现动画 —— 动画效果本身由后端负责，不在本库内实现。

### 1.2 目标

让用户能为幻灯片上的各类对象设置自定义字符串 ID，并在生成的 OOXML 中输出该 ID，使后端能据此定位元素、注入 `<p:timing>` 动画节点。

---

## 2. 功能需求（已交付）

| ID | 需求 | 状态 | 实现 |
|----|------|------|------|
| CID-1 | 形状可设置自定义 ID | ✅ Complete | `ShapeProps.id` |
| CID-2 | 幻灯片可设置自定义 ID | ✅ Complete | `PresSlide.id` / `Slide.id` getter/setter |
| CID-3 | 文本项可设置自定义 ID（`addText([{ id, text }])`） | ✅ Complete | `TextProps.id` |
| CID-4 | 文本项的 options 可设置自定义 ID | ✅ Complete | `TextPropsOptions.id` |
| CID-5 | 图片可设置自定义 ID | ✅ Complete | `ImageProps.id` + `addImageDefinition` 透传 |
| CID-6 | 图表可设置自定义 ID | ✅ Complete | `IChartPropsBase.id` |
| CID-7 | 自定义 ID 以字符串形式出现在生成的 XML 中 | ✅ Complete | `<p:cNvPr title="...">` |
| CID-8 | 生成的 `.pptx` 必须能被 PowerPoint 正常打开 | ✅ Complete | `@id` 恒为数字；已在真实 PowerPoint 15.0 中验证 |
| CID-9 | 自定义 ID 经 XML 转义，不可注入标签 | ✅ Complete | `encodeXmlEntities()` |
| CID-10 | 有回归测试锁定上述契约 | ✅ Complete | `tests/custom-id.test.cjs`（`npm test`，20 项断言） |

### 2.1 XML 契约

```
<p:cNvPr id="2" title="myShape" name="Text 0">
```

| 属性 | 取值 | 说明 |
|------|------|------|
| `@id` | **恒为数字** | ECMA-376 `ST_DrawingElementId`（unsignedInt）。PowerPoint 对非数字值会**拒绝打开整个文件**（实测：COM `Presentations.Open` → `E_FAIL`） |
| `@title` | 用户自定义字符串 | 自定义 ID 的实际落点。后端按 `title` 定位元素，再取该元素的数字 `@id` 作为 `<p:spTgt spid="N">` 的动画目标 |
| `@name` | `objectName` | 保持原有语义，不占用 |

幻灯片级自定义 ID 输出为 `<p:cSld id="...">` —— 该属性 `cNvSl` 并不正式定义，但 PowerPoint 容忍（实测可正常打开），保持既有行为。

---

## 3. 已推迟的需求（本里程碑不做）

| ID | 需求 | 状态 | 理由 |
|----|------|------|------|
| ANIM-1 | `slide.addAnimation()` 独立动画 API | ⏸ 推迟 | 用户明确不需要在本库实现动画效果 |
| ANIM-2 | `AnimationProps` 等动画类型接口 | ⏸ 推迟 | 同上 |
| ANIM-3 | 入场 / 退场 / 强调三类效果与 presetID 映射 | ⏸ 推迟 | 同上 |
| ANIM-4 | 触发方式（afterPrevious / beforePrevious / onClick） | ⏸ 推迟 | 同上 |
| ANIM-5 | 计时参数（duration / delay / speed） | ⏸ 推迟 | 同上 |
| ANIM-6 | `<p:timing>` 动画 XML 生成框架 | ⏸ 推迟 | 同上；由后端在生成的 XML 上自行注入 |

推迟项的完整设计（API 签名、效果表、presetID、`<p:timing>` 结构草图）保留在初稿记录与 `.planning/codebase/ANIMATION-SPEC.md` 中，供后端与后续里程碑参考。

---

## 4. 非功能需求

| ID | 需求 | 状态 |
|----|------|------|
| NFR-1 | 向后兼容现有 PptxGenJS API | ✅ Complete —— 未使用自定义 ID 的 deck 生成的 XML 与修复前**逐字节相同** |
| NFR-2 | TypeScript 类型完整 | ✅ Complete —— `tsc --noEmit` 无错；`src/core-interfaces.ts` 与 `types/index.d.ts` 双份同步 |
| NFR-3 | JSDoc 文档完整 | ✅ Complete —— 每个 `id` 字段均注明 XML 落点与数字约束 |
| NFR-4 | 生成的 XML 符合 OpenXML 规范 | ✅ Complete —— `@id` 为 `ST_DrawingElementId`；`@title` 为 `xsd:string` |
| NFR-5 | 兼容 Microsoft PowerPoint | ✅ Complete —— 在 PowerPoint 15.0 中实测打开，形状可读 |

---

## 5. 已知限制

- **表格**（`addTable`）不支持自定义 ID —— 表格在 OOXML 中整体只有一个 `<p:cNvPr>`，没有单元格级锚点，且其 `@id` 使用与形状 `idx + 2` 相冲突的另一套自增方案（既有问题，本次未改动）
- **媒体**（`addMedia`，音/视频）不支持自定义 ID —— 其 `@id` 被刻意锁定在预览图的 `rId` 上（改动会导致 PowerPoint 报错），既有问题，本次未改动
- 一个 `addText()` 的所有文本项属于**同一个形状**（同一个 `<p:cNvPr>`），因此文本项级 ID 只能成为该形状的 ID；形状级 `options.id` 优先于文本项级 ID
- 表格单元格级定位需另设方案（如 `descr` 或行列索引）

---

## 6. 里程碑

### Phase 1: 用户自定义 ID 支持 ✅

- [x] CID-1 形状自定义 ID
- [x] CID-2 幻灯片自定义 ID
- [x] CID-3 文本项自定义 ID
- [x] CID-4 文本项 options 自定义 ID
- [x] CID-5 图片自定义 ID
- [x] CID-6 图表自定义 ID
- [x] CID-7 自定义 ID 输出到 XML
- [x] CID-8 生成的 pptx 可被 PowerPoint 打开
- [x] CID-9 XML 转义防注入
- [x] CID-10 回归测试

### Phase 2-5: 动画效果实现 ⏸ 推迟

见 §3。

---

*修订于 2026-11-04，与 v1.0 里程碑实际交付一致*
