---
phase: 03-xml
plan: "06"
subsystem: testing
tags: [animation, com-fixtures, instance-keys, run-all, phase-boundary]

requires:
  - phase: 03-xml
    provides: 03-05 把六个退役口径套件改到新口径，run-all 只剩 validation / phase05-audit / com-animation 三红
provides:
  - 两个 Phase 5 套件在读取样本前显式 SKIP 并退出 0（断言体与 EXPECTED_SAMPLE_COUNT 原样保留）
  - COM fixture 生成器改用 103 个实例键之一 + 数值 accelerate/decelerate，去掉 direction / params / segments
  - tests/fixtures/com/expected.json 由生成器 --update 重生（16 效果，无退役效果名 / CSS 缓动 / direction）
  - tests/com-animation.test.cjs 新增 PPTX_TEST_COM_RUN 开关（短路点在 probeCom 之前）
  - 主验收门 node tests/run-all.cjs = 17 files / 0 failed
affects: [phase-05-com-recalibration, verify-work-03]

actuals:
  tokens: 6282
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "确定性 SKIP：套件在读取样本前打印 SKIP 行并 exit 0，断言体保留、恢复条件写在文件头"
    - "同源期望清单：fixture 生成器 --update 重写 expected.json，不手改快照"
    - "COM 开关前置：PPTX_TEST_COM_RUN 的短路点必须在 probeCom() 之前，避免依赖本机 Office"

key-files:
  created: []
  modified:
    - tests/animation-validation.test.cjs
    - tests/animation-phase05-audit.test.cjs
    - tests/fixtures/com/generate-fixture.cjs
    - tests/fixtures/com/expected.json
    - tests/com-animation.test.cjs
    - .planning/phases/03-xml/03-VALIDATION.md

key-decisions:
  - "两个 Phase 5 套件显式 SKIP（不删除、不改恒真断言、不依赖样本目录），恢复条件写在文件头"
  - "fixture 的缓动只走 accelerate / decelerate 的 0–1 分数面（easeIn 0.5 / easeOut 0.5 / easeInOut 0.25+0.25），不碰 0–100000 的 easing 面"
  - "组合体退役：页 8 / 12 / 13 的 segments: 2 拆成单段，expected.json 这三页 effectCount 2 → 1"
  - "PPTX_TEST_COM_RUN 未设即确定性 SKIP，短路点放在 probeCom() 之前，主验收门不依赖本机 Office"

patterns-established:
  - "Phase 边界用显式 SKIP 表达，而不是删除套件或让 run-all 忽略退出码"
  - "fixture 与期望清单同源：生成器 --update 是唯一写入口"

requirements-completed: [GEN-01, GEN-02, TPL-06, PRM-01]

coverage:
  - id: D1
    description: "两个 Phase 5 套件在读取样本前打印 SKIP 并退出 0，断言体与 EXPECTED_SAMPLE_COUNT 保留"
    requirement: VLD-01
    verification:
      - kind: other
        ref: "node tests/animation-validation.test.cjs && node tests/animation-phase05-audit.test.cjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "COM fixture 生成器只传实例键与数值 accel/decel，expected.json 由 --update 重生且无退役字段"
    verification:
      - kind: integration
        ref: "node tests/fixtures/com/generate-fixture.cjs --update；grep 无 fadeIn/easing/direction"
        status: pass
    human_judgment: false
  - id: D3
    description: "com-animation 默认确定性 SKIP（不起 PowerPoint 进程），PPTX_TEST_COM_RUN=1 才进 COM 路径"
    verification:
      - kind: other
        ref: "node tests/com-animation.test.cjs（未设开关）+ tasklist POWERPNT.EXE 前后均为 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "主验收门 17 files / 0 failed，六道脚本门与 tsc 同批全绿；反向验证去掉 SKIP 后门变红"
    verification:
      - kind: integration
        ref: "node tests/run-all.cjs && gen --check && corpus --check && templates --all && registry && publish && tsc --noEmit"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-11-30
status: complete
---

# Phase 3 Plan 06: Phase 5 套件显式 SKIP + COM fixtures 对齐 + 主验收门收口

**两个 Phase 5 套件在读取样本前确定性 SKIP，COM fixtures 改用 103 个实例键与 0–1 数值缓动并由 --update 重生期望清单，主验收门从 16 failed 推到 17 files / 0 failed。**

## Performance

- **Duration:** 8 min
- **Started:** 2026-11-30T05:54:00Z
- **Completed:** 2026-11-30T06:02:35Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- `tests/animation-validation.test.cjs` 与 `tests/animation-phase05-audit.test.cjs` 在文件开头打印 SKIP 行并 `exit 0`；断言体、辅助函数与 `EXPECTED_SAMPLE_COUNT = 42` 原样保留，恢复条件写在文件头注释里。
- `tests/fixtures/com/generate-fixture.cjs` 按 19 槽映射表改用真实实例键（`entrance_fade` / `exit_fade` / `entrance_wipe_top` / `entrance_bounce` / `emphasis_blink` / `path_right` / `entrance_zoom_in` / `exit_fly_top` / `exit_fly_left`），删除 `direction` / `params` / `segments`，缓动改为 `accelerate` / `decelerate` 的 0–1 分数。
- `tests/fixtures/com/expected.json` 由 `--update` 重生：14 页 / 16 效果，全部效果名都是 103 个实例键之一，无退役效果名、CSS 缓动字符串或 direction 字段。
- `tests/com-animation.test.cjs` 新增 `PPTX_TEST_COM_RUN` 开关，短路点插在 `probeCom()` 之前；未设开关时打印 SKIPPED 并退出 0，不起任何 PowerPoint 进程。负例效果名 `fadeIn` 改为库里真实存在的 `entrance_fade`（目标 `ghost1` 仍不存在）。
- 主验收门 `node tests/run-all.cjs` 达到 `17 files / 0 failed`；六道脚本门与 `tsc --noEmit` 同批退出 0。

## Task Commits

1. **Task 1: 两个 Phase 5 套件显式 SKIP** - `d94ee5ba` (test)
2. **Task 2: COM fixtures 对齐 + 主验收门收口** - `6ffdf4d4` (test)

## Files Created/Modified

- `tests/animation-validation.test.cjs` - 文件头新增 SKIP 块并 `exit 0`；断言体保留
- `tests/animation-phase05-audit.test.cjs` - 文件头新增 SKIP 块并 `exit 0`；断言体保留
- `tests/fixtures/com/generate-fixture.cjs` - 实例键逐槽映射表 + 新 PAGES 配置（无方向/参数/分段）
- `tests/fixtures/com/expected.json` - 由生成器 `--update` 重生（16 效果）
- `tests/com-animation.test.cjs` - `PPTX_TEST_COM_RUN` 前置短路 + 负例效果名换成 `entrance_fade`
- `.planning/phases/03-xml/03-VALIDATION.md` - 03-06 两行层引用与任务 `<layers>` 逐字一致

## Decisions Made

- Phase 边界用显式 SKIP 表达：不删除套件、不从 run-all 移除、不改 run-all 判定、不写恒真断言；恢复条件写进文件头。
- 缓动只改写法不改单位：fixture 用 `accelerate` / `decelerate`（0–1 分数），与 COM 读数及期望清单同源；不使用 03-03 的 `easing:{accel,decel}` 千分比面。
- 组合体退役：页 8 / 12 / 13 拆成单段配置，期望清单三页 `effectCount` 从 2 变 1，总效果数 19 → 16。
- `PPTX_TEST_COM_RUN` 短路点前移到 `probeCom()` 之前：本机装 Office 时主验收门仍不启动 PowerPoint 进程。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 3 六个计划全部完成；主验收门与六道脚本门 / 类型门全绿。
- 反向验证已记录：临时移除 `animation-validation` 的 SKIP 后 `node tests/run-all.cjs validation` 退出 1（`1 files / 1 failed`），还原后恢复 SKIP 并退出 0。
- 真实 COM 实测仍由 Phase 5 负责；届时设 `PPTX_TEST_COM_RUN=1` 进入 COM 路径并重新校准两个 Phase 5 套件。

## Self-Check: PASSED

- `tests/fixtures/com/expected.json` 存在且由 `--update` 重生（16 效果，无退役字段）
- `node tests/run-all.cjs` → `17 files / 0 failed`（退出 0）
- 六道脚本门 + `tsc --noEmit` 全部退出 0
- 提交 `d94ee5ba` 与 `6ffdf4d4` 均在本分支 HEAD 祖先链上

---
*Phase: 03-xml*
*Completed: 2026-11-30*
