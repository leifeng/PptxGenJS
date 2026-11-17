# Phase 03 — UI Review

**Audited:** 2026-11-17
**Baseline:** abstract 6-pillar standards（本 phase 无 UI-SPEC.md）
**Screenshots:** 不可用于本审计 —— 本项目没有 dev server（`package.json` scripts 仅 build/start/build:node/ship/defs/test/gen:animations/gen:animations:check/watch/doctoc，**无 serve**），且 `localhost:5173` 上是**无关应用 PPTist**，任何本地截图都不构成本 phase 的证据；本 phase 未执行任何截图采集，视觉四支柱按纯代码审计评分
**Interaction captures:** off（`workflow.ui_interaction_capture` 为 false）

---

## 重要前提：本 phase 无任何 UI 表面

| 文件 | 改动 | 性质 |
| --- | --- | --- |
| `src/animations/engine.ts` | +1034 | 引擎实现（无界面） |
| `src/animations/index.ts` | +25 | barrel 导出 |
| `src/animations/registry.ts` | +127 | 注册表 / 文案 |
| `src/animations/trigger.ts` | +283 | 触发时序 |
| `src/core-interfaces.ts` | +36 | 公共类型（TS 源码面） |
| `src/slide.ts` | +35 | 公共 API 方法 |
| `types/index.d.ts` | +36 | 公共类型（发布面） |
| `tests/animation-engine.test.cjs` | +1515 | 测试 |
| `tests/animation-registry.test.cjs` | +87 | 测试 |
| `tests/animation-templates.test.cjs` | +8 | 测试 |

（`git diff --stat ce728a48^..HEAD -- src/ types/ tests/`；其余改动为 `.planning/*.md` 文档与 `.planning/state.json`。）

`src/` 下 `.tsx`/`.jsx` 数量为 **0**（`find src -name "*.tsx" -o -name "*.jsx" | wc -l` → 0），`.css`/`.scss` 数量为 **0**，本 phase 未改动任何 `.css`/`.scss`/组件/页面。

因此：**下方 Visuals / Color / Typography / Spacing 四项的 1/4 反映的是「本 phase 不存在视觉交付物可供验证」，不是对某个渲染界面的缺陷断言。** 真正的用户面问题是**库 API 表面**、**面向用户的文案与文档面**与**生成文件的用户后果**，集中在 Copywriting 与 Experience Design 两项。

本 phase 真正的「界面」是：
- 公共 API：`slide.genXmlAnimation(elId, config)`（`src/slide.ts:291`）与 `slide.getAnimationWarnings()`（`src/slide.ts:304`）；
- 公共类型：`AnimationConfig`（`src/core-interfaces.ts:2162` 与 `types/index.d.ts:2956` 双写）；
- 错误消息契约：所有错误以 `ERROR: genXmlAnimation() error:` 前缀抛出（`src/animations/engine.ts:188-189`、`src/animations/trigger.ts:58-59`）；
- 用户可见后果：生成的 PPTX 在 PowerPoint 里是否真的按预期播放动画。

---

## Pillar Scores

| Pillar | Score | Key Finding |
| --- | --- | --- |
| 1. Copywriting | 2/4 | 文案本身可操作（点名被拒值 + 列出合法全集 + 给默认时长），但 **32 行**用户文案指向**仓库外、不随包发布**的绝对路径文档（`E:\test\ppt\analysis\传入参数说明文档\animation-format.md`），并泄漏内部决策号 `(D-11)`/`(D-15)`/`(D-18)`/`(D-20)`；README/CHANGELOG/demos 对本 phase API **0 记录**；17 条实测错误路径中 **4 条**违反 `ERROR: genXmlAnimation() error:` 前缀契约 |
| 2. Visuals | 1/4 | 不存在视觉交付物可供验证（无 `.tsx`/`.jsx`/`.css`/`.scss`/组件/页面） |
| 3. Color | 1/4 | 同上 |
| 4. Typography | 1/4 | 同上 |
| 5. Spacing | 1/4 | 同上 |
| 6. Experience Design | 1/4 | **BLOCKER**：本 phase 的公共 API（两个方法）**未进发布类型面** `types/index.d.ts` → TS 消费者 `TS2339` 无法调用；生成的 PPTX 里**零动画**；警告只增不清；`slide.addAnimation` 属 Phase 4，用户暂无入口 |

**Overall: 7/24**

> 口径说明：以上分数只针对**用户面 / 文档面**，不代表引擎实现质量。实现侧证据是正面的（247 条断言、21/21 安全威胁 closed、`effect` 与 `presetKey` 两个入口字节等价输出、spid 与写盘同源），本报告不因实现质量而抬高分项。

---

## Top 3 Priority Fixes

1. **发布类型面缺整个 phase 的公共 API** —— `types/index.d.ts:2746` 的 `export class Slide` 里没有 `genXmlAnimation` / `getAnimationWarnings`，而 `package.json` 的 `"types": "types"` + `files: ["dist","types"]` 正是把这个文件随包发布；TS 用户拿到包后**无法调用**本 phase 的主力 API（实测 `error TS2339: Property 'genXmlAnimation' does not exist on type 'Slide'.`）—— 修法：在 `types/index.d.ts:2746` 的类体内补两行声明，与 `src/slide.ts:291` / `src/slide.ts:304` 逐字镜像：
   ```ts
   genXmlAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): string;
   getAnimationWarnings(): string[];
   ```
   （`AnimationConfig` 在同文件 `:2956` 声明，TS 接口可前向引用，无需调整顺序。）

2. **用户可见文案指向仓库外、且不随包发布的文档（死链）** —— `src/animations/registry.ts` 31 行 + `src/animations/engine.ts:567` 共 **32 行**用户可见字符串写「见文档 §N」，而「文档」= `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`（`02-CONTEXT.md:23` D-18、`.planning/PROJECT.md:174`）：仓库内 `find . -name "animation-format.md" -not -path "./node_modules/*"` → **0 命中**，`git ls-files | grep animation-format` → **0 命中**，npm 包 `files` 只含 `dist`/`types` → 用户永远拿不到这份「文档」 —— 修法：把该规范文件移入仓库（如 `docs/animation-format.md`）并随包发布，文案里的「文档 §8 第①项」改指新位置；或把被引用的规则（效果目录 / 方向互斥 / 专属参数白名单 / 家族校验）**内联进错误消息**（现有消息已经在内联参数白名单，可推广）。同时删掉运行时字符串里的 `(D-11)`/`(D-15)`/`(D-18)`/`(D-20)` —— 这些是 `.planning/` 里的内部决策号，外部用户无从查询。

3. **错误前缀契约在 4 条路径上破裂，泄漏内部查询函数名** —— `src/animations/engine.ts:13`/`:445`/`:844` 明确「注册表抛出的错误原样上抛，不 catch、不改写前缀」，而 `src/animations/registry.ts:1711-1713` 的 `resolverError(api, reason)` 产出 `ERROR: ${api}() error:`，于是调用 `slide.genXmlAnimation()` 的用户会收到 `ERROR: resolveEffect() error: 未知效果名 "nopeNotAnEffect"…`、`ERROR: getTemplateByPresetKey() error: 未知 presetKey "entr:99:99"。…` —— 影响：用户看到的是内部 API 名；按前缀做日志分流/告警的调用方会漏掉这一整类错误（`03-VALIDATION.md` 第 65 行已把「registry message passes through unrewritten」记为已知行为）—— 修法：在引擎边界（`src/animations/engine.ts:445` / `:844`）把注册表错误**原因文本**重包进 `engineError()`，产出 `ERROR: genXmlAnimation() error: <原因>`，同时保留 117 个效果名 / 168 个 presetKey 的全量清单（`src/animations/registry.ts:2130-2135` 一带的告警生成块）以同时满足 `T-03-08` 的防伪目标；或改成 `ERROR: genXmlAnimation() error: [resolveEffect] <原因>`，保持前缀契约不变的同时保留来源信息。

---

## Detailed Findings

### Pillar 1: Copywriting (2/4)

> 口径：本项审的是**用户读到的文字** —— 运行时错误消息、警告消息，以及面向用户的文档面。本 phase 没有界面文案，但错误消息就是这里唯一的「界面」。

#### WARNING-1：面向用户的新 API 在任何面向用户的文档里都不存在

- 证据：`README.md`（284 行，含 `## Library API` 于 `:191`）全文对 `animation` / `动画` **0 命中**；`CHANGELOG.md`（Keep a Changelog 格式，`## Notes` + 最新条目 `## 3.13.2-20260105`）对 `animation` / `动画` **0 命中**；`demos/browser/index.html` 对 `animation` **0 命中**。
- 影响：用户无法从任何面向用户的渠道发现 `slide.genXmlAnimation()`；公共类型 `AnimationConfig` 也没有任何用法示例。用户唯一的入口是源码里的中文 JSDoc（`src/slide.ts:277-289`），而源码不随包发布。
- 修法：README `## Library API` 节新增「动画（Phase 3 引擎）」小节，给出最小可用示例（`slide.genXmlAnimation('myId', { effect: 'fadeIn', duration: 500 })`）与 `getAnimationWarnings()` 的读取方式；CHANGELOG 增一条 `### Added`，注明本阶段只产出 `<p:timing>` 字符串，写盘由 Phase 4 接入。

#### WARNING-2：32 行用户可见文案指向仓库外、未随包发布的文档

- 证据：`grep -o "文档 §[0-9.]*"` 在 `src/animations/registry.ts` 命中 **31 行**（§5.2×8、§5.3×6、§6×5、§8×2、§6 / D-20×2、§4.1×2、§9.2×1、§8 第⑧项×1、§8 第②项×1、§8 第①项×1、§4.4×1、§4.3×1），`src/animations/engine.ts:567` 命中 **1 行**（§8 第②项）。该「文档」= `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`（权威来源见 `02-CONTEXT.md:23` D-18、`:82`，`.planning/PROJECT.md:174`）。
- 核查：仓库内 `find . -name "animation-format.md" -not -path "./node_modules/*"` → **0 命中**；`git ls-files | grep animation-format` → **0 命中**；`package.json` 的 `files` 只含 `["dist","types"]`。该文件只存在于作者本机 `E:\test\ppt\...`。
- 影响：提示语形如「未知效果名 "nopeNotAnEffect"（效果名大小写敏感，见文档 §8 第①项）。」—— 用户被指向一份他永远拿不到的文档，这是**死链**，不是信息缺失。
- 修法：见 Top 3 #2。

#### WARNING-3：内部决策号泄漏到用户可见文案

- 证据（**运行时字符串**，用户真的会读到）：
  - `src/animations/registry.ts:2133-2134` —— 降级兜底警告模板以 `。降级必须提示，不能静默（D-11）。` 结尾：D-11 直接出现在 `slide.getAnimationWarnings()` 返回的文本里。
  - `src/animations/registry.ts:1808` —— `` `该效果支持的参数（文档 §6 / D-20）：…` ``（`resolveEffect()` 路径的用户可见错误文案）。
  - `src/animations/registry.ts:1972` —— `` `该 presetKey 可用的参数（文档 §6 / D-20）：…` ``（`getTemplateByPresetKey()` 路径）。
- 证据（**注册表数据字段**，经 `src/animations/index.ts` 的 barrel 导出 `ANIMATION_REGISTRY` / `listEffects()` / `getRegistryEntry()` 对调用方可见）：`src/animations/registry.ts:161`、`:576`、`:588`、`:1112` 等处的 `source: 'animation-format.md §4.1（D-18）'` —— 同时泄漏了未发布文档的文件名与内部决策号。
- 澄清（**非缺陷**）：`src/animations/registry.ts:2`、`:27`、`:134`、`:629`、`:1101` 里的 `(D-15)`/`(D-11)`/`(D-18)` 只出现在源码注释中，用户读不到，不计入本条。
- 影响：`D-xx` 是本仓库 `.planning/` 里的内部决策编号，外部用户无从查询，对使用者是纯噪音；对维护者则暗示「这条文案绑死了内部决策号」，阻碍后续重命名。
- 修法：内部决策号只保留在源码注释与 `.planning/` 文档里，不进运行时字符串。

#### WARNING-4：17 条实测错误路径中 4 条违反前缀契约，泄漏内部 API 名

- 证据：`src/animations/engine.ts:13`（「注册表抛出的错误**原样上抛**，不 catch、不改写前缀」）、`:445`、`:844` 同义；`src/animations/registry.ts:1711-1713` `resolverError(api, reason)` → `ERROR: ${api}() error: ${reason}`；唯一被转换的是 presetKey 参数路径（`src/animations/engine.ts:485`、`:491-495` `registryReason()` 剥掉 `'ERROR: validateParamsForPresetKey() error: '`）。
- 实测（`probe-runtime.cjs`，17 条路径）4 条前缀破裂：
  - `ERROR: resolveEffect() error: 未知效果名 "nopeNotAnEffect"（效果名大小写敏感，见文档 §8 第①项）。可用效果名（共 117 个）：…`
  - `ERROR: getTemplateByPresetKey() error: 未知 presetKey "entr:99:99"。可用 presetKey（共 168 个）：…`
  - `ERROR: resolveEffect() error: 效果 "fadeIn" 属于 "in"，却被请求为 "out"。type 必须与效果族一致（文档 §8 第②项；可用 type：in、out、attention、path）。`
  - `ERROR: resolveEffect() error: 效果 "fadeIn" 不接受参数 "nope"。该效果支持的参数（文档 §6 / D-20）：（无）。方向只写一种：方向要么写 key，要么写参数，不要两种都写（文档 §5.2，§8 第⑧项）。`
- 影响：(a) 用户在错误里看到内部查询函数名 `resolveEffect` / `getTemplateByPresetKey`；(b) 按 `ERROR: genXmlAnimation() error:` 前缀做日志分流或告警的调用方，会**整类漏掉**这四条最常见的配置错误。
- 修法：见 Top 3 #3。

#### WARNING-5：警告文案两种格式不一致，且含写给实现者的祈使句与重复句号

- 证据：`src/animations/registry.ts:2130-2135` 的兜底串（模板字面量在 `:2133-2134`）与各条目的自定义 `degrade` 串并存：
  - 自定义串（实测 `backOutDown`）：`退场效果「backOutDown」是派生近似：位移模板只走半屏，弹跳模板退场时另有 0.25 宽漂移。` —— 用中文书名号「」，无内部术语。
  - 自动兜底串（实测 `zoomOut`）：`效果 "zoomOut" 是近似映射（match=approx）：缩小到 10% 并淡出；目录描述为 30%（派生自 entr:41:0）。。降级必须提示，不能静默（D-11）。` —— ASCII 双引号、`match=approx` / `entr:41:0` 内部术语、**两个句号**、结尾是**写给实现者的祈使句**（「降级必须提示，不能静默」）而非给用户的陈述。
- 影响：同一个警告通道里出现两种风格；用户读到「降级必须提示，不能静默」会困惑（提示谁？）；重复句号是排版瑕疵但出现在用户最需要读清「效果被降级成什么样」的句子里。
- 修法：统一模板为 `效果 "zoomOut" 只能近似匹配：实际为缩小到 10% 并淡出（目录描述 30%）。`；把「降级必须提示，不能静默」移回源码注释。

#### 正面证据（为什么是 2/4 而不是 1/4）

错误消息本身**可操作**：点名被拒值、给出合法全集、给出默认时长、指明精确写法。实测样例：
- `ERROR: genXmlAnimation() error: duration 必填；fadeIn 默认可用 500ms。`（`src/animations/engine.ts:512` 一带的校验文案）
- `ERROR: genXmlAnimation() error: easing 只接受 linear、easeIn、easeOut、easeInOut、swing，收到 bounce。`
- `ERROR: genXmlAnimation() error: 自定义 ID "dup" 在同一页上命中 2 个对象（同一页的自定义 ID 必须唯一）。`
- `ERROR: genXmlAnimation() error: 第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。`

其余 **13/17** 实测路径的前缀都严格是 `ERROR: genXmlAnimation() error:`，契约在多数情况下成立。

---

### Pillar 2: Visuals (1/4)

**不存在视觉交付物可供验证**（非缺陷断言）。本 phase 无 `.tsx`/`.jsx`/`.css`/`.scss`/组件/页面（见「重要前提」），没有可渲染的界面、无设计稿、无 UI-SPEC.md 可对照。评分依据：纯代码审计。

---

### Pillar 3: Color (1/4)

**不存在视觉交付物可供验证**（非缺陷断言）。无主题/色板/样式表改动，无颜色令牌、无图表配色面产出。

---

### Pillar 4: Typography (1/4)

**不存在视觉交付物可供验证**（非缺陷断言）。无字体/字号/行高面产出。唯一与「文字呈现」相关的交付物是运行时消息字符串本身，其可读性在 Pillar 1 单独评分。

---

### Pillar 5: Spacing (1/4)

**不存在视觉交付物可供验证**（非缺陷断言）。无布局/间距/栅格面产出。

---

### Pillar 6: Experience Design (1/4)

> 口径：本项审的是**用户完成任务的全链路** —— 能不能看见入口、能不能调用、能不能拿到反馈、产出的文件在真实消费端（PowerPoint）里是什么结果。

#### BLOCKER-1：发布类型面缺整个 phase 的公共 API —— TS 用户无法调用

- 证据：`types/index.d.ts:2746` `export class Slide {` —— 类体内**没有** `genXmlAnimation`，也**没有** `getAnimationWarnings`。全文检索这两个名字只有 2 处命中：`:2947`（JSDoc 注释里的一句 `@see` 式引用）与 `:2956`（`export interface AnimationConfig` 的声明行）。而运行时实现确实存在：`src/slide.ts:291` `public genXmlAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): string {`、`src/slide.ts:304` `public getAnimationWarnings(): string[] {`。
- 发布面认定：`package.json` 的 `"types": "types"` 与 `files: ["dist","types"]` 表明 `types/index.d.ts` **就是随包发布的类型面**；`gulpfile.js:107-111` 的 `reactTestDefs` 任务只是把该文件**拷贝**到 `demos/react-demo/node_modules/hcpptxgenjs/types`，不是生成器 —— 类型面靠手工维护，phase-03 加了 API 却没同步类型。
- 实测（消费者片段 + `tsc --noEmit`，`paths` 映射到 `types/index.d.ts`）：
  ```
  error TS2339: Property 'genXmlAnimation' does not exist on type 'Slide'.
  error TS2339: Property 'getAnimationWarnings' does not exist on type 'Slide'.
  ```
- 影响：TS 用户拿到的包里**没有任何合法方式**调用本 phase 的主力 API，类型系统直接挡下；`getAnimationWarnings()` 同理不可达（`getAnimationWarnings` 也不在 `src/core-interfaces.ts` 的 `Slide` 契约里）。
- 排除误报：命名空间限定写法 `PptxGenJS.AnimationConfig` 可以编译通过（类型可达，只是不能用命名导入）；而 `import { PresSlide } from "hcpptxgenjs"` 同样报 `TS2614` —— 命名导入不可用是本 d.ts 的**既有约定**，不是本 phase 的缺陷。基线对照（`git show ce728a48^:types/index.d.ts`）编译出**完全相同**的 3 条错误 + 同一条预存 `TS2320`（`ObjectOptions` 同时扩展 `ImageProps`/`TextPropsOptions`，Phase 01 报告已记录该处）—— 证明 `TS2339` 两条是**本 phase 引入**。
- 修法：见 Top 3 #1。

#### BLOCKER-2：生成的 PPTX 里没有任何动画（用户可见后果）

- 证据：`src/gen-xml.ts` 全文**无** `timing` 出现；`src/slide.ts:291` 只返回字符串、不写盘。实测写出真实 pptx（45108 字节）后：`does the pptx contain <p:timing>? === false`。
- 说明：这是**分阶段设计**（`src/animations/index.ts` 的边界注释明写「D-16：对外的用户可见动画 API（`slide.addAnimation`）属 Phase 4；这里不出现任何用户可见的调用入口」；`03-CONTEXT.md` Integration Points 也写明 Phase 4 的 `src/gen-xml.ts` 负责注入 `<p:timing>`），所以**不是实现缺陷**。但它确实是**用户可见后果**：今天调用本 phase API 的人，产出的文件在 PowerPoint 里**不会播放任何动画**，而文档（README/CHANGELOG）对此**只字未提**。
- 修法：在 README/CHANGELOG 明确「Phase 3 只负责产出 `<p:timing>` 片段；写盘与 `slide.addAnimation` 由 Phase 4 接入，当前版本产出的文件不会出现动画」，避免用户误判为缺陷。

#### BLOCKER-3：警告通道只增不清，且没有公开的清空入口（反馈回路断裂）

- 证据：`src/slide.ts:53` `private _animationWarnings: string[];`、`:79` `this._animationWarnings = [];`、`:294` 每次调用 `this._animationWarnings.push(warning);`、`:304-305` `getAnimationWarnings()` 返回 `this._animationWarnings.slice();`（返回副本，这一点是对的，`03-SECURITY.md` T-03-11 已记为 closed）。实测：同一 slide 连续两次降级调用 → 警告数 **1 → 2**；`typeof slide.clearAnimationWarnings === 'undefined'`。
- 影响：同一页反复调用会累积历史警告，调用方**无法判断「这一轮新增了哪些警告」**，也无法清零 —— 反馈回路缺一个环节。
- 修法：补 `clearAnimationWarnings(): void`（并在 `types/index.d.ts` 同步声明），或让 `genXmlAnimation()` 的返回体带上本次新增警告。

#### WARNING-4：没有面向用户的入口，只有裸 XML 字符串

- 证据：`src/animations/index.ts` 边界注释「D-16：对外的用户可见动画 API（`slide.addAnimation`）属 Phase 4；这里不出现任何用户可见的调用入口。」唯一可用入口是 `src/slide.ts:291` 的 `genXmlAnimation()`，它返回 `<p:timing>` 字符串。
- 影响：用户拿到一段 XML 后不知道该写到哪里、当前版本写了也不会生效（见 BLOCKER-2）—— 缺少「这是一段中间产物」的用户面说明。

#### WARNING-5：公共类型双写的漂移风险已被安全文档点名，但本 phase 没有加自动闸门

- 证据：`03-SECURITY.md` Trust Boundaries 表第 31 行：「`src/core-interfaces.ts` ↔ `types/index.d.ts` — The public `AnimationConfig` type is dual-written; drift would desynchronise the shipped `.d.ts` from the engine it describes.」本次 `AnimationConfig` 的字段确实逐字对齐（`src/core-interfaces.ts:2162` ↔ `types/index.d.ts:2956`，含 `duration` 必填、`trigger?: 'click' | 'meantime' | 'auto'`、`[key: string]: unknown` 索引签名），**这一点是正面的**。但 `src/animations/index.ts` 导出的 `AnimationTrigger` 类型**没有**进 `types/index.d.ts`（它只存在于 `src/animations/trigger.ts:24` 与 barrel 的 `export type { AnimationTrigger } from './trigger';`）。
- 影响：`03-VALIDATION.md:70` 的类型闸门是 `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit`，**只校验 `src/`**，不校验发布的 `types/index.d.ts` 消费者面 —— 这正是 BLOCKER-1 能通过全部验证的原因。DRIFT 风险有文档、无闸门。
- 修法：CI 增加一条针对 `types/index.d.ts` 的消费者片段编译闸门（复用本次审计用的 `paths` 映射片段），并把 `AnimationTrigger` 也写进 `types/index.d.ts`。

#### 正面证据

- **spid 编号与写盘同源**，避免「引擎里的 spid」与「文件里的 spid」错位：`src/animations/engine.ts:361` `return hit.index + 2;`，对应 `src/gen-xml.ts:488`（shape `String(idx + 2)`）、`:677`（image）、`:835`（chart）。
- **目标解析边界清晰且错误可定位**：`src/animations/engine.ts:324-362` `resolveTargetSpid` 按自定义 ID 精确匹配、大小写敏感；空 ID 报错；同页重复 ID 报错并说明「同一页的自定义 ID 必须唯一」；不支持的目标类型（`src/animations/engine.ts:167` 的 `UNSUPPORTED_TARGET_TYPES` 表：table/media/online/tablecell/notes）在 `:354` 明确抛错。
- **`<p:bldP>` 按效果计数而非按 par 段计数**（`src/animations/engine.ts:987-992` `renderBuildParagraph`，配合 `:973` `renderTimingEnvelope`），combo 展开成多段平级 par 后不会多出 `<p:bldP>`（D3-07 / D3-23）。
- **警告通道返回副本**，外部改副本不污染内部状态（实测长度不变），与 `03-SECURITY.md` T-03-11 一致。

---

## Registry Safety

不适用 —— `components.json` 不存在（`test -f components.json` → NO_SHADWN）；无 UI-SPEC.md 列出第三方 registry。未执行 registry 审计。

---

## Files Audited

**Phase 实际改动的源码**
- `src/animations/engine.ts`（+1034）、`src/animations/index.ts`（+25）、`src/animations/registry.ts`（+127）、`src/animations/trigger.ts`（+283）、`src/core-interfaces.ts`（+36）、`src/slide.ts`（+35）、`types/index.d.ts`（+36）
- `tests/animation-engine.test.cjs`（+1515）、`tests/animation-registry.test.cjs`（+87）、`tests/animation-templates.test.cjs`（+8）

**支撑面（未改动但决定用户面）**
- `package.json`（`types` / `files` / `scripts` —— 无 serve）、`gulpfile.js:107-111`（`reactTestDefs` 只是拷贝 d.ts）、`.gitignore:10`（`src/bld` 为构建产物、非源码证据）、`src/gen-xml.ts:488`/`:677`/`:835`（spid 同源）、`src/slide.ts:53`/`:79`/`:277-289`/`:291`/`:294`/`:304-305`、`src/core-interfaces.ts:2150-2183`、`types/index.d.ts:146`/`:2676`/`:2746`/`:2947`/`:2956`/`:2978`、`src/animations/engine.ts:12-13`/`:167`/`:188-189`/`:324-362`/`:445`/`:485`/`:491-495`/`:567`/`:844`/`:973`/`:987-992`/`:1016-1033`、`src/animations/trigger.ts:58-59`、`src/animations/registry.ts:27`/`:134`/`:161`/`:213-220`/`:1711-1713`/`:1808`/`:1972`/`:2130-2153`、`README.md`、`CHANGELOG.md`、`demos/browser/index.html`

**Phase 文档**
- `.planning/phases/03-xml/03-CONTEXT.md`、03-01~03-04 的 `PLAN.md` 与 `SUMMARY.md`、`03-VALIDATION.md`、`03-SECURITY.md`、`02-CONTEXT.md`、`.planning/PROJECT.md:174`

**截图（不可用于本审计）**
- 本 phase 未采集任何截图；`localhost:5173` 为无关应用 PPTist，不作证据。

**验证用临时文件（审计产物，非报告，位于仓库之外）**
- `C:/Users/zcl/AppData/Local/Temp/opencode/uiaudit-03/probe-runtime.cjs` —— 加载 `src/slide.ts`/`src/pptxgen.ts`，打印生成的 `<p:timing>`、17 条错误路径的前缀、警告行为、pptx 是否含 `p:timing`
- `C:/Users/zcl/AppData/Local/Temp/opencode/uiaudit-03/probe-warnings.cjs` —— 警告通道实测（精确/降级、返回副本、累积无 clear）
- `C:/Users/zcl/AppData/Local/Temp/opencode/uiaudit-03/tscheck/` —— `consumer.ts` / `consumer-ns.ts` / `consumer-preslide.ts` / `tsconfig*.json` / `base/types/index.d.ts`（phase 前基线），用于产出 `TS2339` / `TS2320` 证据

---

## 补充建议（非 Top 3）

1. 把 `AnimationTrigger` 写进 `types/index.d.ts`（现在只存在于 `src/animations/trigger.ts:24` 与 `src/animations/index.ts` 的 barrel 导出里），否则 TS 用户只能手写 `'click' | 'meantime' | 'auto'` 字面量联合。
2. 补 `slide.clearAnimationWarnings(): void`（并在 `types/index.d.ts` 同步），让警告通道形成「取走—清零」闭环。
3. 把 `src/slide.ts:277-289` 那段中文 JSDoc 复制到 `types/index.d.ts` 的方法声明上 —— 现在它是本 phase **唯一**的用户面文档，却不在随包发布的 `.d.ts` 里（`types/index.d.ts:2947` 只有一句 `@see` 式引用）。
4. 复核 `03-VALIDATION.md:128-132` 记录的 fill 推导极性偏差：真实样本里入场是 `fill="hold"`、退场是 `fill="remove"`，与 D3-13 的推导相反；应在 Phase 4 注入前用真实样本再校一次，否则会把错误的极性写进文件。
5. 给 `03-VALIDATION.md` 的 Manual-Only 项「`<p:bldP>` 指向非文本形状是否被接受」（MS-OE376 要求 `bldP@spid` 指向带文字的 `sp`）补一条**可自动化的**校验：`src/animations/engine.ts:167` 的不支持类型表里没有 image/chart，若 PowerPoint 拒绝无文字的 `bldP`，这条路径应降级为警告而不是硬写。
6. 在 `src/animations/registry.ts` 里给「错误消息中全量给出 117 个效果名 / 168 个 presetKey」加一条显式注释（说明这是 `T-03-08` 防伪要求的有意设计），避免后续维护者误判为性能问题而截断清单。
7. 把散落在 32 行里的「文档 §N」集中到一个常量（例如 `const DOC_REF = 'README「动画参数规范」';`），便于一次性替换为仓库内可获得的指向。
8. `src/animations/engine.ts:167` 的 `UNSUPPORTED_TARGET_TYPES` 与 `src/animations/registry.ts` 的效果目录是两处事实源；可考虑在测试里加一条断言，锁住「不支持的目标类型」清单与文档一致（当前只由 `tests/animation-engine.test.cjs` 覆盖引擎侧）。
