---
phase: "2"
slug: "animation-template-library"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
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

> Task IDs were reserved by the planner and are **filled in from the six plans' actual task numbers** (closed out by `02-06`); each row binds a **requirement** to its **artefact** and **automated command**, and the Status column records the measured result of the closing run.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01 Task 1 | 01 | 1 | TPL-01 — 81 placeholder-ised templates filed by `presetClass` (82 containers in the sample; `entr:24:0` is excluded by artifact assertion ⑤-b because its `<p:anim>` carries an empty `<p:attrName/>`) under `src/animations/`, behaviour tree verbatim (incl. `<p:iterate type="lt">`) | S-3 / S-8 | Registry lookup uses `Object.create(null)` + `hasOwnProperty` guard; no `fs`/`path` import in `src/animations/*` (Node + browser parity) | unit + integration | `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 02-04 Task 1 | 04 | 4 | TPL-02 — all 117 effect names resolvable (13 sample-backed + 8 approx + 9 combo + 87 new) | S-4 | Every name resolves; an unlisted name throws and lists the available names | unit | `node tests/animation-registry.test.cjs` | ✅ exists | ✅ green |
| 02-01 Task 2 | 01 | 1 | TPL-03 — templates produced by a committed generator; artifact assertions pass (`#` prefix, uniform `p:` prefix, no inline `xmlns:p`, `nodeType`/`spid` parameterised, three-layer skeleton, tags closed, no residual hardcoded `spid`) | S-2 / S-8 | `--check` proves the committed artefact equals the generator output (deterministic, no raw param strings spliced into formulas) | integration | `node scripts/gen-animation-templates.cjs --check` | ✅ exists | ✅ green |
| 02-02 Task 2 | 02 | 2 | TPL-04 — every exit template has `presetClass="exit"` AND (visibility→hidden ∣ `transition="out"` ∣ reverse motion) | S-8 | Derived templates are tagged `source: 'derived'` and listed in the Phase-5 COM manifest | unit | `node tests/animation-exit.test.cjs` | ✅ exists | ✅ green |
| 02-04 Task 2 | 04 | 4 | TPL-05 — lookup by effect name **and** by `presetKey` (`entr:10:0`) resolve to the same template; unresolvable names throw with the available-name list | S-3 / S-4 | `__proto__` / `constructor` / `prototype` are rejected before lookup | unit | `node tests/animation-registry.test.cjs` | ✅ exists | ✅ green |
| 02-04 Task 3 | 04 | 4 | D-21 — doc §8's 9-item validation checklist (effect in catalog & case-sensitive; type matches family; elId exists; id unique per slide; duration ≥ 1; delay ≥ 0; trigger/easing/fill legal; params keys from §6 and values are strings; direction written only one way) | S-5 / S-6 | Param keys outside the §6 inventory are rejected; numeric fields are finite and range-checked | unit | `node tests/animation-params.test.cjs` | ✅ exists | ✅ green |
| 02-04 Task 2 | 04 | 4 | D-10 — the two direction encodings are mutually exclusive | S-5 | Supplying both a `direction` key and direction params is rejected with a message naming the doc rule | unit | `node tests/animation-direction.test.cjs` | ✅ exists | ✅ green |
| 02-01 Task 2 | 01 | 1 | D-03 ③ — uniform `p:` namespace, no inline `xmlns:p` | S-1 | Attribute values are quoted; `encodeXmlEntities()` (`src/gen-utils.ts:79-101`) escapes `&` first, then `<`, `>`, `"`, `'` | unit | `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 02-01 Task 1 | 01 | 1 | D-14 — registry + templates work in Node **and** browser (no runtime file access) | — | No `fs` / `path` import under `src/animations/` | smoke | `node tests/animation-templates.test.cjs` | ✅ exists | ✅ green |
| 02-05 Task 2 | 05 | 5 | Public types dual-written (D-16 phase boundary, not D-07) — the five animation type names appear in `src/core-interfaces.ts` **and** `types/index.d.ts` | — | Every animation type name appears in both files | unit | `node tests/animation-templates.test.cjs` (grep-style assertion) | ✅ exists | ✅ green |
| `02-06 Task 1` / `02-06 Task 2` | 06 | 6 | D-19 count sync — ROADMAP.md / REQUIREMENTS.md (TPL-01 / TPL-02) carry the fixed numbers 117 / 82 containers / 81 stored / 87 new / 168 total | — | Docs state the same N the registry actually ships | unit | `node tests/animation-registry.test.cjs` (count assertion) | ✅ exists | ✅ green |
| 02-05 Task 2 (re-checked by `02-06 Task 3` at sign-off) | 05 | 5 | Build hygiene — `src/` still type-checks | — | `tsc --noEmit` stays exit 0 (the `types/index.d.ts` TS2320 debt is pre-existing and **invisible** to it: `tsconfig.json` includes only `src/**/*`) | static | `npx tsc --noEmit` | ✅ exists | ✅ green |
| 02-05 Task 3 (re-checked by `02-06 Task 3` at sign-off) | 05 | 5 | Regression — the legacy suite stays green | — | — | integration | `node tests/run-all.cjs` | ✅ exists | ✅ green |
| manual (Phase 5 COM, per D-08) | — | — | D-08 — exit derivation is *semantically* correct in PowerPoint | — | — | **manual only** | COM verification in PowerPoint (Phase 5, per D-08) | — | ⬜ pending (manual, Phase 5) |

> **Plan 02-03 has no dedicated row.** The binding table in `02-06-PLAN.md` maps the rows above to plans 01 / 02 / 04 / 05 / 06 only; plan 02-03 delivered the substrate those rows exercise — `02-03 Task 1` (the 30 entrance direction variants), `02-03 Task 2` (7 fx + 7 emphasis + 1 path, taking the library to the 168 ceiling) and `02-03 Task 3` (the 45 new effect names wired into `src/animations/registry.ts` with their D-20 param rules). Asserted by the TPL-02 / TPL-04 / TPL-05 rows above; no phantom row was invented for it.

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Everything below must exist **before** the first implementation task can be written against it.

- [x] `scripts/` directory — **landed**: `scripts/gen-animation-templates.cjs`, `scripts/assert-animation-templates.cjs`, `scripts/paths.cjs` (single source of the sample path), plus `scripts/derive-templates.cjs` and `scripts/handwritten-templates.cjs` for the derived / handwritten sources (D-02). *Not* wired into `gulp` — that pipeline stays build/deploy only.
- [x] `src/animations/` directory — **landed**: `registry.ts` + `entrance.ts` (88) / `emphasis.ts` (37) / `exit.ts` (42) / `path.ts` (1) + `MANIFEST.json` (168 rows) + `index.ts` (pure barrel).
- [x] `tests/run-all.cjs` — **landed**: spawns each `tests/*.test.cjs` as a child process and aggregates exit codes; `tests/custom-id.test.cjs` is included so the legacy suite stays green; `package.json` `"test"` now points at `node tests/run-all.cjs` (measured: 6 files / 0 failed).
- [x] TypeScript loader for the tests — **landed** as `tests/load-animation-module.cjs`: `typescript`'s `ts.transpileModule` + an in-process `new Function('exports','require','module', js)` loader. **No new dependency, no temp files.**
- [x] `scripts/paths.cjs` — **landed** as the only source of truth for the sample path (`REPO_ROOT` / `SAMPLE_XML` / `ANIMATIONS_DIR`); the generator, the assertion harness and the tests all take their paths from it.
- [x] House-style emitter — **landed**: there is still **no `prettier` binary and no `.prettierrc`**, so the emitter inside `scripts/gen-animation-templates.cjs` writes house style directly (`lines.push(...)`: single quotes, trailing commas, 2-space indent, long XML strings kept as single-line literals). Do not rely on a formatter.
- [x] Dual-write assertion — **landed** in `tests/animation-templates.test.cjs`, added by **02-05 Task 2**: bidirectional check (every animation type name exported from `src/core-interfaces.ts` is looked up in `types/index.d.ts`, and vice versa; a missing name prints `MISSING-IN-DTS:` / `MISSING-IN-SRC:` and the process exits non-zero). Run with `node tests/animation-templates.test.cjs` — measured exit 0, assertion covers the five animation type names.
- [x] Stale `dist/pptxgen.cjs.js` — **landed**: **02-05 Task 3** wrote the precondition into the `tests/run-all.cjs` header comment, verbatim: 「⚠️ `npm test` 依赖 `npm run build`：`tests/custom-id.test.cjs` 直接 require 构建产物 `dist/pptxgen.cjs.js`，而 `dist/` 是 .gitignore 里的产物目录 —— 干净检出时没有任何构建输出，必须先 `npm run build`（rollup）再跑测试，否则该文件会因找不到模块而失败。」 Measured here: the local `dist/pptxgen.cjs.js` exists (522,456 bytes ≈ 522 KB) and `node tests/custom-id.test.cjs` currently exits 0 — so 「先 `npm run build`」 is a clean-checkout precondition, not an unreachable command. The animation tests go through `tests/load-animation-module.cjs` and stay build-free.
- [x] Extraction baseline fixture — **no extra fixture needed**: the reference **is** `动画示例.xml` itself. `tests/animation-templates.test.cjs` reads the sample, cuts its 82 top-level containers, and compares every stored sample slice with the source text after placeholder substitution; `scripts/assert-animation-templates.cjs` is the shared harness that runs the D-03 ①–⑤-b invariants both at generation time and again at regression time.
- [x] Verification manifest — **landed**: `src/animations/MANIFEST.json` holds 168 rows sorted by `presetKey`, with `source` tagging `sample` 81 / `derived` 71 / `handwritten` 16 and `sourcePresetKey` on the derived ones so the Phase-5 COM verification can trace them back.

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

## Coverage Audit (`verify:post`, 2026-11-16)

Independent re-audit of the contract above against the **delivered** code at `HEAD` (state **A**: `02-VALIDATION.md` already closed out by `02-06 Task 3`; audited, not rewritten).

**Planned vs. executed per plan** — 「planned」 = `<automated>` verify blocks authored in each `02-0N-PLAN.md`; 「executed」 = assertions actually run at `HEAD` by those same commands, counted from each file's `PASS` lines (`node tests/run-all.cjs`, 6 files / 0 failed):

| Plan | Planned `<automated>` blocks | Owning test file(s) / gates | Executed assertions at HEAD |
|------|------------------------------|-----------------------------|-----------------------------|
| 02-01 | 6 | `tests/animation-templates.test.cjs` (93) + `gen --check` (4 files) + `tsc` | 98 |
| 02-02 | 4 | `tests/animation-exit.test.cjs` (18) + `gen --check` (4) + `tsc` | 23 |
| 02-03 | 6 | `tests/animation-templates.test.cjs` (93) + `gen --check` (4) + `tsc` | 98 |
| 02-04 | 7 | `animation-direction` (100) + `animation-params` (48) + `animation-registry` (1555) + `tsc` | 1704 |
| 02-05 | 8 | 6 inline `node -e` contracts + `animation-templates` (93) + `run-all` + `tsc` | 101 |
| 02-06 | 8 | 5 inline `node -e` doc contracts + `gen --check` (4) + `run-all` | 10 |
| **Σ** | **39** | 6 test files + 2 script/gate commands | **2034** (shared files counted once per plan; **1833 distinct** executed assertions = 1814 Phase-2 + 19 legacy) |

**Gates measured green at audit time:** `node tests/run-all.cjs` → 6 files / 0 failed, exit 0 · `node scripts/gen-animation-templates.cjs --check` → 「OK: 4 generated file(s) match the committed sources」, exit 0 · `npx tsc --noEmit` → exit 0.

**Verified while auditing:** all 117 effect names resolve; 168 template `presetKey`s; every non-`exact` mapping (`match: 'approx'`/`'none'`, 81 entries) and every directed entry (68) carries a `note` and a doc `source`; `Object.create(null)` registry + rejection of `__proto__` / `constructor` / `prototype` before lookup; unknown names throw with the full 117-name list and no fallback; direction written twice is rejected; param values pass shape → finite/range → `encodeXmlEntities()` (`src/gen-utils.ts:79-101`) and the rejected value is echoed **escaped** (`&quot;&gt;&lt;script&gt;`) — the T-02-10 / T-02-14 mitigations, concretely.

**Gaps found: 0.** Every row above has a live command, a real file and a green measured status; `02-03`'s absent row is by design (see the note under the map — its substrate is asserted through TPL-02 / TPL-04 / TPL-05); the three Manual-Only rows are Phase-5 COM work scheduled by D-08/D-09/OQ-04, not Phase-2 debt. Nothing was unticked, no frontmatter field was reset.

> **Auditor note.** §3 found **0 gaps**, so the spec's own routing (`No gaps → skip to Step 6, set nyquist_compliant: true`) never reaches §5 「Spawn gsd-nyquist-auditor」 — no auditor subagent was spawned, correctly. The re-audit itself was performed inline by the orchestrator following that role file's protocol: implementation files treated as **read-only**, evidence collected by read-only probes under `E:/tmp/gsd-verify-post-02/` (56 checks, 56 PASS / 0 FAIL), and no implementation file touched. *(This session also sits at the delegation-depth ceiling — depth 1 = max 1, 0 levels remaining — so had a gap existed, the inline path above is the fallback that would have been recorded rather than a silent substitution.)*

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — all six plans' tasks carry automated commands, and every row above now names its owning `02-0X Task N`.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify — the phase is 100 % sampled; no run of three tasks lacks an automated command.
- [x] Wave 0 covers all MISSING references — all ten items are landed and cited above (measured, not assumed).
- [x] No watch-mode flags — no `--watch` anywhere; every test command is a one-shot process.
- [x] Feedback latency < 15s — measured `node tests/run-all.cjs`: 6 files / 0 failed in 3,929 ms.
- [x] `nyquist_compliant: true` set in frontmatter — line 7 of this file.

**Approval:** self-verified by executor (`gsd-executor-02-06`) on 2026-11-16 — all six sign-off items verified against the delivered artifacts of plans 02-01 … 02-06, with `node tests/run-all.cjs` (6 files / 0 failed), `node scripts/gen-animation-templates.cjs --check` (exit 0) and `npx tsc --noEmit` (exit 0) green at sign-off.

## Validation Audit 2026-11-16

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
