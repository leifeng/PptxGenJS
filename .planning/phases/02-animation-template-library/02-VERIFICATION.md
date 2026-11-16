---
phase: 02-animation-template-library
verified: 2026-11-16T12:00:29Z
status: passed
score: 5/5 must-haves verified
covered_files: [
  ".planning/phases/02-animation-template-library/02-01-PLAN.md",
  ".planning/phases/02-animation-template-library/02-01-SUMMARY.md",
  ".planning/phases/02-animation-template-library/02-02-PLAN.md",
  ".planning/phases/02-animation-template-library/02-02-SUMMARY.md",
  ".planning/phases/02-animation-template-library/02-03-PLAN.md",
  ".planning/phases/02-animation-template-library/02-03-SUMMARY.md",
  ".planning/phases/02-animation-template-library/02-04-PLAN.md",
  ".planning/phases/02-animation-template-library/02-04-SUMMARY.md",
  ".planning/phases/02-animation-template-library/02-05-PLAN.md",
  ".planning/phases/02-animation-template-library/02-05-SUMMARY.md",
  ".planning/phases/02-animation-template-library/02-06-PLAN.md",
  ".planning/phases/02-animation-template-library/02-06-SUMMARY.md",
  "package.json",
  "scripts/assert-animation-templates.cjs",
  "scripts/derive-templates.cjs",
  "scripts/gen-animation-templates.cjs",
  "scripts/handwritten-templates.cjs",
  "scripts/paths.cjs",
  "src/animations/MANIFEST.json",
  "src/animations/emphasis.ts",
  "src/animations/entrance.ts",
  "src/animations/exit.ts",
  "src/animations/index.ts",
  "src/animations/path.ts",
  "src/animations/registry.ts",
  "src/core-enums.ts",
  "src/core-interfaces.ts",
  "tests/animation-direction.test.cjs",
  "tests/animation-exit.test.cjs",
  "tests/animation-params.test.cjs",
  "tests/animation-registry.test.cjs",
  "tests/animation-templates.test.cjs",
  "tests/load-animation-module.cjs",
  "tests/run-all.cjs",
  "types/index.d.ts"
]
covered_digest: "v4:sha256:c0a9450d065f057af0c34c49aeae52079a47a4cf50920cdb57c60ebffe0ac50b"
behavior_unverified: 0
overrides_applied: 0
deferred:
  - truth: "Exit templates render as reversed entrance + end-hidden in real PowerPoint output"
    addressed_in: "Phase 5"
    evidence: "02-CONTEXT.md D-08 defers PowerPoint COM 实测 to Phase 5; ROADMAP Phase 5 = COM verification (02-02 coverage D6 human_judgment)"
  - truth: "45 new entrance/emphasis templates (3D flip, pivot, long-distance, path curve) look right in PowerPoint"
    addressed_in: "Phase 5"
    evidence: "02-CONTEXT.md D-08; ROADMAP Phase 5 COM verification (02-03 coverage D8 human_judgment)"
  - truth: "Exit template semantics (actually hides/reverses shape) and 117-name↔template mapping semantics correct in PowerPoint"
    addressed_in: "Phase 5"
    evidence: "02-CONTEXT.md D-08; ROADMAP Phase 5 COM verification (02-04 coverage D5 human_judgment)"
  - truth: "MANIFEST field semantics (easing derivation, provenance labels) match real generator intent"
    addressed_in: "Phase 5"
    evidence: "02-CONTEXT.md D-08; ROADMAP Phase 5 COM verification (02-05 coverage D5 human_judgment)"
---

# Phase 2: Animation Template Library Verification Report

**Phase Goal:** 开发者能查到「任意传入效果名（`E:\test\ppt\analysis\传入参数说明文档` 的 117 个）或 PowerPoint presetKey 对应哪段占位符化的 `<p:par>` 模板」，库内备齐可直接用于拼接的模板资产。
**Verified:** 2026-11-16T12:00:29Z
**Status:** passed
**Re-verification:** No — initial verification

**Verification mode note:** Delegation depth limit (1) reached — all verification performed inline by the verifier; no helper subagents were spawned (substitution per tasking `<delegation_limit>`).

## Goal Achievement

### Observable Truths

Truths are the five ROADMAP.md:24 success criteria. Every headline number was independently re-derived by probe scripts (`E:/tmp/gsd-verifier-02/`), not quoted from summaries. Modules were loaded through the repo's own `tests/load-animation-module.cjs` (ts.transpileModule) loader.

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | 82 sample containers → 81 stored templates; entr:24:0 excluded by assertion ⑤-b (empty `<p:attrName/>` names no animatable property, error E-ANIM-005B); +87 new → 168 total, distribution entrance 88 / emphasis 37 / exit 42 / path 1 | ✓ VERIFIED | `node E:/tmp/gsd-verifier-02/sample.cjs` → extractRawContainers=**82**; feeding all 82 through `scripts/assert-animation-templates.cjs assertTemplate` rejects exactly **1**: entr:24:0, code **E-ANIM-005B**; extractTemplates()=**81** (entr 51 + emph 30, source:'sample'); `grep -c 'cond delay="indefinite"' 动画示例.xml` = **82** (generator's own self-check marker, `scripts/gen-animation-templates.cjs:337-380` throws on mismatch). `node E:/tmp/gsd-verifier-02/derive2.cjs` → module arrays: entrance.ts **88** / exit.ts **42** / emphasis.ts **37** / path.ts **1** = **168**; presetClass distribution identical; 0 templates contain a literal `spid="` digit (all `__SPID__`). Byte-restore probe: placeholderize→reinsert equals original XML slice for **82/82** containers. entr:24:0 absent from all four modules and MANIFEST. |
| 2 | 117 effect names from 传入参数说明文档 (入场58/退场46/强调12/路径1) all resolvable via two byte-identical query paths; unknown name throws listing all 117 | ✓ VERIFIED | `node E:/tmp/gsd-verifier-02/api.cjs` + `derive.cjs` → `ANIMATION_REGISTRY` = **117** entries (type dist in 58 / out 46 / attention 12 / path 1 = 117); `listEffects()` = 117; all 117×registry presetKeys resolve into template tables (0 bad); `resolveEffect(name)` returns non-empty templates for **117/117**; two-path byte equality `templates[0].xml === getTemplateByPresetKey(presetKeys[0])` holds **117/117**; `getTemplateByPresetKey` matches module xml for **168/168** keys. `resolveEffect('__proto__'/'constructor'/'prototype')` and unknown names **throw** with the full 117-name list in the message; bad presetKey throws listing 168; mixed direction key + params throws (文档 §8). |
| 3 | Generator + D-03 assertion suite; `--check` byte-identical regen | ✓ VERIFIED | `node scripts/gen-animation-templates.cjs --check` → `OK: 4 generated file(s) match` (emphasis/entrance/exit/path.ts), exit 0. Assertions live in `scripts/assert-animation-templates.cjs` (①–⑤ + ⑤-b): spid all `__SPID__`, nodeType exactly once = `__NODETYPE__`, presetClass literal check (:254), ⑤-b E-ANIM-005B exclusion (:305-312) — exclusion is assertion-driven, no skip list. |
| 4 | 42 exit templates pass TPL-04 feature check; registered in MANIFEST.json | ✓ VERIFIED | `node E:/tmp/gsd-verifier-02/derive2.cjs` → 42/42 exit templates have presetClass="exit" **and** (visibility→hidden ∣ transition="out" ∣ reverse motion); all source:'derived', presetKey shape exit:N:N. `node E:/tmp/gsd-verifier-02/manifest.cjs` → MANIFEST.json counts {total:168, entr88/emph37/exit42/path1}, bySource sample 81 / derived 71 / handwritten 16, sorted by presetKey, 0 mismatches vs modules+registry; `node E:/tmp/gsd-02-05/gen-manifest.cjs --check` → `OK manifest up to date (168 rows)`, exit 0. |
| 5 | Two query paths agree byte-for-byte (name→presetKey→template vs direct presetKey→template) | ✓ VERIFIED | Same probe as truth 2: for every one of the 117 registry entries, `resolveEffect(name).templates[0].xml === getTemplateByPresetKey(presetKeys[0]).xml` — 117/117 byte-identical; `getTemplateByPresetKey` agrees with raw module xml for 168/168 keys. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases (Step 9b). All four are the plans' `human_judgment: true` coverage items, which D-08 (02-CONTEXT.md) explicitly routes to Phase 5 PowerPoint COM 实测. They concern *visual/semantic fidelity in PowerPoint*, not this phase's goal (*resolvability*), which is fully programmatic and verified above.

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Exit templates render as reversed entrance + end-hide | Phase 5 | 02-02 PLAN coverage D6 (human_judgment); D-08 COM 实测 |
| 2 | 45 new templates look right (3D flip, pivot, long-distance, path curve) | Phase 5 | 02-03 PLAN coverage D8 (human_judgment); D-08 |
| 3 | Exit semantic correctness (really hides/reverses); 117↔template mapping semantics | Phase 5 | 02-04 PLAN coverage D5 (human_judgment); D-08 |
| 4 | MANIFEST field semantics (easing, provenance) | Phase 5 | 02-05 PLAN coverage D5 (human_judgment); D-08 |

### Advisory (New Scope, Unevidenced)

None — initial verification; no new-scope unevidenced findings raised. (The 9 open code-review findings in 02-REVIEW.md / 02-REVIEW-DISPOSITION.md are already-recorded, disposition: open advisory — not re-filed. WR-02 was independently re-confirmed: nothing in-repo regenerates or checks MANIFEST.json — `gen:animations:check` covers only the 4 template modules — while the out-of-repo `E:/tmp/gsd-02-05/gen-manifest.cjs --check` passes today.)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/paths.cjs` | shared sample/paths loader | ✓ present+wired | 52 lines; exports REPO_ROOT, SAMPLE_XML, ANIMATIONS_DIR, assertFileExists, assertSampleExists (:46) |
| `scripts/gen-animation-templates.cjs` | 4-module generator + --check | ✓ present+wired | 726 lines; exports generateAll, checkAll, extractTemplates, extractRawContainers, placeholderize, readMeta, readSample, computeDefaultDuration (:717); indefinite-count self-check |
| `scripts/assert-animation-templates.cjs` | D-03 assertion suite | ✓ present+wired | 346 lines; ①–⑤ + ⑤-b (E-ANIM-005B :305-312, presetClass literal :254) |
| `scripts/derive-templates.cjs` | exit/direction/path derivation | ✓ present+wired | 1104 lines; exports deriveExitTemplates, deriveDirectionVariants, derivePathTemplates, assignPresetKeys, … (:1090) |
| `scripts/handwritten-templates.cjs` | 16 handwritten templates | ✓ present+wired | 568 lines; exports HANDWRITTEN_TEMPLATES, HANDWRITTEN_META (:565) |
| `src/animations/entrance.ts` | entrance templates | ✓ present | 88 templates (probe count) |
| `src/animations/emphasis.ts` | emphasis templates | ✓ present | 37 templates |
| `src/animations/exit.ts` | exit templates | ✓ present | 42 templates |
| `src/animations/path.ts` | path templates | ✓ present | 1 template |
| `src/animations/registry.ts` | 117-entry registry + query API | ✓ present+wired | ANIMATION_REGISTRY (:1473), getRegistryEntry (:1881), listEffects (:1900), getTemplateByPresetKey (:1915), resolveEffect (:1951), escapeTemplateValue (:2070) |
| `src/animations/index.ts` | public barrel (D-15/D-16) | ✓ present+wired | 24 lines; re-exports exactly the 5 registry symbols; zero logic |
| `src/animations/MANIFEST.json` | 168-row manifest | ✓ present | 4943 lines; counts/distribution/consistency verified by probe; no hasAnimBg field |
| `src/core-interfaces.ts` / `types/index.d.ts` | dual-written types, **no** addAnimation (D-16) | ✓ verified | 5 type names present in both; `grep -c addAnimation` = 0 in both files; TS2320 debt at types/index.d.ts:2665 deliberately untouched |
| `tests/animation-{templates,exit,registry,params,direction}.test.cjs` + `tests/run-all.cjs` + `tests/load-animation-module.cjs` | test layer | ✓ present+passing | run-all: 6 files, 0 failed |

### Key Link Verification

`gsd_run query verify.key-links` per plan: 02-01 7/7, 02-02 5/5, 02-03 6/6, 02-04 5/5, 02-05 6/6 (all_verified=true); 02-06 2/4.

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| 02-01…02-05 (29 links) | — | require/import/wiring patterns | ✓ VERIFIED | auto-verified by `verify.key-links` |
| `.planning/ROADMAP.md` | `.planning/REQUIREMENTS.md` | "两处计数必须同源：同一组数字（117 / 82 / 81 / 87 / 168）" | ✓ VERIFIED (manual) | `verify.key-links` false-negative: pattern_neutralized empty, "pattern is not a usable string — no match attempted". Both files read directly: the synced number set 117/82/81/87/168 is present in ROADMAP.md:24+ and REQUIREMENTS.md |
| 02-CONTEXT.md | ROADMAP/REQUIREMENTS | second prose pattern (same mechanical cause) | ✓ VERIFIED (manual) | same false-negative class; content confirmed by reading both targets |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `scripts/gen-animation-templates.cjs` | rawContainers | 动画示例.xml via extractRawContainers | 82 real containers (probe) | ✓ VERIFIED |
| `scripts/gen-animation-templates.cjs` | stored templates | assertTemplate gate (⑤-b) | 81 real (entr 51 + emph 30) | ✓ VERIFIED |
| `scripts/derive-templates.cjs` | exit/direction/path | sourcePresetKey back-reference into sample templates | 42 exit + 30 direction + 7 fx + 1 path | ✓ VERIFIED |
| `scripts/handwritten-templates.cjs` | handwritten | 16 curated templates | 16 | ✓ VERIFIED |
| `src/animations/registry.ts` | ANIMATION_REGISTRY | four template modules | 117 mappings → 168 resolvable keys | ✓ VERIFIED |
| `src/animations/MANIFEST.json` | templates[] | registry + modules (single source of truth) | 168 rows, 0 mismatches | ✓ VERIFIED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Full test suite | `node tests/run-all.cjs` | 6 files, 0 failed (exit 0) | ✓ PASS |
| Same via yarn | `yarn test` | identical (exit 0) | ✓ PASS |
| Type check | `npx tsc --noEmit` | clean (exit 0) | ✓ PASS |
| Build | `yarn run build` | rollup OK (exit 0) | ✓ PASS |
| Regeneration byte-identity | `node scripts/gen-animation-templates.cjs --check` | `OK: 4 generated file(s) match` (exit 0) | ✓ PASS |
| resolveEffect happy path | probe `api.cjs` | resolveEffect('fadeIn') = {presetKeys:['entr:10:0'], templates non-empty, warnings:[]} | ✓ PASS |
| Unknown name | probe `api.cjs` | throws; message lists all 117 names | ✓ PASS |
| Prototype-pollution keys | probe `api.cjs` | '__proto__'/'constructor'/'prototype' throw like any unknown name | ✓ PASS |
| Byte-restore fidelity | probe `restore.cjs` | placeholderize→reinsert == original for 82/82 containers | ✓ PASS |
| Placeholder parameterization | probe `derive2.cjs` | 0 literal spid digits; __ID__540/__DELAY__162/__NODETYPE__81/__DUR__207/__SPID__297/__GRPID__79 | ✓ PASS |
| D-16 boundary | `grep -c addAnimation src/core-interfaces.ts types/index.d.ts` | 0 / 0 — no user-facing addAnimation declaration exists | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| Library counts | `node E:/tmp/gsd-verifier-02/derive2.cjs` | 88/42/37/1 = 168 | ✓ |
| Registry + API | `node E:/tmp/gsd-verifier-02/api.cjs` | 117 entries, two-path equality 117/117, throws verified | ✓ |
| Sample extraction | `node E:/tmp/gsd-verifier-02/sample.cjs` | 82 raw / 81 stored / entr:24:0 E-ANIM-005B | ✓ |
| Byte-restore | `node E:/tmp/gsd-verifier-02/restore.cjs` | 82/82 identical | ✓ |
| Manifest consistency | `node E:/tmp/gsd-verifier-02/manifest.cjs` | 0 mismatches vs modules+registry | ✓ |
| Manifest regen check | `node E:/tmp/gsd-02-05/gen-manifest.cjs --check` | `OK manifest up to date (168 rows)` | ✓ |

### Requirements Coverage

All five requirement IDs from PLAN frontmatter are accounted for in REQUIREMENTS.md (:13-17 definitions, :79-83 traceability). Traceability table shows TPL-02/05 "Pending" — deliberately not hand-edited; the Status column is owned by the gsd handler (02-06 prohibition), and the verification evidence below shows the underlying deliverables exist.

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| TPL-01 | 02-01, 02-06 | Sample XML → placeholderized template assets, entr:24:0 excluded by assertion | ✓ MET | 82→81 probe; E-ANIM-005B; byte-restore 82/82 |
| TPL-02 | 02-03, 02-04, 02-05 | Derived + handwritten templates; 117-name registry; MANIFEST | ✓ MET | 168 modules counts; 117 registry; MANIFEST 0 mismatches |
| TPL-03 | 02-01 | D-03 assertion suite + --check byte-identity | ✓ MET | `--check` OK 4 files; ①–⑤+⑤-b in assert-animation-templates.cjs |
| TPL-04 | 02-02 | 42 exit templates with exit semantics + presetKeys | ✓ MET | 42/42 feature check; source:'derived' |
| TPL-05 | 02-04 | Two byte-identical query paths + full-name error listing | ✓ MET | 117/117 equality; throws verified |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (none) | — | no mock-returns/hard-coded/stub patterns found in probed artifacts | — | — |

### Human Verification Required

None blocking. The phase goal (resolvability of 117 names / presetKeys → templates) is fully programmatic and verified. The four visual-fidelity judgments are explicitly deferred to Phase 5 PowerPoint COM 实测 by D-08 — see Deferred Items.

### Gaps Summary

No gaps against the phase goal or its five success criteria. Verification method notes: (1) `gsd_run verify.artifacts` reports "Missing export" for prose-formatted `exports:` fields — root cause `verify.cjs:1535-1541` does a literal `fileContent.includes(exp)` substring test; every flagged export was confirmed present by direct file read (see Required Artifacts). (2) Two 02-06 key-links false-negative on Chinese prose patterns (pattern_neutralized: empty); both targets read manually and the synced numbers confirmed. (3) Known recorded context accounted for, not re-filed: 9 open advisory review findings (02-REVIEW.md, incl. WR-02 independently re-confirmed), 02-SECURITY.md threats_open: 0 (28 threats, T-02-16 accepted as AR-02-01), 02-VALIDATION.md closed validated / nyquist_compliant / wave_0_complete, TS2320 debt at types/index.d.ts:2665 untouched, entr:24:0 has `<p:iterate>`/`<p:set>`/one `<p:anim>` with empty `<p:attrName/>` (excluded for naming no animatable property — not "no behaviour tree").

Per the role file's commit contract, this report is **not committed** — the orchestrator bundles VERIFICATION.md with other phase artifacts (any orchestrator commit should follow `docs(02): …`, staging only this file).

---

_Verified: 2026-11-16T12:00:29Z_
_Verifier: Claude (gsd-verifier)_
