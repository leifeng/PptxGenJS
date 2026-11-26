---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "比较器把 grpId 事实重新降级成「整段文本有没有 grpId」，与生成器/harness 的内层判定直接冲突"
  - id: WR-02
    severity: warning
    disposition: open
    title: "assertTemplate 的 grpId 结论绑在调用方传入的 key 字符串上，harness 不再守「hasGrpId = 语料事实」这条核心契约"
  - id: WR-03
    severity: warning
    disposition: open
    title: "消费这套 grpId 契约的测试套件没跟上 —— 导出名对不上，且测试侧的 hasGrpId 语义与新契约相反"
  - id: WR-04
    severity: warning
    disposition: open
    title: "「内层 cTn 没有 presetID 就抛错」是不可达的状态守卫（上一轮同一条未闭环）"
  - id: IN-01
    severity: info
    disposition: open
    title: "hasGrpId 这个事实只活在 MANIFEST 里，运行时模板模块不携带它"
  - id: IN-02
    severity: info
    disposition: open
    title: "「全模板 grpId 恰好 1 个」这条规则与它自己的报错文案不一致"
  - id: IN-03
    severity: info
    disposition: open
    title: "D-08 十字段契约在两个文件里各存一份"
  - id: IN-04
    severity: info
    disposition: open
    title: "比较器在跑库闸门与自检之前就写盘 KEY-MAPPING.md"
  - id: IN-05
    severity: info
    disposition: open
    title: "引擎侧注释描述的「模板没有 __GRPID__ 占位符」分支今天已不可达"
  - id: IN-06
    severity: info
    disposition: open
    title: "库闸门靠「复刻发射器的字符串字面量格式」读回模板正文"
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
recorded: 2026-11-26T10:17:22.771Z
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
