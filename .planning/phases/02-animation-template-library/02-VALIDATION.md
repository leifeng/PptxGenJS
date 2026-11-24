---
phase: "02"
slug: "animation-template-library"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-24"
---

# Phase 02 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Source: `02-RESEARCH.md` -> `## Validation Architecture` (measured 2026-11-24 against the real repo).
> Baseline in force: **103 templates / 104 corpus pages** (entr 56 / emph 22 / exit 24 / path 1).
> The obsolete 117-effect / 168-template framing is VOID.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None - and none may be added. The repo has **no** third-party test framework (no jest/mocha/vitest), and **D-01 forbids touching `tests/` in this phase**. The phase's "tests" are **executable gate scripts** written in plain Node (`.cjs`) using `node:assert` + the existing `typescript` dev dependency, plus a TypeScript type check. |
| **Config file** | none - Wave 0 installs the missing gate CLIs: `scripts/assert-animation-templates.cjs --all` (CLI on the existing harness), `scripts/assert-registry-contract.cjs`, `scripts/assert-publish-surface.cjs` |
| **Quick run command** | `node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check` |
| **Full suite command** | `node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json` |
| **Estimated runtime** | ~40 seconds - the two `--check` gates measured **0.24 s + 0.19 s**; `npx tsc --noEmit -p tsconfig.json` measured **~32.5 s** (the dominant cost) |

**Validation strata (L1-L7) - the layer model this phase runs on:**

| Layer | Carrier | When | Exit-code semantics |
|---|---|---|---|
| L1 生成物闸门 | `scripts/gen-animation-templates.cjs --check` | every task commit | 0 = the 5 generated files match the committed sources byte-for-byte; non-zero = prints the differing line numbers |
| L2 语料闸门 | `scripts/compare-wps-corpus.cjs --check` | every task commit, **serial after L1** (D-03: parallel but independent) | 0 = corpus / MANIFEST / mapping table are four-way consistent; non-zero = prints `ERROR: N corpus/spec disagreement(s):` |
| L3 模板断言 | `scripts/assert-animation-templates.cjs --all` (**Wave 0: CLI missing today**) | every task commit | non-zero = a template violates one of invariants 1-5 plus 5-b |
| L4 契约面守卫 | `scripts/assert-registry-contract.cjs` (**Wave 0: new**) | every task commit | 0 = the 11 runtime exports, the 103-key set, the ordering, the error strings and the D-12 boundaries all hold |
| L5 发布面守卫 | `scripts/assert-publish-surface.cjs` (**Wave 0: new**) | every task commit | 0 = `package.json` `files` is exactly `["dist","types"]` and the corpus appears in no publish field |
| L6 类型体检 | `npx tsc --noEmit -p tsconfig.json` | end of each wave | 0 = the type layer is intact |
| L7 旧口径回归 (**observation only, NOT an acceptance gate**) | `node tests/run-all.cjs` | end of each wave | current state = 17 files / 16 failed (old-caliber debt owned by Phases 03/04/05, per D-01/D-04) - **must never be used as a failure signal for this phase** |

**Key Wave 0 gap (measured):** `scripts/assert-animation-templates.cjs` exports only `{ assertTemplate, countOf }` (`scripts/assert-animation-templates.cjs:346`) - it has **no standalone CLI**, so R7's "103/103 pass the shared assertion" currently holds **only on the generation path**; the `--check` path does **not** re-run the assertions. D-02 requires the gate to do byte-compare **and** 103 x `assertTemplate`, so the harness needs a CLI (`--all`) and `gen-animation-templates.cjs --check` must orchestrate it.

**Environment facts (measured 2026-11-24):** Node v24.22.1 - npm 11.19.1 - typescript 7.0.2 - rollup 4.68.8 - **no XML parser** - **no test framework** - no `.npmignore` in the repo (`git ls-files specs/wps-office-animation` = 108 files) - `tsc --noEmit` exit 0 today.

---

## Sampling Rate

- **After every task commit:** `node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check`
- **After every plan wave:** the full suite command above
- **Before `/gsd-verify-work`:** the full suite must be green
- **Max feedback latency:** ~40 seconds (the `--check` pair alone is under 1 s)

**100 % sampling, zero tolerance.** This phase ships *data*, not behaviour with a statistical surface, and `02-SPEC.md` Constraints demand exact counts (no tolerance): all 103 templates are asserted individually (no sampling), and every count - 103 keys / 104 pages / 56-22-24-1 / 24 exit / 10 `transition="out"` / 85 triplets / 6 `p:attrName` targets - is compared exactly.

**Serial-execution constraint (AC-39):** `--check` must never run concurrently with a generation run. Verify commands therefore run **serially**; do not wrap them in a parallel runner.

---

## Per-Task Verification Map

> Task IDs are reserved by the planner in the PLAN.md files. The rows below bind each **work area** to its requirement, its threat and its automated command; the planner must align the `Task ID` / `Plan` / `Wave` columns to the actual task numbers it allocates and must not drop a row.
>
> Threat IDs: the phase highest in-use ID is **T-02-28**; new registers continue from **T-02-29** (see `02-SECURITY.md` for the historical register - its bodies describe the obsolete 168-template design and must not be reused).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| `02-W0-01` (harness CLI) | 01 | 1 | TPL-03 / R7 / D-02 - the gate runs byte-compare **and** 103 x `assertTemplate`; `assert-animation-templates.cjs` gains a `--all` CLI and `--check` orchestrates it | T-02-29+ (planner allocates) | The harness only reads the corpus and never writes; `--check` leaves mtimes untouched | integration | `node scripts/assert-animation-templates.cjs --all` | MISSING (W0) | pending |
| `02-W0-02` (contract guard) | 01 | 1 | TPL-05 / R2-R5 / D-14 / D-12 - the runtime export set is **exactly 11** (6 contract + 5 compat), the key set is 103 and equals the MANIFEST key set, `listEffects` ordering holds, the error strings carry the `ERROR: <api>() error:` prefix plus `error.code`, the direction/params boundaries are enforced | T-02-29+ (planner allocates) | Reserved names `__proto__` / `constructor` / `prototype` are rejected before any lookup; the registry uses `Object.create(null)` plus `hasOwnProperty` | integration | `node scripts/assert-registry-contract.cjs` | MISSING (W0) | pending |
| `02-W0-03` (publish guard) | 01 | 1 | TPL-01 / R11 / D-15 / AC-69 - `package.json` `files` is exactly `["dist","types"]` and the corpus directory appears in no publish field | T-02-29+ (planner allocates) | The 104-file corpus must not ship in the package | integration | `node scripts/assert-publish-surface.cjs` | MISSING (W0) | pending |
| `02-PP-01` (generator convergence) | planner-aligned | 1 | TPL-01 / TPL-02 / R1 / R6 / R9 - the 5 generated artefacts match byte-for-byte; **D-05**: all key conflicts are collected and reported **once** (no fail-fast at `scripts/gen-animation-templates.cjs:412`); **D-06**: the error text carries the `ERROR: <来源>() error:` prefix | T-02-29+ (planner allocates) | The generator treats the corpus as read-only | integration | `node scripts/gen-animation-templates.cjs --check` | exists | green (baseline) |
| `02-PP-02` (corpus comparison) | planner-aligned | 1 | TPL-02 / R9 / R11 / D-03 - corpus 104 pages / 103 keys / 103 bodies / 85 triplets / MANIFEST 103 rows / 104-row mapping table are four-way consistent; **D-06**: the error text carries the prefix | T-02-29+ (planner allocates) | `--check` writes nothing (prints `OK (check only, nothing written)`) | integration | `node scripts/compare-wps-corpus.cjs --check` | exists | green (baseline) |
| `02-PP-03` (registry contract) | planner-aligned | 2 | TPL-05 / R2 / R3 / R4 / R5 / D-09 / D-10 / D-11 - effect-name and direct `presetKey` lookup resolve to the **same** template; an unmapped name throws listing **all 103** available names grouped by family with counts, untruncated; the error carries `error.code` plus an `[E-ANIM-...]` marker; the read-only surfaces never throw | T-02-29+ (planner allocates) | Layered throwing: only `resolveEffect` / `getTemplateByPresetKey` throw | integration | `node scripts/assert-registry-contract.cjs` | MISSING (W0) | pending |
| `02-PP-04` (ordering fix - deviation X-01) | planner-aligned | 2 | TPL-05 / R3 / AC-02 / AC-24 - `getEffectByPreset()` returns its `presetKeys` **lexicographically sorted**; as built today the keys follow the template-table insertion order and 13 of the 30 groups are non-lexicographic | T-02-29+ (planner allocates) | The fix belongs inside `src/animations/registry.ts:582-623`; the generator 分表顺序 (emphasis -> entrance -> exit -> path) must NOT be re-sorted, or AC-57 breaks | unit | `node scripts/assert-registry-contract.cjs` | MISSING (W0) | pending |
| `02-PP-05` (compat block - deviation X-02) | planner-aligned | 2 | TPL-05 / D-13 / D-14 - the **5** non-contract symbols (`DIRECTION_PRESET_MAP`, `deriveDirectionFromParams`, `listParamsKeysForPresetKey`, `validateParamsForPresetKey`, `escapeTemplateValue`) are grouped in one 非契约兼容层 block carrying `@deprecated`; the runtime export count stays **exactly 11** | T-02-29+ (planner allocates) | Deleting them breaks `src/animations/engine.ts:97,98,99,103` - physical deletion is deferred to Phases 03/04/05 (D-16) | unit | `node scripts/assert-registry-contract.cjs` | MISSING (W0) | pending |
| `02-PP-06` (exit characteristics) | planner-aligned | 1 | TPL-04 / R8 - `exit.ts` holds exactly 24 templates; **24/24** carry `style.visibility` -> `hidden`; **exactly 10** additionally carry `transition="out"`; the other three tables hold 0 exit entries | T-02-29+ (planner allocates) | The corpus stays read-only | unit | `node scripts/assert-animation-templates.cjs --all` plus the exit-characteristic probe (C11) | MISSING (W0) | pending |
| `02-PP-07` (placeholder coverage) | planner-aligned | 1 | TPL-03 / R10 - `__ID__`=103, `__SPID__`=103, `__NODETYPE__`=103, `__DELAY__`=exactly 2 per template, `__DUR__`=102 (`entrance_appear` has none), `__GRPID__`=95; the placeholder set is exactly those 6; `escapeTemplateValue` of `a&b<c>"d"` yields `a&amp;b&lt;c&gt;&quot;d&quot;` | T-02-29+ (planner allocates) | Attribute values are XML-escaped (`&` first, then `<`, `>`, `"`) | unit | `node scripts/assert-animation-templates.cjs --all` | MISSING (W0) | pending |
| `02-PP-08` (type check) | planner-aligned | each wave end | The type layer stays intact after every edit | - | - | static | `npx tsc --noEmit -p tsconfig.json` | exists | green (baseline) |
| `02-PP-09` (old-caliber observation) | planner-aligned | each wave end | **Observation only** - the legacy suite current state (17 files / 16 failed) is old-caliber debt owned by Phases 03/04/05 | - | - | integration | `node tests/run-all.cjs` | exists | observation only (not a gate) |

*Status legend: pending = not yet green, green = verified, MISSING (W0) = the file does not exist yet.*

**Known deviations from `02-SPEC.md` that this phase must resolve (raised by the researcher, not silently decided):**

| # | Deviation | Resolution route |
|---|---|---|
| **X-01** | AC-24 (the `getEffectByPreset()` result must list `presetKeys` lexicographically sorted) does **not** hold on the as-built code: the keys follow the template-table insertion order and 13 of the 30 groups are non-lexicographic. | Sort inside `src/animations/registry.ts:582-623`; do **not** re-sort the generator output (that would break AC-57, the 分表顺序 requirement). |
| **X-02** | The contract surface is 6 symbols but the runtime export count is 11 - the non-contract symbols are **5**, not 4: `escapeTemplateValue` (`src/animations/registry.ts:712`) is also exported and imported by `src/animations/engine.ts:99`. | 6 + 5 = 11, so the D-14 "exactly 11" machine guard still holds. The planner must fold `escapeTemplateValue` into the D-13 非契约兼容层 block and treat `02-CONTEXT.md` D-13 as incomplete. |

---

## Wave 0 Requirements

Everything below must exist **before** the first implementation task can be written against it.

- [ ] `scripts/assert-animation-templates.cjs` gains a standalone **CLI** (`--all`) that runs `assertTemplate()` over all 103 templates and exits non-zero on the first violation - today `module.exports = { assertTemplate, countOf }` (`:346`) is the whole surface (**G-01** / R7 / D-02).
- [ ] `scripts/gen-animation-templates.cjs --check` orchestrates that CLI, so the gate does byte-compare **and** 103 x `assertTemplate`, and it asserts it wrote nothing (**G-10** / AC-39).
- [ ] `scripts/assert-registry-contract.cjs` (**new**) - the D-14 machine guard (**G-02**): the runtime export set is exactly 11 and the names match; `ANIMATION_REGISTRY` has exactly 103 entries whose key set equals the MANIFEST key set and matches the preset-key pattern; lookups are case-sensitive; `listEffects()` returns 103 sorted entries and the per-family counts are 56 / 24 / 22 / 1; the three throwing surfaces produce the `ERROR: <api>() error:` prefix, an `error.code` and an untruncated 103-name list grouped by family; the three read-only surfaces never throw; `getEffectByPreset()` returns sorted keys (X-01); the D-12 direction/params boundaries are enforced.
- [ ] `scripts/assert-publish-surface.cjs` (**new**) - the D-15 guard (**G-03**): `package.json` `files` is exactly `["dist","types"]` and `specs/wps-office-animation/` appears in no publish field.
- [ ] The generator collects **all** key conflicts before reporting once - replace the fail-fast `throw` at `scripts/gen-animation-templates.cjs:409-419` (**G-04** / D-05).
- [ ] The remaining error sites adopt the `ERROR: <来源>() error: <原因>` prefix - the generator conflict site, the comparison script site and the assertion harness site; `resolverError()` in `src/animations/registry.ts:264-267` already has it (**G-05** / D-06).
- [ ] `src/animations/registry.ts` - the available-name list is grouped by family on separate lines with counts (**G-06** / D-09 / AC-28..AC-31); the thrown errors carry `error.code` plus an `[E-ANIM-...]` marker (**G-07** / D-10); the 5 non-contract symbols are grouped in a 非契约兼容层 block with `@deprecated` (**G-08** / D-13, see X-02).

*If none: "Existing infrastructure covers all phase requirements."* - **not applicable; the list above is mandatory.**

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-----------------|
| PowerPoint renders the 103 corpus-derived templates as the intended effect | R8 / TPL-04 | Requires the PowerPoint COM automation that this phase does not own | Deferred to Phase 5 (the COM verification manifest), per the phase boundary note in `REQUIREMENTS.md` |
| The exit templates are semantically correct inside PowerPoint (not just structurally) | R8 / TPL-04 | COM automation, no headless substitute | Deferred to Phase 5 |

*Manual rows do not block this phase acceptance; the pass basis is the L1-L6 gates (D-02/D-03/D-04).*

---

## Validation Sign-Off

- [ ] All tasks have an `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (G-01..G-10)
- [ ] No watch-mode flags
- [ ] Feedback latency < 40 s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
