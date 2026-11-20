---
status: issues
phase: 05
reviewed: 2026-11-20T02:09:20Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - src/animations/validate.ts
  - src/animations/registry.ts
  - src/gen-xml.ts
  - src/slide.ts
  - src/pptxgen.ts
  - src/core-interfaces.ts
  - types/index.d.ts
  - scripts/com-verify.ps1
  - package.json
findings:
  critical: 1
  warning: 3
  info: 4
  total: 8
  necessity: 1
---

# Phase 05: Code Review Report

- **Reviewed**: 2026-11-20
- **Reviewer**: Claude (gsd-code-reviewer)
- **Depth**: standard
- **Files Reviewed**: 9
- **Status**: issues_found

## Summary

本轮评审对象是 Phase 05「静态校验、PowerPoint 实测与回归测试」提交到分支 `chore/ts59-eslint9-toolchain-and-format` 的源码改动，核心是新增的动画静态校验链路：`src/animations/validate.ts`（纯 XML 扫描 + 7 条规则）、`src/animations/registry.ts` 新增只读查询 `getEffectByPreset()`、`src/gen-xml.ts` 里 `makeXmlSlide()` 内的写盘闸门、`src/slide.ts` / `src/pptxgen.ts` 的公开入口，以及 `src/core-interfaces.ts` + `types/index.d.ts` 双写的 6 个公开类型。

评审方法：以 `gsd_run check evaluation-scope --phase 05` 解析出的 task-commits 范围为准，逐文件阅读实现代码，对每条规则追到具体判定分支；所有结论都用 `node` 直接驱动 `src/animations/validate.ts` / `src/pptxgen.ts`（经 `tests/load-animation-module.cjs` 加载 TS 源）复现，脚本写在仓库外的 `C:/Users/zcl/AppData/Local/Temp/gsd-05-repro.js`，未改动仓库内任何被评审文件。必要性判定部分（necessity rubric）也已按要求阅读并逐条比对。

实测结果：`node --test tests/animation-validation.test.cjs tests/animation-templates.test.cjs tests/animation-phase05-audit.test.cjs tests/animation-regression.test.cjs` 全部通过（745 项检查，0 失败）；`node scripts/gen-animation-templates.cjs --check` 报告 4 个生成文件与仓库源码一致（模板单一真相源仍然幂等）；`tsc --noEmit types/index.d.ts` 只有 1 个与本阶段 diff 无关的既有报错（`types/index.d.ts(2679,20)` 的 `ObjectOptions` 多继承冲突）。

结论：**存在 1 项 Critical**。新增的 R2「grpId ↔ p:bldLst 双向一致」规则与库内模板本体自相矛盾——`emph:1:2` / `emph:7:2` 两个模板的行为节点不写 `grpId`，而引擎仍然会给对应的 `<p:bldP>` 写上 `grpId`，于是默认开启的写盘闸门会把这两种合法配置判成失败并让 `write()` 直接抛错。这是「规则 vs 库内数据」的正面冲突，不是误报：Phase 05 自己的 `05-CONTEXT.md` D-35 已要求「若违规来自库内模板本体，Phase 5 内一并修模板」，但这两个模板至今带病，且测试套件里没有覆盖「用这两个 presetKey 走完整 write 流程」的用例，所以 745 项检查全绿也没能挡住它。另有 3 项 Warning 集中在公开 API 的异常语义与「已跳过」标记的覆盖面，4 项 Info 属于未实例化的通用字段、规则覆盖面与通道复用问题。

## Narrative Findings (AI reviewer)

整体看，Phase 05 的工程完成度很高：`validate.ts` 是不依赖第三方 XML 库的纯扫描器（对 `<!DOCTYPE` / `<!ENTITY` 等声明一律 fail-closed，属性值回填到提示语前做 `& < >` 转义），报告只落内存、不写盘，每条规则只产出 `pass` / `fail` / `na` 三态且「无数据」从不冒充 `pass`，这些都符合 T-5-01 / T-5-02 的安全要求；`getEffectByPreset()` 只读且不抛错，`registry.ts` 原有的四个导出未受影响；公开类型的 TS 源与 `types/index.d.ts` 逐字节双写；COM 测试台 `scripts/com-verify.ps1` 的 COM 释放、只读打开与「文件被改写」检测都做得比较到位，未发现缺陷。

问题集中在**新规则与库内既有数据的兼容性**上：R2 采用了双向判定，而引擎对「模板没有 `__GRPID__` 占位符」这一既有事实的处理方式（不注入属性、但 `<p:bldLst>` 里照写 `grpId`）与该判定天然冲突。规则本身没错，但把它直接接到默认开启的写盘闸门上，等于把一条数据层面的瑕疵升级成了用户侧的硬错误。此外，公开的 `validateAnimations()` 入口把渲染期的引擎异常原样抛出，既违背了它自己文档里「校验不通过不抛错」的承诺，也违背了 Phase 05 给 `validate.ts` 定的 D-04「从不抛错」口径；写盘路径上异常的 `ERROR: addAnimation() error:` 前缀也与本阶段在 `gen-xml.ts:2008-2012` 写下的 `ERROR: write() error:` 前缀契约相反。

## Critical Issues

### CR-01: 库内 `emph:1:2` / `emph:7:2` 模板缺 `grpId`，R2 双向规则判 fail，默认开启的闸门让 `write()` 对合法配置抛错

**File:** src/animations/validate.ts:700-715, src/animations/emphasis.ts:25-26, src/animations/emphasis.ts:113-114, src/animations/engine.ts:2050-2054, src/gen-xml.ts:2240-2248

**Issue:** 证据链完整，可复现：

1. `src/animations/emphasis.ts:25-26` 的 `emph:1:2` 模板，其行为节点是 `<p:cTn id="__ID__" presetID="1" presetClass="emph" presetSubtype="2" fill="hold" nodeType="__NODETYPE__">`——**没有** `grpId` 属性，也没有 `__GRPID__` 占位符；`emph:7:2`（同文件 :113-114）形状相同。全库扫描下来，只有这 2 个模板缺 `grpId`，其余模板都写 `grpId="__GRPID__"`。
2. `src/animations/engine.ts:2050-2054` 的 `renderBuildParagraph()` 无论模板有没有占位符，都会把 `grpId` 写进 `<p:bldP spid="..." grpId="..." animBg="1"/>`；引擎自己在 `engine.ts:69-71` 的注释里写明了这一点：「模板自己没写 `__GRPID__` 占位符（如 `emph:1:2`）时，引擎**不注入** `grpId` 属性，但 `<p:bldLst>` 里仍有它那一条。」
3. `src/animations/validate.ts:700-715` 是 R2 的第三段循环：只要某个 `<p:bldP>` 带 `grpId`、而时序树里找不到同 `grpId` 的行为节点，就直接判 `fail`，消息见 `validate.ts:711`。
4. `src/gen-xml.ts:2240-2248` 的 `makeXmlSlide()` 默认开启闸门，`report.ok === false` 即 `throw`。

复现（`C:/Users/zcl/AppData/Local/Temp/gsd-05-repro.js`，经 `tests/load-animation-module.cjs` 直接加载 TS 源）：

```js
const p = new PptxGenJS();
const s = p.addSlide();
s.addShape('rect', { id: 'box1', x: 1, y: 1, w: 2, h: 1 });
s.addAnimation('box1', { presetKey: 'emph:1:2', duration: 2000 });
s.validateAnimations();
// => ok=false; R1 pass, R2 fail（"第 1 个 <p:bldP> 的 grpId=\"0\" 在时序树里没有对应的行为节点。"）, R3..R7 pass
await p.write({ outputType: 'nodebuffer' });
// => THREW: ERROR: write() error: 第 1 页动画静态校验失败（1 项）：
//      - R2 第 1 个 <p:bldP> 的 grpId="0" 在时序树里没有对应的行为节点。
//        （修复建议：每个带 grpId 的行为节点都要有一条同 grpId 的 <p:bldP>，每条 <p:bldP> 也要有一个同 grpId 的行为节点。）
```

失败模式：`presetKey: 'emph:1:2'` / `'emph:7:2'` 是公开 API `slide.addAnimation()` 接受的合法配置（`addAnimation()` 自身不报错，校验器也承认模板存在），但只要走到写盘，用户就会拿到一条无法自行修复的硬错误——提示里的「修复建议」（补一条同 grpId 的行为节点）对使用方是不可操作的，因为 grpId 由引擎生成。也就是说：**新规则与库内模板本体互相矛盾，闸门默认开启把这条矛盾变成了崩溃点**。`05-CONTEXT.md` 的 D-35 已写明「若违规来自库内 168 条模板本体，Phase 5 内一并修模板」，这次修复没有落地。

**Fix:** 三选一（推荐第 1 项，按仓库既有单一真相源走）：

1. 用 `scripts/gen-animation-templates.cjs` 的真相源给这 2 个模板补上 `grpId="__GRPID__"`（模板正文在 `src/animations/emphasis.ts:25-26` 与 :113-114；改完重跑 `npm run gen:animations` 保证生成物与源码一致、`--check` 仍幂等）。
2. 或者改 `src/animations/engine.ts:2050-2054`：模板无 `__GRPID__` 时不给 `<p:bldP>` 写 `grpId`，让两侧口径一致（与 `engine.ts:69-71` 注释对齐）。
3. 或者放宽 `src/animations/validate.ts:700-715`：当该 `<p:bldP>` 的 `grpId` 在效果节点里找不到、且同一效果树里根本不存在任何带 `grpId` 的行为节点时判 `na`（本模板没有 grpId 语义），而不是 `fail`。

无论走哪条，都要补一条回归用例：用 `presetKey: 'emph:1:2'` 走完 `addAnimation()` → `write()` 全流程必须成功（当前 745 项检查没有覆盖这条路径，所以没拦住）。

## Warnings

### WR-01: 公开的 `validateAnimations()` 会把引擎异常抛给调用方，违背自身文档「校验不通过不抛错」

**File:** src/slide.ts:384-395, src/gen-xml.ts:2262-2264, src/pptxgen.ts:795-820

**Issue:** `src/slide.ts:389` 的注释承诺：「校验不通过**不抛错**：报告里 ok === false，违规明细在 rules 里；抛错只发生在写盘闸门（makeXmlSlide）上。」但实现 `validateSlideAnimations()`（`src/gen-xml.ts:2262-2264`）是 `buildSlideValidationReport(slide, renderSlideXml(slide))`——先渲染再出报告，**渲染期的引擎异常会直接穿透**。

复现（页面对象没有 `id: 'ghost'`；目标解析被推迟到渲染期，所以 `addAnimation()` 本身不报错）：

```js
s.addAnimation('ghost', { presetKey: 'emph:1:2', duration: 2000 });
s.validateAnimations();
// => THREW: ERROR: addAnimation() error: 页面上找不到自定义 ID "ghost" 对应的对象。
```

失败模式：调用方拿到的是异常而不是报告，无法区分「校验不通过」（`ok === false`）与「渲染失败」；`pptx.validateAnimations()` 更严重——一页抛异常就中断整份演示文稿的汇总，而不是把该页标为失败后继续。这同时违背了 Phase 05 给 `validate.ts` 定的 D-04「从不抛错」口径（虽然异常实际来自引擎层，但对外暴露的仍是校验 API）。

**Fix:** 在 `src/gen-xml.ts:2262-2264`（以及 `buildSlideValidationReport()`）里 try/catch 住渲染异常，把它折算成一条 `status: 'fail'` 的规则结果（例如在报告里加一条渲染失败的规则，或挂到第一个规则上并写明原始错误），保证 `slide.validateAnimations()` 永远返回报告；在 `src/pptxgen.ts:795-820` 的逐页循环里同样 try/catch，把出错页记为失败并继续汇总其余页。

### WR-02: 写盘路径上的引擎异常带 `addAnimation()` 前缀，与本阶段写定的 `write()` 前缀契约相反

**File:** src/gen-xml.ts:2008-2012, src/gen-xml.ts:2240-2248, src/animations/engine.ts:521-528

**Issue:** `src/gen-xml.ts:2008-2012` 明确写：「错误前缀固定成 `write()` … 和引擎里的 `'ERROR: addAnimation() error: …'` 分开，用户按前缀就能分清是『写盘阶段的静态校验』而不是『加动画时就报错』。」但 `makeXmlSlide()`（:2240-2248）内部先调 `renderSlideXml()`，渲染期抛出的引擎异常带着 `ERROR: addAnimation() error:` 前缀直接冒泡出 `write()`：

```js
await p.write({ outputType: 'nodebuffer' });
// => THREW: ERROR: addAnimation() error: 页面上找不到自定义 ID "ghost" 对应的对象。
```

失败模式：这个错误的真实成因是「加动画时目标 id 写错」，但它是在 `write()` 阶段才暴露的，用户看到 `addAnimation()` 前缀会以为该去改 `addAnimation()` 调用（或以为加动画阶段就已经报过错），而契约文档恰恰承诺前缀能区分这两者。文档与行为相反，排查会被带偏；本阶段新增的「写盘闸门错误」前缀（`gen-xml.ts:2218-2233`）又恰好也是 `ERROR: write() error:`，两者混在同一句前缀空间里，区分度被进一步稀释。

**Fix:** 在 `makeXmlSlide()` 里 catch 住渲染异常并重写前缀，例如 `ERROR: write() error: 第 N 页动画时序渲染失败：<原始消息>`；或者在引擎调用处区分阶段（写盘阶段传不同的 `api` 名）。改完后 `gen-xml.ts:2008-2012` 的说明与实际行为才一致。

### WR-03: 关闭闸门后 pptx 级汇总报告不标「已跳过」，summary 读起来像「全部通过」

**File:** src/pptxgen.ts:795-820, src/core-interfaces.ts:2324-2332, types/index.d.ts:3142

**Issue:** D-13 要求「闸门关闭时，报告里标明『已跳过』」。逐页报告做到了：`page.skipped = true`、`skipReason = '动画静态校验已跳过：第 1 页（pptx.options.validateAnimations = false）'`、7 条规则全部 `na`、`slide.getAnimationWarnings()` 也返回同一条「已跳过」提示（复现见 `C:/Users/zcl/AppData/Local/Temp/gsd-05-repro.js` 的 C 段）。但 `PresentationAnimationValidationReport`（`src/core-interfaces.ts:2324-2332`、`types/index.d.ts:3142`）没有 `skipped` / `skipReason` 字段，summary 是拼接出来的固定文案：

```
summary = "共 1 页，0 条规则未通过，共 0 个动画效果。"
ok = true   failedRules = []
page rules = R1:na,R2:na,R3:na,R4:na,R5:na,R6:na,R7:na
page skipped = true   skipReason = "动画静态校验已跳过：第 1 页（pptx.options.validateAnimations = false）"
```

失败模式：闸门整体关闭时，用户从 pptx 级汇总报告读到的仍是「ok = true / 0 条规则未通过」，与「7 条规则全部执行且全绿」在字面上无法区分——「0 条规则未通过」既可以意味着「都通过了」，也可以意味着「一条都没跑」。这正是 D-13 想消除的歧义，逐页达标、汇总缺标。

**Fix:** 给 `PresentationAnimationValidationReport` 增加 `skipped: boolean` 与 `skipReason: string | null`（`src/core-interfaces.ts:2324-2332` 与 `types/index.d.ts:3142` 需同步双写，保持字节一致），并在 `src/pptxgen.ts:795-820` 拼接 summary 时区分「全部跳过 / 部分跳过 / 全部执行」三种情形，例如「共 N 页，校验已跳过（pptx.options.validateAnimations = false），未执行任何规则」。

## Info

### IN-01: 校验上下文里的 `trigger` 字段从不读取（generality without instantiation）

**File:** src/animations/validate.ts:60, src/gen-xml.ts:2093, src/animations/validate.ts:869-899, src/animations/validate.ts:908-939

**Issue:** `AnimationValidationContextEffect.trigger`（`src/animations/validate.ts:60`）在 `src/gen-xml.ts:2093` 被填成 `'click' | 'meantime' | 'auto'`，但 7 条规则没有一条读它：R6（`validate.ts:869-899`）只用 `presetClass` / `presetID`，R7（:908-939）只用 `segmentCount`，R1–R5 只看 XML。全文出现 `trigger` 的位置只有四处：:60（类型定义）、:108（`AnimationValidationEffect.trigger`，另一条来自 XML 的路径）、:570 `triggerOf()`、:966（写效果报告）。→ 这是「预留了但从未被消费」的通用字段。

**Category:** necessity

**Fix:** 若短期不会使用，删除 `AnimationValidationContextEffect.trigger` 与 `src/gen-xml.ts:2093` 的赋值；若确实要留给后续规则（如触发器一致性规则），在类型注释里注明「当前 7 条规则不读取」，避免读者误以为它参与判定。

### IN-02: R6 只拿 combo 效果的第 1 张模板做模板库对照

**File:** src/gen-xml.ts:2103-2116

**Issue:** effect 形态的动画展开成多张模板时，`resolved.presetKeys[0]`（:2103）被用作唯一一条上下文条目，R6 因此只核对第 1 张模板的 `(presetClass, presetID)`；第 2 张及以后的模板从不与库对照。若库里缺了第二张模板，R6 不会报，只能等到写盘或 PowerPoint 打开时才暴露。当前库内 combo 模板齐全，因此这不是活 bug，但规则覆盖面比 D-24 描述的「每条效果」窄。

**Fix:** 在 `src/gen-xml.ts:2103-2116` 把 `resolved.presetKeys` 全量映射成多条上下文条目（每张模板一条），或让 R6 接受一组 `(presetClass, presetID)` 做逐项查表。

### IN-03: 校验「成功」也写进警告通道

**File:** src/gen-xml.ts:2196-2201

**Issue:** `applyAnimationValidation()` 在 `report.ok` 为真时也 push 一条「动画静态校验通过：第 N 页 N 条规则全绿（效果 X 个）」到 `slide._animationWarnings`。该通道在 D3-22 的语义是弃用/告警提示，混入成功日志后，122 页的演示文稿会让 `slide.getAnimationWarnings()` 返回 122 条「通过」，真正的告警被淹没。

**Fix:** 成功信息不要进警告通道，只在报告里体现（`report.ok === true`）；若确实需要回执，另开一个通道（如 `getAnimationValidationMessages()`）承载。

### IN-04: `getTemplateByPresetKey()` 的返回值被丢弃，查表结果不参与判定

**File:** src/gen-xml.ts:2085-2086

**Issue:** `getTemplateByPresetKey(config.presetKey)`（:2085）的返回值没有被接收，`presetClass` / `presetID` 改由 `config.presetKey.split(':')` 得出（:2086）。该调用目前只是「借抛错」识别未知 `presetKey`（`src/animations/registry.ts:2124-2136` 对未知 key 抛 `resolverError`），函数名与实际用途不匹配，容易被后人误读成「模板查到了但没用上」，也解释了为什么 IN-02 会出现「只对照第一张模板」的偏差。

**Fix:** 写成 `getTemplateByPresetKey(config.presetKey)` 并显式忽略返回值 + 注释说明「仅使用其抛错行为」；或直接改用 `getEffectByPreset(presetClass, presetID)` 的只读查询结果（`src/animations/validate.ts` 内已在用）替代。

---

_Reviewed_ 2026-11-20
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
