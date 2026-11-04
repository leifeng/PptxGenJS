# Roadmap: PptxGenJS 动画支持

## Milestones

- ✅ **v1.0 自定义 ID 支持** — Phase 1（shipped 2026-11-04）

## Phases

<details>
<summary>✅ v1.0 自定义 ID 支持 (Phase 1) — SHIPPED 2026-11-04</summary>

- [x] Phase 1: 用户自定义 ID 支持（1/1 plans）— completed 2026-11-04
      交付：形状 / 文本 / 图片 / 图表 / 幻灯片均可设置自定义 ID，输出为 `<p:cNvPr title="...">`（`<p:cNvPr id>` 恒为数字）
      完整阶段详情、需求与设计决策见 `milestones/v1.0-ROADMAP.md` 与 `milestones/v1.0-REQUIREMENTS.md`

</details>

---

## 设计决策（里程碑级，保留备查）

### 为什么只实现 ID 支持？

- 用户明确不需要在本库实现动画效果 —— 动画由后端实现，库只负责提供可被程序定位的锚点
- 自定义 ID 让后端能灵活实现动画
- 保持最小化实现，降低复杂度

### XML id 属性位置

- 形状 / 文本 / 图片 / 图表：`<p:cNvPr>` 元素的 **`title`** 属性
- 幻灯片：`<p:cSld>` 元素的 `id` 属性
- 符合 OpenXML 规范：`<p:cNvPr id>` 按 `ST_DrawingElementId` 必须为数字，非数字值会让 PowerPoint **拒绝打开整个文件**（2026-11-04 用真实 PowerPoint 15.0 实测确认）；自定义字符串改由同为 `xsd:string` 的 `title` 承载
- 后端契约：按 `title` 定位元素，再用该元素的数字 `id` 作为 `<p:spTgt spid="N">` 的动画目标

### 未纳入本里程碑

- 表格单元格级定位（表格整体只有一个 `<p:cNvPr>`，无单元格级锚点）
- 媒体（音 / 视频）自定义 ID（其 `@id` 锁定在预览图 `rId` 上）

---

*Last updated: 2026-11-04 via complete-milestone（v1.0 归档）*
