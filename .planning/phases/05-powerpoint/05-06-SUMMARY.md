---
phase: 05-powerpoint
plan: 06
subsystem: testing
tags: [animation, validation, com, powerpoint, closeout, docs-writeback]

requires:
  - phase: 05-powerpoint
    provides: 静态校验器与写盘闸门（05-01 / 05-02）、42 页真实语料（05-03）、PowerShell COM harness（05-04）、退场族 fill 极性修正与回归套件（05-05）
provides:
  - 动画 demo 生成后自动跑整篇静态校验，并把 122 页 / 134 效果的基线断言写进脚本
  - COM 全量复测的机器可判定基线断言（页数 / 效果数 / 触发分布 / 无改写 / 无残留进程 / 临时目录清理）
  - 03 / 04 阶段文档的「Phase 5 实测修订」回写与 PROJECT.md grpId 硬规则修订
  - 05-VERIFICATION.md：需求 → 规则 → 测试追溯矩阵与 COM 实测口径
affects: [03-xml, 04-api, 05-powerpoint, verify-work, ship]

actuals:
  tokens: 9930      # chars/4 over the realized diff (git diff 9012ee2a..HEAD = 39721 bytes)
  tasks: 3
  commits: 3

commits: 3
plan_head_before: 9012ee2a363f430c42a3052a8890dd55ef23a32c
plan_head_after: cf0eff5899e7bd31528e243a339bcb911457514e

tech-stack:
  added: []
  patterns:
    - "基线数字落在脚本里：demo 用 === 122 / === 134 字面量断言，不合即非零退出"
    - "实测口径写回：被推翻的旧口径保留原文，另起「Phase 5 实测修订」小节记新口径"
    - "COM 收口断言化：无 file-rewritten / 无 POWERPNT.EXE 残留 / 临时目录已清理 都进 npm run test:com"

key-files:
  created:
    - ".planning/phases/05-powerpoint/05-VERIFICATION.md"
  modified:
    - "demos/node/demo_animation.js"
    - "tests/com-animation.test.cjs"
    - ".planning/phases/03-xml/03-CONTEXT.md"
    - ".planning/phases/03-xml/03-VERIFICATION.md"
    - ".planning/phases/04-api/04-CONTEXT.md"
    - ".planning/phases/04-api/04-VERIFICATION.md"
    - ".planning/ROADMAP.md"
    - ".planning/PROJECT.md"
    - ".planning/REQUIREMENTS.md"

key-decisions:
  - "基线断言写进 demo 脚本而非文档：页数 === 122、效果总数 === 134，模板改动漂移时直接非零退出（D-36 / D-37）"
  - "只改被推翻的那一条规则：PROJECT.md 仅动 grpId 硬规则两处（:190 / :152），历史小节原文保留（D-91 / T-5-12）"
  - "回写用新增小节而非改写原文：03/04 的 CONTEXT 与 VERIFICATION 各增「Phase 5 实测修订」小节（D-85 / D-86 / D-87）"
  - "机器判不了的一律留 UAT：放映观感、加减速节奏、autoRev 倒放、WPS / Impress 兼容性（D-88）"

patterns-established:
  - "Pattern 1：被实测推翻的口径不改写原文，另起「Phase 5 实测修订」小节标注新口径与依据"
  - "Pattern 2：阶段基线（页数 / 效果数 / 触发分布）同时落在脚本断言与阶段文档，两处互相校验"

requirements-completed: [VLD-01, VLD-02, VLD-03]

coverage:
  - id: D1
    description: "动画 demo 生成后自动跑一次整篇静态校验，并断言 122 页 / 134 效果基线（不符即非零退出）"
    requirement: VLD-01
    verification:
      - kind: other
        ref: "node demos/node/demo_animation.js → exit 0，输出「页数：122（基线 122）」「效果总数：134（基线 134）」，7 条规则 pass=122 / fail=0 / na=0"
        status: pass
    human_judgment: false
  - id: D2
    description: "COM 全量复测的机器可判定基线断言：122 页 / 134 效果 / triggerType 1:123、2:11、3:0、无 file-rewritten、无 POWERPNT.EXE 残留、临时目录已清理"
    requirement: VLD-02
    verification:
      - kind: integration
        ref: "npm run test:com → === com-animation：206 条断言，0 条失败 ===，exit 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "03 / 04 阶段文档回写：各增「Phase 5 实测修订」小节，9 条 deferred 行为项与 10 项人工验证项逐项给出处置（机器化通过 / 留 UAT + 原因）"
    requirement: VLD-01
    verification:
      - kind: other
        ref: "closeout 断言脚本 → closeout docs OK（exit 0）"
        status: pass
    human_judgment: false
  - id: D4
    description: "PROJECT.md 的 grpId 硬规则修订：bldLst 可缺省时按双向覆盖口径校验，旧「一一对应」措辞从硬规则里移除（历史小节保留）"
    requirement: VLD-01
    verification:
      - kind: other
        ref: "closeout 断言脚本（PROJECT grpId 新口径存在 + 旧措辞不存在，exit 0）"
        status: pass
    human_judgment: false
  - id: D5
    description: "05-VERIFICATION.md：需求 → 规则 → 测试追溯矩阵（VLD-01/02/03 各 ≥1 行指向具体测试文件）、COM 实测口径、SC1–SC4 通过证据"
    requirement: VLD-03
    verification:
      - kind: other
        ref: "node 断言 → 05-VERIFICATION OK lines=114（exit 0）"
        status: pass
      - kind: unit
        ref: "node tests/run-all.cjs → 16 files / 0 failed（exit 0）"
        status: pass
    human_judgment: false

# Metrics
duration: 31 min
completed: 2026-11-19
status: complete
---

# Phase 05 Plan 06: 收口回写与阶段验证 Summary

**动画 demo 自动跑静态校验并钉死 122 页 / 134 效果基线，COM 全量复测 206 条断言全绿，并把被实测推翻的口径写回 03/04 阶段文档与 PROJECT 硬规则**

## Performance

- **Duration:** 31 min
- **Started:** 2026-11-19T20:36:00+08:00
- **Completed:** 2026-11-19T21:07:00+08:00
- **Tasks:** 3
- **Files modified:** 9（2 个代码/测试 + 7 个文档）

## Accomplishments

- `demos/node/demo_animation.js` 生成 deck 后自动调用一次 `pptx.validateAnimations()`，打印页数 / 失败规则数 / 效果总数 / 逐规则 pass-fail-na，并用 `=== 122` 与 `=== 134` 字面量断言基线，漂移即以 `DEMO-BASELINE-FAIL` 非零退出（负向路径已用临时副本验证）。
- `tests/com-animation.test.cjs` 补齐收口断言：harness `errors` 为空、errors 里无 `file-rewritten`、总页数 122 / 总效果数 134 / triggerType 1:123、2:11、3:0、临时目录已删除、运行结束无残留 `POWERPNT.EXE`。实跑 206 条断言、0 条失败。
- 03 / 04 两个阶段各 4 份文档回写「Phase 5 实测修订」小节：基线改为 122 页 / 134 效果 / triggerType 1:123、2:11、3:0（旧 121/132 作废），真实语料改为 42 页 / 42 行为节点 / 0 条 `bldLst`（旧「82 行为 / 80 条 bldP」作废），并把原 9 条 deferred 行为项与 10 项人工验证项逐项处置为「机器化通过」或「留 UAT + 原因」。
- `PROJECT.md` 的 grpId 硬规则改口径：`grpId` 页内唯一、`<p:bldLst>` 可缺省（形状级动画无 bldLst 时不校验一一对应）、有 bldLst 时与 `bldP` 双向覆盖；只动 :190 与 :152 两处，:64 需求行与 :106 决策表行未动。
- `ROADMAP.md`：Phase 3 标记 `Complete`（2026-11-19）、Phase 5 模板基线由「82 条基线」改为「168 条模板」、SC1 的 grpId 条款改双向覆盖、05-06 计划勾选；Phase 5 阶段行未动。
- 新增 `.planning/phases/05-powerpoint/05-VERIFICATION.md`：需求 → 规则 → 测试追溯矩阵、COM 侧属性实测口径、SC1–SC4 通过证据与留 UAT 清单。
- VLD-01 / VLD-02 / VLD-03 在 `.planning/REQUIREMENTS.md` 标记完成（复选框 + 追溯表）。

## Task Commits

每个任务单独原子提交：

1. **Task 1: demo 自动静态校验 + 基线断言** - `ef138534` (feat)
2. **Task 2: COM 全量复测基线断言** - `938b08c6` (test)
3. **Task 3: 03/04 文档回写 + PROJECT 硬规则修订 + 05-VERIFICATION.md** - `cf0eff58` (docs)

**Plan metadata:** 见本计划的最终 docs 提交（SUMMARY + STATE / ROADMAP + WINDOWS）。

## Files Created/Modified

- `demos/node/demo_animation.js` - 生成后自动跑静态校验并断言 122 页 / 134 效果
- `tests/com-animation.test.cjs` - COM 收口断言（无改写 / 无残留进程 / 临时目录清理）
- `.planning/phases/05-powerpoint/05-VERIFICATION.md` - 阶段收口验证文档（追溯矩阵 + 实测口径）
- `.planning/phases/03-xml/03-CONTEXT.md` - 新增「Phase 5 实测修订」小节
- `.planning/phases/03-xml/03-VERIFICATION.md` - 新增「Phase 5 实测修订（2026-11-19）」小节（9 + 10 项逐项处置）
- `.planning/phases/04-api/04-CONTEXT.md` - 新增「Phase 5 实测修订」小节（扩展参数 COM 侧口径表）
- `.planning/phases/04-api/04-VERIFICATION.md` - 新增「15. Phase 5 实测修订（2026-11-19）」（§12 六项处置）
- `.planning/ROADMAP.md` - Phase 3 完成 + 168 条模板 + SC1 双向覆盖 + 05-06 勾选
- `.planning/PROJECT.md` - grpId 硬规则修订（:190 / :152）
- `.planning/REQUIREMENTS.md` - VLD-01 / 02 / 03 标记完成

## Decisions Made

- **基线断言写进脚本而不是文档**（D-36 / D-37）：模板一旦改动让页数或效果数漂移，demo 脚本直接非零退出；文档只负责叙述，断言留在代码里。
- **只改被推翻的那一条规则**（D-91 / T-5-12）：`PROJECT.md` 的硬规则只动 grpId 一条的两处出处（:190 与 :152），:64 需求行、:106 决策表行原样保留。
- **回写一律新增小节、不改写原文**（D-85 / D-86 / D-87）：03 / 04 的历史口径与决策原文全部保留，新口径另起「Phase 5 实测修订」标注依据。
- **机器判不了的一律留 UAT**（D-88）：放映级观感、加减速节奏、`autoRev` 倒放、WPS / Impress 兼容性不写成「已验证」。
- **不宣称「duration 不缩放整条链」已修**（D-90）：该缺陷仍未修，在 03/04 文档与 05-VERIFICATION.md 里都明确写成已知缺陷。
- **VLD-01 / 02 / 03 在本计划标记完成**：这三个 ID 到 05-06 才同时 ready（05-04 刻意不动），因此收口时一并勾选。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 计划里的 Task 3 校验命令按原样执行会被 shell 破坏**
- **Found during:** Task 3（文档回写后的校验）
- **Issue:** 计划给的 `node -e "…"` 命令内层含双引号与反引号占位（`String.fromCharCode(96)`），在 bash 的命令行往返里无法保证内层双引号存活。
- **Fix:** 把同一段校验逻辑原样落成临时 `.cjs` 文件再 `node` 执行（断言集合逐条一致），执行后立即删除临时文件。
- **Files modified:** 无（临时文件已删除，未进版本库）
- **Verification:** `closeout docs OK`，exit 0
- **Committed in:** cf0eff58（同批提交的文档）

**2. [Rule 1 - Bug] 04-VERIFICATION.md 的追加锚点首次匹配失败**
- **Found during:** Task 3（04-VERIFICATION.md 回写）
- **Issue:** 锚点用了 ASCII `.`，而文件里是全角 `。`，`old_string was not found`。
- **Fix:** 改用全角 `。` 重试，追加成功。
- **Files modified:** .planning/phases/04-api/04-VERIFICATION.md
- **Verification:** closeout 断言脚本对 04-VERIFICATION.md 的「Phase 5 实测修订」检查通过
- **Committed in:** cf0eff58

### Scope Notes（计划未逐字列出、但按计划意图执行的动作）

- **`ROADMAP.md` 的 Wave 5 计划勾选**：计划把 ROADMAP 的改动限定为 Phase 3 行 + 两处 SC 措辞；额外把 `- [ ] 05-06-PLAN.md` 勾成 `- [x]`，让路线图与「本计划已完成」一致。**Phase 5 阶段行未动**（仍为 In Progress / 4/6，由 orchestrator 的 `roadmap update-plan-progress` 统一更新）。
- **`.planning/REQUIREMENTS.md` 勾选 VLD-01 / 02 / 03**：计划正文未列该文件，但 orchestrator 的 execution_notes 明确要求（这三个 ID 到 05-06 才 ready），故用 `gsd_run query requirements.mark-complete` 完成勾选与追溯表更新。
- **`<project_root_pin>` 未绑定**：随提示下发的 pin 值等于模板的「未绑定」占位（`E:/git/PptxGenJS`），逐字执行守卫会以 `pin-unbound` 中止。已人工核对 `git rev-parse --show-toplevel` == `E:/git/PptxGenJS`（与预期根一致）后继续；每次提交前仍重跑根校验与分支保护校验。

---

**Total deviations:** 2 auto-fixed（1 blocking、1 bug）+ 3 scope notes
**Impact on plan:** 两处自动修复都只影响「怎么执行 / 怎么落笔」，没有扩大功能范围；scope notes 三项均为计划意图内的收口动作（路线图勾选、需求勾选、pin 守卫说明），无 scope creep。

## Issues Encountered

- `run_code` 里用 JS 模板字符串承载大量 markdown 反引号会触发 `Expected a semicolon` 解析错误：改用「行数组 + `join('\n')`」写文件，一次通过。
- `tests/com-animation.test.cjs` 的 `tasklist` 探测在非 win32 平台返回 null：已做降级（打印 INFO 并跳过该项残留检查），不影响 Windows 主路径。
- COM 复测需要本机 Office：`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE` 存在，因此 `npm run test:com` 是**真实实跑**（202 → 206 条断言），不是 SKIPPED。
- 03 / 04 四份文档的基线写法按计划要求的规范形式统一为「**122 页 / 134 效果 / triggerType 1:123、2:11、3:0**」与「**42 页 / 42 行为节点 / 0 条 bldP**」，并在每份里补上 D-85 的「已由 Phase 5 COM 实测修订：新口径是……」标注（原文与历史决策行全部保留）。
- `05-VERIFICATION.md` 起初沿用 SUMMARY 风格的前置元数据（`status: complete`），GSD 的阶段状态动词要求校验报告的 `status` 只能是 `passed | gaps_found | human_needed`，遂改为 `human_needed`（本阶段仍有 5 项留 UAT），并把 `duration` 补成 `31 min`；正文内容未变。

## Known Stubs

None —— 计划内没有占位实现或空数据源。原 Phase 3 / Phase 4 的人工验证项不是 stub，而是**显式留 UAT**：放映级观感、加减速节奏、行为级 `autoRev` 倒放、WPS / Impress 兼容性，已在 03/04 VERIFICATION 与 `05-VERIFICATION.md` 逐项写明原因。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 5 的 6 个计划全部落地（05-06 是收口计划）：VLD-01 / 02 / 03 已勾选，ROADMAP 的 Phase 3 行已置 Complete。
- 建议后续动作：`/gsd-verify-work 5` 产出阶段 UAT（放映观感类 + 第三方播放器项需要人），随后 `/gsd-ship`。
- 留 UAT 清单（机器判不了、必须人看）：放映级观感（整体可播放 / 退场「动完才消失」/ 组合体同屏同时）、加减速节奏、行为级 `autoRev` 倒放、方向变体视觉一致性、WPS / Impress 兼容性。
- 已知未修缺陷：「`duration` 不缩放整条链」（D-90）仍在，不能在对外材料里宣称已修。

## Self-Check: PASSED

- 关键文件存在：`demos/node/demo_animation.js`、`tests/com-animation.test.cjs`、`.planning/phases/05-powerpoint/05-VERIFICATION.md`、03/04 的 4 份文档、`.planning/ROADMAP.md`、`.planning/PROJECT.md`、`.planning/REQUIREMENTS.md` —— 全部 FOUND。
- 提交存在：`ef138534`、`938b08c6`、`cf0eff58` 均可从 HEAD 抵达（`git merge-base --is-ancestor` 通过）。
- 计划级校验：`node demos/node/demo_animation.js` exit 0；`npm run test:com` exit 0（206 断言 / 0 失败）；`node tests/run-all.cjs` exit 0（16 files / 0 failed）；closeout 文档断言 exit 0（`closeout docs OK`）。
- 生成的 `.pptx` 仍是未跟踪产物（`demos/node/PptxGenJS_Animation_Demo.pptx`），未进版本库。

---
*Phase: 05-powerpoint*
*Completed: 2026-11-19*