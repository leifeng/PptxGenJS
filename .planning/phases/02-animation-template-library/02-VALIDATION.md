---
phase: "2"
slug: "animation-template-library"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-16"
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Source: `02-RESEARCH.md` → `## Validation Architecture` (measured this session against the real repo).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — and none needed. The repo's only test file is a hand-rolled plain-Node script (`tests/custom-id.test.cjs`: `node` + built-in `assert`, a `check(label, actual, expected)` helper, `process.exit(failures === 0 ? 0 : 1)`). The new animation tests follow the **same idiom**. |
| **Config file** | none — Wave 0 installs `tests/run-all.cjs` (spawns each `tests/*.test.cjs`, aggregates exit codes) and repoints `"test"` at it |
| **Quick run command** | `node tests/run-all.cjs` |
| **Full suite command** | `npm test` (→ `node tests/run-all.cjs`, which includes the legacy `tests/custom-id.test.cjs`) |
| **Estimated runtime** | ~15 seconds (each animation command < 5 s; the legacy suite additionally needs `npm run build` because it requires `dist/pptxgen.cjs.js`) |

**No build step for the new tests.** Phase 2's artefacts are pure `src/animations/*.ts`, so the tests load them in-process through `typescript`'s `ts.transpileModule` + `new Function('exports','require','module', js)`. No new dependency, no temp files, no `dist/` requirement. (Measured: `tsc --noEmit` is exit 0 today; `ts-node`/`tsx` are **not** installed; no XML parser is installed.)

**Environment facts (measured):** Node v24.22.1 · npm 11.19.1 · typescript ^5.9.3 · rollup ^2.57.0 · gulp 5.0.0 · jszip ^3.10.1 · **no XML parser** (only `htmlparser2` transitively via gulp — HTML-oriented, unsafe for this job) · **no test framework** · **no prettier binary and no `.prettierrc`** (the generator's *emitter* must therefore emit house style directly).

---

## Sampling Rate

- **After every task commit:** Run `node tests/run-all.cjs`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

**100 % sampling.** This phase produces *data*, not behaviour with a statistical surface: every shipped template and every one of the 117 registry entries must be asserted. There is no representative sample to take. The only sampled checks are the **human** ones (PowerPoint rendering; the exit-derivation COM verification that D-08 explicitly schedules for Phase 5).

---

## Per-Task Verification Map

> Task IDs are assigned by the planner. The rows below bind each **requirement** to its **artefact** and **command**; the planner must keep the requirement→command binding intact when it writes the task rows into `02-PLAN.md`.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| (planner-assigned) | 01 | 1 | TPL-01 — 82 placeholder-ised templates filed by `presetClass` under `src/animations/`, behaviour tree verbatim (incl. `<p:iterate type="lt">`) | S-3 / S-8 | Registry lookup uses `Object.create(null)` + `hasOwnProperty` guard; no `fs`/`path` import in `src/animations/*` (Node + browser parity) | unit + integration | `node tests/animation-templates.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 1 | TPL-02 — all 117 effect names resolvable (13 sample-backed + 8 approx + 9 combo + 87 new) | S-4 | Every name resolves; an unlisted name throws and lists the available names | unit | `node tests/animation-registry.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 2 | TPL-03 — templates produced by a committed generator; artifact assertions pass (`#` prefix, uniform `p:` prefix, no inline `xmlns:p`, `nodeType`/`spid` parameterised, three-layer skeleton, tags closed, no residual hardcoded `spid`) | S-2 / S-8 | `--check` proves the committed artefact equals the generator output (deterministic, no raw param strings spliced into formulas) | integration | `node scripts/gen-animation-templates.cjs --check` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 2 | TPL-04 — every exit template has `presetClass="exit"` AND (visibility→hidden ∣ `transition="out"` ∣ reverse motion) | S-8 | Derived templates are tagged `source: 'derived'` and listed in the Phase-5 COM manifest | unit | `node tests/animation-exit.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 3 | TPL-05 — lookup by effect name **and** by `presetKey` (`entr:10:0`) resolve to the same template; unresolvable names throw with the available-name list | S-3 / S-4 | `__proto__` / `constructor` / `prototype` are rejected before lookup | unit | `node tests/animation-registry.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 3 | D-21 — doc §8's 9-item validation checklist (effect in catalog & case-sensitive; type matches family; elId exists; id unique per slide; duration ≥ 1; delay ≥ 0; trigger/easing/fill legal; params keys from §6 and values are strings; direction written only one way) | S-5 / S-6 | Param keys outside the §6 inventory are rejected; numeric fields are finite and range-checked | unit | `node tests/animation-params.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 3 | D-10 — the two direction encodings are mutually exclusive | S-5 | Supplying both a `direction` key and direction params is rejected with a message naming the doc rule | unit | `node tests/animation-direction.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 1 | D-03 ③ — uniform `p:` namespace, no inline `xmlns:p` | S-1 | Attribute values are quoted; `encodeXmlEntities()` (`src/gen-utils.ts:79-101`) escapes `&` first, then `<`, `>`, `"`, `'` | unit | `node tests/animation-artifacts.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 1 | D-14 — registry + templates work in Node **and** browser (no runtime file access) | — | No `fs` / `path` import under `src/animations/` | smoke | `node tests/animation-templates.test.cjs` | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 1 | D-07 — new public types dual-written to `src/core-interfaces.ts` **and** `types/index.d.ts` | — | Every animation type name appears in both files | unit | `node tests/animation-templates.test.cjs` (grep-style assertion) | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 2 | D-19 count sync — ROADMAP.md / REQUIREMENTS.md TPL-02 carry the plan-fixed N | — | Docs state the same N the registry actually ships | unit | `node tests/animation-registry.test.cjs` (count assertion) | ❌ W0 | ⬜ pending |
| (planner-assigned) | 01 | 1 | Build hygiene — `src/` still type-checks | — | `tsc --noEmit` stays exit 0 (the `types/index.d.ts` TS2320 debt is pre-existing and **invisible** to it: `tsconfig.json` includes only `src/**/*`) | static | `npx tsc --noEmit` | ✅ exists | ⬜ pending |
| (planner-assigned) | 01 | 1 | Regression — the legacy suite stays green | — | — | integration | `npm test` | ✅ exists | ⬜ pending |
| (planner-assigned) | 01 | 2 | D-08 — exit derivation is *semantically* correct in PowerPoint | — | — | **manual only** | COM verification in PowerPoint (Phase 5, per D-08) | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Everything below must exist **before** the first implementation task can be written against it.

- [ ] `scripts/` directory — **does not exist today**; the generator has no home (D-02). Create `scripts/gen-animation-templates.cjs`, `scripts/assert-animation-templates.cjs`, `scripts/paths.cjs` (single source of the sample path). *Not* wired into `gulp` — that pipeline is build/deploy only.
- [ ] `src/animations/` directory — **does not exist today**; created by the generator's first run (`mkdir -p`).
- [ ] `tests/run-all.cjs` — no runner exists; `npm test` runs exactly one file, so the 5–6 new test files would never run. Spawn each `tests/*.test.cjs` as a child process, aggregate exit codes, and repoint `"test"` at it. `tests/custom-id.test.cjs` must be included so the suite stays green.
- [ ] TypeScript loader for the tests — the registry lives in `.ts` and `tests/*.cjs` cannot `require()` it. Use `typescript`'s `ts.transpileModule` + an in-process `new Function('exports','require','module', js)` loader. **No new dependency, no temp files.**
- [ ] `scripts/paths.cjs` — the generator and the tests must agree on the sample path, or path drift silently tests nothing.
- [ ] House-style emitter — there is **no `prettier` binary and no `.prettierrc`**. The generator's emitter must emit the house style directly (printWidth 100, single quotes, semicolons, trailing commas `all`, `arrowParens` `always`); long XML strings stay single-line template literals / `String.raw` blocks. Do not rely on a formatter.
- [ ] Dual-write assertion — nothing currently checks `src/core-interfaces.ts` ↔ `types/index.d.ts`. Add a grep-style assertion in `tests/animation-templates.test.cjs`: every animation type name exported from `src/core-interfaces.ts` also appears in `types/index.d.ts`.
- [ ] Stale `dist/pptxgen.cjs.js` — the *legacy* test needs a fresh build; the new tests must not. Keep the animation tests build-free and document that `npm test` still requires `npm run build` for the legacy suite.
- [ ] Extraction baseline fixture — none needed: the reference **is** `动画示例.xml` itself. The test re-parses the sample and compares the behaviour-tree substring with the committed template after placeholder substitution.
- [ ] Verification manifest — every `source: 'derived'` template (exit family + the `…Big` variants) is tagged and listed in `src/animations/MANIFEST.json` for Phase-5 COM verification.

*If none: "Existing infrastructure covers all phase requirements."* — **not applicable here; the list above is mandatory.**

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Exit templates actually hide the shape at the end of the animation in PowerPoint | D-08 / TPL-04 | The derivation rule (reverse behaviour + terminal `style.visibility` → hidden) is an explicit hypothesis; only a real PowerPoint render can confirm it. D-08 defers this to Phase 5. | Open the generated `.pptx` in PowerPoint, play the exit animation, confirm the shape is hidden afterwards. Phase 5 COM harness. |
| Direction variants look correct (from-offset, pivot, rotation direction) | D-09 | PowerPoint's own preset variants are the ground truth; no XML-level assertion can prove visual direction. | Phase 5 COM: render each direction variant, compare against the corresponding PowerPoint preset. |
| 3-D flip (`flipInX` / `flipInY`) reads as a flip | OQ-04 | The sample contains **no** 3-D primitive at all; `p:scene3d` / `p:sp3d` are a new surface with no analog in this library. | Phase 5 COM render. |

*Phase-5 items are listed here for traceability; they are **not** Phase-2 blocking verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
