---
phase: 04
review: 04-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`genXmlAnimation` re-pushes the whole page's warnings on every call, with no dedupe"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "Repeated `genXmlAnimation` duplicates effects for configs that carry their own `elId` (D-02)"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "`genXmlAnimation` validates the whole page against the real page, so a deferred `addAnimation` target breaks unrelated calls"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "`rewriteMotionPath` silently turns an unparsed axis into `0`"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "The two public entry points disagree on whether `fill` is validated"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The motion-path fallback warning misdiagnoses the failure"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Two engine comments still describe the Phase-3 placeholder behaviour"
  - id: IN-04
    severity: info
    disposition: deferred
    title: "Generality without instantiation — the `BEHAVIOR_ATTR_TARGET === 'effect'` branch cannot be reached"
recorded: 2026-11-18T12:05:00.000Z
---

# Phase 04: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 4bd40d8d |
| WR-02 | warning | fixed | 4bd40d8d |
| WR-03 | warning | fixed | 66bd80b3 |
| WR-04 | warning | fixed | 42da9973 |
| IN-01 | info | fixed | 42f3c0c7 |
| IN-02 | info | fixed | 42da9973 |
| IN-03 | info | fixed | 42da9973 |
| IN-04 | info | deferred | 归 Phase 5 COM 实测决定 —— 04-04 计划有意留的回退开关，`04-04-PLAN.md`「落点与开关」小节；样本里 `accel`/`decel` 在效果级也有实证（accel×5 / decel×2），两层都可能出现，开关是为对照实验留的。REVIEW 自己的建议也是「removal is a scope decision」。 |

## 修复摘要（全部按 TDD：先加断言确认变红，再改，再全绿）

- **WR-01 / WR-02**（`4bd40d8d`）：`src/slide.ts` —— 警告回填加 `indexOf` 去重（与写盘期 `e503d096` 同一条守卫）；`replaceAnimationEntries` 改按**替换集**（外层 `elId` + 每条配置自带 `elId`）匹配，保持原位置。
- **WR-03**（`66bd80b3`）：`src/slide.ts` —— 旧入口只校验**本次调用自己的**条目（`checkFill` 保持原样），渲染整页改用 `animationRenderHost`：真实对象 + 仅为页面上还没有的收集区条目补占位对象（补出来的排在后面 ⇒ 真实对象 spid 不变）。
- **WR-04 / IN-02 / IN-03**（`42da9973`）：`src/animations/engine.ts` —— `rewriteMotionPath` 新增可选 `warnings` 形参，单轴换算不出来时告警（不再静默归零）；模板有 `<p:animMotion path>` 却两轴都换算不出来时用参数问题的文案，与「模板里找不到该节点」分开；三处陈旧注释（`extensions` 不读 / `easing` 不进 `<p:timing>` / Phase 4 写 inline style）改口径。
- **IN-01**（`42f3c0c7`）：`src/slide.ts` —— `genXmlAnimation` 的 `checkFill` 由 `false` 改 `true`，两个公开入口守同一条 `fill` 契约。

## 验证

- `node tests/animation-api.test.cjs` → ALL PASS（69 checks）
- `node tests/animation-direction.test.cjs` → ALL PASS（171 checks）
- `node tests/run-all.cjs` → **13 files / 0 failed**
- `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → exit 0

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
