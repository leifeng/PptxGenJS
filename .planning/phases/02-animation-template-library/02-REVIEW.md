---
phase: 02-animation-template-library
reviewed: 2026-11-16T11:48:44Z
depth: standard
files_reviewed: 23
files_reviewed_list:
  - package.json
  - scripts/assert-animation-templates.cjs
  - scripts/derive-templates.cjs
  - scripts/gen-animation-templates.cjs
  - scripts/handwritten-templates.cjs
  - scripts/paths.cjs
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/index.ts
  - src/animations/path.ts
  - src/animations/registry.ts
  - src/core-enums.ts
  - src/core-interfaces.ts
  - tests/animation-direction.test.cjs
  - tests/animation-exit.test.cjs
  - tests/animation-params.test.cjs
  - tests/animation-registry.test.cjs
  - tests/animation-templates.test.cjs
  - tests/load-animation-module.cjs
  - tests/run-all.cjs
  - types/index.d.ts
findings:
  critical: 0
  warning: 3
  info: 6
  total: 9
  necessity: 0
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-11-16T11:48:44Z
**Depth:** standard
**Files Reviewed:** 23
**Status:** issues_found

> **Reviewer substitution note:** the workflow's `gsd-code-reviewer` subagent could not be
> spawned — delegation depth for this session is already at its maximum of 1, so the spawn is
> unsatisfiable as written. The review was therefore executed **inline** by the `execute:post`
> gate, adopting the protocol and `<output>` contract of
> `$HOME/.claude/agents/gsd-code-reviewer.md` in full (findings schema, severity tiers,
> frontmatter/body layout, no-commit rule). This file still matches the schema the disposition
> step expects.

## Summary

Scope was resolved from the SUMMARY.md `key-files` union (plans 02-01…02-06), cross-checked
against the git range `7e6d5e22..HEAD` (33 commits): both agree on exactly **23 files** (the
phase's source deliverables; `.planning/**` docs and pre-existing untracked files excluded).
All 23 files were read/inspected directly.

Verified preconditions before review: `node scripts/gen-animation-templates.cjs --check`
exits 0 (all 4 generated template modules byte-match the generator output), and
`node tests/run-all.cjs` reports 6 files / 0 failed. `npx tsc --noEmit` and `yarn run build`
are green per phase validation; the pre-existing TS2320 debt at `types/index.d.ts:2665` is
untouched by this phase and is **not** a phase finding.

The core deliverables are in good shape. `src/animations/registry.ts` (117 effect mappings,
`resolveEffect` / `getTemplateByPresetKey` / `listEffects` / `ANIMATION_REGISTRY` /
`getRegistryEntry`) implements the documented guards correctly: prototype-pollution defense
(`Object.create(null)` + `hasOwnProperty` + rejection of `__proto__`/`constructor`/
`prototype` — all covered by `tests/animation-params.test.cjs`), the direction-key vs
direction-params mutual exclusion, and the D-20 params whitelist (key whitelist, string-only
values, shape patterns, illegal-character rejection, min/max bounds). The 168 generated
templates carry the full placeholder/invariant set (`__SPID__`, `__NODETYPE__`,
`__DELAY__`, `__ID__` balance, `__GRPID__` iff `meta.hasGrpId`, no `xmlns`/`AlternateContent`,
`p:`/`a:`-only prefixes, balanced tags), enforced by `scripts/assert-animation-templates.cjs`
and the generator's per-class counts (`entr:88 emph:37 exit:42 path:1`, total 168). The
three deviations recorded during planning (exit terminal-hide at behaviour-tree start;
`flipInX`/`flipInY` `match:'approx'` + `degraded:true`; `fxWipeIn`/`fxWipeOut`
param-encoded only) and the 02-03 accepted test-literal deviation (168) are **not** re-filed.

Findings are confined to hygiene/robustness: one whole-file line-ending rewrite that bloats
the diff for `src/core-enums.ts`, a manifest whose own header claims reproducibility that no
script provides, one inconsistent error contract in `resolveEffect` for a `null` opts
argument, and six informational items (dead code, comments and a test that overstate their
coverage, an unescaped literal emitter, a mutable shared registry entry, an incomplete
browser-safety scan). No finding blocks the phase; the gate is advisory.

Deliberately not filed (verified, no defect): the inspect-tool display renders regex
backslashes doubled — the sources contain single backslashes; `src/bld/core-enums.d.ts` is
untracked and out of scope; `PRESET_CLASS` as `export enum` matches the 16 existing enums in
`src/core-enums.ts`; `tests/run-all.cjs` correctly propagates child exit codes and is
warn-only when `dist` is missing.

## Warnings

### WR-01: Whole-file CRLF rewrite of src/core-enums.ts turns a 15-line change into an 827/812 diff

**File:** `src/core-enums.ts:1-831`
**Issue:** The phase's only intended change is the new `PRESET_CLASS` enum (lines 817-831),
but commit 461dee91 `feat(02-04): 补齐 117 条效果映射并新增 PRESET_CLASS 枚举` also rewrote
every pre-existing line ending. Base `7e6d5e22:src/core-enums.ts` is 816 lines of pure LF
(0 CRLF); HEAD is 816 lines of pure CRLF plus 15 LF-only lines. `git diff --numstat` shows
827 insertions / 812 deletions, while `git diff --ignore-all-space --numstat` shows 15/0 —
i.e. 96% of the diff is line-ending churn. The repo has no `.gitattributes`, and the sibling
files (`src/core-interfaces.ts`, `types/index.d.ts`, `package.json`) remain pure LF, so the
file now has mixed line terminators against its peers. Effect: `git blame` on the file points
every line at this phase, future diffs in it are noisy, and cross-platform edits are fragile.
**Fix:**
```bash
# Restore LF for the whole file, keeping the PRESET_CLASS block:
cd E:/git/PptxGenJS
sed -i 's/\r$//' src/core-enums.ts
git add src/core-enums.ts   # as part of a dedicated chore commit, e.g. `docs(02): ...` per repo policy
# Optionally add .gitattributes (`* text=auto eol=lf` or a targeted rule) to pin the convention.
```

### WR-02: MANIFEST.json claims "re-run to reproduce" but nothing regenerates or checks it

**File:** `src/animations/MANIFEST.json:3`
**Issue:** The header field reads `"generator": "one-shot export from
src/animations/{entrance,emphasis,exit,path}.ts (plan 02-05 Task 1); re-run to reproduce,
never hand-edit"`, yet no script writes MANIFEST.json (the generator
`scripts/gen-animation-templates.cjs` emits only the four template modules), the
`gen:animations:check` script does not cover it, and no test asserts manifest↔library
parity. Parity is good today (verified: 168 rows matching the runtime templates exactly —
counts `entr:88 emph:37 exit:42 path:1`, sources `sample:81 derived:71 handwritten:16`, no
missing/duplicate keys, all `effectNames`/`alternateFor` entries resolvable in the registry),
but nothing enforces it, so the manifest can drift silently from the generated modules while
its header still tells a maintainer to "re-run to reproduce" — an instruction that currently
has no command behind it.
**Fix:** Either (a) extend `scripts/gen-animation-templates.cjs` (or a new script) to emit
MANIFEST.json from the in-memory template tables and include it in `checkAll`'s byte
comparison, or (b) soften the header to a one-shot snapshot statement ("exported once; no
script regenerates this file; edit the template modules and this manifest together"). Option
(a) is preferable since the manifest is the only cross-referenced inventory of the 168 rows.

### WR-03: resolveEffect(null opts) throws a raw TypeError instead of the documented error contract

**File:** `src/animations/registry.ts:1951`
**Issue:** `resolveEffect(effect, opts = {})` accesses `opts.type` before any guard, so
`resolveEffect('fadeIn', null)` throws the raw `TypeError: Cannot read properties of null
(reading 'type')` (verified by running through `tests/load-animation-module.cjs`) instead of
the documented friendly contract `ERROR: resolveEffect() error: …`. The neighbouring guards
are consistent — `direction: 123` and `type: 'bogus'` both produce friendly
`resolverError` messages — so the `null`/`undefined`-object hole is an inconsistency, and a
JS caller (this is a published JS API surface) can hit it.
**Fix:**
```ts
export function resolveEffect(effect: string, opts: ResolveOptions = {}): ResolveResult {
  if (opts === null || typeof opts !== 'object') {
    throw resolverError('resolveEffect', 'options 必须是对象（可为省略的默认 {}）');
  }
  ...
```
and add a `resolveEffect('fadeIn', null)` case to `tests/animation-params.test.cjs`.

## Info

### IN-01: Dead duplicate direction assignment in resolveEffect

**File:** `src/animations/registry.ts:2053-2056`
**Issue:** `if (entry.effect !== activeEntry.effect) { /* 把来源记下来 */ result.direction =
directionKey; }` is redundant: `result.direction` is already assigned unconditionally at
`src/animations/registry.ts:2043-2045`, so the condition and the comment ("record the
origin") describe work that is not actually done here. Behaviour is unchanged, but the block
misleads readers into thinking direction recording is conditional.
**Fix:** Delete lines 2053-2056, or reduce the comment to point at the unconditional
assignment at 2043-2045.

### IN-02: Self-referential mirror comment in types/index.d.ts

**File:** `types/index.d.ts:2836`
**Issue:** The comment above the animation types says "The same five names are mirrored in
`types/index.d.ts`" — inside `types/index.d.ts` itself. The actual mirror target is
`src/core-interfaces.ts:2039+`; the comment is a copy-paste from there.
**Fix:** Change the sentence to name `src/core-interfaces.ts` as the source of truth and
`types/index.d.ts` as the published mirror.

### IN-03: Dual-write regression test compares names only, but comments claim field-level drift detection

**File:** `tests/animation-templates.test.cjs:40-88`
**Issue:** `dualWriteProblems()` checks that the five names (`AnimationTemplate`,
`AnimationDirection`, `EffectMapping`, `ResolveOptions`, `ResolveResult`) are declared in
both `src/core-interfaces.ts` and `types/index.d.ts` (a name-presence regex), yet comments in
both type files claim the test "fails the regression when one side drifts". Field-level
drift — e.g. adding a new `EffectMapping` field on one side only — is undetected. The two
blocks are field-for-field identical today (verified), and the d.ts block ships to npm
(`package.json` `files: ["dist","types"]`), so drift would publish a stale type.
**Fix:** Extend `dualWriteProblems()` to diff a normalized field list (member names of each
of the five types) across both files, or soften the comments in
`src/core-interfaces.ts`/`types/index.d.ts` to "guards that all five names exist on both
sides".

### IN-04: Generator emits template XML as an unescaped single-quoted TS literal

**File:** `scripts/gen-animation-templates.cjs:474-475`
**Issue:** `buildModuleText` emits each template body as
`lines.push(\`      '${template.xml}',\`)` with no escaping of `'` or `\`. Any future
template whose XML contains a single quote or backslash would generate syntactically broken
or semantically wrong TypeScript, and no gate (the generator's own `--check`, or
`assert-animation-templates.cjs`) would catch the corruption at generation time. All current
bodies are clean, so nothing is broken today.
**Fix:** Escape before emitting, e.g.
`const lit = template.xml.replace(/\\/g, '\\\\').replace(/'/g, "\\'");` then push
`` `'${lit}',` `` — or emit the bodies as JSON-string literals.

### IN-05: getRegistryEntry returns the live shared registry entry

**File:** `src/animations/registry.ts:1881-1892`
**Issue:** `getRegistryEntry(effect)` returns `ANIMATION_REGISTRY[effect]` directly, handing
callers the live, shared entry object; any caller mutation (e.g.
`getRegistryEntry('fadeIn').defaultDuration = 1`) silently corrupts global registry state
for every subsequent resolver call. The prototype-pollution and non-string guards on the
function are correct.
**Fix:** Return a shallow copy (`return { ...ANIMATION_REGISTRY[effect] }`) — the entry's
own fields are all primitives or small records (`paramsRules`), and `resolveEffect` already
copies `paramsRules` when seeding; document that `paramsRules` is still shared or copy it
too.

### IN-06: Browser-safety test misses `node:`-prefixed specifiers and other Node globals

**File:** `tests/animation-templates.test.cjs:769-780`
**Issue:** The scan only matches `from 'fs'` / `from 'path'` and `require('fs')` /
`require('path')` patterns. It would not catch `from 'node:fs'`, `require('node:path')`,
or references to `process`, `Buffer`, `__dirname` — all of which break a browser bundle.
The shipped modules are clean today; the check is just narrower than its stated goal.
**Fix:** Broaden the regexes to `(fs|path)` after an optional `node:` prefix, and add
`/\bprocess\.|\bBuffer\b|__dirname/` to the scanned set (excluding the test file itself).

---

_Open objectives: none — the review and its disposition are recorded in this file and
`02-REVIEW-DISPOSITION.md`; all findings default to `open` per the disposition step._
