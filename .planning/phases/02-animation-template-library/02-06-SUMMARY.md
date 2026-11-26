---
phase: 02-animation-template-library
plan: "06"
subsystem: testing
tags: [animation-templates, wps-corpus, gate, manifest, grpid, self-check]

# Dependency graph
requires:
  - phase: 02-animation-template-library
    provides: 02-05 的 hasGrpId 语料真相（95 条 corpus-native 为 true / 8 条注入键为 false）与 MANIFEST 十字段形状（D-08）
  - phase: 02-animation-template-library
    provides: 02-03 的生成器导出面（GRP_ID_INJECTION_KEYS / extractRawContainers / placeholderize）与 compare-wps-corpus.cjs 三方比对骨架
provides:
  - scripts/compare-wps-corpus.cjs 的逐键闸门：103 条入库模板体 vs 104 个语料切片，逐字节比较，只允许剥离注入的那一个 grpId 占位符
  - 闸门自检：4 个构造反例（单字节改写 / 注入键缺占位符 / 非注入键多出占位符 / 占位符搬到中层 cTn）必须全部被拒
  - MANIFEST 来源与语料的交叉断言：注入记录与 8 键清单逐项对齐且 hasGrpId=false，语料原生记录数由 MANIFEST 总数减去清单长度推出且 hasGrpId=true，记录字段保持 D-08 十字段
affects: [02-animation-template-library, 03, 04, 05]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 5154
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns: [derive-counts-from-manifest-not-literals, negative-self-check-fixtures-fail-closed, single-spelling-via-module-exports]

key-files:
  created: []
  modified:
    - scripts/compare-wps-corpus.cjs

key-decisions:
  - "计数一律从真相源推导：byte-equal 期望 = slices 总数 − GRP_ID_INJECTION_KEYS.length，injection-only 期望 = 该清单长度，注入记录数 = 清单长度，语料原生记录数 = MANIFEST 总数 − 清单长度；比较器不另抄 95/96/104（D-07）"
  - "8 键白名单只有一处在 src/ 与 scripts/：常量住在 scripts/gen-animation-templates.cjs，compare 通过 require 读取导出面并在非 8 键数组时 fail closed，不复制第二份拼写"
  - "record.hasGrpId 不被信任，由语料切片重新推导（切片含 grpId=__GRPID__ 即为 true）后与 MANIFEST 逐条比对；D-08 十字段保持，不新增来源字段"
  - "自检夹具从本次真实数据派生且构造不出来即 fail closed —— 被跳过的自检等于没有自检"

patterns-established:
  - "负面自检内联进守卫脚本：probe*Negatives() 用真实数据构造反例，全部被拒才打印 OK（4/4 rejected）"
  - "跨文件契约只走 module.exports：需要清单/计数时 require 生成器，不复制常量"

requirements-completed: [TPL-03, TPL-04]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "逐键闸门：src/animations 里已入库的 103 条模板体与占位符化后的 104 个语料切片逐字节比较；恰 96 个 byte-equal、8 个只差注入的 grpId 位置"
    requirement: "TPL-03"
    verification:
      - kind: integration
        ref: "node scripts/compare-wps-corpus.cjs --check"
        status: pass
    human_judgment: false
  - id: D2
    description: "闸门非空转：4 个构造反例（单字节改写 / 注入键缺占位符 / 非注入键多出占位符 / 占位符搬到中层 cTn）全部被拒，输出 OK: library gate self-check (4/4 rejected)"
    requirement: "TPL-03"
    verification:
      - kind: unit
        ref: "node scripts/compare-wps-corpus.cjs --check"
        status: pass
    human_judgment: false
  - id: D3
    description: "8 键注入白名单在 src/ 与 scripts/ 只有一个拼写：常量只存在于 scripts/gen-animation-templates.cjs 并经 module.exports 暴露，src/ 与 scripts/ 无第二份清单"
    requirement: "TPL-04"
    verification:
      - kind: unit
        ref: "node scripts/gen-animation-templates.cjs --check && node scripts/assert-animation-templates.cjs --all"
        status: pass
    human_judgment: false
  - id: D4
    description: "MANIFEST hasGrpId 与语料事实交叉复核：注入记录与 8 键清单逐项对齐且全部 false，语料原生记录数由 MANIFEST 总数减清单长度推出且全部 true，每条记录保持 D-08 十字段（无新增来源字段）"
    requirement: "TPL-04"
    verification:
      - kind: integration
        ref: "node scripts/compare-wps-corpus.cjs --check"
        status: pass
    human_judgment: false
  - id: D5
    description: "D-07 计数真相源未被复制：96/8/104 不以字面期望常量出现在 compare，byte-equal 与 injection-only 的期望值由 slices 总数与清单长度推导"
    requirement: "TPL-03"
    verification:
      - kind: other
        ref: "node scripts/compare-wps-corpus.cjs --check && npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: false

# Metrics
duration: 51min
completed: 2026-11-26
status: complete
---

# Phase 02 Plan 06: 逐键模板体闸门 Summary

**compare-wps-corpus.cjs 现在把每条入库模板体与语料切片逐字节对上，并用 4 个构造反例证明这道闸门不会恒真 —— GAP-1 / 真值表 T21 关闭。**

## Performance

- **Duration:** 51min
- **Started:** 2026-11-26T16:02:24+08:00
- **Completed:** 2026-11-26T16:53:10+08:00
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments

- scripts/compare-wps-corpus.cjs 新增 readLibraryBodies() / normaliseCorpusSlice() / compareTemplateBody()，把 103 条入库模板体与 104 个语料切片逐字节比较：96 个 byte-equal、8 个仅差注入的 grpId，计数全部由闸门自身断言。
- probeLibraryGateNegatives() 用真实数据构造 4 个反例并全部拒绝，输出 `OK: library gate self-check (4/4 rejected)` —— 闸门恒真时这一步直接失败。
- 8 键注入白名单在 src/ 与 scripts/ 只剩一个拼写：常量留在生成器，compare 通过 require 读导出面并在形状不符时 fail closed。
- MANIFEST 的 hasGrpId 不再被信任：逐切片从语料重新推导后与 MANIFEST 比对，且注入/语料两类记录的计数与字段集（D-08 十字段）在比较器侧交叉断言。

## Task Commits

Each task was committed atomically:

1. **Task 1: 逐键模板体 ↔ 语料切片闸门** - `d400ae6` (feat)
2. **Task 2: 4 个构造反例 + MANIFEST 语料真相交叉断言** - `5a6a3ba` (feat)

**Plan metadata:** (docs: complete plan — 本次提交)

_Note: plan_head_before = 2d4f76166cfd485a711360cd155e58855fefeb35；本计划实际 2 个任务提交。_

## Files Created/Modified

- `scripts/compare-wps-corpus.cjs` - 新增逐键闸门（LIBRARY_FILES / INJECTION_KEYS / readLibraryBodies / normaliseCorpusSlice / compareTemplateBody）、闸门自检（probeLibraryGateNegatives）、MANIFEST 来源交叉断言，以及 `library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` 统计尾巴与新的 library/corpus 错误站点。

## Decisions Made

- 计数只从真相源推导（D-07）：byte-equal 期望 = slices 总数 − 清单长度，injection-only 期望 = 清单长度，注入记录数 = 清单长度，语料原生记录数 = MANIFEST 总数 − 清单长度；比较器不新增 95/96/104 字面期望。
- 白名单单一拼写：清单常量只住在 scripts/gen-animation-templates.cjs，compare require 后做 8 键数组形状校验，形状不符即抛错而非静默回退。
- MANIFEST 的 hasGrpId 视为待验证事实而非真相：由语料切片重新推导后比对，避免注入器的动作掩盖差异；同时守住 D-08 的十字段记录形状。
- 自检夹具全部从本次真实数据派生，构造不出来就 fail closed —— 静默跳过等于没有自检。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- 计划台账 `.git/gsd-plan-head-before-02-06` 里残留着上一次中断派发的旧 HEAD（c0db4549，比本次起点早 220 个提交）。已按台账协议刷新为本次真实起点 2d4f76166cfd485a711360cd155e58855fefeb35，未作其他改动。
- 拆分两次原子提交时先整体落盘再按锚点回切 Task 1 状态；回切结果用 SHA-256 与 Task 1 修订（2407ebfe…b86dd）比对通过后才提交，避免把 Task 2 的代码混进 Task 1 的提交。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 六个守卫命令全绿：gen --check / compare --check / assert --all / assert-registry-contract / assert-publish-surface / tsc --noEmit。
- tests/ 未改动（D-01）：`node tests/run-all.cjs` 仍是登记的 legacy 基线 17 files / 16 failed，属观测项，不在本计划范围内修复。
- GAP-1 / T21 已闭合；02 阶段的 src/ 与 scripts/ 侧模板真相只剩生成器一处，后续计划可依赖它。

---

## Self-Check: PASSED
