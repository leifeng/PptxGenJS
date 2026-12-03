---
status: issues_found
phase: 05
reviewed: 2026-12-03T06:33:53Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - demos/node/demo_animation.js
  - demos/node/demo_animation_baseline.cjs
  - scripts/com-verify.ps1
  - src/animations/validate.ts
  - src/gen-xml.ts
  - src/pptxgen.ts
  - tests/animation-phase05-audit.test.cjs
  - tests/animation-validation.test.cjs
  - tests/com-animation.test.cjs
  - tests/fixtures/com/expected.json
  - tests/fixtures/com/generate-fixture.cjs
findings:
  critical: 0
  warning: 2
  info: 5
  total: 7
  necessity: 4
---

# Phase 05: Code Review Report

**Reviewed:** 2026-12-03T06:33:53Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Summary

本轮是 05-REVIEW.md 的**第三轮评审（原文件重写）**。评审对象是 Phase 05 最近一轮改动（计划 05-09..05-13，提交区间 `8e4e2e84..c70a95a0`）落在分支 `feat/wps-corpus-animation-library` 上的 11 个源码 / 脚本 / 测试文件：

- 05-09：`demos/node/demo_animation_baseline.cjs`（新增，基线常量的单一真相源）、`demos/node/demo_animation.js`（按模板能力取时长 + fail fast + 测试用失败注入通道）、`tests/animation-phase05-audit.test.cjs`；
- 05-10：`tests/animation-phase05-audit.test.cjs` / `tests/animation-validation.test.cjs` 的两道环境变量门控退役（组 1 / 组 2 之二 / 组 4 / 42 页语料段改为无条件执行），`src/animations/validate.ts` 仅一条过期注释；
- 05-11：`src/gen-xml.ts`（WR-01 错误来源分流、WR-02 关闸门时 `ok` 不再恒真、WR-03 注释更正）、`src/pptxgen.ts`（跳过分支补渲染错误计数）、`tests/animation-validation.test.cjs`；
- 05-12：`scripts/com-verify.ps1`（族判定改读产物 XML 的 `presetClass`）、`tests/com-animation.test.cjs`、`tests/fixtures/com/generate-fixture.cjs`、`tests/fixtures/com/expected.json`（accel/decel 期望值按实测重生）；
- 05-13：只改 `.planning/**` 文档（按 D-03 排除在评审范围外）。

方法：逐文件读改动与周边实现，把每条结论落到可复现的探针上（探针一律在仓库外用 `node -e` + `tests/load-animation-module.cjs` 直接加载 TS 源），未改动仓库内任何被评审文件；必要性判定按 `~/.claude/gsd-core/references/necessity-review.md` 的分类逐条比对。

**本轮独立复跑的证据（全部在 `E:/git/PptxGenJS`，按顺序串行跑，COM 不并发）：**

| 验证项 | 命令 | 结果 |
| --- | --- | --- |
| 静态回归 | `npm test` | 17 files / 0 failed；`animation-validation` 套件 837 项检查失败 0 |
| 类型 | `npx tsc --noEmit` | 退出码 0，无输出 |
| COM 小样 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | 186 条断言 / 0 条失败；无残留 POWERPNT.EXE |
| COM 全量 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | 192 条断言 / 0 条失败；108 页 / 111 效果；XML 与 COM 两侧触发分布同为 `{click:109,with:2,after:0}` |

**上一轮（第二轮）10 条 + 更早 1 条的复验结论：**

| 上一轮编号 | 结论 | 证据 |
| --- | --- | --- |
| CR-01（已 fixed） | 仍为已修复 | 168 条模板闸门回归（`tests/animation-regression.test.cjs` 第 7 节）随 `npm test` 全绿 |
| WR-01 | **部分修复** | **写盘路径**已按错误来源分流（`src/gen-xml.ts:2339-2343`）；**页级报告路径**仍是旧文案（`src/gen-xml.ts:2092-2111`）⇒ 本轮 **WR-01** 收窄后继续跟踪 |
| WR-02 | 已修复 | `src/gen-xml.ts:2249-2273`（`ok: !hasRenderError`）+ `src/pptxgen.ts:855-860`（跳过分支带错误计数）；探针与 `tests/animation-validation.test.cjs` 第 10–13 条一致：关闸门 + 渲染失败 ⇒ `ok=false / skipped=true / errors 非空`，关闸门 + 渲染成功 ⇒ `ok=true` |
| WR-03 | 已修复（注释 + 事实核对） | 方向面确已物理退役：`src/animations/registry.ts:568-576` 对 `direction` 直接抛错，`resolveEffect()` 不再做方向落地；`src/gen-xml.ts:2136-2148` 的注释已改成当前口径。探针：`listEffects()` 的 103 个效果**全部** 1:1 命中一张模板（combo 数 0），旧注释所称「组合体按 2 段算」与「方向落地」都已是过去式 |
| IN-01 | 仍成立 | 本轮 **IN-01** |
| IN-02 | 已失效 | 组合体已退役（103/103 一条实例键一张模板）⇒「R6 只对照 combo 第 1 张模板」这个缺口不再存在 |
| IN-03 | 仍成立 | 本轮 **IN-03** |
| IN-04 | 已修复 | `src/gen-xml.ts:2155-2166` 已改用 `getRegistryEntry()` 的元数据判定，`getTemplateByPresetKey()` 只借抛错且注释写明（该修复由 `88d0f93..8e4e2e84` 之间的 Phase 3/4 提交完成，不在本轮 05-09..05-13 的改动范围内；本表按当前 HEAD 复核） |
| IN-05 | 仍成立 | 本轮 **IN-05** |
| IN-06 | 已修复 | `src/animations/engine.ts:55-66` 现在写的是「103 条模板 / 103 个实例键 / 一条实例键恒定命中一张模板」，旧那段自相矛盾的 `emph:1:2` 断言已删除 |
| IN-07 | 已修复 | `scripts/gen-animation-templates.cjs:1015,1081` 现在**生成** `src/animations/MANIFEST.json`，`gen:animations:check` 逐字节比对；`scripts/assert-animation-templates.cjs` 另加探针五核对形状与分表顺序 |

结论：**没有 Critical**。两轮修复合计把上一轮的 WR-02 / WR-03 处理干净，WR-01 只修了三个表面中的一个（写盘路径），**页级报告路径仍在把与动画无关的渲染失败说成「动画时序渲染失败」**——这是本轮唯一仍会实际误导使用者的缺陷。另一条 Warning 落在 05-12 新写的 PowerShell 族判定上：它把「产物 XML 的 `presetClass` 序列」按**位置**映射到 COM 的 `MainSequence`，却只校验两侧**条数相等**、不校验**顺序一致**。Info 一组是四条 necessity（`trigger` 仍无人读、R6 仍恒为 pass、`segmentCount` 多模板分支不可达、`markAnimationRenderFailure()` 的非 Error 分支不可达）加一条老问题（「校验通过」仍写进告警通道）。

本轮改动的质量判断：基线常量的单一真相源（`demo_animation_baseline.cjs`）与「门控退役」两条方向是对的，且都做到了「不抄第二份数字」——demo / 审计测试 / COM `--full` 三处读同一份导出，实测 108 页 / 111 效果与基线自算值一致；`--full` 的触发分布也从「抄死数字 1:123」改成「XML 侧与 COM 侧各数一遍再比」，这是本轮最实质的测试改进。05-11 的错误来源分流用了「在错误对象上打标记」而不是「把 catch 挪小」，方向正确（catch 仍要包住整页渲染，否则写盘前缀契约就断了），只是没有把同一个分流规则用到页级报告那条出口上。

## Narrative Findings (AI reviewer)

三条 Warning 级候选里，我只保留了两条：`tests/animation-phase05-audit.test.cjs` 组 4 现在无条件跑两次 demo（一次成功、一次失败注入），耗时明显变长，但「性能」在 v1 范围外，且这两次 spawn 都指向 `os.tmpdir()`、不落仓内，故不作为发现。`tests/fixtures/com/expected.json` 里被改成「实测值」的那些 `accelerate/decelerate` 在 `machineVerifiable: false` 时根本不参与比对（`compareDeck()` 对每个属性先看 `*MachineVerifiable`），也就是说那些 0 只是给人工 UAT 看的记录值——这与 `generate-fixture.cjs` 新注释的自我说明一致，属于**有意的数据口径**，故也不作为发现。

剩下的两条 Warning 与五条 Info 见下。所有行号以当前工作树（HEAD=`7447c1bf`）为准。

## Warnings

### WR-01: 页级报告路径仍把**任何**渲染失败都说成「动画时序渲染失败」，并配一条只谈 `addAnimation()` 的修复建议——写盘路径已分流，两条出口对同一故障给出互相矛盾的解释

**File:** src/gen-xml.ts:2092-2111, src/gen-xml.ts:2365-2375, src/gen-xml.ts:2339-2343, tests/animation-validation.test.cjs:1251-1275

**Issue:** 05-11 为上一轮 WR-01 引入的「错误来源分流」只落在**写盘**那一个 catch 上：

```ts
// src/gen-xml.ts:2339-2343（写盘路径，已修好）
throw new Error(
  isAnimationRenderFailure(error)
    ? `ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`
    : `ERROR: write() error: 第 ${pageNumber} 页：${animationRenderCause(error)}`
);
```

但页级公开入口 `validateSlideAnimations()` 的 catch 没有走同一套分流，它直接把**任意**渲染异常塞进 `buildRenderFailureReport()`，而后者把文案和 `fixHint` 都写死成动画口径：

```ts
// src/gen-xml.ts:2365-2375
try {
  slideXml = renderSlideXml(slide);
} catch (error) {
  return applyAnimationValidation(slide, buildRenderFailureReport(slide, animationRenderCause(error)), enabled);
}
// src/gen-xml.ts:2092-2110
const message = `第 ${pageNumber} 页动画时序渲染失败：${cause}`;   // :2094 写死
...
errors: [{ message, fixHint: ANIMATION_RENDER_FAILURE_FIX_HINT }], // :2109 动画专用建议
```

实测（一页文本给了非法 `hyperlink` 选项，与动画毫无关系）：

```text
slide.validateAnimations() =>
{ ok: false, skipped: false,
  errors: [ { message: '第 1 页动画时序渲染失败：ERROR: text `hyperlink` option should be an object. Ex: `hyperlink:{url:...}` ',
              fixHint: '检查本页动画配置：addAnimation 的目标 ID 必须对应页面上带相同 id 的元素，presetKey / effect 必须能在模板库里解析。' } ] }
```

同一个演示文稿走 `write()` 得到的却是（正确文案）：

```text
ERROR: write() error: 第 1 页：ERROR: text `hyperlink` option should be an object. ...
```

失败模式有两条：(1) 用户拿 `validateAnimations()` 当写盘前预检时，得到的诊断把矛头指向动画，真正的成因（`hyperlink` 选项形状）被降级成原因串里的一截，且 `fixHint` 完全对不上；(2) 同一份 deck 的两条出口对同一个故障给出**互相矛盾**的解释（一条说「渲染失败」、一条说「动画时序渲染失败」），而这正是上一轮 WR-01 要求消除的不一致——只修单侧，等于把不一致从「内部 vs 外部」换成了「报告 vs 写盘」。

测试侧也印证这条没被覆盖：`tests/animation-validation.test.cjs` 新增的第 8 条只断言**写盘**消息不含「动画时序渲染失败」，第 10–13 条只断言 `ok/skipped/errors` 的取值，没有一条检查页级 `errors[0].message` / `fixHint` 的口径。

**Fix:** 让两条出口共用同一套分流：给 `buildRenderFailureReport()` 加一个「是否动画渲染失败」的入参（或直接传入文案与 `fixHint`），并在 `validateSlideAnimations()` 的 catch 里用已有的 `isAnimationRenderFailure(error)` 判定：

```ts
// src/gen-xml.ts:2369-2373（示意）
} catch (error) {
  const isAnimation = isAnimationRenderFailure(error);
  return applyAnimationValidation(
    slide,
    buildRenderFailureReport(slide, animationRenderCause(error), isAnimation),
    enabled
  );
}
```
`buildRenderFailureReport()` 内按 `isAnimation` 选文案：动画 ⇒ 保留现文案与 `ANIMATION_RENDER_FAILURE_FIX_HINT`；其它 ⇒ 例如 `第 N 页渲染失败：<原因>` + 一条与动画无关的修复建议（「检查本页的形状 / 超链接 / 图表 / 媒体等非动画配置」）。并在 `tests/animation-validation.test.cjs` 的第 8 条旁补一条对称断言：非法 `hyperlink` 页的 `slide.validateAnimations().errors[0].message` 不含「动画时序渲染失败」、`fixHint` 不是动画那条。

### WR-04: `com-verify.ps1` 用**位置**把产物 XML 的 `presetClass` 序列配到 COM 的 `MainSequence`，但只校验条数相等、不校验顺序一致——顺序一旦不同，族会被静默配错

**File:** scripts/com-verify.ps1:223-250, scripts/com-verify.ps1:228-235, scripts/com-verify.ps1:94-154（含 :129-141 的页序回退）

**Issue:** D5-16 把族判定从「EffectType 数值区间启发式」改成「读产物 XML 的 `presetClass`」，方向完全正确。新的映射是**按位置**做的：

```powershell
# scripts/com-verify.ps1:224-250
$pageClasses = @($slideClasses[$i - 1].Classes)             # 该页 XML 的 presetClass 序列
$familyMismatch = ($pageClasses.Count -ne $sequence.Count)  # 只比条数
...
$presetClass = [string]$pageClasses[$j - 1]                 # 第 j 个 COM 效果配第 j 个 XML class
```

位置对应关系只靠注释里的一句实测背书（`scripts/com-verify.ps1:117-121`：「MainSequence 的顺序与之逐项一致，2026-12-02 实测 14 页 fixture 14/14」），**没有任何运行时校验**。而位置错配的后果是静默的：条数相同、顺序不同时，`$familyMismatch` 为 false，每一条效果的 `family` 都会挂到**另一个效果**的 `presetClass` 上；由于 fixture 的期望族是按效果名写的，这种错配既可能造成莫名其妙的红，也可能在「同页两个效果族恰好相同」时造成假绿。

第二处同源风险在页序回退：`scripts/com-verify.ps1:129-141` 在 `ppt/presentation.xml` / `ppt/_rels/presentation.xml.rels` 读不出时，退回「按 `slideN.xml` 的文件编号升序」。PowerPoint 的 `Slides.Item(i)` 用的是**演示顺序**，文件编号只是写入顺序；两者不一致时（重排过页序的 deck），整份 deck 的族会被错位挂到相邻页上，而回退这件事本身是静默的（`:190-198` 只在**读取失败**时报错，回退不进 `$errors`）。

失败模式：这是**验证工具**，它的输出直接决定 `tests/com-animation.test.cjs` 的 family 断言是真还是假；一个静默的位置错配，会让「族判定正确」这件事本身变得无法验证——恰好是这轮想解决的那类问题（用更好的数据源替代启发式）留下的尾巴。

**Fix:** 两侧其实都已经有可直接比对的第二维度，补一次逐位置的一致性校验即可：

```powershell
# scripts/com-verify.ps1:246-250 附近（示意）
if (-not $familyMismatch) {
  # XML 侧的 nodeType（clickEffect / withEffect / afterEffect）与 COM 侧的 trigger 必须逐位置一致
  $xmlNodeType = Get-NodeTypeAt $pageClassesXml $j
  if ((Convert-NodeTypeToTrigger $xmlNodeType) -ne $trigger) {
    $message = ('family-order-mismatch: page ' + $i + ' effect ' + $j)
    $pageErrors += $message; $errors += $message
    $familyMismatch = $true   # 该页整体退化为 unknown，绝不按位置硬配
  }
}
```
即：读 XML 时同时取回 `nodeType`（`tests/com-animation.test.cjs` 的 `countXmlTriggers()` 已经在这么做），逐位置与 COM 的 `trigger` 比一次，不一致就把该页判为 unknown 并记一条 `family-order-mismatch`。页序回退那条也一样：回退到文件编号时，至少在结果 JSON 里加一条 `slide-order-fallback` 诊断（进 `$errors`），让「顺序来自哪里」在报告里可见，而不是只写在注释里。

## Info

### IN-01: 校验上下文里的 `trigger` 字段仍然没有任何消费者（generality without instantiation）

**File:** src/animations/validate.ts:56-62, src/gen-xml.ts:2164, src/gen-xml.ts:2188, src/animations/validate.ts:1067

**Category:** necessity

**Issue:** `AnimationValidationContextEffect.trigger`（`src/animations/validate.ts:56-62`）在两个 effect 入口被填成 `'click' | 'meantime' | 'auto'`（`src/gen-xml.ts:2164` / `:2188`），但七条规则里没有一条读它：R6（`validate.ts:970-1000`）只用 `presetClass` / `presetID`，R7（`:1009` 起）只用 `segmentCount`，R1–R5 只看 XML。全文与 `trigger` 相关的读取只有「从 XML 的 `nodeType` 推导出 `AnimationValidationEffect.trigger`」（`validate.ts:1067`）这条**独立**路径。也就是说配置侧的这个字段从 05-08 引入至今，是一条没有任何规则消费的通用字段。

**Fix:** 若短期不打算加「触发器一致性」规则，删掉该字段与 `src/gen-xml.ts:2164` / `:2188` 的赋值；若确实要留给后续规则，在类型注释里注明「当前 7 条规则不读取」。

### IN-03: 校验「通过」仍然写进告警通道，整份通过时会灌满 `getAnimationWarnings()`

**File:** src/gen-xml.ts:2294-2297, src/gen-xml.ts:2114-2121, src/slide.ts（`getAnimationWarnings()`）

**Issue:** `applyAnimationValidation()` 在全部规则通过时也 `pushAnimationValidationWarning()` 一条「动画静态校验通过：第 N 页 7 条规则全绿（效果 X 个）」（`src/gen-xml.ts:2294-2297`）。该通道的语义是「弃用 / 告警提示」，混入成功回执后，真正需要被看见的告警会被成功日志淹没（本轮 `--full` 的 demo 是 108 页且全部通过 ⇒ 108 条「通过」进同一个数组）。这不是违反阶段决策（D-13 / D-16 要求报告进通道），而是**通道语义混用**：同一个数组里既有成功也有失败，调用方无法按通道区分严重级别。

**Fix:** 成功信息不进告警通道，只在报告里体现（`report.ok === true`）；若确需回执，另开通道（如 `getAnimationValidationMessages()`）承载，或在通道条目上加级别前缀（`[ok]` / `[warn]`）并在 `types/index.d.ts` 里写明。

### IN-05: R6 在公开 API 路径上仍然恒为 pass（不可能状态守卫）

**File:** src/gen-xml.ts:2155-2190, src/animations/validate.ts:970-1000, tests/animation-validation.test.cjs（逐条非空洞注入段）

**Category:** necessity

**Issue:** R6 的语义是「配置里的 `presetClass/presetID` 要在模板库里查得到」，但这两个值**本身就取自模板库**：presetKey 入口取 `getRegistryEntry()` 的元数据（`src/gen-xml.ts:2157-2163`），effect 入口取 `resolveEffect()` 返回的 `presetKeys[0]` 再查 `getRegistryEntry()`（`:2174-2187`）。R6 随后用 `getEffectByPreset(entry.presetClass, entry.presetID)`（`validate.ts:979`）查**同一份**注册表。再加上未知 `presetKey` 在 `addAnimation()` 调用期就会抛错（`:2156` 的 `getTemplateByPresetKey()`），能走到 ctx 的键必然是已知键。⇒ R6 只能靠直接注入 ctx 才变红，公开 API 上没有让它失败的输入。真正兜住「库里缺件」的是渲染期（引擎查不到模板就抛错）。

**Fix:** 保留规则没问题，但请在规则定义或注释里写清它的覆盖边界（「只对注入的 ctx 生效；公开 API 路径上由渲染期兜底」），避免后续把它当成有效的库一致性闸门。

### IN-08: `segmentCount` 仍按「可能命中多张模板」计算，而组合体已退役——该分支不可达，且与 05-11 新写的注释自相矛盾

**File:** src/gen-xml.ts:2189, src/gen-xml.ts:2136-2148, src/animations/registry.ts:554

**Category:** necessity

**Issue:** 05-11 把这段注释改成了「段数：组合体（命中多张模板）已退役 ⇒ 一条实例键恒落 **1 段**」（`src/gen-xml.ts:2145`），但代码仍然是：

```ts
// src/gen-xml.ts:2189
segmentCount: resolved.templates.length > 0 ? resolved.templates.length : 1,
```

而 `resolved.templates` 就是 `entry.presetKeys.map(...)`（`registry.ts:582`）。实测 `listEffects()` 的 103 个效果**全部**只有 1 个 `presetKey`（combo 数 0），注册表自己的注释也写着「语料重建后没有降级映射、没有组合体、没有参数面：命中就是 1:1」（`registry.ts:554`）。⇒ `> 1` 永远不成立，这个三元式现在只起字面量 1 的作用，但它让读者以为多段仍然存在，与同一函数上方刚改好的注释直接打架。

**Fix:** 直接写 `segmentCount: 1`，并在注释里说明「组合体已退役，一条实例键恒落 1 段」；若想保留对未来的适应性，就抽一个 `segmentCountOf(resolved)` 并让注释说清「当前恒 1」。

### IN-09: `markAnimationRenderFailure()` 对「非 Error 抛出物」的分支在仓内不可达

**File:** src/gen-xml.ts:2063-2070, src/gen-xml.ts:1958-1971

**Category:** necessity

**Issue:** `markAnimationRenderFailure()` 的形参是 `unknown`，因此写了一个 `error instanceof Error ? error : new Error(animationRenderCause(error))` 的兜底（`:2067`）。但这条分支在仓库内不可能被走到：`buildPageAnimationTiming()` 的整条调用链上所有抛出点都抛 Error 对象（`src/animations/engine.ts` 的 35 处 `throw engineError(...)`，注册表为 `throw resolverError(...)` / `throw unknownEffectError(...)`，均为 Error 子类；在 `src/**/*.ts` 里检索不到 `throw '字符串'` 形式的非 Error 抛出）。

**Fix:** 这不是缺陷，是一条「为类型而写、为运行时无意义」的分支。两种处理都可以：保留但在注释里点明它只是 `catch` 变量类型为 `unknown` 时的窄化装置（现在已写了理由，只需再补一句「仓内所有抛出点都抛 Error」）；或把窄化集中到一个 `asError(cause: unknown): Error` 帮助函数里，让 `markAnimationRenderFailure` 直接吃 `Error`。

---

_Reviewed: 2026-12-03_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
