# Phase 01: 用户自定义 ID 支持 - Context

**Gathered:** 2026-06-11
**Status:** Ready for planning
**Source:** plan-phase (scope modification)

## Phase Boundary

**范围缩减**：用户明确不需要实现任何动画效果，只需要：
- 支持用户为形状等对象设置自定义 ID
- 在生成的 XML 中输出该 ID，供后端实现动画使用

**原计划 vs 新计划：**
- ❌ 移除：动画类型定义（AnimationProps, AnimationType, AnimationEffect 等）
- ❌ 移除：动画数据存储（addAnimationDefinition, slide._animations）
- ❌ 移除：动画 API 方法（slide.addAnimation）
- ❌ 移除：XML 生成框架（p:timing 元素）
- ✅ 保留：用户自定义 ID 支持
- ✅ 保留：XML 中输出该 ID

---

## New Phase 1 Goal

实现用户自定义 ID 功能：
1. 用户可以为形状（shape）设置自定义 ID：`shape({ id: 'myShape', ... })`
2. 在 XML 生成时，将该 ID 作为元素的 `id` 属性输出
3. 后端可以通过这个 ID 来定位元素，从而实现动画

---

## Implementation Decisions

### ID 字段添加位置
- 形状选项 `ShapeProps` 中添加可选 `id` 字段
- 幻灯片选项 `SlideProps` 中添加可选 `id` 字段（用于整体幻灯片 ID）

### XML 输出
- 形状 XML元素（如 `<p:sp>`）添加 `id` 属性到 `<p:cNvPr>` 元素
- 幻灯片 XML 元素（如 `<p:sld>`）添加 `id` 属性
- 符合 OpenXML 规范的 `id` 属性

### ID 类型澄清
**用户自定义 ID 与 r:id 的区别：**

| ID 类型 | XML 位置示例 | 用途 | 管理方 |
|---------|-------------|------|--------|
| r:id (relationship ID) | `<a:blip r:embed="rId2">` | 链接外部资源（媒体、超链接） | 库内部自动管理 |
| 用户自定义 id | `<p:cNvPr id="myShape">` | 后端定位元素用于动画 | 用户设置 |

- **r:id**：OpenXML 关系 ID，用于 package relationships，库内部使用
- **用户自定义 id**：用户指定的字符串，输出到 `<p:cNvPr id="...">` 和 `<p:cSld id="...">`，供后端定位元素

### API 设计
```typescript
// 形状设置 ID
slide.addShape(RECTANGLE, { id: 'myRect', x: 1, y: 1, w: 2, h: 2 });

// 幻灯片设置 ID
slide.id = 'slide1';
// 或
slide.updateProps({ id: 'slide1' });
```

---

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `src/slide.ts` — Slide 类结构和方法模式
- `src/gen-objects.ts` — addXxxDefinition 函数模式，形状 XML 生成位置
- `src/gen-xml.ts` — makeXmlSlide 函数和 XML 生成模式
- `src/core-interfaces.ts` — 接口定义规范
- `types/index.d.ts` — TypeScript 类型导出
- `.planning/codebase/STACK.md` — 技术栈
- `.planning/codebase/ARCHITECTURE.md` — 系统架构
- `.planning/codebase/CONVENTIONS.md` — 编码规范

---

## Tasks for Phase 1 (Simplified)

1. **T1.1: 在 ShapeProps 中添加 id 字段**
   - 修改 `src/core-interfaces.ts`
   - 添加可选的 `id?: string` 字段

2. **T1.2: 在 SlideProps 中添加 id 字段**
   - 修改 `src/core-interfaces.ts`
   - 添加可选的 `id?: string` 字段

3. **T1.3: 形状 XML 输出 id 属性**
   - 修改 `src/gen-objects.ts` 中的形状 XML 生成逻辑
   - 将用户设置的 id 输出到形状 XML元素

4. **T1.4: 幻灯片 XML 输出 id 属性**
   - 修改 `src/gen-xml.ts` 中的幻灯片 XML 生成逻辑
   - 将用户设置的 id 输出到幻灯片 XML 元素

### 完成标准
- [ ] TypeScript 编译通过
- [ ] `slide.addShape(RECTANGLE, { id: 'myRect', ... })` 可以设置 ID
- [ ] `slide.id = 'slide1'` 可以设置幻灯片 ID
- [ ] 生成的形状 XML 包含正确的 id 属性
- [ ] 生成的幻灯片 XML 包含正确的 id 属性

---

## Deferred Ideas

- 后续 Phase 实现动画效果时，可以通过这些 ID 来定位元素
- 不需要 Phase 2-5 的动画效果实现（用户明确不需要）

---

*Phase: 01*
*Context gathered: 2026-06-11 via plan-phase (scope modification)*