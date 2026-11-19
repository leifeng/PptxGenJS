---
phase: "5"
slug: "powerpoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-19"
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded by `/gsd-plan-phase` from `05-RESEARCH.md` § Validation Architecture (layers L0–L6).
> **Task IDs reconciled on 2026-11-19** against the six final plan files (05-01 … 05-06 — 3 tasks each = 18 real tasks); waves follow each plan frontmatter (05-01 wave 0 · 05-02 wave 1 · 05-03 wave 2 · 05-04 wave 2 · 05-05 wave 3 · 05-06 wave 4).
> The executor re-checks the remaining Wave 0 items during execution (see Wave 0 Requirements).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | plain Node.js `assert` inside `tests/*.test.cjs` (repo convention — no test framework, zero runtime deps) |
| **Config file** | none — Wave 0 installs no framework |
| **Quick run command** | `node tests/animation-validation.test.cjs` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~21 seconds — measured baseline `node tests/run-all.cjs` → *13 files / 0 failed*, 21 s wall. The COM subset adds up to 120 s (fixture) / 600 s (122-page demo) when PowerPoint is present, and skips with exit 0 when it is not. |

---

## Sampling Rate

- **After every task commit:** Run that task own `<automated>` command from the Per-Task Verification Map (fallback: `node tests/run-all.cjs`)
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 21 seconds (quick run: ~2 s)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 0 | VLD-01 | T-5-01 | Registry gains a read-only query (`getEffectByPreset`) used by R6; the template-generation path is untouched | unit | `node tests/animation-registry.test.cjs` | ✅ | ⬜ pending |
| 05-01-02 | 01 | 0 | VLD-01 | T-5-02 | Validator core is a pure function over XML: malformed/truncated input yields `status:'fail'` with a violation entry, never an exception; rules 2/6/7 report `na` when the corpus has no `<p:bldLst>` | unit | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ⬜ pending |
| 05-01-03 | 01 | 0 | VLD-01 | T-5-02 | Rule harness: one injected violation per rule R1–R7 flips exactly that rule to `fail`; every other rule stays `pass`/`na` | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-02-01 | 02 | 1 | VLD-01 | T-5-03 | Public API surface dual-written byte-for-byte to `src/core-interfaces.ts` + `types/index.d.ts`; the pre-existing `addAnimation` declarations stay untouched | typecheck | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ⬜ pending |
| 05-02-02 | 02 | 1 | VLD-01 | T-5-03 | Write-time gate is default-ON; `pptx.options.validateAnimations=false` is the only opt-out; a failing page lists **every** violation, prefixed `ERROR: <api>() error: …` | integration | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ⬜ pending |
| 05-02-03 | 02 | 1 | VLD-01 | T-5-04 | Warning channel `slide.getAnimationWarnings()` is dedup'ed; pages without timing stay byte-identical | integration | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-03-01 | 03 | 2 | VLD-01 | T-5-05 | 42 real slide XMLs + 42 behavior fragments are checked in as XML fixtures (no binaries), copied byte-for-byte | unit | `node -e "<fixture byte-copy oracle — 05-03-PLAN.md Task 1 <automated>>"` | ❌ W0 | ⬜ pending |
| 05-03-02 | 03 | 2 | VLD-01 | T-5-05 | All 42 pages green: R1/R3/R4/R5 = `pass`; R2/R6/R7 = `na` (the corpus has 0 `<p:bldLst>`, D-20/D-31 — `na`, never `pass`) | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-03-03 | 03 | 2 | VLD-01 | T-5-06 | Non-vacuity over the real corpus: one injected violation per rule R1–R7; only the injected rule flips to `fail` | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-04-01 | 04 | 2 | VLD-02 | T-5-07 | PowerPoint driven headless: `DisplayAlerts=ppAlertsNone(1)`, `WithWindow:=msoFalse`; `Close`/`Quit`/`ReleaseComObject` + temp-file deletion in `finally`; leftover `POWERPNT.EXE` killed; no `Invoke-Expression` | integration | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/com-verify.ps1 -PptxPath demos/node/PptxGenJS_Animation_Demo.pptx` | ❌ W0 | ⬜ pending |
| 05-04-02 | 04 | 2 | VLD-02 | T-5-09 | Fixture deck + expected manifest are generated (never a stored snapshot); temp files live in a random `os.tmpdir()` subdir and are deleted afterwards | unit | `node -e "<expected.json oracle — 05-04-PLAN.md Task 2 <automated>>"` | ❌ W0 | ⬜ pending |
| 05-04-03 | 04 | 2 | VLD-02 | T-5-08 | COM assertion depth: per-page effect count equal; `expectedDuration` comes from the static report (D-78 single source), COM Duration within ±0.05 s (`null` ⇒ skipped, not 0); other attributes exact; negative case: bad `spid` ⇒ PowerPoint refuses or repairs | integration | `node tests/com-animation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-05-01 | 05 | 3 | VLD-03 | T-5-14 | Exit-template `fill="remove"` → `fill="hold"` flows only through `scripts/derive-templates.cjs` / `scripts/gen-animation-templates.cjs`; the generator is idempotent (no hand-edits of `src/animations/*.ts`); the gate counts `fill="remove"` occurrences in `src/animations/exit.ts` | unit | `npm run gen:animations:check` + `node -e "<fill-polarity oracle — 05-05-PLAN.md Task 1 <automated>>"` | ✅ | ⬜ pending |
| 05-05-02 | 05 | 3 | VLD-03 | T-5-15 | Library completeness is exact, not fuzzy: 168 templates (entr 88 / emph 37 / exit 42 / path 1) and the 117 effect names counted per family against `.planning/PROJECT.md:124` (in 58 / out 46 / attention 12 / path 1) — never against `listEffects()` own length | unit | `node tests/animation-regression.test.cjs` | ❌ W0 | ⬜ pending |
| 05-05-03 | 05 | 3 | VLD-03 | T-5-15 | Non-vacuity: a missing template / wrong trigger structure / duplicated id each make `npm test` fail (in-memory injections, no repo file touched) | unit | `node tests/run-all.cjs` | ✅ | ⬜ pending |
| 05-06-01 | 06 | 4 | VLD-01 | T-5-12 | Demo baseline unchanged after the exit-template `fill="hold"` switch: 122 pages / 134 effects, TriggerType 1:123 / 2:11 / 3:0; the demo script also calls `pptx.validateAnimations()` | unit | `node demos/node/demo_animation.js` | ✅ | ⬜ pending |
| 05-06-02 | 06 | 4 | VLD-02 | T-5-13 | Full COM re-run after the template change: the baseline must not drift | integration | `npm run test:com` | ❌ W0 | ⬜ pending |
| 05-06-03 | 06 | 4 | VLD-01/02/03 | — | Closeout口径 written back into 03/04 CONTEXT+VERIFICATION, Phase 5 ticked in ROADMAP, PROJECT.md grpId rule reworded | integration | `node -e "<03/04 CONTEXT+VERIFICATION write-back oracle — 05-06-PLAN.md Task 3 <automated>>"` | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/animations/validate.ts` — static validator core (R1–R7, structured report, never throws) — VLD-01
- [ ] `tests/animation-validation.test.cjs` — rule harness: R1–R7, 42 real pages, 42 behavior fragments, one injected violation per rule — VLD-01
- [ ] `tests/fixtures/real-samples/` — 42 real slide XMLs + 42 behavior fragments (untrimmed XML, no binaries) — VLD-01
- [ ] `scripts/com-verify.ps1` — PowerShell COM driver, structured JSON on stdout, diagnostics on stderr — VLD-02
- [ ] `tests/com-animation.test.cjs` — COM orchestration (fixture subset + negative case); skips with `SKIPPED` + exit 0 when PowerPoint is absent — VLD-02
- [ ] `tests/fixtures/com/` — ~14-page fixture deck script + generated expected manifest (never a stored snapshot) — VLD-02
- [ ] `tests/animation-regression.test.cjs` — VLD-03 regression suite: 168 templates, 117 effect names (per-family counts from `.planning/PROJECT.md:124`), three trigger structures, id uniqueness, non-vacuity — VLD-03
- [ ] `demos/node/demo_animation.js` — regenerated demo deck (baseline 122 pages / 134 effects); the `.pptx` itself is NOT tracked in git, so Wave 0 must generate it before any COM run — VLD-01

*No framework to install — existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| accel/decel rhythm *feel* | VLD-02 | COM exposes `Accelerate`/`Decelerate` as 0–1 floats, but the felt tempo is subjective | open the demo deck in PowerPoint, play the accel/decel pages, judge the ramp |
| WPS / Impress compatibility | VLD-02 | only Microsoft PowerPoint 15.0 is installed on this machine | install WPS or Impress, open the generated demo deck, inspect the animation timeline |
| Slideshow-level playback | VLD-02 | the COM harness deliberately drives no slideshow (D-84) | press F5 in PowerPoint and step through every trigger chain in order |
| Exit-template end-state hiding (visual) | VLD-01 | the hidden moment is structural in XML, but the visual result needs a human eye | play the exit fixture pages; the shape must disappear and *stay* hidden |
| behavior-level `autoRev` | VLD-02 | COM cannot read behavior-level `autoRev` (D-79) | play the `autoRev` fixture page and confirm the reverse pass happens |

---

## Requirement → Rule → Test Map

Authoritative table: `05-RESEARCH.md` § Validation Architecture ("需求 → 规则 → 测试 映射表"). Carried into `05-PLAN.md` as the D-39 deliverable.

| Requirement | Rule / mechanism | Test file |
|---|---|---|
| VLD-01 | R1 cTn id unique · R2 grpId ↔ bldLst (absent `<p:bldLst>` ⇒ `na`) · R3 spid exists · R4 nodeType legal · R5 first effect not `afterEffect` · R6 presetClass/presetID vs registry · R7 configured effect count == behavior segment count | `tests/animation-validation.test.cjs` |
| VLD-01 | write-time gate in `makeXmlSlide()` (default ON, opt-out, warning channel) | `tests/animation-validation.test.cjs` |
| VLD-02 | COM harness — effect count equal + all six attributes equal, positional pairing | `tests/com-animation.test.cjs` + `scripts/com-verify.ps1` |
| VLD-02 | negative case — bad `spid` ⇒ PowerPoint refuses or repairs | `tests/com-animation.test.cjs` |
| VLD-03 | library completeness (168 templates; 117 effect names counted per family against `.planning/PROJECT.md:124`) | `tests/animation-regression.test.cjs` |
| VLD-03 | three trigger structures (click / with / after) | `tests/animation-regression.test.cjs`, `tests/animation-engine.test.cjs`, `tests/animation-combo-group.test.cjs` |
| VLD-03 | id uniqueness (cTn id, grpId per page) | `tests/animation-regression.test.cjs`, `tests/animation-validation.test.cjs` |
| VLD-01/02/03 | non-vacuity — missing template / wrong trigger structure / duplicate id ⇒ `npm test` fails | `tests/animation-regression.test.cjs`, `tests/animation-validation.test.cjs` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
