---
phase: 03
review: 03-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "退场隐藏时刻把 `config.delay` 加了两次——相对延时被当成绝对时刻写进 `<p:cond>`"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "R2 名为“grpId 页内唯一”，实现却从不检查重复"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "R4 在整页没有任何 `nodeType` 时直接判 `na`，恰好放过了“效果节点缺 nodeType”"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "无 `<p:timing>` 但 `ctx.effects` 非空时同时返回 `skipped=true` 与 `ok=false`，写盘路径会把失败吞掉"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "公共类型 `AnimationValidationRuleResult` 缺少运行时会返回的 `note` 字段"
  - id: WR-05
    severity: warning
    disposition: fixed
    title: "公共 `AnimationConfig.direction` 仍被声明为可用，但运行时对任何 direction 都抛错；文档还引用了不存在的 `assertDirection`"
  - id: WR-06
    severity: warning
    disposition: fixed
    title: "`path_right` 效果级 cTn 自带的 `accel`/`decel` 永远不会被显式 `easing: {accel:0, decel:0}` 清掉；`behaviorCtnStarts` 的注释前提与模板事实不符"
  - id: WR-07
    severity: warning
    disposition: fixed
    title: "`easing` 被写到 `<p:set>` 的可见性切换上（4 条 stretch 模板的 set 不是 `dur=\"1\"`）"
  - id: WR-08
    severity: warning
    disposition: fixed
    title: "校验器与 Phase 5 审计测试在断言前 `process.exit(0)`，`npm test` 的绿灯不覆盖本阶段新增的 `validate.ts`"
  - id: WR-09
    severity: warning
    disposition: fixed
    title: "退场隐藏时刻的测试把错误公式固化成期望（2999）"
  - id: WR-10
    severity: warning
    disposition: fixed
    title: "`compare-wps-corpus.cjs` 在模块加载时无条件执行 `main()`，被 require 时会写文件并可能 `process.exit(1)`"
  - id: WR-11
    severity: warning
    disposition: fixed
    title: "`gen-animation-templates.cjs --check` 的“未写盘”判断依赖 2 秒 mtime 批次窗口，可能误报正确的工作区"
  - id: WR-12
    severity: warning
    disposition: fixed
    title: "`duration` / `delay` / `repeatCount` 没有 32 位上界，能产出非法 `p:ST_TLTime` 字面量"
  - id: WR-13
    severity: warning
    disposition: skipped
    title: "幽灵需求——为已关闭的参数面维护的幅度告警与 `params` 透传管线永远不会生效"
  - id: IN-01
    severity: info
    disposition: open
    title: "注册表导出数量注释过期：写着 11 个，实际是 7 个"
  - id: IN-02
    severity: info
    disposition: open
    title: "`deriveFillForEffect` 的 `family` 参数从未被使用，`familyOfEffect` 只为它计算一次"
  - id: IN-03
    severity: info
    disposition: open
    title: "`easing` 不走 `pickExtension`，`extensions.easing` 被静默忽略，与其它扩展键的优先级规则不一致"
  - id: IN-04
    severity: info
    disposition: open
    title: "两处同名 `EffectMapping` 形状不一致：公共镜像声明了运行时永远不填的字段，又漏了运行时实际有的字段"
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
open: 7
total: 21
recorded: 2026-11-30T09:09:53.053Z
---

# Phase 03: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 03-REVIEW-FIX.md |
| WR-01 | warning | fixed | 03-REVIEW-FIX.md |
| WR-02 | warning | fixed | 03-REVIEW-FIX.md |
| WR-03 | warning | fixed | 03-REVIEW-FIX.md |
| WR-04 | warning | fixed | 03-REVIEW-FIX.md |
| WR-05 | warning | fixed | 03-REVIEW-FIX.md |
| WR-06 | warning | fixed | 03-REVIEW-FIX.md |
| WR-07 | warning | fixed | 03-REVIEW-FIX.md |
| WR-08 | warning | fixed | 03-REVIEW-FIX.md |
| WR-09 | warning | fixed | 03-REVIEW-FIX.md |
| WR-10 | warning | fixed | 03-REVIEW-FIX.md |
| WR-11 | warning | fixed | 03-REVIEW-FIX.md |
| WR-12 | warning | fixed | 03-REVIEW-FIX.md |
| WR-13 | warning | skipped | 03-REVIEW-FIX.md |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - (not in the current review) |
| IN-06 | info | open | - (not in the current review) |
| IN-07 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
