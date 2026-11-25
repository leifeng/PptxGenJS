---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "效果名作废后整个动画回归套件一直红着，而这份债务的归属被基线选点掩盖了"
  - id: WR-02
    severity: warning
    disposition: open
    title: "D-35 让库内正文偏离语料，而没有任何闸门比对「库内正文 ↔ 语料切片」"
  - id: WR-03
    severity: warning
    disposition: open
    title: "注入守卫的判定粒度错了 —— 它看的是\"整段有没有 grpId\"，真正要判的是\"内层行为 cTn 有没有 grpId\""
  - id: WR-04
    severity: warning
    disposition: open
    title: "「找不到内层 cTn 就抛错」是不可达的状态守卫"
  - id: IN-01
    severity: info
    disposition: open
    title: "demo 基线里的 `EFFECT_COUNT = 103` 与 `+ 8` 是两处魔法数，注释描述的意图与断言实际守的东西对不上"
  - id: IN-02
    severity: info
    disposition: open
    title: "控制台把实时值印成了「基线」，与真正被断言的常量不是同一个数"
  - id: IN-03
    severity: info
    disposition: open
    title: "MANIFEST 的 `hasGrpId` 语义被 D-35 改掉了，但字段本身没有自解释"
  - id: IN-04
    severity: info
    disposition: open
    title: "决策号 D-35 被复用于两套不同内容，且上一套的说法还留在源码注释里"
  - id: IN-05
    severity: info
    disposition: open
    title: "D-35 的 8 键清单在生成器与测试里各存一份，靠人工同步"
  - id: IN-06
    severity: info
    disposition: open
    title: "工作树里还有未审查的改动、二进制产物，以及两个仍在用已作废效果名的新 demo 脚本"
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
open: 10
total: 21
recorded: 2026-11-25T09:22:18.516Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| WR-05 | warning | fixed | 02-REVIEW-FIX.md (not in the current review) |
| WR-06 | warning | deferred | deferred to Phase 03/04/05 - 参数机制实例化或裁剪 (not in the current review) |
| WR-07 | warning | deferred | deferred to Phase 04/05 - 错误类型面可见性 (not in the current review) |
| IN-07 | info | deferred | deferred to Phase 03/04/05 - 行为标记表校正 (not in the current review) |
| IN-08 | info | deferred | deferred to Phase 03/04/05 - 守卫错误包装形态 (not in the current review) |
| IN-09 | info | deferred | deferred to Phase 03/04/05 - main() try/catch 包装 (not in the current review) |
| IN-10 | info | deferred | deferred to Phase 03/04/05 - 断言强度补强 (not in the current review) |
| IN-11 | info | deferred | deferred to Phase 04/05 - 守卫脚本解耦 tests/ 加载器 (not in the current review) |
| IN-12 | info | deferred | deferred to Phase 05 - 发布面检查合流 (not in the current review) |
| IN-13 | info | deferred | deferred to phase close-out - 同步 STATE.md/ROADMAP.md 完成度口径 (not in the current review) |
| IN-14 | info | deferred | deferred to phase close-out - 同步 PROJECT.md/ROADMAP.md/REQUIREMENTS.md 旧口径 (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
