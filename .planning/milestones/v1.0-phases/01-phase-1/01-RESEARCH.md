# Phase 01: 用户自定义 ID 支持 - Research

**Researched:** 2026-06-11
**Domain:** OpenXML ID 属性实现 / PptxGenJS 形状和幻灯片接口
**Confidence:** HIGH

## Summary

本调研分析在 PptxGenJS 中实现用户自定义 ID 功能的技术方案。核心发现：

1. **形状 ID**：存储在 `ShapeProps.id`，XML 输出到 `<p:cNvPr id="...">` 元素
2. **幻灯片 ID**：存储在 `PresSlide.id`，XML 输出到 `<p:cSld id="...">` 元素
3. **与 r:id 的区别**：用户自定义 ID 供后端定位元素使用，r:id 是库内部管理的关系 ID
4. **关键风险**：用户提供的 ID 需要 XML 特殊字符编码，防止注入攻击

**Primary recommendation:** 在 `ShapeProps` 和 `PresSlide` 接口中添加可选 `id?: string` 字段，XML 生成时使用 `encodeXmlEntities()` 编码后输出。

---

## User Constraints (from CONTEXT.md)

### Locked Decisions
- 形状选项 `ShapeProps` 中添加可选 `id` 字段
- 幻灯片选项 `SlideProps` 中添加可选 `id` 字段
- 形状 XML 元素（如 `<p:sp>`）添加 `id` 属性到 `<p:cNvPr>` 元素
- 幻灯片 XML 元素（如 `<p:sld>`）添加 `id` 属性

### Claude's Discretion
- ID 类型验证规则（是否需要正则校验）
- 默认值处理策略

### Deferred Ideas (OUT OF SCOPE)
- 动画效果实现（后续 Phase）

---

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REQ-01 | 用户可以通过 `shape({ id: 'myShape', ... })` 设置形状 ID | ShapeProps 接口需要添加 `id` 字段 |
| REQ-02 | 用户可以通过 `slide.id = 'slide1'` 设置幻灯片 ID | Slide 类需要添加 id getter/setter，PresSlide 接口需要添加 `id` 字段 |
| REQ-03 | 生成的形状 XML 包含正确的 `id` 属性 | `gen-xml.ts` 中 `<p:cNvPr id="...">` 需要读取用户提供的 id |
| REQ-04 | 生成的幻灯片 XML 包含正确的 `id` 属性 | `gen-xml.ts` 中 `<p:cSld id="...">` 需要读取用户提供的 id |

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 用户 ID 存储 | API Layer (core-interfaces.ts) | — | ShapeProps/PresSlide 定义用户输入接口 |
| 形状 XML 生成 | gen-xml.ts | gen-objects.ts | 形状 XML 在 gen-xml.ts 的 `slideObjectToXml()` 中生成 |
| 幻灯片 XML 生成 | gen-xml.ts | — | 幻灯片 XML 在 gen-xml.ts 的 `makeXmlSlide()` 中生成 |
| ID 验证/编码 | gen-xml.ts | — | XML 输出时需要 `encodeXmlEntities()` 编码 |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 4.7.4 | 类型系统 | 项目使用 TypeScript |
| JSZip | latest | PPTX 文件打包 | 已有依赖 |

### No New Dependencies
本 phase 不需要新增外部 npm 包。

---

## Architecture Patterns

### System Architecture Diagram

```
用户调用 数据流 XML 输出
───────────────────────────────────────────────────────────────────────────────

slide.addShape(RECTANGLE, {id:'myRect'}) 
    │
    ▼
gen-objects.ts:addShapeDefinition()
    │  options 对象包含 id 字段
    ▼
ISlideObject.options.id = 'myRect'
    │
    ▼
gen-xml.ts:slideObjectToXml() [line 470]
    │  <p:cNvPr id="${id || idx+2}" ...>
    ▼
<p:cNvPr id="myRect" name="Shape1">

slide.id = 'slide1'
    │
    ▼
Slide._id setter (slide.ts: setter)
    │
    ▼
gen-xml.ts:makeXmlSlide() -> slideObjectToXml() [line 96]
    │  <p:cSld id="${slide.id}" ...>
    ▼
<p:cSld id="slide1" name="Slide 1">
```

### Recommended Project Structure
无变化 - 本 phase 只修改现有文件，不添加新文件。

### Pattern 1: Shape ID XML Output
**What:** 形状 XML 中 `<p:cNvPr>` 元素的 `id` 属性输出
**When to use:** 用户为形状设置了自定义 ID 时
**Example:** [src/gen-xml.ts:470](file://E:\git\PptxGenJS\src\gen-xml.ts#L470)
```typescript
// 当前代码
strSlideXml += '<p:nvSpPr><p:cNvPr id="${idx + 2}" name="${slideItemObj.options.objectName}">';

// 修改后
const shapeId = slideItemObj.options.id || String(idx + 2);
strSlideXml += '<p:nvSpPr><p:cNvPr id="' + shapeId + '" name="${slideItemObj.options.objectName}">';
```

### Pattern 2: Slide ID XML Output
**What:** 幻灯片 XML 中 `<p:cSld>` 元素的 `id` 属性输出
**When to use:** 用户为幻灯片设置了自定义 ID 时
**Example:** [src/gen-xml.ts:96](file://E:\git\PptxGenJS\src\gen-xml.ts#L96)
```typescript
// 当前代码
let strSlideXml: string = slide._name ? '<p:cSld name="' + slide._name + '">' : '<p:cSld>';

// 修改后
let strSlideXml: string = '<p:cSld';
if (slide._name) strSlideXml += ' name="' + slide._name + '"';
if ((slide as PresSlide).id) strSlideXml += ' id="' + (slide as PresSlide).id + '"';
strSlideXml += '>';
```

### Pattern 3: Slide Class Getter/Setter
**What:** Slide 类中 id 属性的 getter/setter 实现
**When to use:** 需要为类添加可写的属性时
**Example:** [src/slide.ts:124-131](file://E:\git\PptxGenJS\src\slide.ts#L124-L131)
```typescript
// 参考 existing pattern (color getter/setter)
private _color: HexColor;
public set color(value: HexColor) {
  this._color = value;
}
public get color(): HexColor {
  return this._color;
}

// 新增 id getter/setter
private _id: string;
public set id(value: string) {
  this._id = value;
}
public get id(): string {
  return this._id;
}
```

### Anti-Patterns to Avoid

- **直接输出用户输入到 XML**：危险！必须使用 `encodeXmlEntities()` 编码
  - 原因：用户可能输入 `<`, `>`, `&` 等 XML 特殊字符，导致 XML 注入攻击
  - 正确做法：`id` 值必须先通过 `encodeXmlEntities()` 处理

- **ID 值覆盖内部系统 ID**：当前形状使用 `idx + 2` 作为 ID，幻灯片使用 `_slideId`
  - 原因：`_slideId` 是系统管理的幻灯片唯一标识，用于 `<p:sldId>` 元素
  - 注意：用户自定义 ID 只影响 `<p:cNvPr id="...">` 和 `<p:cSld id="...">`，不覆盖系统 ID

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| XML 特殊字符编码 | 自己写正则替换 | `encodeXmlEntities()` | 已有的函数处理 `<>&"'` 等字符 |
| ID 生成 | 自己实现递增 ID | 使用 `idx + 2` 默认值 | 代码库已有模式 |

**Key insight:** PptxGenJS 已有完整的 XML 编码函数，不需要自己实现。

---

## Common Pitfalls

### Pitfall 1: XML 注入风险
**What goes wrong:** 用户输入的 ID 包含 XML 特殊字符（`<`, `>`, `&`, `"`, `'`）导致生成的 PPTX 文件损坏或安全问题。
**Why it happens:** 直接拼接用户字符串到 XML 模板中。
**How to avoid:** 使用 `encodeXmlEntities()` 函数对 ID 值进行编码。
**Warning signs:** 生成的 PPTX 文件无法打开，或 PowerPoint 报错。

### Pitfall 2: 类型定义不一致
**What goes wrong:** `ShapeProps.id` 在 `src/core-interfaces.ts` 和 `types/index.d.ts` 中定义不一致，导致 TypeScript 编译错误或类型检查失效。
**Why it happens:** 两个文件需要同时修改，容易遗漏。
**How to avoid:** 同时修改两个文件，并运行 `npm run build` 验证。
**Warning signs:** TypeScript 编译警告或错误。

### Pitfall 3: Slide 类未实现 id 属性
**What goes wrong:** `PresSlide.id` 接口定义了，但 `Slide` 类没有实现对应的 getter/setter，导致 `slide.id = 'slide1'` 无效。
**Why it happens:** `Slide` 类是运行时对象，`PresSlide` 是接口定义，两者需要分别实现。
**How to avoid:** 在 `Slide` 类中添加 `_id` 私有字段和 `id` getter/setter。
**Warning signs:** `slide.id = 'slide1'` 设置后读取返回 `undefined`。

---

## Code Examples

### 添加 ShapeProps.id 字段
**File:** [src/core-interfaces.ts:662](file://E:\git\PptxGenJS\src\core-interfaces.ts#L662)
```typescript
export interface ShapeProps extends PositionProps, ObjectNameProps {
  // ... existing fields ...
  
  /**
   * 自定义 ID，供后端实现动画使用
   * @example 'myShape'
   */
  id?: string;
}
```

### 添加 PresSlide.id 字段
**File:** [src/core-interfaces.ts:1929](file://E:\git\PptxGenJS\src\core-interfaces.ts#L1929)
```typescript
export interface PresSlide extends SlideBaseProps {
  _rId: number;
  _slideLayout: SlideLayout;
  _slideId: number;
  // ... existing fields ...
  
  /**
   * 自定义 ID，供后端实现动画使用
   * @example 'slide1'
   */
  id?: string;
}
```

### Slide.id Getter/Setter
**File:** [src/slide.ts:32](file://E:\git\PptxGenJS\src\slide.ts#L32)
```typescript
export default class Slide {
  private readonly _setSlideNum: (value: SlideNumberProps) => void;
  // ... existing fields ...
  private _id: string;
  
  // 在构造函数中添加: this._id = undefined;
  
  public get id(): string {
    return this._id;
  }
  
  public set id(value: string) {
    this._id = value;
  }
}
```

### 形状 XML 输出 ID（gen-xml.ts）
**File:** [src/gen-xml.ts:470](file://E:\git\PptxGenJS\src\gen-xml.ts#L470)
```typescript
// 修改前
strSlideXml += `<p:nvSpPr><p:cNvPr id="${idx + 2}" name="${slideItemObj.options.objectName}">`;

// 修改后
const shapeId = slideItemObj.options.id ? encodeXmlEntities(slideItemObj.options.id) : String(idx + 2);
strSlideXml += `<p:nvSpPr><p:cNvPr id="${shapeId}" name="${slideItemObj.options.objectName}">`;
```

### 幻灯片 XML 输出 ID（gen-xml.ts）
**File:** [src/gen-xml.ts:96](file://E:\git\PptxGenJS\src\gen-xml.ts#L96)
```typescript
// 修改前
let strSlideXml: string = slide._name ? '<p:cSld name="' + slide._name + '">' : '<p:cSld>';

// 修改后
let strSlideXml: string = '<p:cSld';
if (slide._name) strSlideXml += ' name="' + slide._name + '"';
if ((slide as PresSlide).id) strSlideXml += ' id="' + encodeXmlEntities((slide as PresSlide).id) + '"';
strSlideXml += '>';
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| 无自定义 ID | 添加 `id` 可选字段到 ShapeProps/PresSlide | 本 phase | 用户可为形状和幻灯片设置自定义 ID |
| 形状 ID 使用 `idx + 2` | 用户 ID优先，否则使用 `idx + 2` | 本 phase | 兼容现有行为 |

**Deprecated/outdated:**
- 无

---

## Assumptions Log

> 本调研中的所有关键发现均通过代码分析验证，无假设性结论。

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `encodeXmlEntities()` 可用于 ID 编码 | Code Examples | 低 - 该函数已在代码库中广泛使用 |
| A2 | `idx + 2` 是形状 XML 的默认 ID | Common Pitfalls | 低 - 代码分析确认 |
| A3 | `_slideId` 是系统内部 ID，不被用户自定义 ID 影响 | Don't Hand-Roll | 低 - `_slideId` 用于 `<p:sldId>` 元素 |

---

## Open Questions

1. **ID 格式校验**
   - What we know: OpenXML 规范中 `id` 属性应该是 NMTOKEN 类型（字母、数字、`-`、`_`、`.`）
   - What's unclear: 是否需要在库内部进行格式校验？
   - Recommendation: 暂不添加校验，让 PowerPoint 自己验证，但使用 `encodeXmlEntities()` 防止注入

2. **重复 ID 检测**
   - What we know: 用户可以为多个形状设置相同的 ID
   - What's unclear: 这是否是预期行为？（可能是，便于后端批量选择）
   - Recommendation: 暂不检测重复，允许用户自己管理 ID 唯一性

---

## Environment Availability

> Step 2.6: SKIPPED (no external dependencies identified)

本 phase 只涉及代码修改，不需要额外的外部工具或服务。

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest |
| Config file | `jest.config.js` |
| Quick run command | `npm test` |
| Full suite command | `npm test -- --coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REQ-01 | ShapeProps.id 设置和读取 | unit | `jest --testPathPattern="shape"` | ❌ |
| REQ-02 | Slide.id 设置和读取 | unit | `jest --testPathPattern="slide"` | ❌ |
| REQ-03 | 形状 XML 输出自定义 ID | unit | `jest --testPathPattern="gen-xml"` | ❌ |
| REQ-04 | 幻灯片 XML 输出自定义 ID | unit | `jest --testPathPattern="gen-xml"` | ❌ |

### Sampling Rate
- **Per task commit:** `npm test -- --testPathPattern="<modified-file>"`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/shape.test.ts` — 覆盖 REQ-01, REQ-03
- [ ] `tests/slide.test.ts` — 覆盖 REQ-02, REQ-04
- [ ] `tests/gen-xml.test.ts` — XML 输出验证

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V5 Input Validation | yes | `encodeXmlEntities()` 函数处理特殊字符 |
| V4 Access Control | no | — |

### Known Threat Patterns for PPTX Generation

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XML 注入 via ID | Tampering | 使用 `encodeXmlEntities()` 编码用户输入 |
| 恶意 PPTX 文件 | — | 用户自己生成文件，风险自担 |

---

## Sources

### Primary (HIGH confidence)
- [PptxGenJS Source Code - gen-xml.ts](file://E:\git\PptxGenJS\src\gen-xml.ts) - XML 生成逻辑
- [PptxGenJS Source Code - core-interfaces.ts](file://E:\git\PptxGenJS\src\core-interfaces.ts) - 接口定义
- [PptxGenJS Source Code - slide.ts](file://E:\git\PptxGenJS\src\slide.ts) - Slide 类实现
- [PptxGenJS Source Code - gen-objects.ts](file://E:\git\PptxGenJS\src\gen-objects.ts) - 形状定义逻辑

### Secondary (MEDIUM confidence)
- [PptxGenJS types/index.d.ts](file://E:\git\PptxGenJS\types\index.d.ts) - TypeScript 类型导出
- [PptxGenJS .planning/codebase/CONVENTIONS.md](file://E:\git\PptxGenJS\.planning\codebase\CONVENTIONS.md) - 编码规范

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - 只修改现有代码，无新依赖
- Architecture: HIGH - 清晰的数据流和 XML 生成模式
- Pitfalls: HIGH - 通过代码分析确认所有风险点

**Research date:** 2026-06-11
**Valid until:** 2026-07-11 (30 days - 接口定义稳定)