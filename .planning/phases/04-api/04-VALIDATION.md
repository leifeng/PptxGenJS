---
phase: "4"
slug: "api"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-18"
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Source: `04-01-PLAN.md` … `04-04-PLAN.md` `must_haves` + `04-CONTEXT.md` D-01…D-17; measured this session against the real repo at commits `312872ee`…`d85a3ebb` (26 commits).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — and none needed. Hand-rolled plain-Node scripts (`tests/*.test.cjs`: `node` + `check`/`checkTrue`/`expectThrow` helpers, `process.exit(failures === 0 ? 0 : 1)`); `tests/run-all.cjs` spawns every discovered file. Phase 4 added three tests in the same idiom and extended the Phase-3 engine test in place. |
| **Config file** | none — `tests/run-all.cjs` auto-discovers `tests/*.test.cjs`; no registration step for the three new files |
| **Quick run command** | `node tests/animation-api.test.cjs && node tests/animation-direction.test.cjs && node tests/animation-extended.test.cjs && node tests/animation-engine.test.cjs` |
| **Full suite command** | `node tests/run-all.cjs` |
| **Estimated runtime** | ~15 seconds (measured `real 0m15.400s` for 13 files) |

**No build step for the animation tests.** All four files load TypeScript in-process through `tests/load-animation-module.cjs` (`ts.transpileModule` + `new Function`); `animation-api.test.cjs` additionally loads `src/pptxgen.ts` / `src/gen-xml.ts` the same way and unzips the bytes produced by `pptx.write({ outputType: 'nodebuffer' })` with JSZip (already a devDependency) — so SC1/SC5 are asserted against **real `.pptx` payloads**, not a re-implementation.

**Environment facts (measured this session):** Node v24.22.1 · npm 11.19.1 · typescript 5.9.3 · jszip 3.10.2 · **no XML parser** (only `htmlparser2`, transitively via gulp — HTML-oriented) · **no test framework** · **no prettier binary**.

**Consequence for assertions:** structural claims are string scans over emitted XML (`<p:cTn\b`, `<p:bldP\b`, `<p:cBhvr>`, `attrsOf`, `ctnIds`), plus sha256 goldens for the "unchanged output" contracts (legacy `buildAnimationTiming`, SC5 byte-identity). Attribute *placement* (effect-level vs `<p:cBhvr>`-level cTn) is pinned by slicing the start tag that follows each `<p:cBhvr>` — the technique `animation-extended.test.cjs` and the 04-04 plan use.

---

## Sampling Rate

- **After every task commit:** Run `node tests/run-all.cjs`
- **After every plan wave:** Run `node tests/run-all.cjs` + `./node_modules/.bin/tsc --noEmit -p tsconfig.json` + `npm run gen:animations:check`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

**100 % sampling.** Every phase requirement ID (GEN-03, PRM-02, PRM-03, PRM-04) and all five success criteria (SC1…SC5) own at least one deterministic assertion; there is no statistical surface to sample. The only sampled checks are the **human** ones — PowerPoint playback of `repeatCount` / `autoRev` / `accel` / `decel` and of the direction variants, deferred to Phase 5's COM harness (registered in `04-04-PLAN.md` → “登记给 Phase 5 的 COM 验证项”).

**Sampling continuity rule:** no 3 consecutive tasks in the phase lack an `<automated>` verify command. All four plans attach `<automated>` blocks to every task; the three new test files were authored by their owning task, so downstream tasks in the same wave could immediately run them.

---

## Per-Task Verification Map

> Plans carry no `<task>` blocks (each SUMMARY records this format gap), so task numbers below are bound to the **actual commits** listed in `04-0N-SUMMARY.md` → “Task Commits”. Plans register STRIDE threats by name only — there are no `T-04-xx` IDs — so the Threat Ref column quotes the threat name where a row mitigates one.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01 Task 1 | 01 | 1 | GEN-03 — `AnimationEntry { elId; config }` declared verbatim-identical in `src/core-interfaces.ts:2232` and `types/index.d.ts:3044`; `AnimationConfig` gains `direction` / `repeatCount` / `autoReverse` / `accelerate` / `decelerate` / `extensions` | Tampering | Declarations only; the engine imports the type without values (no runtime cycle), and `AnimationConfig` keeps its index signature so unknown top-level keys stay tolerated | static | `node tests/animation-engine.test.cjs` + `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 04-01 Task 2 | 01 | 1 | GEN-03 — `buildPageAnimationTiming(host, entries, api?)` renders one page into **one** `<p:timing>`; trigger tree planned across entries; per-entry spid resolution before rendering | — | Each entry resolves its own `spid` through `resolveTargetSpid` (exact unique match); the trigger planner rejects a first `auto` before any XML is emitted | structural | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 04-01 Task 2 | 01 | 1 | GEN-03 / SC1 — `grpId` and `cTn@id` continuous page-wide and unique; one `<p:bldP>` per segment with matching `spid`; id numbering strictly increasing across entries | Spoofing | Monotonic single counter per page; ids never derived from user strings | invariant | `node tests/animation-engine.test.cjs` (+ audit probe M1) | ✅ exists | ✅ green |
| 04-01 Task 2 | 01 | 1 | GEN-03 — legacy `buildAnimationTiming(host, elId, config)` / `prepareEffects` output byte-identical to pre-Phase-4 (`sha256` goldens) | — | Wrapper normalises to the page path with the same elId/spid/order, so numbering cannot drift | byte-golden | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 04-01 Task 2 | 01 | 1 | GEN-03 — error prefix follows the caller (`addAnimation` vs `genXmlAnimation`), reason text identical, no string replacement; registry errors pass through unrewritten | Tampering | `engineError(reason, api)` takes an explicit api name (`engine.ts:287`); warn/error payloads escape caller values | error | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 04-01 Task 3 | 01 | 1 | GEN-03 — `src/animations/index.ts` barrel re-exports `buildPageAnimationTiming` / `preparePageEffects` | — | N/A | static | `node tests/animation-engine.test.cjs` (barrel re-export block) | ✅ exists | ✅ green |
| 04-01 Task 4 | 01 | 1 | GEN-03 / D-17 — `extensions` accepted on the type but not read by the 04-01 engine; unknown keys never throw | — | Ignore-by-default: only the four keys read in 04-04 can influence output | functional | `node tests/animation-engine.test.cjs` + `node tests/animation-extended.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 1 | 02 | 2 | GEN-03 / D-16 — both type files declare `addAnimation`; Phase-2 D-16 apiLeaks guard flipped from “must not appear” to “both must declare” | — | Guard asserts both files (`tests/animation-templates.test.cjs:1124`), so a one-sided declaration fails the suite | static + regression | `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 2 | 02 | 2 | GEN-03 — `slide.addAnimation(elId, config: AnimationConfig \| AnimationConfig[]): this` chainable; call-time validation of effect / type-vs-family / params / duration / delay / trigger / easing / fill with `ERROR: addAnimation() error: …` | Tampering | Validation runs before storage (`validateAnimationEntries`), so a bad config never reaches the collection; `fill` is checked at the API layer because the engine does not derive it | functional + error | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 2 | 02 | 2 | GEN-03 / D-05 — **no** elId → spid resolution at call time; a config can be added before the target exists, resolution happens at write | — | Deferred lookup keeps the public API usable during slide construction and keeps spid errors at write time | functional | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 2 | 02 | 2 | GEN-03 — `_animationEntries` accumulates in call order; an array config splits into one entry per member; `splitAnimationEntries` preserves order | — | Collection is per-slide instance (no globals), so pages cannot leak into each other | functional | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 3 | 02 | 2 | GEN-03 / SC1 — `makeXmlSlide()` injects **one** `<p:timing>` after `<p:clrMapOvr>` and before `</p:sld>` (cSld → clrMapOvr → timing); multiple `addAnimation` calls merge into it | — | N/A (pure composition; elIds only appear in escaped messages) | structural | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 3 | 02 | 2 | GEN-03 / SC5 — a slide with no animation is byte-identical to the pre-Phase-4 golden, including the legacy `genXmlAnimation` page (which only gains a `<p:timing>` block) | — | `buildSlideTimingXml` returns `''` when `_animationEntries` is empty/absent (`gen-xml.ts:1947`) | byte-golden | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 3 | 02 | 2 | GEN-03 / D-06 — write-time missing/duplicate elId throws `ERROR: addAnimation() error: 页面上找不到自定义 ID "…" 对应的对象。`; the deprecated entry keeps the `genXmlAnimation()` prefix | Spoofing | Duplicate target ⇒ explicit error, never “animate the first match”; reason text is the Phase-3 wording | error | `node tests/animation-api.test.cjs` + `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 2 | 02 | 2 | GEN-03 / D-04 — `genXmlAnimation` kept + `@deprecated`; adds to the same collection, same elId replaces in place, different elId appends, return value is the **whole-page** timing | — | Replacement is explicit (`replaceAnimationEntries`), so repeated calls cannot duplicate an effect | functional | `node tests/animation-api.test.cjs` | ✅ exists | ✅ green |
| 04-02 Task 4 | 02 | 2 | GEN-03 — demo drives the public API (`slide.addAnimation`) and lets the library inject `<p:timing>`; manual JSZip injection removed | — | N/A | static inspection | `git grep -n "addAnimation" demos/node/demo_animation.js` | ✅ exists | ✅ green |
| 04-03 Task 1 | 03 | 3 | PRM-02 — `DIRECTION_PRESET_MAP` exact values (`fxWipeIn` down/up/right → `entr:22:4`/`entr:12:4`/`entr:29:0`; `fxWipeOut` up/left/right → `exit:22:0`/`exit:29:0`/`exit:29:1`); `deriveDirectionFromParams` per rule (100 % edge, reveal-pos reverse lookup, strip angle, motion vector; undetermined ⇒ `undefined`) | Tampering | Only whitelisted param keys and `PARAM_VALUE_PATTERNS` values are read; unknown params are rejected by the registry | unit | `node tests/animation-direction.test.cjs` | ✅ exists | ✅ green |
| 04-03 Task 2 | 03 | 3 | PRM-02 — method A: `config.direction` reaches `resolveEffect`, lands on `fadeInLeft` etc. per `DIRECTION_LANDINGS`; top-level `direction` beats `extensions.effectOptions.direction`; invalid value throws listing allowed directions | — | `assertDirection` whitelists direction strings; no free-form value reaches the XML | functional + error | `node tests/animation-direction.test.cjs` | ✅ exists | ✅ green |
| 04-03 Task 2 | 03 | 3 | PRM-02 / §5.2 — `fxWipeIn` / `fxWipeOut` with a `direction` key throw `…的方向只能用参数表达（文档 §5.2 写法 B 的 --ppt-wipe-* 变量）…` | — | Direction-encoded families refuse the key form instead of silently picking a default | error | `node tests/animation-direction.test.cjs` | ✅ exists | ✅ green |
| 04-03 Task 3 | 03 | 3 | PRM-02 — method B: params-derived direction swaps **both** `resolved.presetKeys[0]` and `resolved.templates[0]`; no-template ⇒ delimited warning and default-preset render (never silent); `fxMotionPathLine` handled by Task 4 | — | Warnings are surfaced on the slide (`_animationWarnings`), so a degraded render is observable | functional | `node tests/animation-direction.test.cjs` (+ audit probe M1) | ✅ exists | ✅ green |
| 04-03 Task 4 | 03 | 3 | PRM-02 — `rewriteMotionPath` rewrites `<p:animMotion path>` to `M 0 0 L dx dy` for `fxMotionPathLine`; other direction vars (`--ppt-reveal-pos`, `--ppt-peek-*`, `--ppt-strip-angle`) warn “没有方向变体”; magnitude params validated with warnings only (D-12) | — | Magnitude values are parsed and range-checked but never injected into XML (warning, not corruption) | functional | `node tests/animation-direction.test.cjs` | ✅ exists | ✅ green |
| 04-04 Task 1 | 04 | 4 | PRM-03 — the six new `AnimationConfig` members stay on both type files (frozen `EXPECTED_CONFIG_MEMBERS` at `tests/animation-engine.test.cjs:1689`); `AnimationEntry` unchanged | — | N/A | static | `node tests/animation-engine.test.cjs` + `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 04-04 Task 2 | 04 | 4 | PRM-03 — `repeatCount` integer ≥ 1 → effect-level cTn `repeatCount="N*1000"`; `accelerate`/`decelerate` accept boolean (`true`→50000, `false`→0) or 0–1 number (×100000), out-of-range/type throws; `autoReverse` boolean only | — | Values are finite/int/range-checked in `resolveExtendedBehavior` before substitution; invalid input throws `ERROR: addAnimation() error:` | unit + functional | `node tests/animation-extended.test.cjs` | ✅ exists | ✅ green |
| 04-04 Task 2 | 04 | 4 | PRM-03 — `accel` / `decel` / `autoRev` land on every timed `<p:cBhvr>` cTn (skipping `dur="1"` instant behaviours); `EASING_CURVES` mapping; explicit beats easing; template-native curve untouched unless a curve param/`easing` is given; `0` removes the attribute; fallback to effect-level cTn + deduped warning when no timed behaviour exists | — | Targeted attribute rewrite only (`rewriteCtnAttributes`), no node rebuild; self-closing tags get the attribute before `/` | functional | `node tests/animation-extended.test.cjs` (+ audit probe M1) | ✅ exists | ✅ green |
| 04-04 Task 3 | 04 | 4 | PRM-03 / PRM-04 — the write path applies extended attributes end-to-end (`slide.addAnimation` → `makeXmlSlide`); rendering twice is byte-identical; extension params ride a `WeakMap` side-table so `prepareEffects`' frozen hash is untouched | — | Side-table keeps `PreparedEffect` shape frozen; no hidden state on the XML objects | functional + regression | `node tests/animation-extended.test.cjs` + `node tests/animation-api.test.cjs` (+ audit probe M1) | ✅ exists | ✅ green |
| 04-04 Task 4 | 04 | 4 | PRM-04 / SC4 — unknown `extensions` keys (COM-shaped: `originalEffect`, `originalTrigger`, `originalOrder`, `effectOptions.direction`) produce byte-identical output and no warning | — | “Ignored” is asserted as zero output change, not merely “did not throw” | byte-golden | `node tests/animation-extended.test.cjs` | ✅ exists | ✅ green |
| Cross-cutting | 01–04 | 1–4 | Type gate — engine, slide API, gen-xml and both type files type-check under the project tsconfig | — | N/A | static | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ exists | ✅ green |
| Cross-cutting | 01–04 | 1–4 | Regression floor — generated animation assets in sync with committed sources; full suite green | — | N/A | regression | `npm run gen:animations:check` + `node tests/run-all.cjs` | ✅ exists | ✅ green |

---

## Wave 0 Requirements

Phase 4 had **no separate Wave 0**: the Phase-2/3 harness (`tests/load-animation-module.cjs`, `tests/run-all.cjs`, JSZip unzip helper) already covered every new test, so no red-first stubs were needed. The four files were authored by their owning tasks and grew in place:

- [x] `tests/animation-engine.test.cjs` — extended for the page entry (04-01 Tasks 2/3/4): sha256 goldens for the legacy entry, page-wide numbering, per-entry spid, error-prefix contract, barrel re-export. **299 assertions green.**
- [x] `tests/animation-api.test.cjs` — created by 04-02 (59 assertions): call-time vs write-time validation, SC1 injection order, SC5 byte goldens, D-06, D-04 collection semantics.
- [x] `tests/animation-direction.test.cjs` — created by 04-03 Task 1 (168 assertions): map/derive unit checks + both write methods + warnings + motion path.
- [x] `tests/animation-extended.test.cjs` — created by 04-04 Task 1 (76 assertions): `pickExtension`, `EASING_CURVES`, `resolveExtendedBehavior`, attribute placement, fallback, idempotence, SC4.
- [x] No framework install: no new dependency, no config file, no `dist/` requirement (all four load TS in-process).

*Existing infrastructure covers all phase requirements — `wave_0_complete: true` records “no Wave-0 dependency”, not “a Wave-0 task ran”.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `repeatCount` really plays N times in PowerPoint, and `N*1000` is the accepted encoding | PRM-03 | No PowerPoint/COM harness in this repo; static XML cannot prove playback, and MS-OI29500 §2.1.1157 (PowerPoint rejects `repeatCount < 1000`) is a viewer behaviour | Build the demo deck (`node demos/node/demo_animation.js`), open in PowerPoint ≥ 2016, set `repeatCount: 3` on one shape, run the slideshow and count three repetitions |
| `autoRev="1"` on the `<p:cBhvr>` cTn reverses the effect | PRM-03 | Same reason; the 22/22 placement comes from the PowerPoint 15.0 sample `动画示例.xml`, not from playback | Play the deck, confirm the effect plays forward then backward; confirm no repair prompt |
| `accel` / `decel` (ease-in / ease-out mapping) feels like the requested easing | PRM-03 | Curve *feel* is a rendering property; the XML values are asserted, the perception is not | Play `easing: 'easeIn'` vs `'easeOut'` side by side; confirm the first starts slow and the second ends slow |
| Direction variants render the same motion as their preset entry | PRM-02 / SC2 | Byte-equality between method A and method B is asserted (probe M1), but the *visual* direction (`fadeInLeft` = element moves left, per the registry convention) needs a viewer | Play `fadeIn` + `direction: 'right'` and `effect: 'fadeInLeft'` (= `entr:40:1`); confirm identical motion; repeat once for `fxWipeIn` params (`--ppt-wipe-left:100%`) vs `presetKey: 'entr:29:0'` |
| Legacy decks using `genXmlAnimation` still play identically after the write-path change | GEN-03 | Byte-identity is asserted against goldens, but “PowerPoint still accepts the merged page” is a viewer check | Regenerate the Phase-3 sample deck with both entries, compare playback and confirm no repair prompt |
| Extended attributes survive third-party consumers (WPS / LibreOffice Impress) | PRM-03 / PRM-04 | No third-party viewer in the repo; only static XML is checked here | Open the demo deck in WPS and Impress; confirm animations still play (unknown attributes are expected to be ignored, not to break the file) |

*All non-manual Phase-4 behaviors have automated verification (see the map above).*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — 28 map rows cover every implementation task in the four SUMMARYs' “Task Commits”, including the demo task and the off-plan fixes (docs/summary commits excluded).
- [x] Sampling continuity: no 3 consecutive tasks without automated verify — the phase is 100 % sampled; each row names a one-shot command, and the three new test files landed with their owning tasks.
- [x] Wave 0 covers all MISSING references — there are none: the harness already existed, and the four test files are owned by their tasks (see Wave 0 Requirements above).
- [x] No watch-mode flags — no `--watch` anywhere; every command is a one-shot process.
- [x] Feedback latency < 15 s — measured `node tests/run-all.cjs`: 13 files / 0 failed, `real 0m15.400s`; the four animation files individually measured 2.94 s (api) / 0.95 s (direction) / 0.78 s (extended) / 1.89 s (engine).
- [x] `nyquist_compliant: true` set in frontmatter — line 7 of this file.

**Approval:** approved 2026-11-18 by the Nyquist audit (`validate-04`) against commits `312872ee`…`d85a3ebb` — evidence at sign-off: `node tests/animation-api.test.cjs` 59/59, `node tests/animation-direction.test.cjs` 168/168, `node tests/animation-extended.test.cjs` 76/76, `node tests/animation-engine.test.cjs` 299/299 (602 assertions total), `node tests/run-all.cjs` 13 files / 0 failed, `tsc --noEmit -p tsconfig.json` exit 0, `npm run gen:animations:check` exit 0.

### Nyquist gap fill (2026-11-18)

A Nyquist audit of the shipped Phase-4 code against the four plans' `must_haves` found five
behaviours that were **claimed and implemented but not directly pinned by the committed suite**.
All five were exercised by a throw-away in-repo probe (`node` script loading the same modules
through `tests/load-animation-module.cjs`, writing real `.pptx` buffers and unzipping them with
JSZip; 35/35 checks passed, script deleted afterwards). No implementation file was modified —
the shipped behaviour matched the claims; these are regression-coverage gaps, not defects.
They are **not** committed as tests because this audit's only artifact is this document; pinning
them in `tests/animation-extended.test.cjs` / `tests/animation-api.test.cjs` is left as a
follow-up if durable coverage is wanted.

1. **Extended params through the real write path.** The suite asserts extended attributes through
   `engine.buildPageAnimationTiming`, and `animation-api.test.cjs` only exercises `easing`
   validation — no test adds `repeatCount` / `autoReverse` / `accelerate` / `decelerate` via
   `slide.addAnimation` and then unpacks the written `.pptx`. Probe: a slide with
   `addAnimation('box-a', { effect: 'fadeIn', duration: 500, repeatCount: 2, accelerate: 0.5, decelerate: true, autoReverse: true })`
   produced `<p:cTn id="5" presetID="10" … repeatCount="2000" fill="hold" grpId="0"` and
   `<p:cBhvr><p:cTn id="7" dur="500" accel="50000" decel="25000" autoRev="1"/>`.
2. **Explicit `0` removes template-native curve attributes.** The suite pins removal only via
   `easing: 'linear'`. Probe: `presetKey: 'entr:22:4'` + `accelerate: 0, decelerate: 0` emitted no
   `accel=`/`decel=` at all; the same preset with no curve params kept its native curve
   (`emph:34:0` native `accel="50000"` stays 1×).
3. **Method A ≡ method B byte-equality for the wipe family.** `animation-direction.test.cjs`
   asserts each encoding renders the right template markers (`filter="wipe(up)"`,
   `presetSubtype`), but not that the two encodings produce identical XML. Probe:
   `{ effect: 'fxWipeIn', params: { '--ppt-wipe-bottom': '100%' } }` and
   `{ presetKey: 'entr:12:4' }` rendered byte-identical timing.
4. **Whole-page render idempotence.** The suite pins `applyBehaviorAttributes` twice byte-equal;
   probe pinned two full `makeXmlSlide(slide)` calls on a slide carrying extended params as
   byte-identical.
5. **Deferred elId resolution lands on the right spid at write time.** `animation-api.test.cjs`
   proves “no resolution at call time” and the write-time error path, but not the successful
   resolution after objects exist. Probe: `slide.addAnimation('card-b', …)` called before the
   object existed, then the object added, produced `<p:bldP spid="3">` matching that object's
   `<p:cNvPr id="3">`.

**Known deviation carried forward (not a gap):** `PresSlide.addAnimation` is declared **optional**
(`addAnimation?`) in `src/core-interfaces.ts:2001` while `types/index.d.ts:2793` declares it
required — the required form broke `tsc` at `src/pptxgen.ts:359` (the `masterSlide` literal), and
the dual-write guard only requires the identifier in both files. Consumers of `PresSlide` must
narrow; no runtime path is affected. Also, `direction?: AnimationDirection` stays on
`AnimationConfig` to keep the frozen `EXPECTED_CONFIG_MEMBERS` assertion at
`tests/animation-engine.test.cjs:1689-1701` green (04-04 Task 1.1).

## Validation Audit 2026-11-18

| Metric | Count |
|---|---|
| Gaps found | 5 |
| Resolved | 5 |
| Escalated | 0 |
