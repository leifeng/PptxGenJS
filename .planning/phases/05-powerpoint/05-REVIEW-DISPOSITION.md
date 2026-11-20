---
phase: 05
review: 05-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "库内 `emph:1:2` / `emph:7:2` 模板缺 `grpId`，R2 双向规则判 fail，默认开启的闸门让 `write()` 对合法配置抛错"
  - id: WR-01
    severity: warning
    disposition: open
    title: "公开的 `validateAnimations()` 会把引擎异常抛给调用方，违背自身文档「校验不通过不抛错」"
  - id: WR-02
    severity: warning
    disposition: open
    title: "写盘路径上的引擎异常带 `addAnimation()` 前缀，与本阶段写定的 `write()` 前缀契约相反"
  - id: WR-03
    severity: warning
    disposition: open
    title: "关闭闸门后 pptx 级汇总报告不标「已跳过」，summary 读起来像「全部通过」"
  - id: IN-01
    severity: info
    disposition: open
    title: "校验上下文里的 `trigger` 字段从不读取（generality without instantiation）"
  - id: IN-02
    severity: info
    disposition: open
    title: "R6 只拿 combo 效果的第 1 张模板做模板库对照"
  - id: IN-03
    severity: info
    disposition: open
    title: "校验「成功」也写进警告通道"
  - id: IN-04
    severity: info
    disposition: open
    title: "`getTemplateByPresetKey()` 的返回值被丢弃，查表结果不参与判定"
open: 8
total: 8
recorded: 2026-11-20T02:11:46.102Z
---

# Phase 05: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
