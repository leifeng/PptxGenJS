# Phase 01 — UI Review

**Audited:** 2026-11-03
**Baseline:** abstract 6-pillar standards（本 phase 无 UI-SPEC.md）
**Screenshots:** 不可用于本审计 — 本项目无 dev server（`package.json` scripts 仅 `build`/`watch`/`gulp`，无 serve）。`localhost:5173` 实际由**无关应用 PPTist** 提供，3 张截图存于 `.planning/ui-reviews/01-20261103-092910/`（desktop/mobile/tablet 各 1），**不构成本 phase 证据**。视觉四支柱按纯代码审计评分。
**Interaction captures:** off（`workflow.ui_interaction_capture` 为 false）

---

## 重要前提：本 phase 无任何 UI 表面

`git diff --stat b9e8c115..f2cb4e14` 显示本 phase 的**全部**源码改动仅 4 个 TypeScript 文件：

| 文件 | 改动 |
|------|------|
| `src/core-interfaces.ts` | +10（`ShapeProps.id`、`PresSlide.id`） |
| `src/slide.ts` | +15（`Slide._id` + getter/setter） |
| `src/gen-xml.ts` | +20（shape/image/chart/slide 的 id 输出） |
| `types/index.d.ts` | +14（`ShapeProps.id`，及 WR-01/WR-02 类型对齐） |

其余为 `.planning/*.md` 文档。`src/` 下 `.tsx`/`.jsx` 数量为 **0**，phase 未改动任何 `.css`/`.scss`/组件/页面。

因此：**下方 Visuals / Color / Typography / Spacing 四项的 1/4 反映的是"本 phase 不存在视觉交付物可供验证"，不是对某个渲染界面的缺陷断言。** 真正的用户面问题是**库 API 表面**与**生成文件的用户后果**，集中在 Copywriting 与 Experience Design 两项。

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 2/4 | 新 API 在 README / CHANGELOG / demos 三个用户文档面**零记录**；已知的 PowerPoint「需要修复」后果无任何面向用户文案 |
| 2. Visuals | 1/4 | N/A — 本 phase 无视觉交付物；唯一用户可见结果（生成的 PPTX）在非数字 id 下会被 PowerPoint 判为需修复，且无前置拦截 |
| 3. Color | 1/4 | N/A — 无 UI 表面；未改动任何样式/token，60/30/10 无法验证 |
| 4. Typography | 1/4 | N/A — 无字体字重表面；非 Tailwind 项目，`src/` 无 `text-*`/`font-*` 类 |
| 5. Spacing | 1/4 | N/A — 无间距表面；`src/` 无 `p-`/`gap-`/`space-` 及任意 `[Npx]` 值 |
| 6. Experience Design | 2/4 | **BLOCKER**：公共类型面缺 `Slide.id`，`slide.id = 'slide1'` 对 TS 消费者编译失败（实测 TS2339） |

**Overall: 8/24**

---

## Top 3 Priority Fixes

1. **补齐公共类型面的 `Slide.id` / `PresSlide.id`** — TypeScript 消费者无法完成计划成功判据 `slide.id = 'slide1'`，必须 `as any` 才能编译 — 在 `types/index.d.ts:2708` 起的 `export class Slide` 中加入 `id: string;`，在 `types/index.d.ts:2644` 起的 `export interface PresSlide` 中加入 `id?: string;`，镜像 `src/core-interfaces.ts:1977-1981` 与 `src/slide.ts:148-158`。
2. **在 README 与 CHANGELOG 记录该 API** — 功能完全不可发现，消费者无从知道 `id` 存在 — 在 README「Library API」/「Adding Shapes」/「Adding Slide」补 `addShape(..., { id })` 与 `slide.id = 'slide1'` 示例，并在 CHANGELOG（项目遵循 Keep a Changelog，见 `CHANGELOG.md:4-6`）加条目；示例旁写明非数字 id 可能触发 PowerPoint「需要修复」。
3. **对非数字 / 重复 id 至少发 `console.warn` 或做格式校验** — 库已知该风险却对用户完全静默，用户拿到「需要修复」的文件无从定位原因，而本功能的目的正是让后端可靠定位元素 — 复用 `src/gen-xml.ts:195` 已记录的风险，按 `/^\d+$/`（或 NMTOKEN）校验并在不合规时告警；重复 id 按 `01-RESEARCH.md:315-320` 的结论决定是否告警。

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)

**BLOCKER — 新公共 API 在全部用户文档面零记录。**

- `README.md`：`grep "addShape.*id\|slide.id\|自定义 ID\|custom id"` → **0 命中**。README 的「Library API」段（`README.md:191-213`）只外链官方文档，无任何本地说明。
- `CHANGELOG.md`：`grep -i "custom id\|自定义 ID"` → **0 命中**。该文件明确声明遵循 Keep a Changelog（`CHANGELOG.md:4-6`），新增用户可见 API 却无条目。
- `demos/browser/index.html`：`grep "id:"` → **0 命中**（该 demo 是库的主要可视化示例）。
- 结果：一个面向后端动画定位的特性，在消费者会查阅的三个入口全部不可见。

**WARNING — 已知失败后果没有任何面向用户的文案。**

- 库自己知道风险：`src/gen-xml.ts:195` 内部注释写明「Non-numeric cNvPr id values will trigger "presentation needs repair" type warning in MS-PPT-2013」。
- 但该信息从未以 `console.warn`、文档或 JSDoc `@throws`/`@remarks` 形式暴露给**设置 id 的用户**。用户违反约束时得到静默的坏文件。
- `01-RESEARCH.md:309-312` 也只把它记为 Open Question，无落地文案。

**WARNING — JSDoc 深度不一致，计划要求的示例缺失。**

- `src/core-interfaces.ts:789-794`（`ShapeProps.id`）：有 `@example 'myShape'` ✅
- `src/slide.ts:148-151`（`Slide.id`）：只有 `@type {string}`，**缺 `@example`** ❌
- 而 `01-CONTEXT.md:60` 明确把 `slide.id = 'slide1'` 作为 API 示例，`01-01-PLAN.md` Task 2 也要求写 `@example`。且该 JSDoc 只挂在 setter 上，getter（`src/slide.ts:156-158`）无文档。

**不计为缺陷（避免误报）：** 新增 JSDoc 使用中文，但这与本 fork 既有惯例一致 —— phase 改动前 `src/core-interfaces.ts` 已有 6 行中文注释（`286/613/619/780/1076/1078`），`src/gen-xml.ts` 亦有中文行内注释。语言一致性非本 phase 引入。

**正面：** JSDoc 确实存在于 `src/core-interfaces.ts:792`、`src/core-interfaces.ts:1977`、`src/slide.ts:149`、`types/index.d.ts:1617-1621`，且措辞与 `@example` 与本 fork 其余字段风格匹配。

---

### Pillar 2: Visuals (1/4)

**N/A — 本 phase 无视觉交付物。**（评分说明见上文「重要前提」）

- 未改动任何组件、页面、HTML 或样式文件；`src/` 下无 `.tsx`/`.jsx`。
- **唯一用户可见结果存在缺陷且无护栏**：非数字 id 会写入 schema 不合规的 `p:cNvPr/@id`（OOXML 中该属性为 `xsd:unsignedInt`），触发 PowerPoint「presentation needs repair」对话框。风险已在 `src/gen-xml.ts:195` 与 `01-SECURITY.md:78-85` 记录为 known/accepted，但**接受的是安全风险，不等于接受了"用户拿到坏文件却毫无提示"这个体验后果** —— 该后果本审计计为缺陷。
- `01-SECURITY.md:78-85` 同时指出 `p:cSld/@id` 也被 OOXML 定为 `xsd:unsignedInt`，即 `src/gen-xml.ts:98` 写出的 `id="slide1"` 同样 schema 不合规。

---

### Pillar 3: Color (1/4)

**N/A — 无 UI 表面。**

- `grep -rn "text-primary\|bg-primary\|border-primary" src/` → **0 命中**（非 Tailwind 项目）。
- `grep -rn "#[0-9a-fA-F]\{3,8\}\|rgb(" src/*.ts` 无本 phase 新增（id 字符串不涉及色值）。
- 60/30/10 分布无法验证 —— 不存在可分布的界面。未改动任何主题 token 或 CSS 自定义属性。

---

### Pillar 4: Typography (1/4)

**N/A — 无字体字重表面。**

- `grep -rohn "text-\(xs\|sm\|base\|lg\|xl\|2xl\|3xl\|4xl\|5xl\)" src/` → **0 命中**。
- `grep -rohn "font-\(thin\|light\|normal\|medium\|semibold\|bold\|extrabold\)" src/` → **0 命中**。
- 本 phase 未触碰任何字号/字重；库输出的 PPTX 字体属性（`gen-xml.ts` 中 `sz=`）也未被本 phase 改动。

---

### Pillar 5: Spacing (1/4)

**N/A — 无间距表面。**

- `grep -roh "p-\|px-\|py-\|m-\|mx-\|my-\|gap-\|space-" src/` → 无 Tailwind 间距类。
- `grep -rn "\[.*px\]\|\[.*rem\]" src/` → **0 命中**（无任意值间距）。
- 本 phase 仅新增 id 属性拼接，未改动任何布局常量或坐标计算。

---

### Pillar 6: Experience Design (2/4)

**BLOCKER — 公共类型面缺失 `Slide.id` / `PresSlide.id`，计划成功判据 #2 对 TypeScript 消费者不成立。**

- `types/index.d.ts:2708-2793` 的 `export class Slide`：**无 `id` 成员**（逐行确认，类体 2708→2793 内 grep `\bid\b` 无 `id:` / `id?:`）。
- `types/index.d.ts:2644-2677` 的 `export interface PresSlide`：**无 `id` 字段**（对比 `src/core-interfaces.ts:1977-1981` 已加）。
- 只有 `ShapeProps.id` 被加入公共类型（`types/index.d.ts:1621`）。
- `package.json:16` 为 `"types": "types"`，且 `files` 包含 `"types"` —— 这就是**发布的**类型面。

实测（用发布类型面编译典型消费者代码）：

```
ts-id-check.ts(7,7): error TS2339: Property 'id' does not exist on type 'Slide'.
```

即 `01-01-PLAN.md` success_criteria #2「`slide.id = 'slide1'` 可以设置幻灯片 ID」在 TypeScript 下**编译失败**，消费者必须 `as any` 或 `@ts-ignore` 才能使用。

对照实验（同一消费者代码，分别对 phase 前后类型面编译）：

| 类型面版本 | 结果 |
|-----------|------|
| phase 前 `b9e8c115` | TS2339（Slide.id）**+ TS2353**（`'id' does not exist in type 'ShapeProps'`） |
| phase 后（当前） | 仅剩 **TS2339**（Slide.id） |

说明：`ShapeProps.id` 这一半修好了，`Slide.id` 这一半漏了。**运行时是好的** —— `src/slide.ts:152-158` 有 setter/getter，`src/pptxgen.ts:777` `return newSlide` 返回的就是 `Slide` 实例，`src/gen-xml.ts:98` 通过 `(slide as PresSlide).id` 读取。**坏的只是类型面。**

**WARNING — 无格式/唯一性校验，已知失败完全静默。**

- `01-RESEARCH.md:309-320`：Open Question 1（ID 格式校验）、Open Question 2（重复 ID 检测）均推荐 defer。
- 后果：非数字 id → PowerPoint「需要修复」，零运行时反馈；重复 id 静默通过，后端按 id 定位时会命中多个元素，同样零反馈。
- 该功能的存在意义就是"让后端按 id 定位元素"，静默失败直接损害其核心用途。

**WARNING — 覆盖缺口：`addTable(..., { id })` 不生效。**

| 对象类型 | 支持自定义 id | 位置 |
|---------|--------------|------|
| text / placeholder（含 shape） | ✅ | `src/gen-xml.ts:473-476` |
| image | ✅ | `src/gen-xml.ts:657-660` |
| chart | ✅ | `src/gen-xml.ts:814-817` |
| media | ❌ 有意排除 | `src/gen-xml.ts:771,788` 注释：必须等于 rId，否则 PowerPoint 报错 |
| **table** | ❌ **未支持** | `src/gen-xml.ts:196` 仍用 `intTableNum * slide._slideNum + 1` |

- `TableProps`（`src/core-interfaces.ts:928`）extends `PositionProps, TextBaseProps, ObjectNameProps`，**不含 id 字段**，所以表格传 `id` 会被类型系统拒绝（或在 JS 下静默忽略）。
- media 排除是有据的合理决策（`01-01-SUMMARY.md` decisions 已记录）；**table 属于未声明的覆盖缺口**。

**WARNING — 自检覆盖面不足，正是 BLOCKER 漏过的原因。**

- `01-01-SUMMARY.md:112` 自检只写 `types/index.d.ts: ShapeProps.id (line 1618)`，**从未检查 `PresSlide`/`Slide` 是否进入公共类型**，于是自检「PASSED」但功能对 TS 不可用。
- `01-UAT.md` 5/5 通过的 5 条测试全部是「能设置 / XML 里有该属性」，**没有任何一条编译消费者代码**，因此测不出 TS2339。

**正面（不平均下调）：**

- 注入防护完整：`encodeXmlEntities()` 覆盖全部用户 id 路径 —— `src/gen-xml.ts:98`（slide）、`:474`（shape）、`:658`（image）、`:815`（chart）。
- setter/getter 严格沿用同类既有模式（对照 `src/slide.ts:140-146` 的 `hidden`），符合 `01-CONTEXT.md:74` 的要求。
- media 排除有明确注释与决策记录，不是疏漏。
- 运行时路径经 UAT 5/5 验证（`01-UAT.md`）。

**N/A — loading / error / empty / disabled / 破坏性操作确认：** 无 UI 表面，无可评分的状态覆盖。本段评分完全来自上述 API 表面与运行时反馈问题。

---

## Registry Safety

不适用 —— `components.json` 不存在（`test -f components.json` → NO_SHADCN），且无 UI-SPEC.md 列出第三方 registry。未执行 registry 审计。

---

## Files Audited

**Phase 实际改动的源码（4 个）：**
- `E:\git\PptxGenJS\src\core-interfaces.ts`（`:789-795` ShapeProps.id，`:1973-1981` PresSlide.id）
- `E:\git\PptxGenJS\src\slide.ts`（`:50` `_id`，`:75` 初始化，`:148-158` getter/setter）
- `E:\git\PptxGenJS\src\gen-xml.ts`（`:96-98` cSld，`:473-476` shape，`:657-660` image，`:814-817` chart，`:195` 维护者风险注释，`:196` table 未覆盖）
- `E:\git\PptxGenJS\types\index.d.ts`（`:1617-1621` ShapeProps.id ✅，`:2644-2677` PresSlide ❌ 无 id，`:2708-2793` Slide class ❌ 无 id，`:2633` 预存 TS2320）

**支撑面：**
- `E:\git\PptxGenJS\src\pptxgen.ts`（`:724-777` addSlide 返回 Slide 实例）
- `E:\git\PptxGenJS\package.json`（`:12-16` 发布文件与 types 指向）
- `E:\git\PptxGenJS\README.md`（`:191-213` Library API 段）
- `E:\git\PptxGenJS\CHANGELOG.md`（`:1-15`）
- `E:\git\PptxGenJS\demos\browser\index.html`

**Phase 文档：**
- `.planning/phases/01-phase-1/01-01-PLAN.md`、`01-01-SUMMARY.md`、`01-CONTEXT.md`
- `.planning/phases/01-phase-1/01-RESEARCH.md`、`01-SECURITY.md`、`01-UAT.md`、`01-VERIFICATION.md`、`01-REVIEW.md`

**截图（不可用于本审计）：**
- `E:\git\PptxGenJS\.planning\ui-reviews\01-20261103-092910\{desktop,mobile,tablet}.png` —— 内容为无关应用 PPTist
- `E:\git\PptxGenJS\.planning\ui-reviews\.gitignore` —— 已建立（截图不入库）

**验证用临时文件（审计产物，非报告）：**
- `C:\Users\zcl\AppData\Local\Temp\opencode\uiaudit-01\ts-id-check.ts`（触发 TS2339）
- `C:\Users\zcl\AppData\Local\Temp\opencode\uiaudit-01\oldcheck\`（phase 前类型面对照）

---

## 补充建议（非 Top 3）

1. **决定 table 是否纳入 id 支持**，若不支持则在文档中明确列出不支持的对象类型，避免 `addTable` 静默忽略。
2. **`Slide.id` JSDoc 补 `@example 'slide1'`**，并给 getter 加文档，与 `ShapeProps.id` 对齐。
3. **自检清单增加"公共类型面"检查项** —— 对 `types/index.d.ts` 编译一段消费者代码，可直接捕获本次 TS2339。
4. **预存缺陷（非本 phase 引入，仅记录）**：`types/index.d.ts:2633` `ObjectOptions` 同时 extend `ImageProps` 与 `TextPropsOptions` 时 `outline` 不一致，报 TS2320。已实测在 `b9e8c115`（phase 前）同样存在，与本次改动无关。
