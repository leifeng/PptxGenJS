---
status: complete
phase: 01-phase-1
source: [.planning/phases/01-phase-1/01-01-SUMMARY.md]
started: 2026-06-11T03:30:00Z
updated: 2026-11-04T06:45:00Z
---

> ⚠️ **2026-11-04 修订说明**
>
> 本轮 UAT 的 5 项测试全部通过，但**测试 3 的期望值本身是错的**：`p:cNvPr id="myShape"` 把用户自定义的**字符串**写进了 `<p:cNvPr @id>`，而该属性在 ECMA-376 中是 `ST_DrawingElementId`（unsignedInt）。PowerPoint 遇到非数字值会**拒绝打开整个文件** —— 实测 COM `Presentations.Open` 返回 `E_FAIL`。
>
> 也就是说：测试 3 断言的是"字符串出现在 XML 里"，而真正的验收条件是"**生成的文件能被 PowerPoint 打开**"。后者当时没有测。
>
> 已修复（同一里程碑内，提交 `b1417da5`）：自定义 ID 改由同一元素的 `@title` 承载，`<p:cNvPr @id>` 恒为数字；并补入"文件可打开性"验证（`01-VERIFICATION.md` truth #7）与回归测试（`tests/custom-id.test.cjs`）。
>
> 下方的测试记录保留原样，作为当时 UAT 的历史记录。

## Current Test

[testing complete]

## Tests

### 1. Custom Shape ID API
expected: slide.addShape(RECTANGLE, { id: 'myShape', ... }) accepts id option without error
result: pass

### 2. Custom Slide ID API
expected: slide.id = 'slide1' accepts and stores the custom id
result: pass

### 3. Shape XML Output with Custom ID
expected: Generated shape XML contains p:cNvPr id="myShape" attribute
result: pass
⚠️ 期望值有误（见上方修订说明）—— 自定义 ID 现输出为 `p:cNvPr title="myShape"`，`@id` 恒为数字

### 4. Slide XML Output with Custom ID
expected: Generated slide XML contains p:cSld id="slide1" attribute
result: pass

### 5. XML Injection Prevention
expected: Setting id with special chars like<script> outputs safely encoded entities
result: pass

### 6. 文件可打开性（2026-11-04 补入）
expected: 带自定义 ID 的 .pptx 能被 PowerPoint 正常打开
result: pass
note: 真实 PowerPoint 15.0 COM 实测 `OPENED OK`；对照实验中仅把 `@id` 换成非数字即 `E_FAIL`

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
