---
phase: 05
review: 05-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "05-08 新增的写盘 catch 把**所有**渲染异常（含与动画无关的）改写成「动画时序渲染失败」，并配一条只谈 `addAnimation()` 的修复建议"
  - id: WR-02
    severity: warning
    disposition: open
    title: "闸门关闭时渲染失败被折算成 `ok=true`，summary 也不报错误计数，而 `write()` 仍会抛错——预检结论与写盘结果相反"
  - id: WR-03
    severity: warning
    disposition: open
    title: "校验上下文与引擎渲染口径不一致：方向参数（写法 B）下 R6/R7 对照的不是实际渲染的那张模板，`gen-xml.ts:2119-2121` 的「与引擎一致」注释不成立"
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
  - id: IN-05
    severity: info
    disposition: open
    title: "R6 在公开 API 路径上恒为 pass（不可能状态守卫）"
  - id: IN-06
    severity: info
    disposition: open
    title: "`engine.ts` 的不变式注释在 05-07 之后已过期，与同文件后续注释矛盾"
  - id: IN-07
    severity: info
    disposition: open
    title: "`MANIFEST.json` 在 05-07 被手改，与自身「never hand-edit」的抬头冲突，且仓内没有任何生成/校验入口"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "库内 `emph:1:2` / `emph:7:2` 模板缺 `grpId`，R2 双向规则判 fail，默认开启的闸门让 `write()` 对合法配置抛错"
open: 10
total: 11
recorded: 2026-11-20T09:35:28.576Z
---

# Phase 05: Code Review Disposition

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
| IN-07 | info | open | - |
| CR-01 | critical | fixed | fixed in 05-07 (commit 0fca4622); re-verified in 05-REVIEW.md (round 2) and 05-VERIFICATION.md (round 2) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
