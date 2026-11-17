---
status: testing
phase: 03-xml
source: [03-VERIFICATION.md]
started: 2026-11-17T12:28:38Z
updated: 2026-11-17T12:28:38Z
---

> ⚠️ **为什么这 4 项必须由人来做**
>
> `03-VERIFICATION.md` 的结论是 `status: human_needed`：57 条 PLAN 真相里 53 条 ✓ VERIFIED、4 条 ⚠️ PRESENT_BEHAVIOR_UNVERIFIED，ROADMAP 的 5 条成功标准全部 ✓ VERIFIED，9 条需求 ID 全部有据可查、无 orphan、无 gaps。
>
> 剩下的 4 项共同点是**程序只能断言 XML 文本形状，判不出真实播放器的接受性与实时行为**：仓内既没有 XML 校验器，也没有 PowerPoint 实例。
>
> 这 4 项**都已在 `03-VERIFICATION.md` 的 `deferred:` 里登记为 Phase 5 的 COM 实测项**（依据 ROADMAP.md:110「每一条动画产物在交付前……被真实 PowerPoint 打开验证过」与 ROADMAP.md:115 SC2「生成的 .pptx 能被真实 PowerPoint（COM 自动化）打开…」）。所以本轮 UAT 的现实选项是：(a) 在有 PowerPoint 的机器上逐条跑一遍；(b) 用 `/gsd-verify-work 03` 的「延后」动作把它们正式推到 Phase 5。两者都不需要改 Phase 3 的代码。
>
> `## Deferred Follow-Ups` 由 `/gsd-verify-work` 在你选择延后时写入，本文件不预填。

## Current Test

number: 1
name: 把「同一形状 + 两个效果」的 .pptx 交给真实 PowerPoint（COM 自动化）打开，检查动画窗格里的分组构建是否被接受（同 spid 两条 <p:bldP>）
expected: |
  文件不提示修复；两个效果各自独立成组
awaiting: user response

## Tests

### 1. 同 spid 多条 `<p:bldP>` 的播放器接受性（覆盖 VERIFICATION.md 正文第 1、2 项）
expected: 文件不提示修复；两个效果各自独立成组
result: [pending]
note: D3-07 ASSUMPTION（03-01 第 18 条 / 03-02 第 12 条）—— MS-OE376 的 bldP 唯一性按 (spid, build) 语义裁决

### 2. `click + meantime` 的播放时序
expected: 一次点击内两段动画顺序衔接，无需第二次点击
result: [pending]
note: TRG-02 ASSUMPTION（03-03 第 16 条）—— 嵌套段写进 click 组中层 par 的 childTnLst 后，是否随本次点击立即播放

### 3. `fill` 极性
expected: 确认入场 fill="hold" / 退场 fill="remove"，据此决定是否翻转 src/animations/engine.ts:214 `deriveFillForEffect` 的分支
result: [pending]
note: D3-13 ASSUMPTION（03-04 第 10 条）—— 当前实现 in⇒remove / out⇒hold，与样本 `动画示例.xml`（52/52 入场 hold、42 条退场 remove）已知相反

### 4. 87 条派生动画模板的播放表现（TPL-06 面）
expected: 87 条模板全部可播放、无损坏提示
result: [pending]
note: 承接 03-VALIDATION.md:87-96 Manual-Only 第 4 行

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps

[none yet —— 03-VERIFICATION.md 的 `## Gaps Summary` 结论为「无 gaps」；上面 4 项是「行为未验证项」，不是缺口]
