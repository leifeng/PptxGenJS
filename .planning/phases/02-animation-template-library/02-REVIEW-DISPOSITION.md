---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "未知或拼错的旗标会静默走写盘分支，覆盖 5 个受跟踪生成物"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "恒真断言 —— 「distinct bodies」分支从不统计去重后的正文"
  - id: WR-03
    severity: warning
    disposition: open
    title: "`assertNothingWritten` 第 2/3 道检查复用错误文案，把「过期/不同批」误报为「--check 改了文件」"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "受跟踪的生成物 KEY-MAPPING.md 在 --check 模式下从不被比对，可静默漂移"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "resolveEffect 的第二参传 null 会抛裸 TypeError，绕过文档化的错误契约"
  - id: WR-06
    severity: warning
    disposition: open
    title: "necessity / Generality without instantiation —— paramsRules 参数机制零实例化，形状与数值校验分支永不执行"
  - id: WR-07
    severity: warning
    disposition: open
    title: "错误码挂在 Error 实例上但返回类型不可见，类型面上无法按码分支"
  - id: IN-01
    severity: info
    disposition: open
    title: "死代码 —— comboPresetKeys 恒为空集，其组合体分支不可达"
  - id: IN-02
    severity: info
    disposition: open
    title: "注册表以可变活对象导出，103 条不变量可被调用方改写"
  - id: IN-03
    severity: info
    disposition: open
    title: "CLI 把全库逐条断言跑了两遍，且 usage 出口码与其它脚本不一致"
  - id: IN-04
    severity: info
    disposition: open
    title: "四个新探针函数超 50 行，probeManifestShapeAndOrder 达 134 行"
  - id: IN-05
    severity: info
    disposition: open
    title: "103 / 104 以字面量在四处重复"
  - id: IN-06
    severity: info
    disposition: open
    title: "文件头约 330 行纯注释 AC 对照表，注释体量超过代码且无脚本校验其真伪"
  - id: IN-07
    severity: info
    disposition: open
    title: "注释与代码矛盾 —— BEHAVIOUR_TAGS 里确实含 'set'"
  - id: IN-08
    severity: info
    disposition: open
    title: "wrapGuardFailure 靠字符串切片剥内嵌守卫前缀"
  - id: IN-09
    severity: info
    disposition: open
    title: "compare-wps-corpus.cjs 的 main() 没有 try/catch"
  - id: IN-10
    severity: info
    disposition: open
    title: "断言标签宣称 \"exactly one entry\"，实际只查存在性"
  - id: IN-11
    severity: info
    disposition: open
    title: "守卫脚本运行时依赖 tests/ 内部加载器；兼容层区块靠源码文本匹配定位"
  - id: IN-12
    severity: info
    disposition: open
    title: "--check 内嵌的发布面检查窄于 publish:check"
  - id: IN-13
    severity: info
    disposition: open
    title: "阶段追踪行与本阶段完成度不同步，且 STATE.md 内部自相矛盾（本阶段引入）"
  - id: IN-14
    severity: info
    disposition: open
    title: "计划文档层仍以已作废口径描述 Phase 2 的交付（既存，非本阶段引入）"
open: 17
total: 21
recorded: 2026-11-25T06:23:06.671Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 02-REVIEW-FIX.md |
| WR-02 | warning | fixed | 02-REVIEW-FIX.md |
| WR-03 | warning | open | - |
| WR-04 | warning | fixed | 02-REVIEW-FIX.md |
| WR-05 | warning | fixed | 02-REVIEW-FIX.md |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |
| IN-09 | info | open | - |
| IN-10 | info | open | - |
| IN-11 | info | open | - |
| IN-12 | info | open | - |
| IN-13 | info | open | - |
| IN-14 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
