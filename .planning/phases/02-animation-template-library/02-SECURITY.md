---
phase: "2"
slug: "animation-template-library"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-16"
---

# Phase 2 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
>
> **Register authored at plan time** (`register_authored_at_plan_time: true`): all six `02-0N-PLAN.md` files carry a parseable `<threat_model>` block, so this register was built from the plans' own threats rather than re-derived by retroactive STRIDE. 32 threat rows were enumerated across the six plans; they resolve to **28 unique threat IDs** (`T-02-SC` — the dependency-install surface — is declared identically by plans 02-01 … 02-05; `T-02-24` / `T-02-25` are reserved-and-unused by the planners, so they are absent here rather than invented).
>
> **Phase-2 surface note (D-16).** This phase delivers the animation **library as data**: placeholderised templates, the effect-name registry and its validation, the manifest, the public type mirror and the test infrastructure. There is **no user-facing `addAnimation` API yet** — that is Phase 4 — and no XML is emitted at runtime this phase. Consequently the "untrusted input reaches an XML writer" half of the critical threat below is *satisfied by construction* (the resolver returns template bodies with `__ID__` / `__SPID__` / `__DUR__` placeholders unsubstituted and returns validated params separately; the writer does the interpolation in Phase 3), while the *validation and escaping* half is fully delivered and exercised here.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| **Generator → committed library** | `scripts/gen-animation-templates.cjs` (with `derive-templates.cjs` / `handwritten-templates.cjs`) emits `src/animations/{entrance,emphasis,exit,path}.ts`. Build-time only; nothing at runtime reads these scripts. | Template XML text, provenance metadata |
| **Reference sample → library** | The 82 top-level containers of `动画示例.xml` are cut, placeholderised and stored as 81 templates. The sample is repo-authoritative input, not user input. | OOXML fragments (trusted, but invariant-checked) |
| **Caller → resolver (`resolveEffect` / `getRegistryEntry`)** | The only untrusted entry point Phase 2 exposes. Today it is exercised by tests only; Phase 3/4 will hand it user intent. | Effect name (string), direction (string), params (key→value strings) |
| **Library → Phase-3 XML writer (future)** | Placeholderised template bodies leave the library to be specialised. Phase 2 guarantees the bodies ship *unsubstituted* and that params are validated/escaped before they can cross. | Template body + validated param map |
| **`src/core-interfaces.ts` ↔ `types/index.d.ts`** | Public type surface is dual-written; drift would silently desynchronise the shipped `.d.ts` from the library it describes. | Type declarations (public API contract) |
| **npm / pypi / cargo install surface** | Dependency supply chain. | Third-party package code |
| **`.planning/` docs ↔ delivered library** | ROADMAP / REQUIREMENTS / VALIDATION state the same counts the library ships (117 / 82 / 81 / 87 / 168). Docs are a trust claim about the artefact. | Documentation claims |

---

## Threat Register

Status legend: `closed` = control present **and** verified in the delivered code this run.

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-02-01 | Spoofing | `src/animations/registry.ts` — effect lookup | high | mitigate | Registry built with `Object.create(null)` (`registry.ts:1473`); `FORBIDDEN_EFFECT_NAMES = ['__proto__','constructor','prototype']` (`registry.ts:1507`); `getRegistryEntry()` rejects non-strings, then the three inherited names, then `Object.prototype.hasOwnProperty.call(ANIMATION_REGISTRY, effect)` (`registry.ts:1881-1892`) — a prototype key can never shorten the lookup. **Verified:** probe P-S6…P-S10 (`__proto__` → `undefined` and `resolveEffect('__proto__')` throws the prototype message listing all 117 names). | closed |
| T-02-02 | Tampering | Generator → `src/animations/*.ts` (committed output) | medium | mitigate | Output is deterministic; `gen-animation-templates.cjs --check` byte-compares all four committed modules and exits non-zero on drift (`gen:…:653`); every emitted template passes `assertTemplate` (`gen:…:371`, `:521`) which runs D-03 ①–⑤-b plus the `#` prefix and three-layer skeleton rules (`scripts/assert-animation-templates.cjs:169`, prefixes `['p:','a:']`). **Verified:** `node scripts/gen-animation-templates.cjs --check` → 「OK: 4 generated file(s) match the committed sources」, exit 0; probe P-S44…P-S46. | closed |
| T-02-03 | Repudiation | `src/animations/MANIFEST.json` provenance | low | mitigate | Every row records `source` (`sample` 81 / `derived` 71 / `handwritten` 16) and, when derived, `sourcePresetKey`. **Verified:** probe P-S24 (`{derived:71, handwritten:16, sample:81}`), P-S25 (0 derived rows without a parent), P-S26 (every `sourcePresetKey` resolves inside the library). | closed |
| T-02-04 | Information Disclosure | Error messages of `resolveEffect()` / `listEffects()` | low | mitigate | `unknownEffectError()` echoes only the escaped rejected name plus the **complete** available-name list — never raw param values, no silent truncation (`registry.ts:1721-1736`, `escapeForMessage` → `escapeTemplateValue` → `encodeXmlEntities`). **Verified:** probe P-S11/P-S12 (full 117-name list present in the message) and P-S17b (an injected value is echoed as `&quot;&gt;&lt;script&gt;`, never raw). | closed |
| T-02-05 | Tampering | `scripts/derive-templates.cjs` — exit derivation | high | mitigate | Every derived exit template re-runs `assertTemplate` (`derive-templates.cjs:632`, `:994`, `:1066`); `tests/animation-exit.test.cjs` additionally asserts `presetClass="exit"` **and** one of (visibility→hidden ∣ `transition="out"` ∣ reverse motion). **Verified:** `animation-exit.test.cjs` 18 assertions green. | closed |
| T-02-06 | Tampering | `scripts/handwritten-templates.cjs` — handwritten bodies (terminal `<p:set>` → `style.visibility=hidden`, fx variants, emphasis, path) | high | mitigate | Handwritten fragments go through the same gate: `buildHandwrittenTemplate()` calls `assertTemplate(xml, …)` at `gen-animation-templates.cjs:521` before the row is stored, and the plan's four prohibitions (no self-supplied placeholders, no inline `xmlns:`, only `p:`/`a:` prefixes, behaviour tree must have nodes and a legal `dur`) are part of that harness. **Verified:** the gate is unconditional (`:521`), the same harness rejects the sample's `entr:24:0` via `E-ANIM-005B` (`:371-376`), and `--check` is green. | closed |
| T-02-07 | Repudiation | Derived-template provenance | low | mitigate | `source: 'derived'` + `sourcePresetKey` + a per-row transform `note` are emitted by the deriver and mirrored into the manifest. **Verified:** probe P-S24/P-S25/P-S26 and P-S3 (see T-02-08). | closed |
| T-02-08 | Spoofing | Engineered `exit:*` presetKeys / degrade flags | medium | mitigate | Every mapping whose `match` is not `exact` must carry a `note` and a `source`; a degraded entry must also explain itself (`degraded` ⇒ non-empty `degrade`, D-11) and the resolver surfaces it as a warning instead of silently substituting. **Verified:** probe P-S3 — 81 non-`exact` entries, **0** missing a note; P-S5 — 117/117 carry a doc `source`. | closed |
| T-02-09 | Denial of Service | Generator exit-count self-check | low | mitigate | Derivation is table-driven (no loops, no unbounded expansion) and the generator pins the class counts: `LIBRARY_COUNTS = { entr: 88, emph: 37, exit: 42, path: 1 }` (`gen:…:118`) with `EXPECTED_LIBRARY_TOTAL = 168` (`gen:…:119`); at `:615` a total ≠ 168 throws `ERROR: the library stores {total} templates`. **Verified:** probe P-S44/P-S45. | closed |
| T-02-10 | Tampering | **Param validation + XML entity escaping** (critical path) | critical | mitigate | Two independent layers, in order: (1) **shape whitelist** `PARAM_VALUE_PATTERNS` (`registry.ts:1772-1777`) — bare number / `px` / `%` / `deg` / `var(--ppt-*)` / `calc(var(--ppt-*) * -1)` / two-part coordinates; anything else is rejected. (2) **character rejection** of `[<>"'\r\n]` (`registry.ts:1812`) then `Number()` + `Number.isFinite()` + per-rule `min`/`max` (`registry.ts:1840-1867`), and every accepted value is re-emitted through `escapeTemplateValue()` → `encodeXmlEntities()` (`registry.ts:2070-2072` → `src/gen-utils.ts:79-101`, escaping `&` **first**, then `<` `>` `"` `'`). No `replace()`/string concat/`${}` exists anywhere in `registry.ts`, so nothing is spliced into a template this phase (verified by grep: zero matches). **Verified:** probe P-S17 (`"><script>` → 「含非法字符」), P-S17b (echo is escaped), P-S18 (`1e999` → 「形状不合法」), P-S18b (`999999999999` → 「大于上限 50」), P-S18c (`-1` → 「小于下限 0」), P-S19 (non-string → 「必须是字符串」), P-S20/P-S20b (legal value accepted verbatim and returned as a string). | closed |
| T-02-11 | Tampering | `paramsRules` numeric folding | high | mitigate | Only `Number()`-converted, finite, in-range numerics may reach a formula constant; `paramsRules` limits live in the registry entries themselves (e.g. `--ppt-inset: {min:0,max:50}`) so an auditor can grep each range; raw param strings are never concatenated into an expression — `resolveEffect()` returns `templates` and `params` as **separate** fields (`ResolveResult`, `registry.ts:125-140`) and leaves `fmla="…"` constants untouched. **Verified:** no concatenation site in `registry.ts`; P-S20b (value returned in `params`, not in a template). | closed |
| T-02-12 | Spoofing | Unknown effect names | high | mitigate | The whitelist is exactly the 117 registry keys; the `resolveEffect()` throw branch is the only fallback path — there is no "nearest match". Case sensitivity is enforced. **Verified:** probe P-S1 (117 names), P-S11/P-S12 (unknown name throws with the full list), P-S13 (`fadein` ≠ `fadeIn`, throws 「大小写敏感」), P-S14 (`getTemplateByPresetKey('bogus:1:1')` throws with the available `presetKey` list). | closed |
| T-02-13 | Tampering | Param **key** handling | high | mitigate | A key must exist in that effect's `paramsRules` (checked with `hasOwnProperty` on the rules object, `registry.ts:1804-1810`); unknown keys **throw** rather than being ignored. Direction written both as a key and as params is rejected (`directionConflictError`, `registry.ts:1751-1759`). **Verified:** probe P-S16 (unknown key → 「不接受参数」), P-S15 (double direction → 「方向被写了两种」). | closed |
| T-02-14 | Denial of Service | Numeric handling / ReDoS | medium | mitigate | `Number.isFinite()` + explicit `min`/`max` stop `Infinity` / `NaN` / negatives; lookup is an O(1) flat object hit; every regex the validator applies is a fixed literal (`PARAM_VALUE_PATTERNS`) with no user-supplied pattern, so there is no ReDoS surface. **Verified:** P-S18b/P-S18c (range rejection) and P-S18 (exponent literal cannot slip through the shape test). | closed |
| T-02-15 | Tampering | ROADMAP / REQUIREMENTS / `02-CONTEXT.md` count text | medium | mitigate | The documented numbers (117 / 82 containers / 81 stored / 87 new / 168) share one source with the library; `tests/animation-registry.test.cjs` re-asserts the library counts on every regression run and `--check` proves the committed templates equal generator output, so a doc edit that drifts is caught by the next gate. **Verified:** probe P-S34 (ROADMAP carries 117/82/81/87/168), P-S37 (REQUIREMENTS carries 117/81/87/168), P-S1/P-S2 (the library really holds 117 / 168). | closed |
| T-02-16 | Spoofing | ROADMAP `**Plans**:` segment, progress table, REQUIREMENTS retrospect `Status` column, `STATE.md` fields | low | accept | These fields are write-owned by the orchestrator and the `gsd_run` query handlers; `02-06` deliberately never writes them, because an out-of-band edit buys nothing but a premature "done" while orchestrator-driven advancement keeps state consistent with the commits. Accepted as a documented risk — see **AR-02-01**. | closed |
| T-02-17 | Tampering | Direction transforms (X/Y mirror, corners, long distance) | high | mitigate | Every derived direction variant re-runs `assertTemplate` (`derive-templates.cjs:994`, `:1066`), and `tests/animation-direction.test.cjs` binds the template's from→to offsets back to the entry's `direction` and to the effect-name suffix, so a wrong mirror is a test failure rather than a visual one. **Verified:** `animation-direction.test.cjs` 100 assertions green; probe P-S4 (68 directed entries, all with notes). | closed |
| T-02-18 | Tampering | `handwritten-templates.cjs` bodies (fx variants, emphasis, path, flip fallbacks) | high | mitigate | Same gate and same four prohibitions as T-02-06 — `assertTemplate(xml, …)` at `gen-animation-templates.cjs:521`, unconditional for every one of the 16 handwritten rows. **Verified:** gate present and `--check` green (P-S44/P-S46). | closed |
| T-02-19 | Tampering | 45 new registry mappings bound to template bodies | high | mitigate | Every entry carrying `direction` must write a `note` (source presetKey + from→to offset + motion-vector conclusion); the tests recompute the vector from the template body and compare it three ways; `fxDissolve` must carry no easing override (doc §9.4). **Verified:** probe P-S4 (68 directed entries, 0 without a note), P-S5 (0 without a source), plus the green direction suite. | closed |
| T-02-20 | Spoofing | Engineered presetKeys + degrade flags (entrance/emphasis/path) | medium | mitigate | Non-`exact` `match` requires a `note` **and** a `source`; degrade flags are surfaced as resolver warnings per D-11 rather than swallowed. **Verified:** probe P-S3 (81 non-exact, 0 missing notes), P-S5. | closed |
| T-02-21 | Denial of Service | Library total self-check | low | mitigate | The generator refuses to emit unless the four modules sum to 168 (`EXPECTED_LIBRARY_TOTAL`, `gen:…:119`/`:615`), and the per-class counts are pinned so a silent class swap also fails. **Verified:** probe P-S2 (168 exposed `presetKey`s), P-S23 (manifest keys identical to the template tables), P-S45. | closed |
| T-02-22 | Tampering | `MANIFEST.json` + `index.ts` public surface | high | mitigate | The manifest is emitted from the registry/template modules, never hand-maintained; every `presetKey`/`presetClass` is greppable in `registry.ts` and the four template modules; assertions cover count 168, `presetKey` uniqueness, field completeness and the absence of `hasAnimBg`. The barrel is re-export only — `registry.ts` stays the single query authority. **Verified:** probe P-S21/P-S22/P-S23/P-S27/P-S28 (manifest) and P-S29/P-S30 (barrel exports no `addAnimation`, contains no lookup logic). | closed |
| T-02-23 | Tampering | `src/core-interfaces.ts` ↔ `types/index.d.ts` dual write | medium | mitigate | Every animation type name must appear in both files; the bidirectional grep assertion prints `MISSING-IN-DTS:` / `MISSING-IN-SRC:` and exits non-zero. Both sides mirror `registry.ts` fields only, and the pre-existing `types/index.d.ts` TS2320 debt is untouched. **Verified:** probe P-S31/P-S32 (all five names — `AnimationDirection`, `AnimationTemplate`, `EffectMapping`, `ResolveOptions`, `ResolveResult` — in both files), P-S33 (neither declares `addAnimation`), and the dual-write block inside `tests/animation-templates.test.cjs` (part of its 93 green assertions). | closed |
| T-02-26 | Tampering | `tests/run-all.cjs` failure propagation + `package.json` test entry | medium | mitigate | The runner spawns each `tests/*.test.cjs` and aggregates non-zero exit codes — it never skips a file and never swallows a status; `tests/custom-id.test.cjs` is included so the legacy suite stays green. `package.json` changes scripts only, and the dependency counts (4 runtime / 24 dev) are asserted. **Verified:** probe P-S50 (status + `process.exit` present), P-S47…P-S49, P-S51/P-S52 (4 / 24); measured `node tests/run-all.cjs` → 6 files / 0 failed. | closed |
| T-02-27 | Repudiation | The "`npm test` needs `npm run build` first" precondition | medium | mitigate | The precondition lives in the `tests/run-all.cjs` head comment naming both `tests/custom-id.test.cjs` and `dist/pptxgen.cjs.js`, and is guarded by `MISSING-BUILD-NOTE` / `MISSING-DIST-NOTE` assertions; `02-VALIDATION.md`'s Wave-0 tick quotes that line verbatim. **Verified:** probe P-S47/P-S48/P-S49 and `02-VALIDATION.md` line 85. | closed |
| T-02-28 | Tampering | Stale "拆出 82 条占位符化" wording in ROADMAP (two independent spots) | medium | mitigate | `02-06 Task 2`'s `<verify>` greps the three numbers plus both stale phrases and exits non-zero on a hit; acceptance required both spots to read 82 containers / 81 stored and forbade swapping the two. **Verified:** probe P-S35/P-S36 — neither stale phrase present, and P-S34 confirms the replacement numbers. | closed |
| T-02-29 | Repudiation | `02-VALIDATION.md` Wave-0 ticks + Sign-Off | medium | mitigate | Every tick points at an existing artefact (the dual-write and stale-`dist` rows cite `02-05 Task 2` / `02-05 Task 3` and a runnable command); tick-then-fix is forbidden by the task's prohibitions; `02-06 Task 3`'s verify requires all six plans' `02-0N Task N` ids present and both `(planner-assigned)` and `Approval: pending` gone. **Verified:** probe P-S38…P-S43 and this run's own validate-phase audit (0 gaps, 0 unticked). | closed |
| T-02-SC | Tampering | npm / pypi / cargo install surface (declared by plans 02-01 … 02-05) | medium | mitigate | No new dependency was added: the TS loader uses the already-present `typescript` (`ts.transpileModule` + in-process `new Function`), the OOXML scanning is a hand-written offset scanner instead of an XML library, and no install command was run. **Verified:** probe P-S51/P-S52 — runtime dependencies still 4, devDependencies still 24; `package.json` scripts grew (`test`, `gen:animations`, `gen:animations:check`) without touching dependency lists. | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Result:** 28 threats registered (from 32 plan-authored rows), **28 closed, 0 open**. `workflow.security_block_on` is `high`; the highest severity in the register is `critical` (T-02-10) and it is closed, so the blocking gate is clear: `threats_open: 0`.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-02-01 | T-02-16 | `ROADMAP.md` `**Plans**:` / progress table, the REQUIREMENTS retrospect `Status` column and `STATE.md` fields are write-owned by the orchestrator and the `gsd_run` query handlers. `02-06` deliberately never writes them: an out-of-band edit only buys a premature "done" claim, while orchestrator-driven advancement keeps the state consistent with the commits it describes. Risk is confined to documentation/state coherence, not to shipped code, and it is re-checked by every later phase's state handler. | `02-06-PLAN.md` threat model (planner), confirmed by `gsd-verify-post-02` | 2026-11-16 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-16 | 28 | 28 | 0 | `gsd-verify-post-02` (inline audit; see deviation note) |

**How this audit was run.** `secure-phase` state **B** (no `*-SECURITY.md` existed; all six plans carried a threat model, so `register_authored_at_plan_time: true`). The §3 short-circuit condition was *met* (`threats_open` would be 0 with `asvs_level: 1` and a plan-time register), but every mitigation was nevertheless verified against the delivered code at `HEAD` at ASVS **L1** depth (grep-level "control is present at the cited location"), with the untrusted-input boundary additionally traced end to end for T-02-01 / T-02-10 / T-02-12 / T-02-13 (L2 placement checks: reject *before* lookup; escape *after* range checks). Evidence is the read-only probe `E:/tmp/gsd-verify-post-02/probe.cjs` — **56 checks, 56 PASS / 0 FAIL** — plus the three gates measured green at `HEAD`: `node tests/run-all.cjs` (6 files / 0 failed), `node scripts/gen-animation-templates.cjs --check` (4 files match), `npx tsc --noEmit` (exit 0).

**Deviations recorded (documented defaults taken because approval prompts are disabled in this session):**

1. **§4 user gate** — the choice 「verify all / accept all / cancel」 defaulted to **verify all** (every mitigation checked against code) rather than 「accept all」, because accepting unverified mitigations would defeat the hook's purpose.
2. **§5 auditor subagent** — not spawned, and correctly so: with `threats_open: 0`, `register_authored_at_plan_time: true` and `asvs_level: 1`, the 「do NOT skip」 branch of `secure-phase.md:90` (`… AND asvs_level >= 2`) does not apply, so §6 is reached directly. Every mitigation was nevertheless verified against the delivered code at L1, with the untrusted-input path (T-02-01 / T-02-10 / T-02-12 / T-02-13) traced at L2 placement depth. *(This session also sits at the delegation-depth ceiling — depth 1 = max 1, 0 levels remaining: had the L2/L3 auditor been required, it could not have been spawned and the inline path above is the fallback that would have been recorded, not a silent substitution.)*
3. **§8 routing** — the phase is secured (`threats_open: 0`), so the routing banner is `GSD > PHASE 2 SECURED` with ▶ `/gsd-verify-work` (validate-phase has already been run for this phase by the preceding hook).

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 27 `mitigate`, 1 `accept` (T-02-16 → AR-02-01), 0 `transfer`
- [x] Accepted risks documented in Accepted Risks Log — AR-02-01
- [x] `threats_open: 0` confirmed — 28/28 closed, no open threat at or above the `high` blocking threshold
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-16

## Security Audit 2026-11-16

| Metric | Count |
|---|---|
| Threats found | 28 |
| Closed | 28 |
| Open | 0 |
