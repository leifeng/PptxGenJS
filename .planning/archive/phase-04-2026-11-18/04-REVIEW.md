---
phase: 04-api
reviewed: 2026-11-18T11:38:29Z
depth: standard
files_reviewed: 13
files_reviewed_list:
  - src/animations/engine.ts
  - src/animations/index.ts
  - src/animations/registry.ts
  - src/animations/trigger.ts
  - src/core-interfaces.ts
  - src/gen-xml.ts
  - src/slide.ts
  - tests/animation-api.test.cjs
  - tests/animation-direction.test.cjs
  - tests/animation-engine.test.cjs
  - tests/animation-extended.test.cjs
  - tests/animation-templates.test.cjs
  - types/index.d.ts
findings:
  critical: 0
  warning: 4
  info: 4
  total: 8
  necessity: 1
status: issues_found
---

# Phase 04: Code Review Report

**Reviewed:** 2026-11-18T11:38:29Z
**Depth:** standard
**Files Reviewed:** 13
**Status:** issues_found

## Summary

Phase 04 turns the Phase-3 timing engine into a public API: it adds `slide.addAnimation(elId, config)` with call-time validation and deferred elId→spid resolution (`src/slide.ts:307-321`), demotes `genXmlAnimation` to "append to the collection + return the whole page" (`src/slide.ts:338-358`), injects a single `<p:timing>` at write time (`src/gen-xml.ts:1945-1964`, `:1971-1983`), wires `direction` / `repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `easing` / `extensions` into the OOXML behaviour tree (`src/animations/engine.ts:216`, `:505-600`, `:793-1000`, `:1138-1160`, `:1213-1233`), adds a direction-derivation layer on the registry (`src/animations/registry.ts:1430-1500`, `:1645-1718`), and mirrors the new types on both public surfaces. This review read all 13 in-scope files verbatim (diffs `312872ee..HEAD`, i.e. 26 commits through `d85a3ebb`) and then attacked the code empirically with scratch probes kept outside the repository (`E:/tmp/gsd-cr-04/probe1.cjs` … `probe4.cjs`), driving the real `Slide` / `makeXmlSlide()` / `prepareEffects()` paths in-process through `tests/load-animation-module.cjs`.

**Headline assessment: no blocker, but the deprecated and the new entry point do not share one collection contract.** Injection itself is sound: `buildSlideTimingXml()` returns `''` for an empty collection, `makeXmlSlide()` places `<p:timing>` after `<p:clrMapOvr>` and before `</p:sld>` (`src/gen-xml.ts:1972-1981`), write-time warnings are deduped (`src/gen-xml.ts:1957-1961`, verified idempotent across two consecutive `makeXmlSlide()` calls), and the elId→spid mapping stays consistent with `slideObjectToXml`'s `index + 2` numbering. The empirical checks also confirmed the extension wiring end to end: `repeatCount` lands on the effect-level `cTn`, `accel`/`decel`/`autoRev` land on each `<p:cBhvr>` `cTn`, and `direction` at the top level genuinely wins over `extensions.effectOptions.direction`.

The material problems are all in the seam between the two entry points plus two mis-diagnosing warnings. `genXmlAnimation()` pushes the **whole page's** warnings on every call with no dedupe, so the warning list grows quadratically while it only ever contains a handful of distinct messages (WR-01). Its overwrite rule is keyed on the call's `elId` only, so a config carrying its own `elId` (D-02) is re-appended on every repeat call — three identical calls yielded `["a","b","b","b"]` and four `<p:spTgt spid="3">` in the written timing (WR-02). It also validates the entire prospective collection against the **real** page, so a legitimately deferred `addAnimation('later', …)` makes an unrelated `genXmlAnimation('x', …)` throw about `later` (WR-03). And the motion-path rewrite silently turns an unparsed axis into `0` whenever the other axis happened to parse, which is exactly the "drop it silently" behaviour D-11/D-12 forbid (WR-04).

Method notes: `.planning/phases/04-api/04-01..04-04-PLAN.md` / `-SUMMARY.md` / `04-CONTEXT.md` / `04-VALIDATION.md` were read as intent evidence only, not reviewed as code. No `CLAUDE.md` and no `.claude/skills/` directory exist in the repo, so the agent-skills bootstrap step loaded nothing. `C:/Users/zcl/.claude/gsd-core/references/necessity-review.md` was read before classifying IN-04, so `necessity:` is emitted (1 finding). The existing suite was run unmodified and is green: `node tests/run-all.cjs` → `13 files / 0 failed`. No test-reliability defect was found — the five animation suites construct real `Slide` instances rather than mocks, so the gaps below are genuine coverage gaps, not tests asserting the buggy behaviour.

## Narrative Findings (AI reviewer)

Adversarial pass over the phase, in the order the brief asked for:

* **Two entry points, one collection.** The collection contract is stated in three places (`src/slide.ts:300-301` "按调用顺序累积", `:330-331` "同 elId 重复调用时**覆盖**旧条目", `04-02-SUMMARY.md:211` "同 elId 的重复调用**原位覆盖**"), and `addAnimation` honours the accumulate half while `genXmlAnimation` honours the overwrite half. The two halves collide exactly on D-02 (a config that brings its own `elId`): `splitAnimationEntries` (`src/slide.ts:438-447`) emits `{elId:'b'}` while `replaceAnimationEntries` (`:460-481`) only looks for the outer `elId` `'a'` — WR-02.
* **Warning accounting.** `addAnimation` defers warnings to write time and the write path dedupes; `genXmlAnimation` still pushes at call time, and because `buildPageAnimationTiming` renders the whole page per call, the n-th call re-pushes the previous n-1 calls' warnings — WR-01. The existing dedupe test (`tests/animation-api.test.cjs:621-642`) covers only the write path, so this asymmetry is invisible to the suite.
* **Deferred spid.** D-05/D-06 are correctly implemented on the new path: `addAnimation` validates against `stubSlideObjects` (`src/slide.ts:491-499`) and only shapes-validates the target id (`:405-412`), with the real lookup deferred to `preparePageEffects`'s per-entry `spidByElId` map (`src/animations/engine.ts:1721-1730`). The deprecated path keeps the old eager behaviour and thereby poisons the deferred one — WR-03.
* **Extension wiring.** Layer selection is explicit and single-layered (`BEHAVIOR_ATTR_TARGET` at `src/animations/engine.ts:216`, applied at `:559-567`); attribute insertion rewrites only start tags and replaces same-named attributes, so repeated rendering is byte-stable, and self-closing `<p:cTn …/>` tags get the attribute before the `/`. `accel: 0` deletes the attribute rather than writing `0`, which is what makes `easing: 'linear'` able to flatten a template's native curve (`:577-584`). `easing` only fills unspecified ends (`:968-977`), so `accelerate`/`easing` do not fight.
* **Direction resolution.** Precedence is top-level `config.direction` → `extensions.effectOptions.direction` → params-derived (`:821-840`, `:859-880`, `:1213-1221`), and "method B" swaps both `presetKeys[0]` and `templates[0]` or warns and renders the default preset — never silently (`:1219-1220`).
* **Motion path.** `rewriteMotionPath` is bounded to the `path=` attribute of the first `<p:animMotion …>` start tag and leaves `origin` / `pathEditMode` / `ptsTypes` untouched; `M 0 0 L dx dy` with ±0.25 matches the documented "25 % of the template amplitude" contract. Its value-shape handling is the weak spot (WR-04, IN-02).
* **Write-time injection.** One `<p:timing>` per slide, correct child-order slot, empty string when the collection is empty — and the golden-sample test (`tests/animation-api.test.cjs:386-470`) pins the no-animation output byte for byte, which is the strongest possible guard for SC5.
* **Public type parity.** `AnimationEntry`, `AnimationConfig` and the six new config fields are byte-identical on `src/core-interfaces.ts` and `types/index.d.ts` (asserted by `tests/animation-engine.test.cjs:1657-1680`). The `_`-prefixed collection/warning fields live only in `src/core-interfaces.ts`, which matches the existing convention for `_slideNum` / `_slideObjects` and is therefore correct, not drift.

## Critical Issues

None identified. Nothing reachable through the public API was found to produce malformed XML, a duplicate `cTn@id`, an unbalanced tag, an injected attribute value, data loss, or a crash the caller cannot see coming.

## Warnings

### WR-01: `genXmlAnimation` re-pushes the whole page's warnings on every call, with no dedupe

**File:** `src/slide.ts:354-356`

**Issue:** `buildPageAnimationTiming(this, prospective, 'genXmlAnimation')` renders **every** entry on the page, so `result.warnings` is the page's warning set, not the call's. The loop then pushes all of it into `this._animationWarnings` unconditionally. The write path got exactly this guard in commit `e503d096` (`src/gen-xml.ts:1957-1961`), but the call-time path did not. Probe `E:/tmp/gsd-cr-04/probe3.cjs` (Q1), three `genXmlAnimation` calls on three different targets with `{effect:'fxStretch', duration:500, params:{'--ppt-scale':'2'}}`:

```
after a: warnings=2, entries=1
after b: warnings=6, entries=2
after c: warnings=12, entries=3
unique warnings: 2 total: 12
```

`getAnimationWarnings()` therefore grows as O(calls²) while only ever containing 2 distinct strings, and the write-time dedupe cannot shrink it back (it only skips *adding*, it never removes — probe Q3: 4 entries stay 4). A caller that loops `genXmlAnimation` over a deck ends up with a warning list that is mostly noise.

**Fix:** apply the same `indexOf` guard the write path uses:

```ts
// src/slide.ts:354-356
for (const warning of result.warnings) {
  if (this._animationWarnings.indexOf(warning) === -1) {
    this._animationWarnings.push(warning);
  }
}
```

If the intent is "this call's warnings only", filter by the call's own elIds instead — but do not leave the unbounded push.

### WR-02: Repeated `genXmlAnimation` duplicates effects for configs that carry their own `elId` (D-02)

**File:** `src/slide.ts:460-481` (`replaceAnimationEntries`), reached from `src/slide.ts:340-341`

**Issue:** `replaceAnimationEntries(entries, elId, replacement)` drops existing entries only where `item.elId === elId` (the call's target) and then splices the replacement in at that position. But `splitAnimationEntries` (`src/slide.ts:438-447`) rewrites each config's target to that config's own `elId` when one is present (D-02: "配置数组里每条配置可以带自己的 elId"), so a replacement set can contain elIds that the removal pass never matches. The stale entries for those targets survive, and each repeat call appends another copy. Probe `E:/tmp/gsd-cr-04/probe1.cjs` (P2) and `probe3.cjs` (Q4), two slide objects `a`, `b` and the same argument list `[{fadeIn}, {fadeIn, elId:'b'}]` passed three times:

```
after call1 entries: ["a","b"]
after call2 entries: ["a","b","b"]
after call3 entries: ["a","b","b","b"]

write-time <p:spTgt> for spid 3: 4 occurrences
```

The written `<p:timing>` then fires four copies of the same animation at object `b` — the exact "把效果堆成多个" symptom that the overwrite rule (`04-02-SUMMARY.md:211`) was introduced to prevent, and it contradicts the method's own JSDoc at `src/slide.ts:330-331`.

**Fix:** key the removal on the replacement set, not just the call argument:

```ts
function replaceAnimationEntries(
  entries: AnimationEntry[],
  elId: string,
  replacement: AnimationEntry[]
): AnimationEntry[] {
  const targets = new Set<string>([elId]);
  for (const entry of replacement) targets.add(entry.elId);
  const next: AnimationEntry[] = [];
  let replaced = false;
  for (const item of entries) {
    if (targets.has(item.elId)) {
      if (!replaced) {
        for (const entry of replacement) next.push(entry);
        replaced = true;
      }
      continue;
    }
    next.push(item);
  }
  if (!replaced) for (const entry of replacement) next.push(entry);
  return next;
}
```

Keep the "same position" property, and add a regression to `tests/animation-api.test.cjs` that repeats a call whose configs carry their own `elId` and asserts `_animationEntries.length` stays constant.

### WR-03: `genXmlAnimation` validates the whole page against the real page, so a deferred `addAnimation` target breaks unrelated calls

**File:** `src/slide.ts:345-351` (host `this`), `src/slide.ts:351` (`buildPageAnimationTiming(this, prospective, …)`)

**Issue:** `addAnimation` validates through `stubSlideObjects` so that elId→spid resolution is deferred to write time (D-05 / `src/slide.ts:310-315`). `genXmlAnimation` instead passes the real slide (`this`) and the whole prospective collection, so *every* previously-collected entry must resolve against the page at that moment. The two policies are incompatible on one slide: a legitimately-deferred target turns every later call about a *different* element into an error. Probe `E:/tmp/gsd-cr-04/probe1.cjs` (P3), slide containing only `x`:

```
addAnimation(later) OK (deferred)
genXmlAnimation(x) THREW: ERROR: genXmlAnimation() error: 页面上找不到自定义 ID "later" 对应的对象。
```

The error is attributed to `"later"` while the caller asked about `x`, and it is raised from a call that has nothing to do with the deferred entry. The same whole-page baking happens again at `:351`, so this is two defects with one cause: the deprecated path insists on eager resolution for the entire page.

**Fix:** validate only the entry being added, against a stub host — the real page is checked at write time anyway:

```ts
// src/slide.ts:344-350
const pending: AnimationEntry = { elId, config: config as AnimationConfig };
this.validateAnimationEntries([pending], 'genXmlAnimation', true, {
  _slideObjects: stubSlideObjects([pending]),
});
```

and let `buildPageAnimationTiming(this, prospective, 'genXmlAnimation')` stay as the render step. If eager resolution of the *call's own* target must be preserved (that is the pre-Phase-4 behaviour), resolve only that one target eagerly: pass a host built from the real object for `elId` plus stubs for everything else, and validate only the call's entries. Either way, one entry's deferred state must not abort another entry's call.

### WR-04: `rewriteMotionPath` silently turns an unparsed axis into `0`

**File:** `src/animations/engine.ts:1146-1151` (called from `src/animations/engine.ts:1222-1230`)

**Issue:** `motionAxisValue()` only recognises `'0'`, `'0px'`, `var(--ppt-…)` and `calc(var(--ppt-…) * -1)`. When **both** axes are unrecognised the code returns early and warns (`:1226-1229`). When **one** axis parses, `:1151` substitutes `0` for the other and the function reports `changed: true`, so the `else if (hasMotionParams(...))` warning branch is skipped. A validated, documented parameter is then dropped without a word — the direct opposite of D-11/D-12 ("不得静默丢弃") that `appendAmplitudeWarnings` (`:1168-1177`) exists to enforce. Probe, `fxMotionPathLine` with `{'--ppt-motion-x':'var(--ppt-motion-distance)', '--ppt-motion-y':'50px'}`:

```
path="M 0 0 L 0.25 0"      ← y axis became 0
warnings: only the generic match=approx note, nothing about --ppt-motion-y
```

Note the asymmetry that makes this reachable in practice: `--ppt-motion-x` / `--ppt-motion-y` have no `min`/`max` rule in `D20_PARAMS_RULES` (`src/animations/registry.ts:1457-1462`) and `validateParamsCore` accepts bare numbers with `px`, so `'50px'` passes validation and then lands here.

**Fix:** warn on the unparsed axis instead of defaulting it, and thread the warning array through:

```ts
export function rewriteMotionPath(
  xmlSegment: string,
  params: Record<string, string> | undefined,
  warnings?: string[]
): { xml: string; changed: boolean } {
  // …
  const dxRaw = source['--ppt-motion-x'];
  const dyRaw = source['--ppt-motion-y'];
  const dx = motionAxisValue(dxRaw);
  const dy = motionAxisValue(dyRaw);
  const lost = [
    dxRaw !== undefined && dx === undefined ? '"--ppt-motion-x"' : '',
    dyRaw !== undefined && dy === undefined ? '"--ppt-motion-y"' : '',
  ].filter(Boolean);
  if (lost.length > 0 && warnings) {
    const note = `参数 ${lost.join(' / ')} 的取值形状无法换算成方向（只认 0、0px、var(--ppt-*)、calc(var(--ppt-*) * -1)），该轴已按 0 处理。`;
    if (warnings.indexOf(note) === -1) warnings.push(note);
  }
  // …
}
```

and pass `resolved.warnings` at `src/animations/engine.ts:1223`.

## Info

### IN-01: The two public entry points disagree on whether `fill` is validated

**File:** `src/slide.ts:313` (`checkFill = true` for `addAnimation`), `src/slide.ts:348` (`checkFill = false` for `genXmlAnimation`)

**Issue:** `assertAnimationFill` (`src/slide.ts:420-426`) rejects anything other than `hold` / `remove`, and `validateAnimationEntries` applies it only when `checkFill` is true. The engine itself does not validate `fill` (`deriveFillForEffect` falls back to the family default), so on the deprecated path an invalid value is silently ignored. Probe `probe1.cjs` (P4), same slide, same bogus config:

```
addAnimation(bogus fill): THREW: ERROR: addAnimation() error: fill 只接受 hold、remove，收到 bogus。
genXmlAnimation(bogus fill): accepted, len= 1477
```

Two public methods on one slide, one error contract, two behaviours — a caller migrating from `genXmlAnimation` to `addAnimation` gets a new exception with no deprecation hint saying so.

**Fix:** pass `true` at `src/slide.ts:348` as well (the comment at `:377` already describes `fill` as "写错会被静默忽略" precisely to justify rejecting it), or, if the legacy carve-out is deliberate, say so in the `@deprecated` block at `:333` and in `04-CONTEXT.md`.

### IN-02: The motion-path fallback warning misdiagnoses the failure

**File:** `src/animations/engine.ts:1226-1229`

**Issue:** The message says `无法落到 <p:animMotion> 的 path 属性（模板里找不到该节点）`. The node is always there — `fxMotionPathLine` maps to `path:52:0`, whose template contains exactly one `<p:animMotion … path="…">`, and `rewriteMotionPath` only returns `changed: false` when the *value shape* is unrecognised (`:1148-1150`) or the regex found nothing. Probe with `{'--ppt-motion-x':'100px'}` (a shape `validateParamsCore` accepts):

```
warnings[1] = 参数 "--ppt-motion-x" / "--ppt-motion-y" 无法落到 <p:animMotion> 的 path 属性（模板里找不到该节点），已按模板原样渲染。
path attr   = M -0.46736 0.92887  C -0.37517 0.88508 …
```

The node was found; the value was not understood. A user chasing "the template is missing a node" is sent to the wrong file, and D3-21's whole point is that a degraded render must be diagnosable.

**Fix:** split the two reasons — "该值形状无法换算成方向（只认 0、0px、var(--ppt-*)、calc(var(--ppt-*) * -1)）" when `motionAxisValue` returned `undefined` for a present key, and keep the "模板里找不到 `<p:animMotion>`" wording for the `rewritten === xmlSegment` case at `:1156-1158`. (This overlaps WR-04's fix; the two can be done together.)

### IN-03: Two engine comments still describe the Phase-3 placeholder behaviour

**File:** `src/animations/engine.ts:1184-1186`, `src/animations/engine.ts:1337`

**Issue:** The `resolveEffectConfig` docblock still says `config.extensions` 在本阶段只是**类型占位** —— 引擎**完全不读它**, and `validateAnimationConfig`'s step 4 still says `easing：只校验，不进 <p:timing>（D3-15）`. Phase 4 made both false: `extensions` is read by `resolveDirectionKey` (`:821-840`), `pickExtension` (`:859-880`) and `resolveExtendedBehavior` (`:946-1000`), and `easing` is translated into `accel`/`decel` through `EASING_CURVES` (`:197-203`) in `resolveExtendedBehavior` before being written by `applyBehaviorAttributes`. These comments are the first thing a maintainer reads when touching the config resolution, and they now point the opposite way.

**Fix:** rewrite `:1184-1186` to state the D-17 rule that actually holds ("未识别的扩展键忽略：不抛错、不记 warning；已知键由 `pickExtension` / `resolveExtendedBehavior` 读取") and `:1337` to `// 4. easing：只校验值域；映射到 accel/decel 由 resolveExtendedBehavior 负责（04-04）`.

### IN-04: Generality without instantiation — the `BEHAVIOR_ATTR_TARGET === 'effect'` branch cannot be reached

**File:** `src/animations/engine.ts:216` (constant), `src/animations/engine.ts:559-567` (branch)

**Category:** necessity

**Issue:** `BEHAVIOR_ATTR_TARGET` is declared as `export const … : 'behavior' | 'effect' = 'behavior'` and is never reassigned or injected — it is a module-level literal, not a config or a parameter. The `'effect'` alternative is therefore unreachable in this stack: the only non-declaration references are the comparison at `:559` and the assertion in `tests/animation-extended.test.cjs:86` (`check('落层开关默认行为层', engine.BEHAVIOR_ATTR_TARGET, 'behavior')`), which pins the value rather than exercising the other branch. That leaves `useBehaviorLayer === false` paths at `:560-567` as dead code, and it makes `fellBack` (`:561`) carry a redundant `useBehaviorLayer &&` conjunction. The documented justification is "留给调试/对照组" — a source edit, which `git` already provides.

**Fix:** either drop the constant and the `'effect'` branch (the layer choice is settled by the real samples: `autoRev` 22/22 on the `<p:cBhvr>` layer), or keep it and make the intent explicit in code — `const BEHAVIOR_ATTR_TARGET = 'behavior' as 'behavior' | 'effect'` with a comment that switching it requires editing this line and re-running `tests/animation-extended.test.cjs`. Leave it out of the default fix scope either way; removal is a scope decision.

---

_Reviewed: 2026-11-18T11:38:29Z_
_Reviewer: DeepSeek Harness (gsd-code-reviewer)_
_Depth: standard_
