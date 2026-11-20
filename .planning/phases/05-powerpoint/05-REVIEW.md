---
status: issues_found
phase: 05
reviewed: 2026-11-20T09:31:51Z
depth: standard
files_reviewed: 30
files_reviewed_list:
  - package.json
  - scripts/com-verify.ps1
  - scripts/copy-real-samples.cjs
  - scripts/derive-templates.cjs
  - scripts/gen-animation-templates.cjs
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/engine.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/index.ts
  - src/animations/path.ts
  - src/animations/registry.ts
  - src/animations/validate.ts
  - src/core-interfaces.ts
  - src/gen-xml.ts
  - src/pptxgen.ts
  - src/slide.ts
  - types/index.d.ts
  - tests/animation-api.test.cjs
  - tests/animation-engine.test.cjs
  - tests/animation-phase05-audit.test.cjs
  - tests/animation-regression.test.cjs
  - tests/animation-templates.test.cjs
  - tests/animation-validation.test.cjs
  - tests/com-animation.test.cjs
  - tests/fixtures/com/expected.json
  - tests/fixtures/com/generate-fixture.cjs
  - tests/load-animation-module.cjs
  - tests/run-all.cjs
findings:
  critical: 0
  warning: 3
  info: 7
  total: 10
  necessity: 2
---

# Phase 05: Code Review Report

- **Reviewed**: 2026-11-20
- **Reviewer**: Claude (gsd-code-reviewer)
- **Depth**: standard
- **Files Reviewed**: 30
- **Status**: issues_found

## Summary

本轮是 05-REVIEW.md 的**二次评审（原文件刷新）**。评审对象是 Phase 05 全部 8 个计划（05-01..05-08）落在分支 `chore/ts59-eslint9-toolchain-and-format` 上的源码改动，范围由 `git diff --name-only a88bb704..HEAD -- src scripts types package.json` 解析：19 个源码/脚本/类型文件 + 7 个测试文件 + 2 个 COM 夹具 + 2 个测试基础设施文件；另有 `tests/fixtures/real-samples/` 下 84 个真实样本 XML（42 slides + 42 fragments）按语料整体复核（逐字节复制比对 + 全绿语料测试），故未逐个列入清单。

方法：逐文件读实现，把每条结论都落到可复现的探针上（脚本一律写在仓库外的 `C:/Users/zcl/AppData/Local/Temp/gsd05-probe*.cjs`，经 `tests/load-animation-module.cjs` 直接加载 TS 源，或用 `src/bld/pptxgen.cjs.js` 走公开 API），未改动仓库内任何被评审文件；必要性判定按 `~/.claude/gsd-core/references/necessity-review.md` 的分类逐条比对。

**上一轮 8 条问题的复验结论：**

| 上一轮编号 | 结论 | 证据 |
| --- | --- | --- |
| CR-01（Critical） | **已修复** | 05-07 按 D-35 用生成器给 `emph:1:2` / `emph:7:2` 补 `grpId="__GRPID__"`；实测 168/168 条库内模板逐条过真实写盘闸门，0 失败（`PROBE17 {"total":168,"failCount":0,"fails":[]}`） |
| WR-01 | **已修复** | `slide.validateAnimations()` / `pptx.validateAnimations()` 不再抛异常，渲染失败落进 `errors[]` |
| WR-02 | **已修复** | 写盘异常前缀已是 `ERROR: write() error:`，引擎内部 `ERROR: addAnimation() error:` 被剥掉 |
| WR-03 | **已修复** | 关闭闸门时演示级报告 `skipped=true` + `skipReason` + summary 写明「未执行任何规则」 |
| IN-01 | 仍成立 | `AnimationValidationContextEffect.trigger` 至今没有任何规则读取 |
| IN-02 | 仍成立 | R6 仍只对照 combo 效果的第 1 张模板 |
| IN-03 | 仍成立 | 校验「通过」仍写进 `slide._animationWarnings` |
| IN-04 | 仍成立 | `getTemplateByPresetKey()` 的返回值仍被丢弃 |

CR-01 的修复不是「改注释了事」：05-07 走的是 D-35 的生成器路线（`scripts/gen-animation-templates.cjs` 新增 `GRPID_INJECTION_KEYS` + `injectGrpIdPlaceholder()`，模板由 `npm run gen:animations` 重生成，`npm run gen:animations:check` 仍逐字节幂等），并且补上了上一轮缺失的回归覆盖——`tests/animation-regression.test.cjs` 第 7 节把 168 条库内模板逐条铺页过**真实写盘闸门**（`genXml.makeXmlSlide(slide)`），再注入两条反例（丢掉 `__GRPID__` / 写死 `grpId=999`）确认同一检查会变红。我独立重跑了同样的探针，结果一致：`emph:1:2` 的 `<p:bldLst>` 为 `<p:bldP spid="2" grpId="0" animBg="1"/>`，行为节点带 `grpId="0"`，闸门判 pass。

结论：**没有 Critical**。剩余 3 项 Warning、7 项 Info，集中在 05-08 新增的错误处理路径与校验上下文口径上；没有一条属于「合法配置必然出错」级别。复核期间还实测跑通了 PowerPoint COM 台（206 条断言 0 失败、122 页 / 134 个效果、无文件被改写、无残留 `POWERPNT.EXE`）、`npm test`（17 files / 0 failed）、`tsc --noEmit`（clean）、`gen:animations:check`（4 个生成文件一致）、真实样本语料逐字节复制（42 + 42）。

## Narrative Findings (AI reviewer)

整体看，05-07 与 05-08 把上一轮的四条问题都处理对了，而且处理方式符合阶段决策：D-35 要求的「修模板、不手改」落到了生成器上，D-13 要求的「闸门关闭要写明已跳过」在页级与演示级都补齐了，05-08 把「校验不抛错」和「写盘前缀可区分阶段」两条契约也兑现了。写盘闸门本身的口径仍然是这一阶段最扎实的一块：规则判定、库内模板、引擎渲染三者在真实数据上是对齐的（168 条模板 + 117 个效果名逐条过闸门，0 失败）。

本轮的问题集中在**新引入的错误处理**上。05-08 为了把渲染异常折算成报告，给 `makeXmlSlide()` 套了一个覆盖整段渲染的 try/catch（`src/gen-xml.ts:2288-2308`），代价是：任何渲染期异常——包括与动画毫无关系的超链接参数错误——都被改写成「第 N 页动画时序渲染失败」，并挂上一条只谈 `addAnimation()` 的修复建议；同一个 catch 还让「闸门关闭」这种状态下渲染失败被折算成 `ok=true`，而 `write()` 依然会抛错，于是「预检通过、写盘失败」这种自相矛盾的组合变得可达。第三条 Warning 是更早留下、至今未被发现的口径裂缝：校验上下文解析效果名时不做引擎那一套方向落地，于是 R6 校验的模板与实际渲染的模板可能不是同一张，`gen-xml.ts:2119-2121` 那句「查表口径与引擎一致」的注释因此并不成立。

Info 一组是上一轮遗留、复验后确认仍成立的四条（`trigger` 字段从未被消费、R6 只对照 combo 的第 1 张模板、校验「成功」也进警告通道、`getTemplateByPresetKey()` 返回值被丢弃），加三条新的：引擎不变式注释在 05-07 之后已过期、`MANIFEST.json` 被手改且仓内没有任何生成/校验入口、R6 在公开 API 路径上恒为 pass（不可能状态守卫）。

## Warnings

### WR-01: 05-08 新增的写盘 catch 把**所有**渲染异常（含与动画无关的）改写成「动画时序渲染失败」，并配一条只谈 `addAnimation()` 的修复建议

**File:** src/gen-xml.ts:2288-2308, src/gen-xml.ts:1987-1999, src/gen-xml.ts:1290, src/gen-objects.ts:697, src/gen-xml.ts:2028-2029, src/animations/validate.ts:129-134

**Issue:** 05-08 为满足 WR-01/WR-02，在 `makeXmlSlide()` 外面套了 try/catch：

```ts
// src/gen-xml.ts:2291-2301
try {
  slideXml = renderSlideXml(slide);
} catch (error) {
  throw new Error(
    `ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`
  );
}
```

但 `renderSlideXml()`（`src/gen-xml.ts:1987-1999`）渲染的是**整页**：`slideObjectToXml(slide)` + `clrMapOvr` + 时序。也就是说，catch 捕获的不只是动画渲染失败。实测：给文本加了非法的 `hyperlink` 选项（`src/gen-xml.ts:1290`、`src/gen-objects.ts:697` 抛错），写盘得到的是

```text
ERROR: write() error: 第 1 页动画时序渲染失败：ERROR: 'hyperlink requires either `url` or `slide`'
```

而 `slide.validateAnimations()` 报告里的 `errors[0].message` 同样以「第 1 页动画时序渲染失败：」开头，`fixHint` 是 `ANIMATION_RENDER_FAILURE_FIX_HINT`（`src/gen-xml.ts:2028-2029`）：「检查本页动画配置：addAnimation 的目标 ID 必须对应页面上带相同 id 的元素，presetKey / effect 必须能在模板库里解析。」——一条与超链接参数毫无关系的修复建议。

失败模式：用户拿到的是「动画时序渲染失败」，排查方向被直接带偏，而真正的成因（`hyperlink` 选项形状不对）被降级成错误串里的一截。这是 05-08 **新引入**的行为：`git show acb0418d^:src/gen-xml.ts` 里的 `makeXmlSlide()` 没有任何 try/catch，原始消息是直接冒泡到调用方的。对照 05-08 提交说明里写的契约「引擎内部的 `ERROR: addAnimation() error: …` 只留在 `addAnimation()` 本身」——现在的写法把前缀统一了，却把**范围**扩大到了与动画无关的错误。

**Fix:** 只给动画渲染段加保护，而不是整页渲染：

```ts
// src/gen-xml.ts（示意）
const slideXml = renderSlideXml(slide);           // 非动画错误保持原样冒泡
let report: AnimationValidationReport;
try {
  report = buildSlideValidationReport(slide, slideXml);
} catch (error) {
  throw new Error(`ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`);
}
```

若坚持在整页渲染外兜底，则需按错误来源分流：动画路径的错误用「动画时序渲染失败」措辞与动画 `fixHint`，其余错误保留原始消息，并另配与超链接/图形相关的修复建议。

### WR-02: 闸门关闭时渲染失败被折算成 `ok=true`，summary 也不报错误计数，而 `write()` 仍会抛错——预检结论与写盘结果相反

**File:** src/gen-xml.ts:2222-2240, src/gen-xml.ts:2042-2047, src/animations/validate.ts:129-134, src/core-interfaces.ts:2313-2316, types/index.d.ts:3131-3134, src/pptxgen.ts:844-860

**Issue:** `applyAnimationValidation()` 的「开关关闭」分支把报告改写成「跳过」形态：

```ts
// src/gen-xml.ts:2222-2239
if (!enabled) {
  const skipMessage = `动画静态校验已跳过：第 ${pageNumber} 页（pptx.options.validateAnimations = false）`;
  pushAnimationValidationWarning(slide, skipMessage);
  return {
    ok: true,                 // <-- 渲染失败时也是 true
    pageNumber,
    skipped: true,
    skipReason: skipMessage,
    rules: report.rules.map(...status: 'na'...),
    effects: [],
    errors: report.errors,    // <-- 渲染错误仍然留在 errors 里
  };
}
```

实测（两页演示文稿，第 1 页动画指向不存在的目标 `ghost`，闸门关闭）：

```text
slide.validateAnimations() => { ok: true, skipped: true, skipReason: '动画静态校验已跳过：第 1 页（pptx.options.validateAnimations = false）', errors: [ { message: '第 1 页动画时序渲染失败：页面上找不到自定义 ID "ghost" 对应的对象。' } ] }
pptx.validateAnimations()  => { ok: true, skipped: true, errorCount: 1, summary: '动画静态校验已跳过：共 2 页（pptx.options.validateAnimations = false），未执行任何规则，共 0 个动画效果。' }
```

三条问题叠在一起：

1. **与公开类型的契约相反。** `src/animations/validate.ts:129-134`（以及双写的 `src/core-interfaces.ts:2313-2316`、`types/index.d.ts:3131-3134`）写明：「渲染根本没跑起来时（例如动画目标 ID 在页面上找不到），原因记在这里，`ok` 恒为 `false`。」关闭闸门时 `ok` 被写成 `true`。
2. **summary 吞掉错误计数。** `src/pptxgen.ts:844-860` 的「全部跳过」分支只拼 `skipReason` + 「未执行任何规则，共 N 个动画效果。」，不带错误条数；而「正常执行」分支才有「，Y 项渲染错误」。
3. **预检与写盘结论相反。** 同一份演示文稿在闸门关闭时，`validateAnimations()` 说 `ok=true`，`write()` 却抛错：`ERROR: write() error: 第 1 页动画时序渲染失败：页面上找不到自定义 ID "ghost" 对应的对象。`（catch 在 `makeXmlSlide()` 里，与开关无关）。

失败模式：把 `validateAnimations()` 当写盘前预检的调用方（这正是 05-08 把它改成「不抛错」之后最自然的用法）会拿到一个「全部通过」的结论，然后在 `write()` 上炸掉；而且错误信息只在 `errors[]` 里，`summary` 一句都不提。

**Fix:** 关闭闸门时仍要区分「规则没跑」与「渲染炸了」：

```ts
// src/gen-xml.ts:2222-2239（示意）
if (!enabled) {
  const hasRenderError = report.errors.length > 0;
  return {
    ok: !hasRenderError,        // 渲染失败时 ok 仍为 false
    pageNumber,
    skipped: true,
    skipReason: skipMessage,
    rules: ...,
    effects: [],
    errors: report.errors,
  };
}
```

并在 `src/pptxgen.ts:844-860` 的「全部跳过」分支里也带上错误计数（例如「……，未执行任何规则，1 项渲染错误，共 N 个动画效果。」）。

### WR-03: 校验上下文与引擎渲染口径不一致：方向参数（写法 B）下 R6/R7 对照的不是实际渲染的那张模板，`gen-xml.ts:2119-2121` 的「与引擎一致」注释不成立

**File:** src/gen-xml.ts:2116-2169（注释 :2119-2121，effect 分支 :2145-2163）, src/animations/engine.ts:1013-1057, src/animations/engine.ts:1230-1234, src/animations/registry.ts:2297-2405

**Issue:** 引擎解析效果名时，方向参数会**换掉模板**（写法 B）：`src/animations/engine.ts:1230-1234` 的 `resolveEffectConfig()` 先 `resolveEffect()`，再调 `applyDirectionPreset()`（`engine.ts:1013-1057`），后者按 `DIRECTION_PRESET_MAP` 把 `resolved.presetKeys[0]` 改写成方向专属模板。

校验上下文这一侧没有这一步：`src/gen-xml.ts:2145-2163` 的 effect 分支只有

```ts
const resolved = resolveEffect(config.effect, {
  type: config.type,
  params: config.params,
  direction: readAnimationDirection(config),
});
const presetKey = resolved.presetKeys[0];   // :2150
```

`resolveEffect()` 自身**不**做方向落地（实测：`resolveEffect('fxWipeIn', { params: { '--ppt-wipe-left': '100%' } }).presetKeys === ['entr:22:4']`），落地只发生在 `applyDirectionPreset()` 里。而 `gen-xml.ts:2119-2121` 的注释却写着「查表口径与引擎一致（`src/animations/engine.ts` 的 `resolveEffectConfig()`）」。

实测对照（同一个配置走真实写盘，再解包 `ppt/slides/slide1.xml`）：

- 带方向参数：`{ effect: 'fxWipeIn', params: { '--ppt-wipe-left': '100%' } }` → 渲染出的行为节点是 `presetID="29" presetClass="entr" presetSubtype="0"`（即 `entr:29:0`）；而 ctx 里仍是 `entr:22:4`。
- 不带参数：`{ effect: 'fxWipeIn' }` → 渲染 `entr:22:4`，ctx 也是 `entr:22:4`（一致）。

失败模式：R6「配置里的 `presetClass/presetID` 要在模板库里查得到」校验的是**没被渲染**的那张模板；R7 的段数虽然不受影响（方向落地不改变模板张数），但一旦方向映射表指向一张库里缺失的模板，引擎会降级渲染 + warning，而校验层完全看不见（它查的是默认模板）。这不构成当下的活 bug（两张模板都在库里），但它把一条规则的有效性建立在「两张模板恰好都在库里」这种偶然上。

**Fix:** 让上下文与渲染同源——在 effect 分支复用引擎的方向落地逻辑（例如把 `applyDirectionPreset()` 导出，或让注册表提供「带方向落地」的解析入口），并把 `gen-xml.ts:2119-2121` 的注释改成实际口径。

## Info

### IN-01: 校验上下文里的 `trigger` 字段从不读取（generality without instantiation）

**File:** src/animations/validate.ts:60, src/gen-xml.ts:2140, src/gen-xml.ts:2161, src/animations/validate.ts:875-905, src/animations/validate.ts:914-945

**Issue:** `AnimationValidationContextEffect.trigger`（`src/animations/validate.ts:60`）在 `src/gen-xml.ts:2140` / :2161 被填成 `'click' | 'meantime' | 'auto'`，但 7 条规则没有一条读它：R6（`validate.ts:875-905`）只用 `presetClass` / `presetID`，R7（:914-945）只用 `segmentCount`，R1–R5 只看 XML。全文 `trigger` 只有四处命中：:60（类型定义）、:108（`AnimationValidationEffect.trigger`，另一条来自 XML 的路径）、:576 `triggerOf()`、:972（`buildEffects` 里由 XML 推导）。→ 预留了但从未被消费的通用字段。

**Category:** necessity

**Fix:** 若短期不会使用，删除该字段与 `src/gen-xml.ts:2140` / :2161 的赋值；若确实要留给后续规则（如触发器一致性规则），在类型注释里注明「当前 7 条规则不读取」。

### IN-02: R6 只拿 combo 效果的第 1 张模板做模板库对照

**File:** src/gen-xml.ts:2145-2154, src/animations/registry.ts:2200-2211

**Issue:** effect 形态的动画展开成多张模板时，`resolved.presetKeys[0]`（`src/gen-xml.ts:2150`）被用作唯一一条上下文条目，R6 因此只核对第 1 张模板的 `(presetClass, presetID)`；第 2 张及以后的模板从不与库对照。库内 9 个 combo（`exit:2:0` + `exit:26:0`、`exit:29:0` + `exit:26:0`、`exit:29:1` + `exit:26:0`、`exit:38:0` + `exit:26:0`、`entr:2:7` + `entr:54:0`、`entr:2:5` + `entr:54:0`、`entr:2:6` + `entr:54:0`、`entr:2:4` + `entr:54:0`、`emph:6:0` + `emph:32:0`）都只登记了第一张。当前库内模板齐全，因此这不是活 bug，但规则覆盖面比 D-24 描述的「每条效果」窄。

**Fix:** 在 `src/gen-xml.ts:2145-2163` 把 `resolved.presetKeys` 全量映射成多条上下文条目（每张模板一条），或让 R6 接受一组 `(presetClass, presetID)` 做逐项查表。

### IN-03: 校验「成功」也写进警告通道

**File:** src/gen-xml.ts:2244-2250, src/slide.ts:380-382

**Issue:** `applyAnimationValidation()` 在 `report.ok` 为真时也 push 一条「动画静态校验通过：第 N 页 7 条规则全绿（效果 X 个）」到 `slide._animationWarnings`（实测：`warnings = ["动画静态校验通过：第 1 页 7 条规则全绿（效果 1 个）"]`）。该通道在 D3-22 的语义是弃用/告警提示，混入成功日志后，122 页的演示文稿会让 `slide.getAnimationWarnings()` 返回 122 条「通过」，真正的告警被淹没。

需要说明的是：D-13 / D-16 确实要求「报告要进警告通道」，所以这条不是违反阶段决策，而是**通道语义混用**——同一个数组里既有成功回执也有失败告警，调用方无法按通道区分严重级别。

**Fix:** 成功信息不进警告通道，只在报告里体现（`report.ok === true`）；若确实需要回执，另开一个通道（如 `getAnimationValidationMessages()`）承载，或在通道条目上加级别前缀。

### IN-04: `getTemplateByPresetKey()` 的返回值被丢弃，查表结果不参与判定

**File:** src/gen-xml.ts:2131-2142, src/animations/registry.ts:2231-2275

**Issue:** `getTemplateByPresetKey(config.presetKey)`（`src/gen-xml.ts:2132`）的返回值没有被接收，`presetClass` / `presetID` 改由 `config.presetKey.split(':')` 得出（:2133）。该调用目前只是「借抛错」识别未知 `presetKey`（注册表对未知 key 抛 `resolverError`），函数名与实际用途不匹配，容易被后人误读成「模板查到了但没用上」，也解释了为什么 IN-02 会出现「只对照第一张模板」的偏差。

补一条本轮的实测：168/168 条库内模板的 `presetKey.split(':')` 结果与模板元数据（`presetClass` / `presetId` / `presetSubtype`）以及 XML 属性**逐条一致**（错配计数 0），所以今天这条没有造成误判。

**Fix:** 写成 `void getTemplateByPresetKey(config.presetKey);` 并加注释说明「仅使用其抛错行为」；或直接改用 `getEffectByPreset(presetClass, presetID)` 的只读查询结果（`src/animations/validate.ts` 内已在用）替代。

### IN-05: R6 在公开 API 路径上恒为 pass（不可能状态守卫）

**File:** src/gen-xml.ts:2131-2163, src/animations/validate.ts:875-905, src/slide.ts:316-329, tests/animation-validation.test.cjs:716-724

**Category:** necessity

**Issue:** R6 的语义是「配置里的 `presetClass/presetID` 要在模板库里查得到」，但它要查的这两个值**本身就来自模板库**：

- effect 入口：`src/gen-xml.ts:2145-2154` 的 `presetClass` / `presetID` 直接取自 `resolveEffect()` 的返回值（注册表自己给的 key），必然在库内；
- presetKey 入口：未知 key 在 `addAnimation()` 调用期就被拒（实测：`ERROR: getTemplateByPresetKey() error: 未知 presetKey "entr:999:9"`），而上下文分支要求那次调用成功（:2132）；换句话说，**能走到 ctx 的 presetKey 必然是已知 key**。

因此 R6 通过公开 API 无法失败；实测库里 117 个效果名逐条走真实写盘闸门，R6 无一例 fail。R6 变红只能靠直接注入 ctx（`tests/animation-validation.test.cjs:716-724`）。这条守的是「不可能发生状态」——真正会兜住「库里缺件」的是渲染期（引擎查不到模板就抛错），不是 R6。

**Fix:** 若保留 R6，应让它校验「引擎将要渲染的那张模板」（与 WR-03 同源），否则在规则表里注明它的覆盖边界；并考虑让 R6 对「库中不存在该 `(class,id)`」之外的情形（如方向映射后的目标）也有意义。

### IN-06: `engine.ts` 的不变式注释在 05-07 之后已过期，与同文件后续注释矛盾

**File:** src/animations/engine.ts:64-71, src/animations/engine.ts:1561-1565, src/animations/emphasis.ts:18-19, src/animations/emphasis.ts:35

**Issue:** `src/animations/engine.ts:70-71` 仍写着：「模板自己没写 `__GRPID__` 占位符（如 `emph:1:2`）时，引擎**不注入** grpId 属性，但 `<p:bldLst>` 里仍有它那一条。」——这正是上一轮 CR-01 的成因描述。05-07 之后 `emph:1:2` 已带占位符（`src/animations/emphasis.ts:35`：`presetID="1" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"`），实测 168/168 条库内模板现在都带 `grpId="__GRPID__"`；同文件 `:1561-1565` 也已经写明「库内 168 条模板现在都带这个占位符（`emph:1:2` / `emph:7:2` 由生成器按 D-35 补齐）」。两段注释自相矛盾。

失败模式：这段注释是「引擎不改写模板结构」这条不变式的唯一书面依据，上一轮的 CR-01 正是沿着它去找出「模板没有 grpId」的模板；留着过期注释，下一次排查会再被它带偏。

**Fix:** 把 `engine.ts:70-71` 改成当前事实（例如：「模板写 `__GRPID__` 时引擎替换成段级 grpId；模板没写时引擎不注入——库内 168 条模板现在都写了占位符」）。

### IN-07: `MANIFEST.json` 在 05-07 被手改，与自身「never hand-edit」的抬头冲突，且仓内没有任何生成/校验入口

**File:** src/animations/MANIFEST.json:3, src/animations/MANIFEST.json:241, src/animations/MANIFEST.json:954, src/animations/index.ts:23

**Issue:** `src/animations/MANIFEST.json:3` 的抬头写着「one-shot export from `src/animations/{entrance,emphasis,exit,path}.ts`（plan 02-05 Task 1）；re-run to reproduce, **never hand-edit**」，但 05-07 的提交（`0fca4622`）把 `emph:1:2`（:241）与 `emph:7:2`（:954）两条 `hasGrpId` 从 `false` 手改成 `true`，提交说明自认「仓内无生成入口，按计划列入 files_modified 手改」。而仓库内检索 `MANIFEST` 只命中 `src/animations/index.ts:23` 的一句注释（「MANIFEST.json 不会被库代码在运行时读取」），**没有任何脚本或测试读取、再生成或核对它**。

失败模式：这是一份派生数据，却既没有生成入口也没有校验入口，还带着「禁止手改」的抬头；模板本体再变（例如下一轮再加一条 D-35 补齐），`MANIFEST.json` 会静默漂移，且没有任何闸门会提醒。

**Fix:** 给 `MANIFEST.json` 补一个生成入口（可复用 `scripts/gen-animation-templates.cjs` 的抽取结果）与 `--check` 断言（可并入 `gen:animations:check`）；若短期不打算补，请在抬头注明「手工维护，`hasGrpId` 需人工核对」。

---

_Reviewed_ 2026-11-20
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
