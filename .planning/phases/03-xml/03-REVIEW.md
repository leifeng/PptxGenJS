---
phase: 03-xml
reviewed: 2026-11-30T07:04:44Z
depth: standard
diff_base: 291178b2c52ebd43890b241520b5c0777e92002f
files_reviewed: 35
files_reviewed_list:
  - scripts/assert-animation-templates.cjs
  - scripts/assert-registry-contract.cjs
  - scripts/compare-wps-corpus.cjs
  - scripts/gen-animation-templates.cjs
  - scripts/paths.cjs
  - src/animations/MANIFEST.json
  - src/animations/engine.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/emphasis.ts
  - src/animations/path.ts
  - src/animations/registry.ts
  - src/animations/trigger.ts
  - src/animations/validate.ts
  - src/animations/index.ts
  - src/core-interfaces.ts
  - types/index.d.ts
  - tests/animation-api.test.cjs
  - tests/animation-combo-group.test.cjs
  - tests/animation-direction.test.cjs
  - tests/animation-engine.test.cjs
  - tests/animation-exit-visibility.test.cjs
  - tests/animation-exit.test.cjs
  - tests/animation-extended.test.cjs
  - tests/animation-fill-polarity.test.cjs
  - tests/animation-params.test.cjs
  - tests/animation-phase05-audit.test.cjs
  - tests/animation-registry.test.cjs
  - tests/animation-regression.test.cjs
  - tests/animation-seq-conditions.test.cjs
  - tests/animation-templates.test.cjs
  - tests/animation-validation.test.cjs
  - tests/com-animation.test.cjs
  - tests/fixtures/com/expected.json
  - tests/fixtures/com/generate-fixture.cjs
findings:
  critical: 1
  warning: 13
  info: 4
  total: 18
  necessity: 1
status: issues_found
---

# Phase 03: Code Review Report

**Reviewed:** 2026-11-30T07:04:44Z
**Depth:** standard
**Files Reviewed:** 35
**Status:** issues_found

## Summary

本报告是对 Phase 03（`03-xml`）35 个变更文件的对抗性复审，基线为 `291178b2c52ebd43890b241520b5c0777e92002f`。评审覆盖 `src/animations/` 的模板库、拼装引擎、触发树、注册表、静态校验器、公开类型镜像、COM 夹具生成器与全部动画测试，以及生成/门禁脚本。仓库根目录没有 `CLAUDE.md`、`.claude/skills/` 或 `.agents/skills/`，因此没有项目级技能需要加载；全局指令（中文、CodeGraph、RTK）已遵守。评审在进程内通过 `tests/load-animation-module.cjs` 直接调用 TS 源，构造并解析 XML 验证结论，没有修改任何源文件。

先跑的四个门禁都是绿的：`assert-registry-contract.cjs`（exports=7、tracked key=`exit_fade`）、`compare-wps-corpus.cjs --check`（104 页 / 103 键 / 三元组 85）、`assert-animation-templates.cjs --all`（103 条模板）、`gen-animation-templates.cjs --check`（5 个生成物）。`node tests/run-all.cjs animation` 也是 16 个套件 0 失败。但绿灯有水分：`animation-validation.test.cjs` 与 `animation-phase05-audit.test.cjs` 在读取任何样本前就 `process.exit(0)`，COM 套件默认跳过；**本阶段新增的静态校验器（`validate.ts`）在 `npm test` 中实际上没有执行任何断言**。因此不要把“测试全绿”当作这些文件正确的证据。

发现 1 个 BLOCKER、13 个 WARNING、4 个 INFO，其中 1 个 WARNING 属于 necessity（`params`/幅度告警管线是已被 D3-38 关闭的参数面的幽灵需求）。最严重的问题是退场动画的隐藏时刻把 `config.delay` 加了两遍：`<p:set>` 的 `cond delay` 是相对其父效果 `<p:cTn>` 的，而父节点自己的起点已经由同一个 `delay` 推迟，结果对象在退场结束后还要多停留 `delay` 毫秒（若 PowerPoint 按父节点时长裁剪子节点，隐藏甚至可能不执行）。其次是静态校验器的三处 fail-open：R2 从不检查 `grpId` 唯一性、R4 在整页没有 `nodeType` 时直接判 `na`、无 `<p:timing>` 但 `ctx.effects` 非空时同时返回 `skipped=true` 与 `ok=false`，而写盘路径在 `skipped` 时提前返回，会把失败吞掉。未发现可达的 XML 注入：所有回填值都经过 `escapeTemplateValue`，且回填的是数字/枚举，`params` 面在解析前就被拒；安全性方面没有独立于上述校验绕过之外的问题。

## Narrative Findings (AI reviewer)

未提供 `<structural_findings>` 结构预检块，因此本文件没有 `## Structural Findings (fallow)` 段。`$HOME/.claude/gsd-core/references/necessity-review.md` 已在分类前读取，`necessity:` 正常输出（1 条）。

### Critical Issues

### CR-01: 退场隐藏时刻把 `config.delay` 加了两次——相对延时被当成绝对时刻写进 `<p:cond>`

**File:** `src/animations/engine.ts:1607-1612`（`renderTemplate`）、`src/animations/engine.ts:1698-1705`（`renderInnerLayer`）

**Severity:** BLOCKER (critical)

**Issue:** 退场模板的隐藏 `<p:set>` 位于带 `presetID` 的效果 `<p:cTn>` 的 `childTnLst` 内（`src/animations/exit.ts:178-215`，`exit_fade` 等 24 条退场模板同构）。该行为 cTn 的 `stCondLst/cond delay` 是相对**父效果 cTn** 的；而父效果 cTn 自己的 `cond delay` 已经被 `renderTemplate` 写成 `values.delay`（`engine.ts:1575-1581`，`presetID=` 之后的 `__DELAY__`）——也就是说效果从 `delay` 时刻才开始。隐藏 `<p:set>` 的延时因此也必须是相对效果起点的值，即 `chainLength - 1`；代码却写成 `values.delay + values.scale.chainLength - 1`，把 `delay` 又加了一遍。注释本身写的是“隐藏时刻 = 效果自身起点（config 的 delay）+ 渲染后链长 - 1ms”，描述的是绝对时刻，却把它填进了相对字段。

当前实现的实际渲染（进程内调用 `exit_fade`，`duration=800`）：

```
delay=0   -> cond delays: ["indefinite","0","0","799"]   隐藏绝对时刻 = 0 + 799   = 799
delay=300 -> cond delays: ["indefinite","0","300","1099"] 隐藏绝对时刻 = 300 + 1099 = 1399
                                                           效果结束   = 300 + 800  = 1100
```

`delay=300` 时对象在效果结束（1100ms）后继续可见到 1399ms，比正确时刻晚整整 `delay` 毫秒。若 PowerPoint 将子节点调度裁剪到父效果节点的时长内，这个 `1099` 甚至可能落在父节点范围之外而根本不执行，退场对象会一直显示到下一位移动画。触发方式为 `meantime` / `auto` 的退场效果（嵌套片段走 `renderInnerLayer`，同一公式）同样命中。默认 `delay=0` 的单击退场不出问题，所以常规演示不易暴露；一旦用户设置 `delay`，输出就是错的。

现有测试把错误值固化成了期望：`tests/animation-engine.test.cjs:827,837` 断言 `delay=1000 / 链长=2000 -> 2999`，`tests/animation-exit-visibility.test.cjs:12,18,217,228-240` 断言 `隐藏时刻 == delay + duration - 1`。这些断言测的是**原始属性值**却把它当成绝对时刻，因此会阻止正确修复。

**Fix:** 两处都只写相对延时（模板语料里的 699/499 本来就是链长减一，与 `delay` 无关）：

```ts
// renderTemplate 与 renderInnerLayer 共用同一口径：
// <p:cond delay> 相对父效果 cTn，父节点已经承担了 values.delay。
xml = xml.replace(/__HIDEDELAY__/g, () =>
  escapeTemplateValue(String(Math.max(0, values.scale.chainLength - 1)))
);
```

同时修正 1607-1609 的注释（说明“相对效果起点”），并把测试改为断言**相对值恒等于 `chainLength - 1`**；若要验证绝对时刻，必须解析外层效果 cTn 的 `cond delay` 后再相加：

```js
// 新断言（delay 参与与否不影响隐藏属性值）
check('隐藏时刻：delay=0 / 链长=500   -> set 在 499ms', hiddenSetDelay(exitBaseline.xml), 499);
check('隐藏时刻：delay=1000 / 链长=2000 -> set 仍是 1999ms', hiddenSetDelay(exitLate.xml), 1999);
// 绝对时刻 = 效果 cTn 的 delay(1000) + 隐藏 set 的 1999 = 2999
```

### Warnings

### WR-01: R2 名为“grpId 页内唯一”，实现却从不检查重复

**File:** `src/animations/validate.ts:657-750`（集合构建 688-701，覆盖检查 703-742）

**Severity:** WARNING

**Issue:** 规则标题与文档都写着“grpId 页内唯一”（`validate.ts:22`、`:175`、`:645`），但实现只把行为节点和 `<p:bldP>` 的 `grpId` 放进 `Set`，然后做双向“存在性”检查；重复值在 `Set` 里自然合并，永远不会产生违规。用两段 `presetID` 相同、`grpId` 都是 `0` 的效果节点加一条 `bldP grpId="0"` 构造页面，实际结果是 `R1:pass,R2:pass,...,ok=true`。只要 `bldLst` 里有一条匹配的 `bldP`，任意多个行为节点共用同一个 `grpId` 都会通过——而 PowerPoint 会把同 `grpId` 的节点当成同一组，这正好是 D3-35 要避免的情况。次要问题：R2 只看 `bldLists[0]` 的直接子 `p:bldP`（`validate.ts:670-671`），而 R3/`buildEffects` 扫描全页所有 `p:bldP`；同一页出现多个 `bldLst` 时两条规则的覆盖范围不一致。

**Fix:** 在去重的同时记录出现次数，重复即违规；并明确多 `bldLst` 的处理（拒绝或合并）：

```ts
const seen = new Map<string, number>();
for (const node of effectNodes) {
  const grpId = attrOf(node, 'grpId');
  if (grpId === null) continue;
  const count = (seen.get(grpId) ?? 0) + 1;
  seen.set(grpId, count);
  if (count === 2) {
    violations.push({
      message: `grpId="${escapeForMessage(grpId)}" 在同一页被多个行为节点复用（grpId 必须页内唯一）。`,
      fixHint: definition.fixHint,
    });
  }
}
// bldP 侧同样处理；若 bldLists.length > 1，记一条结构性违规或合并所有 bldP 后再校验。
```

### WR-02: R4 在整页没有任何 `nodeType` 时直接判 `na`，恰好放过了“效果节点缺 nodeType”

**File:** `src/animations/validate.ts:808-819`（早退）与 `:839-847`（本该命中的检查）

**Severity:** WARNING

**Issue:** `evaluateR4` 先扫描 `scopeCTns` 求 `hasNodeType`；只要整页没有任何 cTn 带 `nodeType`，就在 817-819 返回 `na`，后面的 `effectNodes` 循环（839-847，专门检查“带 presetID 却没有 nodeType”）根本不会执行。构造一个只有 `presetID`、没有 `nodeType` 的效果节点：

```
ok=true, R4=na, statuses=R1:pass,R2:pass,R3:pass,R4:na,R5:pass,R6:na,R7:na
```

也就是说，最典型的“效果节点漏写 nodeType”整页返回 `ok=true`，这正是 R4 存在的理由。R5 同样只看 `nodeType === 'afterEffect'`，`null` 会落进 `pass`，两者叠加导致整页完全绿灯。同类 fail-open 还有 R3：`shapeIds.size === 0` 时直接 `na`（`validate.ts:766-768`），即使页面上已经有 `<p:spTgt spid="...">` 引用了不存在的形状。

**Fix:** 先检查 `effectNodes` 的 `nodeType` 是否缺失，再做“没有可校验数据”的判断；`hasNodeType` 只用于决定值域检查是否需要执行：

```ts
// 效果节点的 nodeType 是 R4 的核心义务，不能因为整页没有 nodeType 就被 na 吞掉。
for (const node of effectNodes) {
  if (attrOf(node, 'nodeType') === null) {
    violations.push({ message: '……带 presetID 却没有 nodeType……', fixHint: definition.fixHint });
  }
}
const hasNodeType = scopeCTns.some((node) => attrOf(node, 'nodeType') !== null);
if (!hasNodeType && violations.length === 0) {
  return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
}
```

R3 也应在 `spTgts.length > 0` 但 `shapeIds.size === 0` 时判 `fail`（引用存在、目标集合为空），而不是 `na`。

### WR-03: 无 `<p:timing>` 但 `ctx.effects` 非空时同时返回 `skipped=true` 与 `ok=false`，写盘路径会把失败吞掉

**File:** `src/animations/validate.ts:1110-1121`；消费方 `src/gen-xml.ts:2241-2242`

**Severity:** WARNING

**Issue:** `ok = rules.every(rule => rule.status !== 'fail')` 与 `skipped = !hasTiming` 互相独立。页面没有 `<p:timing>`、但 `ctx.effects` 非空（调用方明确说“这一页配置了效果”）时，R6（模板查不到）和 R7（段数对不上）会 `fail`，于是报告是：

```
ok=false, skipped=true (skipReason="这一页没有 <p:timing> 元素……"), R6=fail, R7=fail
```

公共类型文档却说“是否全部通过（`skipped` 时恒为 `true`）”（`src/core-interfaces.ts:2335`、`types/index.d.ts:3154`）。更实际的后果在写盘路径：`applyAnimationValidation` 在 `if (report.skipped) return report;`（`src/gen-xml.ts:2241-2242`）处提前返回，**在检查 `ok` 与逐条 fail 之前**，所以这种状态的失败不会产生任何警告，用户看不到。`skipped` 的语义应是“没有数据可校验”，而不是“有配置但时序缺失”。目前正常渲染路径下效果非空通常会产出 timing，所以这是潜在的 fail-open，而不是必然触发；但校验器是公开纯函数，调用方可以合法构造出该状态。

**Fix:** 让 `skipped` 同时要求没有配置效果；有配置但没时序应当是一条明确的失败：

```ts
const hasEffects = (ctx?.effects?.length ?? 0) > 0;
const skipped = !hasTiming && !hasEffects;
const ok = rules.every((rule) => rule.status !== 'fail');
```

若希望有配置、无 timing 时判失败，则在 `hasTiming === false && hasEffects` 时把 R6/R7 的失败保留并令 `skipped=false`（或在 R1/R6 里加一条“已配置效果但页面没有时序”的违规）。同时建议把 `applyAnimationValidation` 的提前返回改成先处理 `!ok`、再处理 `skipped`，避免任何“skipped 且失败”的组合被静默吞掉。

### WR-04: 公共类型 `AnimationValidationRuleResult` 缺少运行时会返回的 `note` 字段

**File:** `src/core-interfaces.ts:2306-2319`、`types/index.d.ts:3125-3138`；运行时来源 `src/animations/validate.ts:96-104`、`:666-668`

**Severity:** WARNING

**Issue:** 内部 `AnimationValidationRuleResult` 声明了 `note?: string`（“不适用”的理由，R2 在缺 `<p:bldLst>` 时会填入一段说明），但两份公共镜像都没有这个字段。实际运行 `validateAnimationTiming()` 后，`r.rules.find(x => x.rule === 'R2').note` 是字符串；TypeScript 消费者通过公开的 `slide.validateAnimations()` 拿到报告后却无法读取它。`src/core-interfaces.ts` 的注释明确承诺这段类型是 `src/animations/validate.ts` 的“field-for-field mirror”，并说双写断言会在漂移时失败；但 `animation-templates.test.cjs` 只做名字级检查，真正做字段级检查的 `animation-phase05-audit.test.cjs` 又被整文件跳过（见 WR-08），所以漂移没有被守住。

**Fix:** 在两份公共镜像里补上同名字段，并把字段级双写检查移到一个 Phase 3 可执行的测试里：

```ts
/** “不适用”的理由文本（仅在 status === 'na' 时给出）。 */
note?: string;
```

### WR-05: 公共 `AnimationConfig.direction` 仍被声明为可用，但运行时对任何 direction 都抛错；文档还引用了不存在的 `assertDirection`

**File:** `src/core-interfaces.ts:2256-2257`、`types/index.d.ts:3075-3076`；拒绝点 `src/animations/engine.ts:1074-1080`

**Severity:** WARNING

**Issue:** D3-38 已经把方向折进实例键名并永久关闭 `direction` 入口，`validateAnimationConfig` 对任何非空 `config.direction` 都抛出 `DIRECTION_REJECTED`。但公共类型仍声明 `direction?: AnimationDirection`，文档还写着“取值域见 `AnimationDirection`，由注册表的 `assertDirection` 校验”——仓库里根本没有 `assertDirection` 这个函数（只有 `resolveEffect` 内的 `options.direction !== undefined` 拒绝分支）。TypeScript 用户按类型提示传入 `direction` 会在渲染时炸掉；`extensions.effectOptions.direction` 则被静默忽略（`tests/animation-extended.test.cjs:264-267`），与“顶层优先”的文档相反。同类残留还有 `ResolveResult.direction/degraded/degrade` 与 `EffectMapping.direction`，运行时 `resolveEffect` 从不设置它们。

**Fix:** 二选一，但不能维持现状：

- 若方向面确实退役：从 `AnimationConfig` 删除 `direction`（或标 `@deprecated` 并明确“运行时恒抛错”），删除 `assertDirection` 的引用，并清理 `ResolveResult`/`EffectMapping` 里从未赋值的 `direction/degraded/degrade`。
- 若为了兼容保留字段：在文档里写清“已退役，传任何值都会抛 `E-ANIM-104`”，并加一条类型层/运行时测试证明这一行为。

### WR-06: `path_right` 效果级 cTn 自带的 `accel`/`decel` 永远不会被显式 `easing: {accel:0, decel:0}` 清掉；`behaviorCtnStarts` 的注释前提与模板事实不符

**File:** `src/animations/engine.ts:445-450`（注释）、`:501-570`（落层逻辑）、`src/animations/path.ts:40`（唯一带效果级曲线的模板）

**Severity:** WARNING

**Issue:** `applyBehaviorAttributes` 的契约是“`accel`/`decel` 为 0 ⇒ 不写该属性并清掉模板自带的值”，且 `behaviorCtnStarts` 的注释断言“真实样本里 `accel`/`decel`/`autoRev` 100% 出现在 `<p:cBhvr>` 层，行为 par 层 0 次（103 条模板同结论）”。这两句话对 `path_right` 都不成立：`src/animations/path.ts:40` 把 `accel="50000" decel="50000"` 直接写在带 `presetID="63"` 的效果级 cTn 上。实际渲染 `path_right` + `easing: {accel: 0, decel: 0}`：

```
accel="50000" 出现 1 次，decel="50000" 出现 1 次；整段没有其它 accel/decel
```

显式清零只作用于 `<p:cBhvr>` 层（那里本来就没有这两个属性），效果级模板值原样留下。`tests/animation-extended.test.cjs:166-173` 只测了“不给 easing 时模板值仍在”和 `entrance_bounce` 的清零，没有覆盖 `path_right` 的“显式清零”，因此缺口没被发现。补充证据：`tests/fixtures/com/expected.json` 里 `path_right` 的 `accelerate/decelerate` 期望是 `0` 且 `accelerateMachineVerifiable: true`，暗示 PowerPoint 的 COM 读到的不是模板里的 50000（效果级属性可能被忽略），所以用户可见影响尚未证实；但引擎自己承诺的“显式 0 清掉模板值”确实没有兑现，且“效果级 0 次”的注释是错的。

**Fix:** 在 `hasCurve` 为真时，除了改写 `<p:cBhvr>` 层，还要对效果级 cTn（`effectCtnStart(segment)`）执行同样的 accel/decel 清写；或者把 `path_right` 的曲线从效果级迁到行为层的模板生成逻辑里，让常规路径即可清除。无论选哪种，都修正 445-450 的注释，并加一条回归测试：

```js
const pathCleared = build(base({ effect: 'path_right', easing: { accel: 0, decel: 0 } })).xml;
checkTrue('path_right 显式清零 ⇒ 整段不再有 accel/decel',
  pathCleared.indexOf('accel="') === -1 && pathCleared.indexOf('decel="') === -1);
```

### WR-07: `easing` 被写到 `<p:set>` 的可见性切换上（4 条 stretch 模板的 set 不是 `dur="1"`）

**File:** `src/animations/engine.ts:458-480`（只跳过 `dur="1"`）、`:536-557`（选中行为层的全部 cTn）；模板 `src/animations/entrance.ts:483`

**Severity:** WARNING

**Issue:** `behaviorCtnStarts` 用 `dur === "1"` 来识别 `<p:set>` 并跳过，理由是“切可见性的瞬时行为没有曲线可言”。但四条 `entrance_stretch_*` 模板的可见性 `<p:set>` 行为 cTn 写的是 `dur="__DUR_0__"`（语料里是 700，缩放后如 500），不是 1，因此不会被跳过。实际渲染 `entrance_stretch_top` + `easing: {accel: 25000}`：

```
整段 accel="25000" 出现 5 次；1 个 <p:set> 里也有：
<p:set><p:cBhvr ...><p:cTn id="6" dur="500" accel="25000" fill="hold">...style.visibility...
```

也就是说，用户只为运动段请求的缓动，被撒到了显示/隐藏的布尔写入上；`autoReverse` 同样会落到这个 set 上。该结果与代码注释自己声明的“不跳过就会把 accel 撒到可见性写入上”相冲突。实际视觉影响取决于 PowerPoint 如何处理带 `dur`/`accel` 的 `p:set`，但这不是用户请求的输出。

**Fix:** 不要用 `dur="1"` 判断 set，直接识别 `<p:cBhvr>` 所属的父元素是否为 `<p:set>`（或在 `behaviorCtnStarts` 里记录每个 `cBhvr` 前的最近标签，跳过 `p:set`），并补一条 stretch + easing 的回归断言：set 的 cTn 不得带 `accel/decel/autoRev`。若改模板更简单，可把四条 stretch 模板的 set 时长规范为 1ms，但这会改动语料字节，需要同步生成器与冻结哈希。

### WR-08: 校验器与 Phase 5 审计测试在断言前 `process.exit(0)`，`npm test` 的绿灯不覆盖本阶段新增的 `validate.ts`

**File:** `tests/animation-validation.test.cjs:4-10`、`tests/animation-phase05-audit.test.cjs:46-52`

**Severity:** WARNING

**Issue:** 两个套件在读取任何样本、执行任何断言之前就打印 SKIP 并 `process.exit(0)`（文件里明确写了 Phase 3/OQ-09 的口径）。后果不是“少跑一点”，而是：本阶段新增的 1125 行 `validate.ts` 在常规测试中**零覆盖**；R2/R4/skipped 的 fail-open 缺陷（WR-01/02/03）无法被现有测试发现。`animation-templates.test.cjs` 对公开类型只做名字级检查，真正做字段级双写的检查在 `animation-phase05-audit.test.cjs` 里，而后者同样被整段跳过——所以 WR-04 的 `note` 漂移也不会被拦住。`node tests/run-all.cjs animation` 报告 16 个文件 0 失败，容易被误读为这些代码已验证。

**Fix:** 不要把整个文件变成 `exit(0)`。保留一个 Phase 3 可执行的最小自检（不依赖 42 页 COM 语料）：

- 用内存字符串构造正常页/坏 XML，断言 7 条规则的状态与 `ok/skipped` 组合；
- 断言 `grpId` 重复、效果节点缺 `nodeType` 必须 `fail`（正好守住 WR-01/02）；
- 断言 `AnimationValidationRuleResult` 的字段集合与公共镜像逐字段一致（守住 WR-04）。

其余依赖 Phase 5 语料的断言可以用环境变量门控跳过（像 COM 套件那样），而不是让整个文件在 `npm test` 里变成空操作。

### WR-09: 退场隐藏时刻的测试把错误公式固化成期望（2999）

**File:** `tests/animation-engine.test.cjs:9,827,837`、`tests/animation-exit-visibility.test.cjs:12,18,217,228-240`

**Severity:** WARNING

**Issue:** `animation-engine.test.cjs:9` 的套件说明直接写“隐藏时刻 = max(0, delay + 链长 - 1)”；`:837` 断言 `delay=1000 / 链长=2000 -> 2999`；`animation-exit-visibility.test.cjs:12` 写“两个基准：delay=0 / duration=500 -> 499；delay=1000 / duration=2000 -> 2999”，`:217` 在循环里断言 `delay === duration - 1`，`:228-240` 再显式断言 2999。这些测试把 `<p:cond delay>` 的**相对值**当成了**绝对时刻**，与 CR-01 的错误实现互相印证。修复 CR-01 时如果只改代码，这些测试会变红；如果为了让测试变绿而保留 2999，就会把 bug 固化。

**Fix:** 与 CR-01 同一次提交修改：把期望改成与 `config.delay` 无关的 `chainLength - 1`（例如 500 链 -> 499，2000 链 -> 1999），并把 `hiddenSetDelay` 的语义注释成“相对效果起点的延时”；另加一条断言验证绝对时刻（效果 cTn 的 delay + 隐藏 set 的 delay）落在链长末尾。

### WR-10: `compare-wps-corpus.cjs` 在模块加载时无条件执行 `main()`，被 require 时会写文件并可能 `process.exit(1)`

**File:** `scripts/compare-wps-corpus.cjs:794`（以及 `:28` 的输出路径、`:732-750` 的写盘/退出逻辑）

**Severity:** WARNING

**Issue:** 脚本最后直接调用 `main();`，没有 `require.main === module` 守卫（其余生成/断言脚本都有）。任何工具或测试 `require()` 这个文件来复用其中的比较函数，都会立即运行完整的三方语料比较；非 `--check` 模式还会写 `specs/wps-office-animation/KEY-MAPPING.md`，失败时调用 `process.exit(1)` 直接杀死宿主进程。对脚本使用者来说这是隐式副作用，对测试进程来说是不可恢复的退出。

**Fix:** 改为标准的入口守卫，并把主函数导出：

```js
if (require.main === module) {
  main();
}
module.exports = { main };
```

同时确认 `main()` 内部没有在 require 阶段执行任何顶层 I/O。

### WR-11: `gen-animation-templates.cjs --check` 的“未写盘”判断依赖 2 秒 mtime 批次窗口，可能误报正确的工作区

**File:** `scripts/gen-animation-templates.cjs:48`（`GENERATED_BATCH_WINDOW_MS = 2000`）、`:1109-1143`（`assertNothingWritten`）

**Severity:** WARNING

**Issue:** `--check` 的写盘自证有三道检查，其中第 2、3 道不是“是否写盘”，而是 mtime 启发式：

- 第 2 道要求 5 个生成文件的 mtime 两两相差不超过 2 秒（`:1124-1133`）；
- 第 3 道要求每个生成文件不得比最新语料旧超过 2 秒（`:1135-1143`）。

一个内容完全正确的工作区，只要生成文件是分几次 checkout/解压/`touch` 得到的，或者语料目录在生成之后被复制过（mtime 比内容“新”），`--check` 就会失败；而失败信息统一写成 `--check modified <file>（--check 必须只读）`，把“生成物陈旧/批次不一致”误报成“闸门运行期间写了盘”，会误导排查。第 1 道 in-process 快照比较才是真正的“未写盘”证据，但它只比较 mtime+size，同尺寸且时间戳粒度不足的写入也可能漏掉。

**Fix:** 用内容哈希替代/补强 mtime：运行前后对 5 个生成文件和语料文件做 SHA-256 快照，按字节判断是否变化；批次一致性与新鲜度若仍要保留，改为基于文件内容里的生成批次标记或 git 提交，而不是 mtime，并给第 2/3 道单独的、不指向“modified”的错误文案。至少把第 2/3 道降级为警告，不要让它们阻止 `--check` 通过。

### WR-12: `duration` / `delay` / `repeatCount` 没有 32 位上界，能产出非法 `p:ST_TLTime` 字面量

**File:** `src/animations/engine.ts:1090-1112`（`duration`/`delay` 校验）、`:525`（`repeatCount * 1000`）、`:893-903`（`repeatCount` 校验）

**Severity:** WARNING

**Issue:** 校验只要求 `Number.isFinite` + `Number.isInteger` + 下界。`Number.isInteger(1e21)` 为真，`String(1e21)` 是 `"1e+21"`；`4294967296` 也通过，但超出 `xsd:unsignedInt` 的 4294967295。实际渲染：

```
duration=1e21        -> dur="1e+21"           （不是合法 unsignedInt 词法）
duration=4294967296  -> dur="4294967296"      （超出 unsignedInt 上界）
repeatCount=1e9      -> repeatCount="1000000000000"（1e12，超出上界）
```

`dur`/`delay`/`repeatCount` 都是 `p:ST_TLTime`（无符号 32 位毫秒/千分比）。这些值会生成 schema 非法的 `slideX.xml`，PowerPoint 打开时可能进入“修复”流程。用户传 1e21 当然是调用方错误，但库的职责是报错而不是把错误写进文件。

**Fix:** 在校验阶段统一加上上界与安全整数检查，并在回填处兜底格式化：

```ts
const MAX_TL_TIME = 4294967295; // xsd:unsignedInt
if (!Number.isSafeInteger(duration) || duration < 1 || duration > MAX_TL_TIME) {
  throw engineError(`duration 必须是 1 ~ ${MAX_TL_TIME} 的整数毫秒值，收到 ${describeValue(duration)}。`, api);
}
// delay 同理，下界为 0。
// repeatCount 乘以 1000 后也必须 <= MAX_TL_TIME：
if (!Number.isSafeInteger(repeatCount) || repeatCount < 1 || repeatCount * 1000 > MAX_TL_TIME) { ... }
```

回填时使用 `Math.trunc(value).toString()`，确保指数形式永远不会进入属性值。

### WR-13: 幽灵需求——为已关闭的参数面维护的幅度告警与 `params` 透传管线永远不会生效

**File:** `src/animations/engine.ts:938-965`（`AMPLITUDE_PARAM_KEYS` / `appendAmplitudeWarnings`）、`:998-1016`（调用与透传）、`:123`、`:711`、`:760`、`:1907`、`:2141`（`params` 结果字段）；`src/animations/registry.ts:345-360`、`:606-609`

**Severity:** WARNING
**Category:** necessity

**Issue:** D-12 要求“幅度参数不得静默丢弃，必须逐条告警”，但 D3-38 已经把 `params` 面永久关闭：

- 效果名入口：`registry.validateParams` 对任何非空键直接抛 `E-ANIM-105`（`registry.ts:345-360`），`resolveEffect` 只在 `validated` 非空时才写 `result.params`（`:606-609`），而该分支永远到不了；
- `presetKey` 入口：`validateAnimationConfig` 对任何非空 `config.params` 直接抛错（`engine.ts:1163-1177`）；
- 因此 `resolveEffectConfig` 的 `params` 恒为 `{}`（`:998`、`:1016`），`appendAmplitudeWarnings(resolved.params || {}, ...)` 的循环永远不执行，`PreparedEffect.params` / `AnimationBuildResult.params` 也恒为空对象。

这是一条**幽灵需求**（phantom requirement）：告警代码本身能运行，但它守护的“幅度参数被传入”状态在当前栈里被注册表与引擎两道校验证明不可能发生；`params` 结果字段也没有任何消费者（`gen-xml.ts` / `slide.ts` / 测试都不读它）。它增加了读者对“参数面还部分可用”的误解，也增加了维护成本。

**Fix:** 删除 `AMPLITUDE_PARAM_KEYS`、`appendAmplitudeWarnings`、`ResolvedEffect.params`、`PreparedEffect.params`、`AnimationBuildResult.params` 以及 `Object.assign(params, effect.params)` 的聚合；如果确实要为未来参数面预留，保留字段但在注释里明确“当前恒为空，D3-38 关闭”，并删掉永不触发的告警函数。移除属于范围决策，建议由人工确认后执行。

### Info

### IN-01: 注册表导出数量注释过期：写着 11 个，实际是 7 个

**File:** `src/animations/registry.ts:266-273`

**Severity:** INFO

**Issue:** 注释说“对外契约面仍是 6 个契约符号 + 5 个非契约兼容符号 = 11 个运行时导出（D-14）”。同一文件稍后又写“其余四个符号已在本阶段物理删除”（`:606-615`），`assert-registry-contract.cjs:59` 也把 `EXPECTED_RUNTIME_EXPORT_COUNT` 固定为 7（6 契约 + `escapeTemplateValue`），守卫实际输出 `exports=7`。两段注释互相矛盾，且与守卫不一致。

**Fix:** 把 266-273 的注释改成“6 个契约符号 + 1 个兼容符号（`escapeTemplateValue`）= 7 个运行时导出”，或删掉数字、只指向守卫常量，避免再次漂移。

### IN-02: `deriveFillForEffect` 的 `family` 参数从未被使用，`familyOfEffect` 只为它计算一次

**File:** `src/animations/engine.ts:301-312`、`:580-590`、`:1879-1880`

**Severity:** INFO

**Issue:** `deriveFillForEffect(family, explicit)` 的函数体只看 `explicit`，`family` 完全未参与；调用点 `:1879-1880` 为此先调用 `familyOfEffect(config, resolved.presetKeys[0], api)`，结果只用于这个被忽略的参数。`familyOfEffect` 本身没有校验副作用（预设键已经由注册表解析过），所以这次计算是纯死代码。

**Fix:** 若 D3-36 的“保留模板自带的 fill”是最终口径，删掉 `family` 参数与 `familyOfEffect` 调用；若原本打算按家族推导默认 fill，则把推导逻辑补进 `deriveFillForEffect` 并加测试，不要保留一个签名与实现不符的函数。

### IN-03: `easing` 不走 `pickExtension`，`extensions.easing` 被静默忽略，与其它扩展键的优先级规则不一致

**File:** `src/animations/engine.ts:889-926`（尤其 912-914）、`:801-814`（`pickExtension`）

**Severity:** INFO

**Issue:** `repeatCount` / `autoReverse` / `accelerate` / `decelerate` 都通过 `pickExtension(config, key)` 读取（顶层优先，其次 `config.extensions[key]`），唯独 `easing` 直接读 `config.easing`。因此 `{ extensions: { easing: { accel: 25000 } } }` 会被完全忽略，而 `{ extensions: { accelerate: 0.25 } }` 会生效。虽然 `AnimationConfig.easing` 的文档只写了顶层，但 `pickExtension` 的存在让调用方有理由期望一致的优先级；这种半套规则容易在 Phase 4 的 JSON 直传场景里踩坑。

**Fix:** 要么让 `easing` 也走 `pickExtension` 并补一条 `extensions.easing` 的测试，要么在 `AnimationConfig.easing` 的注释和扩展参数文档里明确“`easing` 只认顶层，`extensions.easing` 不支持”。

### IN-04: 两处同名 `EffectMapping` 形状不一致：公共镜像声明了运行时永远不填的字段，又漏了运行时实际有的字段

**File:** `src/core-interfaces.ts:2151-2209`、`types/index.d.ts:2970-3035`；运行时定义 `src/animations/registry.ts:122-165`

**Severity:** INFO

**Issue:** 运行时 `registry.ts` 的 `EffectMapping` 有条目级的 `presetClass` / `presetId` / `presetSubtype`，并在构建时填入；公共镜像没有这三个字段，却声明了运行时从不赋值的 `direction`、`degraded`、`degrade`（构建器只写 `directionEncoding: 'none'`、`match`、`defaultFill`、`defaultDuration`、`source`）。`ResolveResult` 同样声明了 `direction` / `degraded` / `degrade`，而 `resolveEffect` 只返回 `presetKeys` / `templates` / `warnings` /（永空的）`params`。两处同名类型各自演化，读者无法判断哪一个是权威。

**Fix:** 以运行时 `registry.ts` 为准同步两份镜像：补上 `presetClass` / `presetId` / `presetSubtype`，删除或标注“永不赋值”的 `direction` / `degraded` / `degrade`；如果这些类型并不属于公开 API，就把它们从 `core-interfaces.ts` / `types/index.d.ts` 移到内部模块，避免制造第二套契约。

---

_Reviewed: 2026-11-30T07:04:44Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
