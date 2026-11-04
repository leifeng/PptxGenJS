---
phase: 01
verified: 2026-11-04T06:30:00Z
status: passed
score: 7/7 must-haves verified
overrides_applied: 0
re_verification: true
gaps: []
---

# Phase 01: Custom ID Support - Verification Report

**Phase Goal:** 实现用户自定义 ID 功能，允许用户为形状和幻灯片设置自定义 ID，并在生成的 XML 中输出该 ID，供后端实现动画使用。

**Verified:** 2026-06-11（初次） → 2026-11-04（复验，修订）
**Status:** passed
**Re-verification:** Yes - 2026-11-04 复验并修订（见下方「复验记录」）

---

## 复验记录

**为什么复验：** 初次验证（2026-06-11）断言"自定义 ID 进入 `<p:cNvPr id>`"为 VERIFIED。该断言在**属性存在性**上成立，但遗漏了一个更根本的问题：`<p:cNvPr id>` 在 ECMA-376 中是 `ST_DrawingElementId`（unsignedInt），PowerPoint 遇到非数字值会**拒绝打开整个文件**。2026-11-04 的调试会话（`custom-id-not-emitted`）用真实 PowerPoint 15.0 的 COM 自动化实测确认了这一点，并修正了实现。

**结论：** 初版验证的**验收标准不完整** —— 它只验证了"字符串出现在 XML 里"，从未验证"生成的 `.pptx` 能被 PowerPoint 打开"。本报告已补入该维度（truth #7），并把 truth #3 的实现依据更新为当前契约。

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | User can set custom id on shape via shape({ id: 'myShape', ... }) | VERIFIED | `src/core-interfaces.ts` — `ShapeProps.id` 字段，附 JSDoc 说明 XML 落点 |
| 2 | User can set custom id on slide via slide.id = 'slide1' | VERIFIED | `src/slide.ts` — `Slide.id` getter/setter；`src/core-interfaces.ts` — `PresSlide.id` 字段 |
| 3 | Generated shape XML contains the custom id in the p:cNvPr element | VERIFIED | `src/gen-xml.ts` — `@id` 恒为数字自增值（`String(idx + 2)`），自定义 ID 写入同一元素的 `@title` 属性（`encodeXmlEntities()` 转义）。文本 / 图片 / 图表三个 emitter 同构 |
| 4 | Generated slide XML contains the custom id in p:cSld element | VERIFIED | `src/gen-xml.ts` — slide id output with `encodeXmlEntities()` encoding |
| 5 | 用户输入的 id 值经过 encodeXmlEntities() 编码，防止 XML 注入攻击 | VERIFIED | 三个 `<p:cNvPr>` emitter + `p:cSld` 全部经 `encodeXmlEntities()`；回归测试断言 `a&b<c>"d'` → `a&amp;b&lt;c&gt;&quot;d&apos;` 且无标签注入 |
| 6 | 文本、图片、图表同样可携带自定义 ID | VERIFIED | `TextProps.id` / `TextPropsOptions.id` / `ImageProps.id` / `IChartPropsBase.id` 均已声明（src + types 双份）；`addTextDefinition` 将文本项 ID 携带进形状 options（复制 options 对象，不改动调用方）；`addImageDefinition` 逐字段重建 options，已显式透传 `id` |
| 7 | 生成的 .pptx 能被 PowerPoint 正常打开 | VERIFIED | 真实 PowerPoint 15.0（Office15）COM `Presentations.Open` 实测：带自定义 ID 的 deck `OPENED OK`，形状可读回；同一 deck 若 `@id` 为非数字则 `E_FAIL`（拒绝打开）。对照实验：同目录、同构建、仅 ID 取值不同的三份 deck（无 ID / `"42"` / `"test"`）分别 OK / OK / E_FAIL |

**Score:** 7/7 truths verified

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| src/core-interfaces.ts | ShapeProps.id, PresSlide.id, TextProps.id, TextPropsOptions.id, ImageProps.id, IChartPropsBase.id | VERIFIED | 全部字段已声明并附 JSDoc |
| src/slide.ts | Slide.id getter/setter | VERIFIED | `_id` 字段 + getter/setter |
| src/gen-xml.ts | 自定义 ID 输出到 `<p:cNvPr title>`；`<p:cNvPr id>` 保持数字 | VERIFIED | 文本 / 图片 / 图表三个 emitter 均已更新 |
| src/gen-objects.ts | 文本项 ID → 形状 options 的携带 | VERIFIED | `addTextDefinition`（复制 options，不污染调用方）；`addImageDefinition`（显式透传 `id`） |
| types/index.d.ts | 与 src/core-interfaces.ts 对齐 | VERIFIED | 六个 `id` 字段全部同步 |
| tests/custom-id.test.cjs | 回归测试 | VERIFIED | 20 项断言，`npm test`；对修复前的构建会失败 9 项（非空断言） |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| TextProps.id / TextPropsOptions.id | ShapeProps.id → `options.id` | `addTextDefinition` 携带 | VERIFIED | 形状级 `options.id` 优先于文本项级 |
| ShapeProps.id | `<p:cNvPr title>` | `slideItemObj.options.id` | VERIFIED | 文本 / 图片 / 图表三条 emitter 路径一致 |
| PresSlide.id | `<p:cSld id>` | `slide.id` | VERIFIED | PowerPoint 容忍该属性（实测可打开） |

---

## Data-Flow Trace (Level 4)

`slide.addText([{ id, text }])` → `Slide.addText` → `genObj.addTextDefinition` → （文本项 ID 携带进 `newObject.options.id`）→ `slideObjectToXml` → `<p:cNvPr id="2" title="test" name="Text 0">`

---

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| TypeScript compilation | `tsc --noEmit -p tsconfig.json` | Exit 0 | PASS |
| 类型声明单文件编译 | `tsc --noEmit types/index.d.ts` | Exit 0 | PASS |
| Lint | `eslint src/gen-objects.ts src/core-interfaces.ts` | 0 errors（83 warnings 均为既有） | PASS |
| 回归测试 | `npm test` | 20/20 PASS | PASS |
| **文件可打开性** | PowerPoint 15.0 COM `Presentations.Open` | `OPENED OK`，形状可读回 | PASS |
| 差分回归 | 修复前构建 vs 修复后构建 | 未使用自定义 ID 时，XML 部件逐字节相同（唯一差异为内嵌图表工作簿 `docProps/core.xml` 的毫秒级时间戳） | PASS |

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| src/gen-xml.ts | 402, 1452 | Pre-existing FIXME markers (2020 vintage) | Info | Not related to phase01 changes |
| src/slide.ts | 185 | Pre-existing FUTURE TODO for v4 | Info | Not related to phase 01 changes |

No debt markers (TBD, FIXME, XXX) added during this phase.

---

## Human Verification Required

None — 所有事实在真实 PowerPoint 15.0 中程序化验证（COM 自动化打开文件并读回形状），无需人工目视确认。

> 备注：初次验证（2026-06-11）在此处写了 "None - all truths verified programmatically"，但当时的"程序化验证"仅覆盖 XML 属性存在性，未覆盖文件可打开性 —— 这正是缺陷得以通过验收的原因。补入 truth #7 后该维度已闭环。

---

## Gaps Summary

No gaps found. All must-haves verified.

---

## 遗留（不阻塞本里程碑）

| 项 | 说明 |
|---|------|
| 表格不支持自定义 ID | 表格整体只有一个 `<p:cNvPr>`，无单元格级锚点；其 `@id` 使用与形状 `idx + 2` 相冲突的另一套自增方案（既有问题） |
| 媒体（音/视频）不支持自定义 ID | 其 `@id` 刻意锁定在预览图 `rId` 上，改动会导致 PowerPoint 报错（既有问题） |
| `types/index.d.ts` 的 `ObjectOptions` 存在既有 TS2320 | 与本阶段无关 |
| 表格 `<p:cNvPr @id>` 方案冲突 | 既有问题，与自定义 ID 无关，本次未改动 |

---

_Verified: 2026-06-11 · Re-verified & revised: 2026-11-04_
_Verifier: Claude (gsd-verifier) · 复验：Claude (gsd-debug 会话 custom-id-not-emitted + 独立复核)_
