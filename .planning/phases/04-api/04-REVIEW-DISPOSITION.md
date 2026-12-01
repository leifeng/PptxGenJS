---
phase: 04
review: 04-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "gen-xml 注释把「写盘期没有读取路径」写成「调用期已全部拒绝」"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "PROJECT.md 的「方向落地」行仍描述两条已退役的写法"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "公开类型声称 addAnimation() 抛 E-ANIM-104，该路径实际不带错误码"
  - id: IN-01
    severity: info
    disposition: skipped
    title: "103/107 已无 throw 点，其守卫镜像常量成为死定义"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "契约守卫在真正的回归上会先崩成 TypeError，丢掉具名 FAIL"
open: 0
total: 5
recorded: 2026-12-01T15:13:16.480Z
---

# Phase 04: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | eef461a8 |
| WR-02 | warning | fixed | 7028da84 |
| WR-03 | warning | fixed | dc8adff8 |
| IN-01 | info | skipped | wont-fix：错误码表是 D-10 的对外契约，退役只发生在 throw 点，表结构按计划原样保留；删掉 103/107 会把七码表缩成五码并改动守卫副本，超出本轮「只对齐文档」的纪律 |
| IN-02 | info | fixed | 28d87f9e |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
