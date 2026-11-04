# PptxGenJS 动画支持 - 路线图

**文档日期:** 2026-06-11 / 2026-11-04（按实际交付修订完成标准）
**版本:** 1.2 (修订版)

---

## 阶段概览

| 阶段 | 名称 | 工期 | 状态 |
|------|------|------|------|
| Phase 1 | 用户自定义 ID 支持 | 1 天 | **已完成 ✓** |
| ~~Phase 2~~ | ~~入场/退场动画~~ | - | **已取消** |
| ~~Phase 3~~ | ~~强调动画~~ | - | **已取消** |
| ~~Phase 4~~ | ~~触发和计时~~ | - | **已取消** |
| ~~Phase 5~~ | ~~测试和文档~~ | - | **已取消** |

**总工期:** 约 1 天（简化版）

**注意：** 用户明确不需要实现动画效果，只需要支持自定义 ID 供后端使用。

---

## Phase 1: 用户自定义 ID 支持

### 目标

支持用户为形状和幻灯片设置自定义 ID，并在生成的 XML 中输出该 ID，供后端实现动画使用。

### Plans

**Plans:** 1/1 plans complete

Plans:

- [x] 01-01-PLAN.md — 实现自定义 ID 功能 (ShapeProps.id, Slide.id, XML 输出)

### 完成标准

- [x] TypeScript 编译通过
- [x] `slide.addShape(RECTANGLE, { id: 'myRect', ... })` 可以设置 ID
- [x] 生成的形状 XML 包含自定义 ID —— 输出为 `<p:cNvPr title="myRect">`；`<p:cNvPr id>` 恒为数字（ECMA-376 `ST_DrawingElementId` 要求，否则 PowerPoint 拒绝打开文件）
- [x] 生成的幻灯片 XML 包含正确的 id 属性（`<p:cSld id="...">`）
- [x] 文本 / 图片 / 图表同样可设置自定义 ID
- [x] 生成的 `.pptx` 可被 PowerPoint 正常打开
- [x] 有回归测试锁定契约（`npm test` → `tests/custom-id.test.cjs`）

---

## 成功标准

项目成功时，用户可以：

1. 使用 `slide.addShape(RECTANGLE, { id: 'myRect', ... })` 为形状设置自定义 ID
2. 使用 `slide.id = 'slide1'` 为幻灯片设置自定义 ID
3. 使用 `slide.addText([{ id: 'myText', text: '...' }])` 为文本设置自定义 ID（图片、图表同理）
4. 生成的 PPTX 文件中包含这些 ID —— 形状/文本/图片/图表为 `<p:cNvPr title="...">`，幻灯片为 `<p:cSld id="...">`
5. 后端可以通过 ID 定位元素，用同一元素上的数字 `id` 实现自定义动画（`<p:spTgt spid="N">`）
6. 生成的 PPTX 能被 PowerPoint 正常打开

---

## 设计决策

### 为什么只实现 ID 支持？

- 用户明确不需要动画效果实现
- 自定义 ID 可以让后端灵活实现动画
- 保持最小化实现，降低复杂度

### XML id 属性位置

- 形状 / 文本 / 图片 / 图表：`<p:cNvPr>` 元素的 **`title`** 属性
- 幻灯片：`<p:cSld>` 元素的 `id` 属性
- 符合 OpenXML 规范：`<p:cNvPr id>` 按 `ST_DrawingElementId` 必须为数字，非数字值会让 PowerPoint 拒绝打开文件（2026-11-04 实测确认）；自定义字符串改由同为 `xsd:string` 的 `title` 承载

---

*Last updated: 2026-11-04 via complete-milestone*
