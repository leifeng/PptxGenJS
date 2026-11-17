---
phase: 03
review: 03-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "The `fill` derivation inverts the value PowerPoint itself writes for every entrance and exit template"
  - id: WR-02
    severity: warning
    disposition: open
    title: "An explicit `fill` is silently dropped for the five templates whose behavior node has no `fill` attribute"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The two public entry points do not present the same error prefix"
  - id: WR-04
    severity: warning
    disposition: open
    title: "`paramsRulesForPresetKey` falls back to the union of *all* library rules, making the whitelist vacuous for the 59 template keys no effect references"
  - id: WR-05
    severity: warning
    disposition: open
    title: "`duration` / `delay` accept values whose string form is not a legal `xsd:unsignedInt`"
  - id: WR-06
    severity: warning
    disposition: open
    title: "The code comment states a `grpId` / `<p:bldP>` invariant that the code does not implement"
  - id: WR-07
    severity: warning
    disposition: open
    title: "The spid is resolved against the slide-object index at *call* time, but `src/gen-xml.ts` numbers the same objects at *generation* time"
  - id: IN-01
    severity: info
    disposition: open
    title: "The new public methods are not declared on either public type surface"
  - id: IN-02
    severity: info
    disposition: open
    title: "`AnimationConfig` parity between the two type surfaces is exact — keep it that way"
  - id: IN-03
    severity: info
    disposition: open
    title: "`easing` and `params` are validated but deliberately never enter `<p:timing>`"
  - id: IN-04
    severity: info
    disposition: open
    title: "The presetKey branch performs a redundant second template lookup"
  - id: IN-05
    severity: info
    disposition: open
    title: "Merged `params` lose their per-effect association"
  - id: IN-06
    severity: info
    disposition: open
    title: "The `if (!owner) throw` branch in `planTriggerTree` is unreachable"
  - id: IN-07
    severity: info
    disposition: open
    title: "`templateMetaFor`'s \"unknown key\" branch is already defended by the registry"
open: 14
total: 14
recorded: 2026-11-17T11:24:30.641Z
---

# Phase 03: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
