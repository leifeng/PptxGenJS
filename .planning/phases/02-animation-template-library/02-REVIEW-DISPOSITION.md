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
    disposition: deferred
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
    disposition: deferred
    title: "necessity / Generality without instantiation —— paramsRules 参数机制零实例化，形状与数值校验分支永不执行"
  - id: WR-07
    severity: warning
    disposition: deferred
    title: "错误码挂在 Error 实例上但返回类型不可见，类型面上无法按码分支"
  - id: IN-01
    severity: info
    disposition: deferred
    title: "死代码 —— comboPresetKeys 恒为空集，其组合体分支不可达"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "注册表以可变活对象导出，103 条不变量可被调用方改写"
  - id: IN-03
    severity: info
    disposition: deferred
    title: "CLI 把全库逐条断言跑了两遍，且 usage 出口码与其它脚本不一致"
  - id: IN-04
    severity: info
    disposition: deferred
    title: "四个新探针函数超 50 行，probeManifestShapeAndOrder 达 134 行"
  - id: IN-05
    severity: info
    disposition: deferred
    title: "103 / 104 以字面量在四处重复"
  - id: IN-06
    severity: info
    disposition: deferred
    title: "文件头约 330 行纯注释 AC 对照表，注释体量超过代码且无脚本校验其真伪"
  - id: IN-07
    severity: info
    disposition: deferred
    title: "注释与代码矛盾 —— BEHAVIOUR_TAGS 里确实含 'set'"
  - id: IN-08
    severity: info
    disposition: deferred
    title: "wrapGuardFailure 靠字符串切片剥内嵌守卫前缀"
  - id: IN-09
    severity: info
    disposition: deferred
    title: "compare-wps-corpus.cjs 的 main() 没有 try/catch"
  - id: IN-10
    severity: info
    disposition: deferred
    title: "断言标签宣称 \"exactly one entry\"，实际只查存在性"
  - id: IN-11
    severity: info
    disposition: deferred
    title: "守卫脚本运行时依赖 tests/ 内部加载器；兼容层区块靠源码文本匹配定位"
  - id: IN-12
    severity: info
    disposition: deferred
    title: "--check 内嵌的发布面检查窄于 publish:check"
  - id: IN-13
    severity: info
    disposition: deferred
    title: "阶段追踪行与本阶段完成度不同步，且 STATE.md 内部自相矛盾（本阶段引入）"
  - id: IN-14
    severity: info
    disposition: deferred
    title: "计划文档层仍以已作废口径描述 Phase 2 的交付（既存，非本阶段引入）"
open: 0
total: 21
recorded: 2026-11-25T06:23:42.427Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 02-REVIEW-FIX.md |
| WR-02 | warning | fixed | 02-REVIEW-FIX.md |
| WR-03 | warning | deferred | deferred to Phase 03 - 批次窗口/过期文案整改 |
| WR-04 | warning | fixed | 02-REVIEW-FIX.md |
| WR-05 | warning | fixed | 02-REVIEW-FIX.md |
| WR-06 | warning | deferred | deferred to Phase 03/04/05 - 参数机制实例化或裁剪 |
| WR-07 | warning | deferred | deferred to Phase 04/05 - 错误类型面可见性 |
| IN-01 | info | deferred | deferred to Phase 03 - 组合体族命名分族 |
| IN-02 | info | deferred | deferred to Phase 04/05 - 导出面收敛 |
| IN-03 | info | deferred | deferred to Phase 03/04/05 - 断言 harness 双跑与退出码统一 |
| IN-04 | info | deferred | deferred to Phase 03/04/05 - 探针函数拆分 |
| IN-05 | info | deferred | deferred to Phase 03/04/05 - 103/104 常量收敛 |
| IN-06 | info | deferred | deferred to Phase 05 - 注释对照表自校验 |
| IN-07 | info | deferred | deferred to Phase 03/04/05 - 行为标记表校正 |
| IN-08 | info | deferred | deferred to Phase 03/04/05 - 守卫错误包装形态 |
| IN-09 | info | deferred | deferred to Phase 03/04/05 - main() try/catch 包装 |
| IN-10 | info | deferred | deferred to Phase 03/04/05 - 断言强度补强 |
| IN-11 | info | deferred | deferred to Phase 04/05 - 守卫脚本解耦 tests/ 加载器 |
| IN-12 | info | deferred | deferred to Phase 05 - 发布面检查合流 |
| IN-13 | info | deferred | deferred to phase close-out - 同步 STATE.md/ROADMAP.md 完成度口径 |
| IN-14 | info | deferred | deferred to phase close-out - 同步 PROJECT.md/ROADMAP.md/REQUIREMENTS.md 旧口径 |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
