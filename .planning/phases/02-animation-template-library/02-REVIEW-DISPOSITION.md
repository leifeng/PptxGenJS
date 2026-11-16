---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "Whole-file CRLF rewrite of src/core-enums.ts turns a 15-line change into an 827/812 diff"
  - id: WR-02
    severity: warning
    disposition: open
    title: "MANIFEST.json claims \"re-run to reproduce\" but nothing regenerates or checks it"
  - id: WR-03
    severity: warning
    disposition: open
    title: "resolveEffect(null opts) throws a raw TypeError instead of the documented error contract"
  - id: IN-01
    severity: info
    disposition: open
    title: "Dead duplicate direction assignment in resolveEffect"
  - id: IN-02
    severity: info
    disposition: open
    title: "Self-referential mirror comment in types/index.d.ts"
  - id: IN-03
    severity: info
    disposition: open
    title: "Dual-write regression test compares names only, but comments claim field-level drift detection"
  - id: IN-04
    severity: info
    disposition: open
    title: "Generator emits template XML as an unescaped single-quoted TS literal"
  - id: IN-05
    severity: info
    disposition: open
    title: "getRegistryEntry returns the live shared registry entry"
  - id: IN-06
    severity: info
    disposition: open
    title: "Browser-safety test misses `node:`-prefixed specifiers and other Node globals"
open: 9
total: 9
recorded: 2026-11-16T11:51:54.282Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
