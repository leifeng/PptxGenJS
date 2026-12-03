# Deferred Items

本阶段执行中发现的**超出本计划范围**的问题：只登记，不修。

- src/animations/registry.ts 存在 22 处 eslint 报错（HEAD 上就有的存量债，不是 05-01 引入的）
  status: open
  **实测计数（2026-12-03 更新）：** `node node_modules/eslint/bin/eslint.js src/animations/registry.ts`
  ⇒ **13 problems（10 errors, 3 warnings）**（登记里写的 22 处是更早一轮的计数）。
  **What:** `node node_modules/eslint/bin/eslint.js src/animations/registry.ts` 报 22 个 error：
  35 行 `PRESET_CLASS` 导入未使用、102 行 `T[]` 复杂类型写法、1487/1685/1686 行
  `indexOf(...)=0` 应改 `startsWith`、1493/2356/2371 行 `Object.assign` 应改对象展开、
  1816 行 `keys.sort()` 缺 compare 参数、1826 行 `String(value)` 的 `[object Object]` 风险、
  1833/1849/1889/2025/2094/2328 行 `indexOf()!==-1` 应改 `includes()`、
  1945/2031/2041/2097/2128 行 `Object.prototype.hasOwnProperty.call` 应改 `Object.hasOwn`、
  2007 行 `type` 应改 `interface`。
  **为什么没修：** 计划要求 `getRegistryEntry` / `listEffects` / `resolveEffect` /
  `getTemplateByPresetKey` 四行**逐字节不变**，顺手 `--fix` 会把整份文件改掉；
  修这些存量错误属于另一个计划的范围。
  **注意：** 其中 `Object.hasOwn` 一族与本仓库 tsconfig 的 `lib`（es2015/es2017.object，
  没有 es2022.object）冲突 —— 想批量改这一族，得先动 tsconfig 的 lib，属于架构级决定。

- src/gen-xml.ts 与 src/slide.ts 存在 7 处 eslint 报错（HEAD 上就有的存量债，不是 05-02 引入的）
  status: open
  **实测计数（2026-12-03 更新）：** `node node_modules/eslint/bin/eslint.js src/gen-xml.ts src/slide.ts`
  ⇒ **45 problems（7 errors, 38 warnings）**；三文件合计 ⇒ **58 problems（17 errors, 41 warnings）**
  （登记里写的 22 处 / 7 处是更早一轮的计数）。
  **What:** `node node_modules/eslint/bin/eslint.js src/gen-xml.ts src/slide.ts` 报 7 个 error：
  gen-xml.ts 1969 行 `indexOf(...) !== -1` 应改 `includes()`（在 `buildSlideTimingXml()` 里，与 05-02 新增的闸门代码无关）；
  slide.ts 368 行 `getAnimationWarnings()` 里的 `indexOf`、408 行 `validateAnimationEntries` 未使用 `this`、
  472 行多余的类型断言、528 / 563 / 564 行模块级 `indexOf` 应改 `includes()`。
  **为什么没修：** 这些行都不是 05-02 改的；顺手 `--fix` 会把整份文件重排，
  与 05-01 在 `src/animations/registry.ts` 上遇到的情况一样（当时已回退并登记）。
  **注意：** 05-02 新增的代码本身 eslint 零 error（仓库 lint 闸门在 05-02 之前就是红的）。
  **本轮（05-11）明确不修这两条 eslint 存量债：** 属另一个计划的范围（D5-18）；且
  `Object.hasOwn` 一族与仓库 tsconfig 的 `lib`（es2015/es2017.object，没有 es2022.object）冲突，
  要批量改这一族得先动 tsconfig 的 lib —— 属**架构级决定**，不在本计划范围内。
  05-11 实测：三文件合计仍是 **58 problems（17 errors, 41 warnings）**、eslint 命令**仍以 exit 1 结束**，
  与本计划改动前**完全一致**（05-11 新增的代码自身零新增 error）。

- 第二轮代码评审的 WR-01：05-08 新增的写盘 catch 把**整页渲染**的异常都改写成「动画时序渲染失败」
  status: closed
  **What:** `src/gen-xml.ts:2291-2301` 的 catch 覆盖整页渲染，与动画无关的失败也会被写成
  「ERROR: write() error: 第 1 页动画时序渲染失败：…」，并配一条只谈 `addAnimation()` 的 fixHint。
  实测：非法超链接 ⇒ 「第 1 页动画时序渲染失败：ERROR: 'hyperlink requires either ...'」。
  **处置结论（05-11 / D5-18 闭合）：** catch **保留原位**，改成按错误的**来源**分流 ——
  动画渲染路径（`buildSlideTimingXml()` 内调用 `buildPageAnimationTiming()` 的那一处）抛出的
  错误被打上可判别标记（错误对象上的 `__pptxgenAnimationRenderFailure`），写盘 catch 按标记分流：
  有标记 ⇒ 「写盘前缀 + 页码 + 动画时序渲染失败 + 原始原因」四层全留；
  无标记 ⇒ 「写盘前缀 + 页码 + 原始原因」三层，**去掉**「动画时序渲染失败」那半句。
  **改在哪个文件：** `src/gen-xml.ts`（`buildSlideTimingXml()` + `markAnimationRenderFailure()` /
  `isAnimationRenderFailure()` + `makeXmlSlide()` 的 catch）。**src/animations/ 一个字未改**。
  **哪条断言兜住：** `tests/animation-validation.test.cjs` 场景八第 8 条（非动画：消息不含
  「动画时序渲染失败」、仍以 `ERROR: write() error: ` 开头、仍带 `第 1 页`、仍含 `hyperlink`）
  + 第 9 条（动画对照：四层全留）。改前实测第 8 条翻红，探针 exit 1。
  **实测结果（2026-12-03）：** 非法超链接 ⇒ 「ERROR: write() error: 第 1 页：ERROR: text
  `hyperlink` option should be an object…」；动画目标 ID 不存在 ⇒ 四层全留。

- 第二轮代码评审的 WR-02：闸门关闭时渲染失败被折算成 `ok=true`，与公开类型契约相反
  status: closed
  **What:** `src/gen-xml.ts:2222-2239`；公开契约要求「渲染失败时 `ok` 恒为 false」
  （`src/animations/validate.ts:129-134`、`src/core-interfaces.ts:2313-2316`、`types/index.d.ts:3131-3134`），
  但 `pptx.options.validateAnimations === false` 时渲染失败会落成 `ok=true`，summary 也不报错误计数，
  而 `write()` 依然抛错 ⇒ 预检结论与写盘结论相反。
  **处置结论（05-11 / D5-18 闭合）：** 页级 `ok` 改为「errors 非空的反值」
  （`const hasRenderError = report.errors.length > 0;` ⇒ `ok: !hasRenderError`）；
  `skipped` 与 `ok` 保持**两个独立维度**（`skipped` = 没执行规则，`ok` = 没有渲染失败）；
  册级 `summary` 的「跳过」分支也带上渲染错误计数（与「正常执行」分支同一措辞），
  `errors.length` 为 0 时文案不漂移。
  **改在哪个文件：** `src/gen-xml.ts`（`applyAnimationValidation()`）+ `src/pptxgen.ts`
  （`validateAnimations()` 的 summary 拼接）。**公开类型键集合未变**
  （ok / skipped / skipReason / pages / failedRules / errors / summary 一个不少一个不多）；
  公开类型的语义注释**未改**（`src/core-interfaces.ts` 与 `types/index.d.ts` 两处逐字一致，保持原样）。
  **哪条断言兜住：** `tests/animation-validation.test.cjs` 场景八第 10 条（关闸门 + 渲染失败 ⇒
  ok=false / skipped=true / skipReason 含「已跳过」/ errors 非空）、第 11 条（关闸门 + 渲染成功 ⇒
  ok 仍为 true，不回归）、第 12 条（册级 summary 含「渲染错误」与计数）、第 13 条（无渲染错误时
  文案不漂移）。改前实测第 10 / 12 条翻红（共 4 项失败）。
  **实测结果（2026-12-03）：** `node tests/animation-validation.test.cjs` ⇒ 合计 837 项检查，失败 0 项。

- 第二轮代码评审的 WR-03：校验上下文不做引擎的方向落地，R6/R7 对照的不是实际渲染的那张模板
  status: closed
  **What:** `src/gen-xml.ts:2145-2163` 未调用引擎的方向落地（如 `applyDirectionPreset`），
  因此 `src/gen-xml.ts:2119-2121` 的「与引擎一致」注释不成立：实测 `fxWipeIn` + `--ppt-wipe-left`
  渲染出 `entr:29:0`，而校验上下文里仍是 `entr:22:4`。
  **处置结论（05-11 / D5-18 闭合）：** **方向面在 Phase 4 已物理退役**（原复现路径已不存在）
  ⇒ 修法是「改正注释 + 断言退役」，**不是**恢复方向落地（复活方向面属架构级决定，本轮明确不做）。
  `resolveAnimationContextEffect()` 的 JSDoc 已改写成描述**当前**口径：效果名入口走注册表
  `resolveEffect()`、presetKey 入口走 `getTemplateByPresetKey()`、**无方向落地**（方向折进效果名本身）、
  组合体已退役 ⇒ 一条实例键恒落 1 段、解析不出来返回 null 不抛错。**判定逻辑一个字未改。**
  **改在哪个文件：** `src/gen-xml.ts`（仅 `resolveAnimationContextEffect()` 的 JSDoc 注释）。
  **哪条断言兜住：** `tests/animation-validation.test.cjs` 场景八第 14 条的三条退役断言：
  A —— `addAnimation(..., { direction: 'left' })` 调用期抛错且消息含「方向已折进动画键名」，
  **且不带 `error.code`**（引擎路径恒不带，权威依据 `src/core-interfaces.ts` 的方向面退役契约）；
  B —— `registry.resolveEffect('entrance_fade', { direction: 'left' })` 抛错且
  `error.code === 'E-ANIM-104'`（E-ANIM-104 只在这一条路径上出现）；
  C —— `addAnimation(..., { params: { foo: 'bar' } })` 抛错且 `error.code === 'E-ANIM-105'`。
  **实测结果（2026-12-03）：** 计划里那条「退役契约」node -e 探针改前 exit 1（4 个断言锚点全缺），
  改后 exit 0，打印「OK retirement contract: addAnimation(direction) throws without error.code,
  registry(direction) is E-ANIM-104, params is E-ANIM-105」。
  **注意：** 这三条断言钉的是**行为**（退役契约），**不是注释** —— 注释更正靠人工审阅保证，
  断言无法验证注释本身。

---

## 2026-12-02 第二轮收口（2026-12-03 由 05-13 补入）

> 本段只登记本轮的收口结果，**不改写上面五条登记项的原始记录**（含它们的 `What:` / `为什么没修:` 段落）。

### 当前登记状态

| 登记项 | 状态 | 关闭 / 保留的依据 |
|---|---|---|
| **WR-01**（写盘 catch 把整页渲染异常改写成「动画时序渲染失败」） | **closed** | 05-11 / D5-18 闭合：catch 保留原位、改按错误**来源**分流（动画渲染路径的错误带可判别标记）。兜住它的断言：`tests/animation-validation.test.cjs` 场景八第 8 条（非动画：消息不含「动画时序渲染失败」、仍以 `ERROR: write() error: ` 开头、仍带 `第 1 页`、仍含 `hyperlink`）+ 第 9 条（动画对照：四层全留）。 |
| **WR-02**（闸门关闭时渲染失败被折算成 `ok=true`） | **closed** | 05-11 / D5-18 闭合：页级 `ok` 改为「errors 非空的反值」，`skipped` 与 `ok` 保持两个独立维度，册级 summary 的跳过分支也带上渲染错误计数。兜住它的断言：场景八第 10 条（关闸门 + 渲染失败 ⇒ ok=false / skipped=true / skipReason 含「已跳过」/ errors 非空）、第 11 条（关闸门 + 渲染成功 ⇒ ok 仍为 true，不回归）、第 12 条（册级 summary 含「渲染错误」与计数）、第 13 条（无渲染错误时文案不漂移）。 |
| **WR-03**（校验上下文未套用引擎的方向落地） | **closed** | 05-11 / D5-18 闭合：方向面在 Phase 4 已**物理退役** ⇒ 修法是「改正注释 + 断言退役」，**不是**恢复方向落地；判定逻辑一个字未改。兜住它的断言：场景八第 14 条的三条退役断言（A `addAnimation(..., { direction: 'left' })` 抛错且消息含「方向已折进动画键名」、B `registry.resolveEffect` 抛 `E-ANIM-104`、C `params` 抛 `E-ANIM-105`）。 |
| **eslint 存量债（`src/animations/registry.ts`）** | **open** | 属另一个计划的范围（D5-18 明确排除）；`Object.hasOwn` 一族与仓库 tsconfig 的 `lib`（es2015 / es2017.object）冲突，要批量改须先动 tsconfig，属**架构级决定**。**本轮实测计数（2026-12-03）：13 problems（10 errors, 3 warnings）**。 |
| **eslint 存量债（`src/gen-xml.ts` + `src/slide.ts`）** | **open** | 同上。**本轮实测计数（2026-12-03）：45 problems（7 errors, 38 warnings）**；三文件合计 **58 problems（17 errors, 41 warnings）**，eslint 命令仍以 exit 1 结束 —— 与 05-11 改动前完全一致（05-11 新增的代码自身零新增 error）。 |

### 本轮关掉了几条、留了几条、留的理由

- **关掉 3 条**：WR-01 / WR-02 / WR-03（05-11 / D5-18 闭合，各自带处置结论与兜住它的断言）。**Phase 5 第二轮结束时不留任何 open 的 WR 条目。**
- **留下 2 条**：两条 eslint 存量债。留的理由是**范围之外 + 架构级决定**：它们既不属于任何一条 must-have 的依赖链，又需要先动 tsconfig 的 `lib` 才能批量改 —— 属另一个计划的范围。
- **本轮（05-13）未改任何运行时代码**，只改了 `.planning/**` 下的文档 ⇒ **eslint 计数不受本轮影响**，仍是 58 problems / 17 errors / 41 warnings（2026-12-03 实测复核，与 05-11 记录一致）。

---

## 2026-12-03 UAT 轮（/gsd-verify-work 05）补入

> 本段由本轮 UAT 签核补入，只登记、不修；**不改写上面各段的原始记录**。

- 05-VALIDATION.md 的「Manual-Only Verifications」第 6 行（强调族段落构建观感）的**登记口径与可观测面已不同步**
  status: open
  **What:** 登记口径写的是「文本**按段落逐段构建**出现」（观察对象：文本），但本轮实测：(a) 产物形态 —— demo deck 108 页里 `<p:bldP>` 命中 **0** 页，引擎默认不输出 `<p:bldLst>` / `<p:bldP>`（D3-33 / D3-34），「真页：默认不写 `<p:bldP>`」由 `tests/animation-regression.test.cjs` 守着（61 checks 全绿）；(b) 观测对象 —— demo 第 6 页起每页只挂**一个矩形**（`id=fx-N`），强调族效果挂在矩形上、不挂任何文本框（`demos/node/demo_animation.js:258-264`）⇒ 「文本按段落逐段构建」在该 deck 上**根本没有观测对象**；(c) 可达性 —— `<p:bldLst>` 的开关是引擎内部布尔 `emitBuildList`（`src/animations/engine.ts:2176`），**无公开入口**。
  **为什么没修：** 改登记口径属规划文档范围（05-VALIDATION.md），改公开 API 属另一个计划的范围；本轮 UAT 的 owner 是签核，不是改实现。05-13 登记该项时写的那句「库内模板带 `grpId` ⇒ 产出 `<p:bldP animBg="1"/>`」描述的是 05-07 时期（库容 168）的形态 —— 库容刷到 103 条后 emphasis 模板仍带 `grpId`（22/22），但引擎侧默认不写 `bldLst`，故产物形态与那句描述已不同步。
  **影响：** 本项在 2026-12-03 的 UAT 里按「观感可接受」签核通过（用户签核「pass」），**不作为阻塞缺口**；但「段落逐段构建」这一更强口径在当前公开 API 下不可达，后续若要兑现需另开计划（暴露 `<p:bldLst>` 开关 + 让 demo 给强调族效果挂多段文本）。
  **实测依据（2026-12-03）：** `grep -c '<p:bldP' 动画示例.xml` ⇒ 1（语料里确有 1 处 `<p:bldLst>`，spid="4" 的 20 条 `<p:bldP>`，grpId 0..19）；`grep -l bldP tests/fixtures/real-samples/*.xml | wc -l` ⇒ 0；`grep -l txEl tests/fixtures/real-samples/*.xml | wc -l` ⇒ 0。
