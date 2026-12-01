---
phase: "04"
slug: "api"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-01"
---

# Phase 04 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded from `04-RESEARCH.md` § Validation Architecture (2026-12-01 re-planning round).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | **无框架** —— plain Node 脚本（`node tests/<name>.test.cjs`），自搓 `check()` / `checkTrue()` / `expectThrow()` 三段式 |
| **Config file** | **none** —— `tests/run-all.cjs` 自己枚举 17 个文件 |
| **Module loading** | `tests/load-animation-module.cjs` 的 `loadTsModule()`（typescript `transpileModule` + `new Function`，跨模块 import 递归解析） |
| **Quick run command** | `node tests/animation-api.test.cjs` |
| **Full suite command** | `node tests/run-all.cjs` |
| **Estimated runtime** | ~20 秒（17 个 plain-node 套件）；`com-animation.test.cjs` 需 PowerPoint，非 CI 门 |

**Baseline at planning time (all green, measured 2026-12-01):**
```
node tests/run-all.cjs  →  17 files / 0 failed
node scripts/gen-animation-templates.cjs --check   → OK (wrote nothing)
node scripts/compare-wps-corpus.cjs --check        → OK, pages=104 keys=103 byte-equal=96
node scripts/assert-animation-templates.cjs --all  → OK, 103 templates
node scripts/assert-registry-contract.cjs          → OK
node scripts/assert-publish-surface.cjs            → OK
npx tsc --noEmit -p tsconfig.json                  → exit 0
```

---

## Sampling Rate

- **After every task commit:** `node tests/animation-api.test.cjs && node tests/animation-params.test.cjs && node tests/animation-extended.test.cjs && node tests/animation-direction.test.cjs`
- **After every plan wave:** `node tests/run-all.cjs && node scripts/assert-registry-contract.cjs && npx tsc --noEmit -p tsconfig.json`
- **Before `/gsd-verify-work`:** the full phase gate must be green — `node tests/run-all.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json`
- **Max feedback latency:** ~60 seconds

> The phase-gate command is copied verbatim from Phase 3's proven verify commands (#2401) — paths are grounded evidence, do not re-derive them.

---

## Per-Task Verification Map

> Task IDs are filled in once the planner writes PLAN.md files. The requirement → test mapping
> below is the binding contract; every row must appear as an `<automated>` verify in some plan.

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---|---|---|---|---|---|
| **GEN-03** | `slide.addAnimation` 写盘产出完整 `<p:timing>`；多调用合并一棵；页内 `cTn@id` / `grpId` 唯一 | unit + integration | `node tests/animation-api.test.cjs` | ✅ | ⬜ pending |
| **GEN-03** (new) | **上游 `animations[]` 整段原样传入不抛错**（6 字段全带：`id` / `elId` / `effect` / `type` / `duration` / `trigger`） | integration | `node tests/animation-api.test.cjs` | ❌ Wave 0 | ⬜ pending |
| **GEN-03 / D-19** (new) | **上游 `type:'in'` 落在 8 条 `entrance_spin_*` 上不抛错、族仍 = `attention`** | unit | `node tests/animation-params.test.cjs` + `tests/animation-registry.test.cjs` | ❌ Wave 0 (翻面) | ⬜ pending |
| **PRM-02** | 传 `direction` / 任何 `params` 键**渲染前抛错并点名** | unit | `node tests/animation-direction.test.cjs` | ✅ (44/44) | ⬜ pending |
| **PRM-02** (new) | `extensions.effectOptions.direction` **不再**让写盘期 ctx 降级（`effects.length` 必须仍为 1） | integration | `node tests/animation-extended.test.cjs` + `tests/animation-validation.test.cjs` | ❌ Wave 0 | ⬜ pending |
| **PRM-03** | `repeatCount` / `autoRev` / `accel` / `decel` 落进行为树；顶层与 `extensions.*` 等价 | unit | `node tests/animation-extended.test.cjs` | ✅ (68/68) | ⬜ pending |
| **PRM-04** | 未知 `extensions` 键静默忽略、不抛错、不影响输出（含写盘期） | unit + integration | `node tests/animation-extended.test.cjs` | ❌ Wave 0 (补写盘期) | ⬜ pending |
| **SC5** | 未调 `addAnimation` 的页逐字节不变 | unit | `node tests/animation-api.test.cjs`（5 份黄金样本） | ✅ | ⬜ pending |
| **D-23** | `emitBuildList` 不对外暴露 | unit | `node tests/animation-engine.test.cjs` + `node scripts/assert-registry-contract.cjs` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/animation-api.test.cjs` — add "upstream `animations[]` 整段原样传入" case (all 6 fields present)
- [ ] `tests/animation-params.test.cjs` — flip 4 `E-ANIM-103` assertions to "no throw + family decided by `presetClass`"
- [ ] `tests/animation-registry.test.cjs` — flip 1 assertion (`:278-282`)
- [ ] `tests/animation-api.test.cjs:314-317` — flip 1 assertion ("type 与效果家族不符时抛错")
- [ ] `tests/animation-extended.test.cjs` — add "写盘期 ctx 不降级" assertion (`buildAnimationValidationContext` 的 `effects.length` 必须仍为 1)
- [ ] `scripts/assert-registry-contract.cjs` — sync `EXPECTED_ERROR_CODES` and the "家族不符" assertion block
- Framework install: **不需要** — repo already has the plain-node suites and `run-all.cjs`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `repeatCount` 的 N×1000 编码在真实 PowerPoint 中的播放次数 | PRM-03 | 播放器观感必须真机判定 | 见 `04-VALIDATION.md` 前轮 Manual-Only 清单 / Phase 5 COM 实测 |
| `autoRev=1` 的正放倒放、`accel`/`decel` 的加减速观感 | PRM-03 | 同上 | 同上 |
| 方向变体的视觉一致性（`entrance_fly_left` vs `entrance_fly_right`） | PRM-02 | 同上 | 同上 |

> 本阶段（重规划轮）只改 `type` 语义、`extensions` 写盘期读取路径与回归用例，**不触及行为树语义** ⇒ Manual-Only 项与前轮一致，无新增。

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending