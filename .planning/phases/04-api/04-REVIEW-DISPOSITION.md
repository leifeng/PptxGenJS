---
phase: 04
review: 04-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "gen-xml 注释把「写盘期没有读取路径」写成「调用期已全部拒绝」"
  - id: WR-02
    severity: warning
    disposition: open
    title: "PROJECT.md 的「方向落地」行仍描述两条已退役的写法"
  - id: WR-03
    severity: warning
    disposition: open
    title: "公开类型声称 addAnimation() 抛 E-ANIM-104，该路径实际不带错误码"
  - id: IN-01
    severity: info
    disposition: open
    title: "103/107 已无 throw 点，其守卫镜像常量成为死定义"
  - id: IN-02
    severity: info
    disposition: open
    title: "契约守卫在真正的回归上会先崩成 TypeError，丢掉具名 FAIL"
open: 5
total: 5
recorded: 2026-12-01T15:13:16.480Z
---

# Phase 04: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
