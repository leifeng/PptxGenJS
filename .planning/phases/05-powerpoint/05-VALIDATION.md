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
> **Task IDs below are provisional** — derived from the phase workstream decomposition. The executor
> reconciles them against the real `05-PLAN.md` task IDs during Wave 0 (see Wave 0 Requirements).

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

- **After every task commit:** Run `node tests/animation-validation.test.cjs`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 21 seconds (quick run: ~2 s)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | VLD-01 | T-5-01 | Validator never throws: malformed/truncated XML yields `status:'fail'` with a violation entry, never an exception | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-01-02 | 01 | 1 | VLD-01 | T-5-01 | Registry lookup used by R6 is read-only; template generation path untouched | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-02-01 | 02 | 1 | VLD-01 | T-5-02 | Write-time gate is default-ON; `pptx.options.validateAnimations=false` is the only opt-out; a failing page lists **every** violation, prefixed `ERROR: <api>() error: …` | integration | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-02-02 | 02 | 1 | VLD-01 | — | Public API surface dual-written to `src/core-interfaces.ts` + `types/index.d.ts` (`slide.validateAnimations()`, `pptx.validateAnimations()`, `options.validateAnimations`) | typecheck | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ⬜ pending |
| 05-03-01 | 03 | 2 | VLD-01 | — | 42 real slide XMLs + 42 behavior fragments are checked-in XML fixtures (no binaries); all 42 pages green, rule 6 = `na` | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-03-02 | 03 | 2 | VLD-01 | T-5-03 | Non-vacuity: one injected violation per rule R1–R7; the injected rule flips to `fail` while every other rule stays `pass` | unit | `node tests/animation-validation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-04-01 | 04 | 2 | VLD-02 | T-5-04 | PowerPoint driven headless: `DisplayAlerts=ppAlertsNone(1)`, `WithWindow:=msoFalse`; `Close`/`Quit`/`ReleaseComObject` + temp-file deletion in `finally`; leftover `POWERPNT.EXE` killed | integration | `node tests/com-animation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-04-02 | 04 | 2 | VLD-02 | T-5-04 | Negative case: a deck whose `spid` points at a missing shape (validation bypassed) is refused or repaired by PowerPoint | integration | `node tests/com-animation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-04-03 | 04 | 2 | VLD-02 | — | COM assertion depth: per-page effect count equal **and** all six attributes equal (Duration ±0.05 s, TriggerDelayTime/RepeatCount/AutoReverse/trigger class exact), paired positionally | integration | `node tests/com-animation.test.cjs` | ❌ W0 | ⬜ pending |
| 05-05-01 | 05 | 2 | VLD-03 | — | Template edits flow only through `scripts/derive-templates.cjs` / `scripts/gen-animation-templates.cjs`; the generator is idempotent (no hand-edits of `src/animations/*.ts`) | unit | `npm run gen:animations:check` | ✅ | ⬜ pending |
| 05-05-02 | 05 | 3 | VLD-03 | T-5-05 | Library completeness is exact, not fuzzy: 168 templates present (entr 88 / emph 37 / exit 42 / path 1) and all 117 effect names resolve via `resolveEffect()` | unit | `node tests/animation-templates.test.cjs` | ✅ | ⬜ pending |
| 05-06-01 | 06 | 3 | VLD-01 | — | Demo baseline unchanged after the exit-template `fill="hold"` switch: 122 pages / 134 effects; the demo script also calls `pptx.validateAnimations()` | unit | `node tests/animation-engine.test.cjs` | ✅ | ⬜ pending |
| 05-06-02 | 06 | 3 | VLD-01/02/03 | — | Closeout口径 written back into 03/04 CONTEXT+VERIFICATION, Phase 3 ticked in ROADMAP, PROJECT.md grpId rule reworded | manual | — | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/animations/validate.ts` — static validator core (R1–R7, structured report, never throws) — VLD-01
- [ ] `tests/animation-validation.test.cjs` — rule harness: R1–R7, 42 real pages, 42 behavior fragments, one injected violation per rule — VLD-01
- [ ] `tests/fixtures/real-samples/` — 42 real slide XMLs + 42 behavior fragments (untrimmed XML, no binaries) — VLD-01
- [ ] `scripts/com-verify.ps1` — PowerShell COM driver, structured JSON on stdout, diagnostics on stderr — VLD-02
- [ ] `tests/com-animation.test.cjs` — COM orchestration (fixture subset + negative case); skips with `SKIPPED` + exit 0 when PowerPoint is absent — VLD-02
- [ ] `tests/fixtures/com/` — ~14-page fixture deck script + generated expected manifest (never a stored snapshot) — VLD-02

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
| VLD-03 | library completeness (168 templates; 117 effect names resolvable) | `tests/animation-templates.test.cjs` |
| VLD-03 | three trigger structures (click / with / after) | `tests/animation-engine.test.cjs`, `tests/animation-combo-group.test.cjs` |
| VLD-03 | id uniqueness (cTn id, grpId per page) | `tests/animation-validation.test.cjs` |
| VLD-01/02/03 | non-vacuity — missing template / wrong trigger structure / duplicate id ⇒ `npm test` fails | `tests/animation-validation.test.cjs` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
