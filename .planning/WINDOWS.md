---
schema_version: 1
open_count: 0
waived_count: 0
fixed_count: 4
total_count: 4
last_updated: 2026-11-16T07:44:24.764Z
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
  }
]
````
