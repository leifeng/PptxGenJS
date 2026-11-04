---
phase: 01
plan: '01'
subsystem: custom-id-support
tags:
  - custom-id
  - shape-id
  - slide-id
  - xml-generation
dependency_graph:
  requires: []
  provides:
    - ShapeProps.id field
    - PresSlide.id field
    - Slide.id getter/setter
  affects:
    - src/core-interfaces.ts
    - src/slide.ts
    - src/gen-xml.ts
    - types/index.d.ts
tech_stack:
  added:
    - id?: string field to ShapeProps interface
    - id?: string field to PresSlide interface
    - id getter/setter to Slide class
  patterns:
    - Custom id with encodeXmlEntities() encoding for XML injection prevention
key_files:
  created: []
  modified:
    - src/core-interfaces.ts
    - src/slide.ts
    - src/gen-xml.ts
    - types/index.d.ts
decisions:
  - id field added to ShapeProps for custom shape identification
  - id field added to PresSlide for custom slide identification
  - Slide.id getter/setter implemented following existing patterns (color, hidden)
  - Shape XML id uses options.id if provided, otherwise falls back to idx + 2
  - Image and chart XML id follows same pattern as shapes
  - Media id intentionally kept unchanged (must match rId for PowerPoint compatibility)
  - All user-provided id values are encoded with encodeXmlEntities() to prevent XML injection
metrics:
  duration: ~10 minutes
  completed: '2026-06-11T03:20:00Z'
---

# Phase 01 Plan 01: Custom ID Support - Summary

> ⚠️ **2026-11-04 修订说明 —— 本文档记录的是 2026-06-11 实施会话的原始内容，其中「Shape XML id output」一节描述的契约（自定义 ID 写入 `<p:cNvPr @id>`）已被证明是缺陷并修正。**
>
> 原因：`<p:cNvPr @id>` 在 ECMA-376 中是 `ST_DrawingElementId`（unsignedInt），非数字值会让 PowerPoint **拒绝打开整个文件**（实测 `E_FAIL`）。自定义 ID 现改由同一元素的 `@title` 承载，`<p:cNvPr @id>` 恒为数字自增值。
>
> 下方「Changes Made」第 3 节描述的是**当时**的实现，保留作为历史记录；**当前实现**见 `01-VERIFICATION.md` 与 `src/gen-xml.ts` 的三个 emitter。修正提交：`b1417da5`。

## One-liner

实现用户自定义 ID 功能，支持通过 shape({ id: 'myShape' }) 和 slide.id = 'slide1' 设置自定义 ID，并在生成的 XML 中输出该 ID。

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add id field to ShapeProps | ea7f1e96 | src/core-interfaces.ts, types/index.d.ts |
| 2 | Add id field to Slide class and PresSlide interface | 93aa867a | src/core-interfaces.ts, src/slide.ts |
| 3 | Shape XML output id attribute | 8c9898d6 | src/gen-xml.ts |
| 4 | Slide XML output id attribute | 3d04e7e7 | src/gen-xml.ts |

## Changes Made

### 1. ShapeProps.id field (src/core-interfaces.ts, types/index.d.ts)
- Added optional `id?: string` field to ShapeProps interface
- Added optional `id?: string` field to ShapeProps in types/index.d.ts
- JSDoc comment: "自定义 ID，供后端实现动画使用"

### 2. PresSlide.id field and Slide.id getter/setter (src/core-interfaces.ts, src/slide.ts)
- Added optional `id?: string` field to PresSlide interface
- Added private `_id: string` field to Slide class
- Added public `id` getter and setter to Slide class
- Initialized `_id` to undefined in constructor

### 3. Shape XML id output (src/gen-xml.ts)
- Modified shape XML generation to use custom id from `options.id` if provided
- Applied to: shapes (line 473), images (line 657), charts (line 814)
- Uses `encodeXmlEntities()` to prevent XML injection attacks
- Falls back to auto-generated `idx + 2` if no custom id provided
- Media id intentionally unchanged (must match rId for PowerPoint compatibility)

### 4. Slide XML id output (src/gen-xml.ts)
- Modified slide XML generation to output id attribute if `slide.id` is set
- Uses `encodeXmlEntities()` to prevent XML injection attacks
- Applied to `<p:cSld>` element

## Verification

All changes verified via:
- `grep -n "id\?:" src/core-interfaces.ts` - confirms ShapeProps and PresSlide have id field
- `grep -n "public get id\|public set id" src/slide.ts` - confirms Slide.id getter/setter
- `grep -n "shapeId\|imageId\|chartId" src/gen-xml.ts` - confirms shape XML uses custom id
- `npm run build` - TypeScript compilation successful

## Deviation Documentation

None - plan executed exactly as written.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| XML injection prevention | src/gen-xml.ts | All user-provided id values encoded with encodeXmlEntities() |

## Self-Check: PASSED

All files modified as planned:
- src/core-interfaces.ts: ShapeProps.id (line 795), PresSlide.id (line 1980)
- src/slide.ts: Slide.id getter/setter (lines 152, 156), _id field (line 50)
- src/gen-xml.ts: shapeId (line 473), imageId (line 657), chartId (line 814), slide id (line 98)
- types/index.d.ts: ShapeProps.id (line 1618)

All commits verified in git log.