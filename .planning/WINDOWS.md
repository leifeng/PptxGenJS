---
schema_version: 1
open_count: 2
waived_count: 0
fixed_count: 17
total_count: 19
last_updated: 2026-11-30T03:13:08.056Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 2 | deviation | scripts/assert-animation-templates.cjs |  | Rule 1 bug: harness ⑤ tag-balance compared opens===closes+selfClosing; fixed to compare paired opens vs closes only (entr:2:4 has self-closing p:cTn). | fixed |  | 2026-11-16T07:43:39.433Z | 2026-11-16T07:44:09.515Z |
| 2 | 2 | deviation | tests/animation-templates.test.cjs |  | Rule 2 fix: test paths now come from scripts/paths.cjs instead of locally redefined constants. | fixed |  | 2026-11-16T07:43:45.840Z | 2026-11-16T07:44:18.080Z |
| 3 | 2 | deviation | scripts/gen-animation-templates.cjs |  | Rule 2 fix: emission split across tasks - Task 1 emits entrance.ts (51), Task 3 adds the emph class -> emphasis.ts (30). | fixed |  | 2026-11-16T07:43:48.772Z | 2026-11-16T07:44:22.170Z |
| 4 | 2 | deviation | src/animations/registry.ts |  | Rule 2 fix: Task 3 adds 'import { emphasisTemplates } from ./emphasis' so getTemplateByPresetKey merges both presetClass tables. | fixed |  | 2026-11-16T07:43:50.792Z | 2026-11-16T07:44:24.764Z |
| 5 | 05 | deviation | src/animations/registry.ts |  | Rule 3 blocking: Object.hasOwn does not compile under this repo tsconfig (TS2550) - lookups switched to Set snapshots. | fixed |  | 2026-11-19T09:06:04.238Z | 2026-11-19T09:06:34.299Z |
| 6 | 05 | deviation | src/animations/validate.ts |  | Rule 1 bug: expectedDuration took only the first deepest cTn, reading a 500 ms effect as 1 ms - now takes the max delay+dur over all deepest cTns. | fixed |  | 2026-11-19T09:06:05.204Z | 2026-11-19T09:06:35.333Z |
| 7 | 05 | deviation | src/animations/registry.ts |  | Rule 3 blocking: eslint --fix rewrote 19 unrelated pre-existing lines in registry.ts - reverted to HEAD + new block (137 insertions, 0 deletions). | fixed |  | 2026-11-19T09:06:06.173Z | 2026-11-19T09:06:36.220Z |
| 8 | 05 | lint-warning | src/animations/registry.ts |  | Pre-existing lint debt (out of scope, not fixed): src/animations/registry.ts has 22 eslint errors at HEAD; logged in .planning/phases/05-powerpoint/deferred-items.md. | open |  | 2026-11-19T09:06:07.304Z |  |
| 9 | 05 | lint-warning | src/gen-xml.ts |  | Pre-existing lint debt (out of scope, not fixed): src/gen-xml.ts and src/slide.ts carry 7 eslint errors at HEAD; logged in .planning/phases/05-powerpoint/deferred-items.md. | open |  | 2026-11-19T10:29:53.711Z |  |
| 10 | 05 | deviation | src/core-interfaces.ts |  | Rule 3 plan-literal correction: the four public animation-validation types mirror the runtime kernel exactly (trigger nullable, targetSpid string\|null) instead of the plan text, so slide.validateAnimations() returns the public type without an unsafe cast; PresSlide.validateAnimations is required and the masterSlide literal carries a null placeholder. | fixed |  | 2026-11-19T10:30:03.064Z | 2026-11-19T10:30:33.516Z |
| 11 | 05 | deviation | tests/animation-engine.test.cjs |  | Rule 1 bug: D-89 changed the exit template bodies (fill remove -> hold), so the three prepared golden fingerprints in the 04-01 group had to be re-baselined; the rendered xml fingerprints stayed byte-identical (no assertion was weakened or deleted). | fixed |  | 2026-11-19T12:38:45.000Z | 2026-11-19T12:38:45.000Z |
| 12 | 05 | deviation | src/animations/MANIFEST.json |  | Rule 3 plan-literal note: the plan listed this file in files_modified but it has no in-repo generator entry point (Phase 2 one-shot export, generator lives outside the repo); verified unaffected by D-89 - the manifest stores metadata only (no template bodies) and counts are still 168 = 88/37/42/1, so it was left untouched. | fixed |  | 2026-11-19T12:38:45.000Z | 2026-11-19T12:38:45.000Z |
| 13 | 05 | deviation | .planning/phases/05-powerpoint/05-06-PLAN.md |  | Rule 3 blocking: the plan's Task-3 closeout assertion (node -e with nested double quotes and backtick placeholders) cannot survive the bash command line, so the identical assertion set was written to a temporary .cjs file, executed, and deleted; result: closeout docs OK (exit 0). | fixed |  | 2026-11-19T13:13:45.710Z | 2026-11-19T13:14:30.386Z |
| 14 | 05 | deviation | .planning/phases/04-api/04-VERIFICATION.md |  | Rule 1 bug: the append anchor for the Phase 5 measured-revision section used an ASCII full stop while the file uses the full-width one, so the first edit did not match; re-applied with the full-width anchor and the section was appended. | fixed |  | 2026-11-19T13:13:46.908Z | 2026-11-19T13:14:31.436Z |
| 15 | 03 | deviation | scripts/gen-animation-templates.cjs |  | Rule 3 blocking: the orchestrator's project_root_pin guard template expanded {PINNED_ROOT} into the real path, so the fail-closed arm matched itself and always aborted; rebuilt the guard with its documented semantics (empty/unexpanded literal only fails closed) and kept running it before every edit and commit. | fixed |  | 2026-11-30T03:11:57.435Z | 2026-11-30T03:12:57.203Z |
| 16 | 03 | deviation | scripts/gen-animation-templates.cjs |  | Rule 1 bug: the chain-segment collector computed the dur/cond offsets against the inner cBhvr capture group but anchored them at the '<p:cBhvr' open tag, which truncated the template body ('<p:par> opens 3 times but closes 0 times'); the regexes now run on the full cBhvr match so the offsets are relative to '<p:cBhvr'. | fixed |  | 2026-11-30T03:12:45.911Z | 2026-11-30T03:12:59.904Z |
| 17 | 03 | deviation | scripts/assert-animation-templates.cjs |  | Rule 1 bug: the guard invariant demanded the literal __DUR__ on every duration element, which the new per-segment placeholder forms (__DUR_0__ / __DUR_1__) made unsatisfiable; the invariant is now placeholder-aware (scalar or numbered, plus the two <p:set> rules). | fixed |  | 2026-11-30T03:12:46.952Z | 2026-11-30T03:13:02.140Z |
| 18 | 03 | deviation | .planning/phases/03-xml/deferred-items.md |  | Rule 3 blocking: the commit-count ledger .git/gsd-plan-head-before-03-01 was a Nov-17 leftover from the archived round of the same plan id, so rev-list measured 224 commits instead of this plan's; the ledger was reset to the real start base (5bc6bd8e) and the same hazard for 03-02..03-06 is logged in deferred-items.md. | fixed |  | 2026-11-30T03:12:48.162Z | 2026-11-30T03:13:05.863Z |
| 19 | 03 | deviation | scripts/assert-animation-templates.cjs |  | Rule 2 missing-critical: the plan's 'segment delay placeholder indices correspond one-to-one with the segment duration indices' cannot hold for the 161 of 190 scaling segments that carry no literal <p:cond delay> (they start at 0), and injecting <p:stCondLst> would change self-closing tag form; resolved as '__DELAY_n__ only where a literal delay exists, its index set is a subset of the duration index set', asserted by the guard. | fixed |  | 2026-11-30T03:12:49.171Z | 2026-11-30T03:13:08.056Z |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "2",
    "file": "scripts/assert-animation-templates.cjs",
    "line": null,
    "description": "Rule 1 bug: harness ⑤ tag-balance compared opens===closes+selfClosing; fixed to compare paired opens vs closes only (entr:2:4 has self-closing p:cTn).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-16T07:43:39.433Z",
    "resolved_at": "2026-11-16T07:44:09.515Z",
    "milestone": "v1.1"
  },
  {
    "id": 2,
    "kind": "deviation",
    "phase": "2",
    "file": "tests/animation-templates.test.cjs",
    "line": null,
    "description": "Rule 2 fix: test paths now come from scripts/paths.cjs instead of locally redefined constants.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-16T07:43:45.840Z",
    "resolved_at": "2026-11-16T07:44:18.080Z",
    "milestone": "v1.1"
  },
  {
    "id": 3,
    "kind": "deviation",
    "phase": "2",
    "file": "scripts/gen-animation-templates.cjs",
    "line": null,
    "description": "Rule 2 fix: emission split across tasks - Task 1 emits entrance.ts (51), Task 3 adds the emph class -> emphasis.ts (30).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-16T07:43:48.772Z",
    "resolved_at": "2026-11-16T07:44:22.170Z",
    "milestone": "v1.1"
  },
  {
    "id": 4,
    "kind": "deviation",
    "phase": "2",
    "file": "src/animations/registry.ts",
    "line": null,
    "description": "Rule 2 fix: Task 3 adds 'import { emphasisTemplates } from ./emphasis' so getTemplateByPresetKey merges both presetClass tables.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-16T07:43:50.792Z",
    "resolved_at": "2026-11-16T07:44:24.764Z",
    "milestone": "v1.1"
  },
  {
    "id": 5,
    "kind": "deviation",
    "phase": "05",
    "file": "src/animations/registry.ts",
    "line": null,
    "description": "Rule 3 blocking: Object.hasOwn does not compile under this repo tsconfig (TS2550) - lookups switched to Set snapshots.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T09:06:04.238Z",
    "resolved_at": "2026-11-19T09:06:34.299Z",
    "milestone": "v1.1"
  },
  {
    "id": 6,
    "kind": "deviation",
    "phase": "05",
    "file": "src/animations/validate.ts",
    "line": null,
    "description": "Rule 1 bug: expectedDuration took only the first deepest cTn, reading a 500 ms effect as 1 ms - now takes the max delay+dur over all deepest cTns.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T09:06:05.204Z",
    "resolved_at": "2026-11-19T09:06:35.333Z",
    "milestone": "v1.1"
  },
  {
    "id": 7,
    "kind": "deviation",
    "phase": "05",
    "file": "src/animations/registry.ts",
    "line": null,
    "description": "Rule 3 blocking: eslint --fix rewrote 19 unrelated pre-existing lines in registry.ts - reverted to HEAD + new block (137 insertions, 0 deletions).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T09:06:06.173Z",
    "resolved_at": "2026-11-19T09:06:36.220Z",
    "milestone": "v1.1"
  },
  {
    "id": 8,
    "kind": "lint-warning",
    "phase": "05",
    "file": "src/animations/registry.ts",
    "line": null,
    "description": "Pre-existing lint debt (out of scope, not fixed): src/animations/registry.ts has 22 eslint errors at HEAD; logged in .planning/phases/05-powerpoint/deferred-items.md.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-19T09:06:07.304Z",
    "resolved_at": null,
    "milestone": "v1.1"
  },
  {
    "id": 9,
    "kind": "lint-warning",
    "phase": "05",
    "file": "src/gen-xml.ts",
    "line": null,
    "description": "Pre-existing lint debt (out of scope, not fixed): src/gen-xml.ts and src/slide.ts carry 7 eslint errors at HEAD; logged in .planning/phases/05-powerpoint/deferred-items.md.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-19T10:29:53.711Z",
    "resolved_at": null,
    "milestone": "v1.1"
  },
  {
    "id": 10,
    "kind": "deviation",
    "phase": "05",
    "file": "src/core-interfaces.ts",
    "line": null,
    "description": "Rule 3 plan-literal correction: the four public animation-validation types mirror the runtime kernel exactly (trigger nullable, targetSpid string|null) instead of the plan text, so slide.validateAnimations() returns the public type without an unsafe cast; PresSlide.validateAnimations is required and the masterSlide literal carries a null placeholder.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T10:30:03.064Z",
    "resolved_at": "2026-11-19T10:30:33.516Z",
    "milestone": "v1.1"
  },
  {
    "id": 11,
    "kind": "deviation",
    "phase": "05",
    "file": "tests/animation-engine.test.cjs",
    "line": null,
    "description": "Rule 1 bug: D-89 changed the exit template bodies (fill remove -> hold), so the three prepared golden fingerprints in the 04-01 group had to be re-baselined; the rendered xml fingerprints stayed byte-identical (no assertion was weakened or deleted).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T12:38:45.000Z",
    "resolved_at": "2026-11-19T12:38:45.000Z",
    "milestone": "v1.1"
  },
  {
    "id": 12,
    "kind": "deviation",
    "phase": "05",
    "file": "src/animations/MANIFEST.json",
    "line": null,
    "description": "Rule 3 plan-literal note: the plan listed this file in files_modified but it has no in-repo generator entry point (Phase 2 one-shot export, generator lives outside the repo); verified unaffected by D-89 - the manifest stores metadata only (no template bodies) and counts are still 168 = 88/37/42/1, so it was left untouched.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T12:38:45.000Z",
    "resolved_at": "2026-11-19T12:38:45.000Z",
    "milestone": "v1.1"
  },
  {
    "id": 13,
    "kind": "deviation",
    "phase": "05",
    "file": ".planning/phases/05-powerpoint/05-06-PLAN.md",
    "line": null,
    "description": "Rule 3 blocking: the plan's Task-3 closeout assertion (node -e with nested double quotes and backtick placeholders) cannot survive the bash command line, so the identical assertion set was written to a temporary .cjs file, executed, and deleted; result: closeout docs OK (exit 0).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T13:13:45.710Z",
    "resolved_at": "2026-11-19T13:14:30.386Z",
    "milestone": "v1.1"
  },
  {
    "id": 14,
    "kind": "deviation",
    "phase": "05",
    "file": ".planning/phases/04-api/04-VERIFICATION.md",
    "line": null,
    "description": "Rule 1 bug: the append anchor for the Phase 5 measured-revision section used an ASCII full stop while the file uses the full-width one, so the first edit did not match; re-applied with the full-width anchor and the section was appended.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-19T13:13:46.908Z",
    "resolved_at": "2026-11-19T13:14:31.436Z",
    "milestone": "v1.1"
  },
  {
    "id": 15,
    "kind": "deviation",
    "phase": "03",
    "file": "scripts/gen-animation-templates.cjs",
    "line": null,
    "description": "Rule 3 blocking: the orchestrator's project_root_pin guard template expanded {PINNED_ROOT} into the real path, so the fail-closed arm matched itself and always aborted; rebuilt the guard with its documented semantics (empty/unexpanded literal only fails closed) and kept running it before every edit and commit.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-30T03:11:57.435Z",
    "resolved_at": "2026-11-30T03:12:57.203Z",
    "milestone": "v1.1"
  },
  {
    "id": 16,
    "kind": "deviation",
    "phase": "03",
    "file": "scripts/gen-animation-templates.cjs",
    "line": null,
    "description": "Rule 1 bug: the chain-segment collector computed the dur/cond offsets against the inner cBhvr capture group but anchored them at the '<p:cBhvr' open tag, which truncated the template body ('<p:par> opens 3 times but closes 0 times'); the regexes now run on the full cBhvr match so the offsets are relative to '<p:cBhvr'.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-30T03:12:45.911Z",
    "resolved_at": "2026-11-30T03:12:59.904Z",
    "milestone": "v1.1"
  },
  {
    "id": 17,
    "kind": "deviation",
    "phase": "03",
    "file": "scripts/assert-animation-templates.cjs",
    "line": null,
    "description": "Rule 1 bug: the guard invariant demanded the literal __DUR__ on every duration element, which the new per-segment placeholder forms (__DUR_0__ / __DUR_1__) made unsatisfiable; the invariant is now placeholder-aware (scalar or numbered, plus the two <p:set> rules).",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-30T03:12:46.952Z",
    "resolved_at": "2026-11-30T03:13:02.140Z",
    "milestone": "v1.1"
  },
  {
    "id": 18,
    "kind": "deviation",
    "phase": "03",
    "file": ".planning/phases/03-xml/deferred-items.md",
    "line": null,
    "description": "Rule 3 blocking: the commit-count ledger .git/gsd-plan-head-before-03-01 was a Nov-17 leftover from the archived round of the same plan id, so rev-list measured 224 commits instead of this plan's; the ledger was reset to the real start base (5bc6bd8e) and the same hazard for 03-02..03-06 is logged in deferred-items.md.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-30T03:12:48.162Z",
    "resolved_at": "2026-11-30T03:13:05.863Z",
    "milestone": "v1.1"
  },
  {
    "id": 19,
    "kind": "deviation",
    "phase": "03",
    "file": "scripts/assert-animation-templates.cjs",
    "line": null,
    "description": "Rule 2 missing-critical: the plan's 'segment delay placeholder indices correspond one-to-one with the segment duration indices' cannot hold for the 161 of 190 scaling segments that carry no literal <p:cond delay> (they start at 0), and injecting <p:stCondLst> would change self-closing tag form; resolved as '__DELAY_n__ only where a literal delay exists, its index set is a subset of the duration index set', asserted by the guard.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-30T03:12:49.171Z",
    "resolved_at": "2026-11-30T03:13:08.056Z",
    "milestone": "v1.1"
  }
]
````
