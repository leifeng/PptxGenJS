---
phase: "04"
slug: "api"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-01"
updated: "2026-12-01"
audited_by: "validate-phase (verify:post hook · capId=nyquist)"
---

# Phase 04 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded from `04-RESEARCH.md` § Validation Architecture (2026-12-01 re-planning round).
> **Audited 2026-12-01** against the four PLAN/SUMMARY pairs of the 2026-12-01 round (路线 A：库内不采信 `config.type`；`direction` / `params` 仍在调用期主动拒绝). All statuses below are re-measured, not inherited.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **无框架** —— plain Node 脚本（`node tests/<name>.test.cjs`），自搓 `check()` / `checkTrue()` / `expectThrow()` 三段式 |
| **Config file** | **none** —— `tests/run-all.cjs` 自己枚举 17 个文件 |
| **Module loading** | `tests/load-animation-module.cjs` 的 `loadTsModule()`（typescript `transpileModule` + `new Function`，跨模块 import 递归解析） |
| **Quick run command** | `node tests/animation-api.test.cjs` |
| **Full suite command** | `node tests/run-all.cjs` |
| **Estimated runtime** | ~20 秒（17 个 plain-node 套件）；其中 `com-animation.test.cjs` **默认 SKIPPED**（见下） |

**Baseline re-measured by this audit (2026-12-01, 全部实跑):**
```
node tests/run-all.cjs                            → 17 files / 0 failed（含 com-animation 的自跳过，见下）
node scripts/gen-animation-templates.cjs --check   → OK: --check wrote nothing; exports=7; publish=[dist, types]
node scripts/compare-wps-corpus.cjs --check        → OK, pages=104 keys=103 byte-equal=96 grpId-injection-only=8
node scripts/assert-animation-templates.cjs --all  → OK: 103 template(s) passed (entr=56,emph=22,exit=24,path=1)
node scripts/assert-registry-contract.cjs          → OK: registry contract guard passed (exports=7, tracked key=exit_fade)
node scripts/assert-publish-surface.cjs            → OK: publish surface is exactly [dist, types]
./node_modules/.bin/tsc --noEmit -p tsconfig.json  → exit 0，无 error TS
```

> ⚠️ **口径披露**：`tests/com-animation.test.cjs` 在本机输出 `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1` 后以 exit 0 结束。因此 `17 files / 0 failed` 里有一项是**主动跳过**，不是真机通过。真实 PowerPoint COM 实测仍由 Phase 5 承担（`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs`）。

---

## Sampling Rate

- **After every task commit:** `node tests/animation-api.test.cjs && node tests/animation-params.test.cjs && node tests/animation-extended.test.cjs && node tests/animation-direction.test.cjs`
- **After every plan wave:** `node tests/run-all.cjs && node scripts/assert-registry-contract.cjs && npx tsc --noEmit -p tsconfig.json`
- **Before `/gsd-verify-work`:** `node tests/run-all.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json`
- **Max feedback latency:** ~60 seconds

---

## Per-Task Verification Map

> 13 tasks across 4 plans（04-01 / 04-02 / 04-03 同 wave 1–2，04-04 wave 3）。**每个 task 都带 `<automated>` verify，无 3 连空白段。**
> Status 来自本轮实跑：✅ green（命令 exit 0 且断言命中）。

| Task | Plan | Wave | Requirement | Behavior | Automated Command | Status |
|---|---|---|---|---|---|---|
| 1 | 04-01 | 1 | GEN-03 / PRM-02 | 家族不符的 `type` 从 `addAnimation` 到写盘不再抛错；6 处断言翻面 | `node tests/animation-api.test.cjs && node tests/animation-params.test.cjs && node tests/animation-registry.test.cjs` | ✅ 79 / 191 / 2007 |
| 2 | 04-01 | 1 | GEN-03 / PRM-02 | 引擎层摘掉 `type` 透传与第二条家族断言 | `node tests/animation-engine.test.cjs` + `tsc --noEmit` | ✅ 143/143 · exit 0 |
| 3 | 04-01 | 1 | PRM-02 | 写盘期 ctx 摘掉 `type: config.type` | `node tests/animation-api.test.cjs && node tests/animation-validation.test.cjs` | ✅ 209 项 / 0 失败 |
| 4 | 04-01 | 1 | PRM-04 | 注册表守卫三处 `type` 断言翻面、错误码表零 churn | `node scripts/assert-registry-contract.cjs` | ✅ OK（exports=7） |
| 1 | 04-02 | 2 | PRM-02 / PRM-04 | 删除写盘期 `readAnimationDirection` 及其调用点、两个死码导入 | `node tests/animation-api.test.cjs && node tests/animation-validation.test.cjs` + `tsc` | ✅ 0 命中残留 · tsc exit 0 |
| 2 | 04-02 | 2 | PRM-04 | 写盘期 ctx 不因未知 `extensions` 降级（`effects.length` 仍为 1） | `node tests/animation-extended.test.cjs` | ✅ 84/84（第 7 节） |
| 1 | 04-03 | 2 | PRM-02 | 两份公开类型镜像的 `type` 注释与 JSDoc 同步到路线 A | `node tests/animation-templates.test.cjs` + `tsc` | ✅ dualWrite 无差异 · tsc exit 0 |
| 2 | 04-03 | 2 | PRM-02 / PRM-04 | `slide.ts` JSDoc 与 `PROJECT.md` 参数面行改口径 | `node tests/animation-api.test.cjs` + grep 反断言 | ✅ 无「type 与家族」残留 |
| 3 | 04-03 | 2 | PRM-02 | 模板守卫七码对照注释与四个 AC 指向改到路线 A | `node scripts/assert-animation-templates.cjs --all` + `gen-animation-templates --check` | ✅ 103 templates · wrote nothing |
| 1 | 04-04 | 3 | GEN-03 | 上游六字段数组端到端（声明 → 收集 → 写盘，一棵 `<p:timing>`，上游 `id` 不落 XML） | `node tests/animation-api.test.cjs`（组 5b + 写盘期块） | ✅ 100 PASS |
| 2 | 04-04 | 3 | PRM-02 | 8 条 `entrance_spin_*` 与全库 103 键在跨家族 `type` 下不抛错、族不变 | `node tests/animation-params.test.cjs && node tests/animation-registry.test.cjs` | ✅ 191 / 2007 |
| 3 | 04-04 | 3 | PRM-03 / PRM-04 | 上游形状下四个扩展属性仍落地；未知 `extensions` 逐字节不改变输出 | `node tests/animation-api.test.cjs` | ✅ `repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"` |
| 4 | 04-04 | 3 | GEN-03 / PRM-02 / PRM-03 / PRM-04 | 阶段闸门：六套件 + 六道脚本闸门 + tsc 一次跑齐 | 见上「Baseline re-measured」七行命令 | ✅ 七行全绿 |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

### 需求 → 覆盖结论（Nyquist 审计口径）

| Requirement | 覆盖状态 | 主证据（文件:断言） |
|---|---|---|
| **GEN-03** | ✅ COVERED | `tests/animation-api.test.cjs:386-430`（组 5b 六字段数组不抛错/收集区条数/各自 elId/effect 零映射）、`:822-855`（写盘期一棵 `<p:timing>`、presetID 数=条目数、族按 `presetClass`、上游 `id` 不落 XML）、`:749-789`（SC1 合并一棵 + `cTn id` 不重复） |
| **PRM-02** | ✅ COVERED | `tests/animation-direction.test.cjs`（103 键逐个拒 `direction`、引擎两条入口、非法取值、`direction=` 不出现在 XML、类型注释 @deprecated）、`tests/animation-registry.test.cjs:267-283`（E-ANIM-104 拒绝 + `params.direction` 仍按参数面拒）、`tests/animation-extended.test.cjs:311-330,362-425`（`extensions.effectOptions.direction` 静默忽略 + 写盘期 ctx 不降级）、`tests/animation-params.test.cjs:250-280` + `animation-registry.test.cjs:139-145`（8 条陀螺旋喂 `in` 不抛错、族仍 attention） |
| **PRM-03** | ✅ COVERED | `tests/animation-extended.test.cjs:6-12,117-155`（`pickExtension` 顶层优先/回退/`undefined` 口径、数值型 `easing` 校验、`accel`/`decel` 落层）、`tests/animation-api.test.cjs:857-895`（上游形状下 `repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"` + 四条「不给就不落」反向断言） |
| **PRM-04** | ✅ COVERED | `tests/animation-api.test.cjs:901-925`（未知 `extensions` 逐字节相同 + 无降级 warning）、`tests/animation-extended.test.cjs:362-425`（写盘期 `effects.length===1`，改前实测 0） |
| **SC5**（未调 `addAnimation` 的页逐字节不变） | ✅ COVERED | `tests/animation-api.test.cjs:587-682`（5 份黄金样本逐字节 + 旧入口仅多 `<p:timing>`） |
| **D-23**（`emitBuildList` 不对外暴露） | ✅ COVERED | `scripts/assert-registry-contract.cjs:59,200`（运行期导出符号恰好 7 个且名单一致）+ `tests/animation-engine.test.cjs:1017-1035`（默认不写 `<p:bldLst>`/`<p:bldP>`，无活调用方） |

---

## Wave 0 Requirements

> 全部已由 04-01 / 04-02 / 04-04 落地，逐项复核命中：

- [x] `tests/animation-api.test.cjs` — 上游 `animations[]` 六字段整段传入用例（组 5b + 写盘期块，10 项断言）
- [x] `tests/animation-params.test.cjs` — 4 条 `E-ANIM-103` 断言翻面为「不抛错 + 族由 `presetClass` 决定」（第 5 节）
- [x] `tests/animation-registry.test.cjs` — 家族不符断言翻面（`:139-145`）
- [x] `tests/animation-api.test.cjs` — 「type 与效果家族不符时抛错」翻面（组 2 / `:798-820`）
- [x] `tests/animation-extended.test.cjs` — 写盘期 `buildAnimationValidationContext` 的 `effects.length` 仍为 1（第 7 节）
- [x] `scripts/assert-registry-contract.cjs` — `EXPECTED_ERROR_CODES` 与「家族不符」断言块已同步（本轮实跑 OK）
- Framework install: **不需要** —— 沿用既有 plain-node 套件与 `run-all.cjs`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `repeatCount` 的 N×1000 编码在真实 PowerPoint 中的播放次数 | PRM-03 | 播放器观感必须真机判定；`com-animation.test.cjs` 默认 SKIP，需 `PPTX_TEST_COM_RUN=1` + 本机 PowerPoint | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs`（Phase 5 承接） |
| `autoReverse=1` 的正放倒放、`accel`/`decel` 的加减速观感 | PRM-03 | 同上 | 同上 |
| 方向变体的视觉一致性（`entrance_fly_left` vs `entrance_fly_right`） | PRM-02 | 同上 | 同上 |

> 本阶段只改 `type` 语义、`extensions` 写盘期读取路径与回归用例，**不触及行为树语义** ⇒ Manual-Only 项与前轮一致，无新增。
> COM 真机验证是本阶段的**已知未自动化面**：它只影响「观感/播放次数」，不影响任何 XML 字节契约 —— 字节契约已由 `animation-api` / `animation-extended` / WPS 语料闸门全覆盖。

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies（13/13 task 均带 `<automated>`）
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references（6 项全部落地并复核）
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Audit verdict:** **NYQUIST-COMPLIANT** —— 4 条需求全部 COVERED，0 处 MISSING / 0 处 PARTIAL；唯一未自动化面是 COM 真机播放观感（3 项，Manual-Only，Phase 5 承接）。

**Approval:** validate-phase（verify:post · capId=nyquist）, 2026-12-01

## Validation Audit 2026-12-01

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
