---
phase: "3"
slug: "xml"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-17"
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Source: `03-RESEARCH.md` → `## Validation Architecture` (measured this session against the real repo).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — and none needed. The repo's tests are hand-rolled plain-Node scripts (`tests/*.test.cjs`: `node` + built-in `assert`, a `check(label, actual, expected)` helper, `process.exit(failures === 0 ? 0 : 1)`). Phase 3's engine test follows the **same idiom** as the five Phase-2 animation tests. |
| **Config file** | none — `tests/run-all.cjs` already exists and auto-discovers `tests/*.test.cjs`; the new engine test needs no registration |
| **Quick run command** | `node tests/run-all.cjs` |
| **Full suite command** | `yarn test` (→ `node tests/run-all.cjs`, which includes the legacy `tests/custom-id.test.cjs`) |
| **Estimated runtime** | ~15 seconds (each animation command < 5 s; the legacy suite additionally needs `npm run build` because it requires `dist/pptxgen.cjs.js`) |

**No build step for the engine tests.** Phase 3's artefacts are pure `src/animations/*.ts`, loaded in-process through `tests/load-animation-module.cjs` (`typescript`'s `ts.transpileModule` + `new Function('exports','require','module', js)`). No new dependency, no temp files, no `dist/` requirement.

**Environment facts (measured):** Node v24.22.1 · npm 11.19.1 · typescript ^5.9.3 · rollup ^2.57.0 · gulp 5.0.0 · jszip ^3.10.1 · **no XML parser** (only `htmlparser2` transitively via gulp — HTML-oriented, unsafe for this job) · **no test framework** · **no prettier binary and no `.prettierrc`**.

**Consequence for assertions:** without an XML parser, structural claims (nesting depth, container identity, attribute uniqueness) are asserted with string scans over the emitted XML — `output.split('<p:cTn ').length - 1`, `/<p:cTn id="(\d+)"/g` collect-all-unique, `output.indexOf(...)` ordering, and brace/parenthesis-free depth walks built on `<p:par>` / `<p:childTnLst>` markers. This is the same technique the Phase-2 template artifact assertions already use.

---

## Sampling Rate

- **After every task commit:** Run `node tests/run-all.cjs`
- **After every plan wave:** Run `yarn test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

**100 % sampling.** Every one of the 9 phase requirement IDs and all 5 success criteria get at least one deterministic assertion; there is no statistical surface to sample. The only sampled checks are the **human** ones (PowerPoint playback of nested `withEffect`/`afterEffect`, deferred to Phase 5 COM by D3-10).

**Sampling continuity rule:** no 3 consecutive tasks in the phase may lack an `<automated>` verify command. The Wave-0 engine test file is created first precisely so every subsequent task can run it.

---

## Per-Task Verification Map

> Task IDs are bound to the four plans' actual task numbers (`03-0N Task M`). `03-01 Task 1` (Wave 0) creates the engine test file; every later row runs it. Where an earlier draft of this map disagreed with a locked decision, the **locked decision wins** — the two corrections are called out inline (GEN-04 counter scope, TRG-02 first-`meantime` behaviour).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 03-01 Task 1 | 01 | 0 | Wave 0 — engine test harness (`brief`/`check`/`checkTrue`/`countMatches`/`attrsOf`/`ctnIds`/`parDepth`/`sliceBetween`/`makeSlide`, red-but-runnable) | — | N/A | infra | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-01 Task 3 | 01 | 0 | GEN-01 — `genXmlAnimation(elId, config)` returns a `<p:timing>` XML string; single object or array (`config` array ⇒ segments concatenated in array order); accepts `effect` name | T-03-01 | No prototype-key lookup (`__proto__`/`constructor`/`prototype`) reaches the registry; output is XML text with escaped attribute values | functional | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-01 Task 3 | 01 | 0 | GEN-02 — custom id → numeric `spid`; `spid === slide._slideObjects.indexOf(target) + 2`; unresolvable id throws naming the id | T-03-02 | Id is compared by exact match (no XML parsing, no `eval`); the scan matches only non-empty `options.id` (images always materialise `''`), while a requested `elId === ''` still throws | functional + error | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-02 Task 2 | 02 | 1 | GEN-04 — every `<p:cTn @id>` from one counter, unique within the returned tree; no residual `__ID__` token | T-03-03 | Counter is monotonic **within one call** (tmRoot=1, mainSeq=2, effects from 3) and does **not** continue across calls (D3-06); per-slide uniqueness is guaranteed by D3-08 (one engine call per slide) | invariant | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-02 Task 2 | 02 | 1 | GEN-05 — each effect's `grpId` unique in the returned tree; `<p:bldLst>` carries exactly one matching `<p:bldP>` per `grpId`, and `bldP@spid` equals the target spid | T-03-04 | One-to-one map between the `grpId` set and the `bldP` set asserted in both directions (no orphan `bldP`, no `grpId` without `bldP`) | invariant | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-03 Task 2 | 03 | 2 | TRG-01 — `trigger:'meantime'`/`'auto'` nest into the PREVIOUS effect's middle-level `<p:childTnLst>`; `'click'` is a top-level `<p:par>` | T-03-05 | Nesting asserted by container identity + depth, not by substring presence (a misplaced segment would otherwise pass) | structural | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-03 Task 2 | 03 | 2 | TRG-02 — the first effect on a page carrying `afterEffect` throws, explaining the missing trigger source (D3-12: a first `meantime` renders as click and must NOT throw) | T-03-06 | The error is thrown before any XML is emitted, so no partially-built string escapes | error | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-03 Task 2 | 03 | 2 | TRG-03 — `nodeType` on the inner `<p:cTn>` reflects the trigger (`clickEffect` / `withEffect` / `afterEffect`) | T-03-07 | `nodeType` is written only on the template node that carries `presetID=`, never on wrapper nodes | functional | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-01 Task 3 | 01 | 0 | TPL-06 — unknown effect name throws and lists ALL available names (registry message passes through unrewritten); `type` selects the `presetClass` family | T-03-08 | No catch-and-rewrite: the registry's own message (with the full 117-name list) reaches the caller; a family mismatch throws rather than silently downgrading | error | `node tests/animation-engine.test.cjs` + `node tests/animation-registry.test.cjs` | ✅ exists | ✅ green |
| 03-04 Task 1 | 04 | 3 | PRM-01 — `duration` / `delay` rendered into XML (`dur="600"`, innermost-par `<p:cond delay="300"/>`); unknown params keys rejected per the §6 inventory; missing `duration` throws quoting the template `defaultDuration` | T-03-09 | Numeric params finite and range-checked (`duration ≥ 1`, `delay ≥ 0`) before substitution; values escaped through `escapeTemplateValue()` | functional + error | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-02 Task 3 | 02 | 1 | D3-19 + D3-23 — a combo effect expands to two segments sharing **one** `grpId` and **one** `<p:bldP>` | T-03-10 | Shared `grpId` allocated once per **effect**, not per segment | functional | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-01 Task 3 | 01 | 0 | D3-22 — `slide.getAnimationWarnings()` returns the degraded-resolution warnings after a `genXmlAnimation` call | T-03-11 | Warnings read from the slide instance (no globals, no statics) — per-slide isolation | functional | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-04 Task 3 | 04 | 3 | Regression floor — Phase-2 corpus untouched (168 templates, 6 placeholders, generated assets in sync) | — | N/A | regression | `node tests/animation-templates.test.cjs` + `node scripts/gen-animation-templates.cjs --check` | ✅ exists | ✅ green |
| 03-04 Task 1 | 04 | 3 | Type gate — engine module + `Slide` method + params layer type-check | — | N/A | static | `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` | ✅ exists | ✅ green |
| 03-04 Task 2 | 04 | 3 | D3-13 — `fill` derived per §2.6 (`out`/`path` ⇒ hold, `in`/`attention` ⇒ remove), explicit config `fill` wins, and the template's own `fill` is overwritten by a targeted rewrite on the `presetID=` cTn (child `fill="hold"`, `nodePh`, `accel`, `decel` preserved) | T-03-19 | Targeted attribute rewrite only — no node rebuild, no attribute injection where the template has none | functional + edge | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |
| 03-04 Task 3 | 04 | 3 | D3-20 — effect name and presetKey are two entrances to the same behaviour: `genXmlAnimation(id,{effect:'fadeIn',duration:500})` and `genXmlAnimation(id,{presetKey:'entr:10:0',duration:500})` return byte-identical XML; unknown presetKey throws listing every available presetKey | T-03-20 | presetKey path reuses the same family/params validation as the effect path; no second mapping table | functional + error | `node tests/animation-engine.test.cjs` | ✅ exists | ✅ green |

---

## Wave 0 Requirements

- [x] `tests/animation-engine.test.cjs` — built by `03-01 Task 1` in the Phase-2 idiom (`brief` / `check` / `checkTrue` / `failures` accumulator / `process.exit`), loading the engine through `tests/load-animation-module.cjs`. Stubs for GEN-01…PRM-01 assert `false` so the file is red-but-runnable from the first commit.
- [x] The in-test XML helpers: `countMatches(xml, re)`, `attrsOf(xml, tagPattern)`, `ctnIds(xml)`, `parDepth(xml)`, `sliceBetween(xml, open, close)` — needed for every structural (TRG-01/TRG-03) and invariant (GEN-04/GEN-05) assertion. **No new dependency**: string scans only (no XML parser is installed).
- [x] `node scripts/paths.cjs` already exposes `SAMPLE_XML`; the engine test must **not** require `动画示例.xml` (untracked, may be absent) — degrade gracefully exactly as the Phase-2 tests do.
- [x] `npm run build` produces `dist/pptxgen.cjs.js`, otherwise `tests/run-all.cjs` warns and `tests/custom-id.test.cjs` fails — a Wave-0 environment check, not a new artifact.

*No framework install needed: `tests/run-all.cjs` already exists and auto-discovers `tests/*.test.cjs`.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `withEffect` / `afterEffect` actually plays "with previous" / "after previous" in PowerPoint | TRG-01, TRG-03 | The sample contains **no** with/after effect (82/82 `clickEffect`) and no COM harness exists in this repo; D3-10 defers animation semantics to Phase 5 | Open the generated deck in PowerPoint ≥ 2016, slideshow mode, and confirm the second effect starts without a click |
| `fill="remove"` (D3-13's `in ⇒ remove` derivation) behaves acceptably for entrance effects | PRM-01 / D3-13 | Requires opening the deck in PowerPoint; the sample's 52/52 entrance effects use `fill="hold"`, so the derivation is unverifiable locally | After playback, confirm the shape does not flicker or disappear at the end of its entrance |
| `<p:bldP>` on a non-text shape is accepted | GEN-05 | MS-OE376 says `bldP@spid` should reference a text-bearing `sp`; no local deck exercises the non-text case | Build a deck with an image + a chart animated, open in PowerPoint, confirm no repair prompt |
| The 87 derived templates play correctly | TPL-06 | Derived, not sampled; Phase-2 already flagged them COM-only | Reuse the Phase-5 COM harness manifest (`02-VALIDATION.md` → Manual-Only Verifications) |

*All non-manual Phase-3 behaviors have automated verification (see the map above).*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — all four plans' tasks carry automated commands, and every row above now names its owning `03-0X Task N`.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify — the phase is 100 % sampled; each of the 17 map rows names a one-shot automated command.
- [x] Wave 0 covers all MISSING references (`tests/animation-engine.test.cjs`) — the file was created by `03-01 Task 1` and now carries 247 assertions.
- [x] No watch-mode flags — no `--watch` anywhere; every test command is a one-shot process.
- [x] Feedback latency < 15s — measured `node tests/run-all.cjs`: 7 files / 0 failed.
- [x] `nyquist_compliant: true` set in frontmatter — line 7 of this file.

**Approval:** self-verified by orchestrator (`lead`) on 2026-11-17 — all six sign-off items verified against the delivered artifacts of plans 03-01 … 03-04, with `node tests/animation-engine.test.cjs` (247/247), `node tests/run-all.cjs` (7 files / 0 failed), `node scripts/gen-animation-templates.cjs --check` (exit 0) and `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` (exit 0) green at sign-off.

### Nyquist gap fill (2026-11-17)

A Nyquist audit of the shipped Phase-3 code against this map found four behaviours that the map
claimed but the suite did not actually pin, all inside `03-04 Task 2` (D3-13 / T-03-19):

1. `deriveFillForEffect` — the per-family derivation table and the explicit-override precedence.
2. `rewriteInnerFill` — no `fill=` attribute may be injected when the template carries none
   (the output must stay character-identical).
3. `rewriteInnerFill` — the rewrite must stop at the `presetID=` cTn's start tag: the child
   `<p:set>` cTn's own `fill="hold"` and the wrapper cTns (`id=3` / `id=4`) must survive untouched.
4. `rewriteInnerFill` — a fragment with no `presetID=` cTn must throw
   `ERROR: genXmlAnimation() error: 模板片段里找不到带 presetID 的行为节点，无法定位 fill。`
   rather than guess.

All four were filled in `tests/animation-engine.test.cjs` (222 → 247 assertions, commit `75d4726e`).
No implementation file was modified — the four behaviours already matched this map.

**Known deviation carried forward:** D3-13's fill derivation (`in`/`attention` ⇒ `remove`,
`out`/`path` ⇒ `hold`) is the opposite of what the sampled real-world decks use
(52/52 entrances use `fill="hold"`, 42 exits use `fill="remove"`). The derivation is implemented
as locked by D3-13 and is listed above under Manual-Only Verifications; Phase 5's COM measurement
must confirm it, and only the branches in `deriveFillForEffect` would change if it is inverted.

## Validation Audit 2026-11-17

| Metric | Count |
|---|---|
| Gaps found | 4 |
| Resolved | 4 |
| Escalated | 0 |
