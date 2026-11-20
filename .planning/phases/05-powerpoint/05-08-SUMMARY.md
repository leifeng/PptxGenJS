---
phase: 05-powerpoint
plan: 08
subsystem: testing
tags: [pptxgenjs, animation, validation, error-contract, dual-write-types, roadmap]

requires:
  - phase: 05-powerpoint
    provides: 05-06 的三层「永不抛错」校验报告 + 05-07 的 p:timing 模板库与触发嵌套（本计划的修复面都落在这些已验证的接缝上）
provides:
  - ROADMAP 的 Phase 3 完成标记补齐（G-2 闭合）
  - 写盘路径统一报「ERROR: write() error: 」+ 页码 + 原始原因（WR-02）
  - slide/pptx 的 validateAnimations() 不再冒泡引擎异常，错误落进报告的 errors 字段（WR-01）
  - 册级报告 skipped / skipReason，关闸门时不可能读成「全部通过」（WR-03）
affects: [05-powerpoint 收尾验收, 任何依赖 validateAnimations() 返回结构的调用方]

actuals:
  tokens: 4000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - 「同一份公共类型在 src/core-interfaces.ts 与 types/index.d.ts 双写，靠 interface <name> 块归一化比对守住漂移」
    - 「永不抛错：渲染/配置失败转成报告里的 errors 项，写盘时才抛，且抛点是唯一出口」

key-files:
  created: []
  modified:
    - .planning/ROADMAP.md
    - src/gen-xml.ts
    - src/pptxgen.ts
    - src/core-interfaces.ts
    - src/animations/validate.ts
    - types/index.d.ts
    - tests/animation-validation.test.cjs
    - tests/animation-api.test.cjs

key-decisions:
  - 「Phase 3 的完成日期取 git log 里最后一次 Phase 3 收口提交（2026-11-17，369040d0 + 246c55f6），而不是 05-06-SUMMARY.md:128 写的 2026-11-19——后者无提交支撑」
  - 「册级 skipped 判定为「每一页都 skipped」，而不是「有任意一页 skipped」：部分页跳过时用 summary 的「其中 N 页已跳过校验」如实标注」
  - 「「未执行任何规则」这句放在 summary 而不是 skipReason：两种跳过原因（关闸门 / 无 p:timing）都能复用它，skipReason 只描述原因，不重复措辞」

requirements-completed: [VLD-01]

coverage:
  - id: D1
    description: ROADMAP 的 Phase 3 行从未勾选变「- [x] ... (completed 2026-11-17)」，且只改这一行（G-2）
    requirement: VLD-01
    verification:
      - kind: other
        ref: 「git diff --numstat on .planning/ROADMAP.md => 1 1 .planning/ROADMAP.md」
        status: pass
    human_judgment: false
  - id: D2
    description: 写盘失败统一前缀「ERROR: write() error: 」+ 页码 + 原始原因；引擎内部前缀不再外泄（WR-02）
    requirement: VLD-01
    verification:
      - kind: unit
        ref: 「tests/animation-api.test.cjs#D-06（断言新前缀 + 断言不再出现 addAnimation() error:）」
        status: pass
    human_judgment: false
  - id: D3
    description: slide.validateAnimations() / pptx.validateAnimations() 遇到缺 ID 等引擎错误时不抛，错误成为报告里的 errors 条目（WR-01）
    requirement: VLD-01
    verification:
      - kind: unit
        ref: 「tests/animation-validation.test.cjs#场景八 错误契约用例（不抛 + errors 落盘 + 页号）」
        status: pass
    human_judgment: false
  - id: D4
    description: 关闸门时册级报告 skipped=true、skipReason 写「已跳过」，summary 不会读成全部通过；开闸门时无跳过标记（WR-03）
    requirement: VLD-01
    verification:
      - kind: unit
        ref: 「tests/animation-validation.test.cjs#场景八 用例 5/6/7（关闸门 / 开闸门 / 开闸门但无时序）」
        status: pass
    human_judgment: false
  - id: D5
    description: 新增字段在两个类型文件里逐字节等价（双写不漂移）
    requirement: VLD-01
    verification:
      - kind: other
        ref: 「node 比对脚本（interface 块归一化）=> OK dual-write 3 interfaces match」
        status: pass
    human_judgment: false

duration: 28min
completed: 2026-11-20
status: complete
---

# Phase 5 Plan 8: 收尾三处契约偏差 Summary

**补齐 ROADMAP 的 Phase 3 完成标记，并闭合动画校验的三处契约漏洞：写盘前缀统一、校验入口不再抛错、关闸门时册级报告如实标注「已跳过」。**

## Performance

- **Duration:** 28 min
- **Started:** 2026-11-20T07:02:00Z
- **Completed:** 2026-11-20T07:30:00Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- **G-2**：.planning/ROADMAP.md:25 由「- [ ] **Phase 3: XML 拼接引擎与触发时序**」改为「- [x] ... (completed 2026-11-17)」，git diff --numstat 只有 1 行增删。
- **WR-02**：src/gen-xml.ts 的 makeXmlSlide 抛错前缀由引擎内部的「ERROR: addAnimation() error: 」统一为「ERROR: write() error: 第 N 页动画时序渲染失败：<原始原因>」；animationRenderCause() 会剥掉残留的引擎前缀，只留原因。
- **WR-01**：slide.validateAnimations() 与 pptx.validateAnimations() 把渲染/配置失败转成报告 errors 项（AnimationValidationViolation，含 fixHint），调用方不再收到引擎异常；页级错误在册级汇总里原样聚合。
- **WR-03**：PresentationAnimationValidationReport 新增 skipped / skipReason；关闸门（pptx.options.validateAnimations = false）时 skipped: true 且 skipReason 写明「已跳过…（pptx.options.validateAnimations = false）」，summary 追加「未执行任何规则」；开闸门且真跑过规则时不出现任何跳过标记。

## Task Commits

1. **Task 1: 补齐 ROADMAP 中 Phase 3 的完成标记** - e7508af2 (docs)
2. **Task 2: 校验报告承载渲染错误，写盘前缀统一为 write()** - acb0418d (feat)
3. **Task 3: 册级校验报告补上 skipped / skipReason** - 87960441 (feat)

**Plan metadata:** SUMMARY 与 STATE/ROADMAP 收尾提交（docs: 05-08 close-out）

## Files Created/Modified

- .planning/ROADMAP.md - Phase 3 行补 [x] 与 (completed 2026-11-17)
- src/gen-xml.ts - 新增 ANIMATION_RENDER_FAILURE_FIX_HINT、animationRenderCause()、buildRenderFailureReport()；validateSlideAnimations 与 makeXmlSlide 包 try/catch，写盘统一前缀
- src/pptxgen.ts - validateAnimations() 逐页 try/catch 兜底 + 聚合 errors + 册级 skipped/skipReason + 三态 summary
- src/core-interfaces.ts - AnimationValidationReport.errors、PresentationAnimationValidationReport.errors / skipped / skipReason
- types/index.d.ts - 同上的双写
- src/animations/validate.ts - 内部镜像的 AnimationValidationReport 补 errors（两处构造点 errors: []）
- tests/animation-validation.test.cjs - 场景一 key 集合更新；场景八新增错误契约用例 4 个 + 跳过语义用例 3 个
- tests/animation-api.test.cjs - D-06 改断言新前缀，并新增「不再出现引擎内部前缀」断言

## Decisions Made

- **Phase 3 的日期用 2026-11-17**：git log -p -- .planning/ROADMAP.md 显示该行自 70e1d2f1 起从未被勾选（G-2 就是这条缺失），而 Phase 3 的收口提交集中在 2026-11-17（369040d0 03-04 收口、246c55f6 phase-03 验证报告）；PLAN 里退而取 05-06-SUMMARY.md:128 的 2026-11-19 只是无提交支撑的二手记录，故取有据可查的那个。
- **册级 skipped 的语义**：pages.length > 0 且每一页 report.skipped。只跳过一部分页时 skipped: false，改由 summary 的「（其中 K 页已跳过校验）」如实标注，避免把「部分未校验」说成「整册都在跑」。
- **「未执行任何规则」落在 summary 而不是 skipReason**：两种跳过原因（关闸门 / 无 p:timing）都能复用它，skipReason 只描述「为什么跳过」。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 内部镜像的 AnimationValidationReport 必须同步加 errors**
- **Found during:** Task 2（校验报告承载渲染错误）
- **Issue:** src/slide.ts:384 的 public validateAnimations(): AnimationValidationReport 返回 validateSlideAnimations(this)，而该函数在 src/animations/validate.ts 里声明自己的返回类型（内部镜像）；若只改公共类型文件，tsc 会因 errors 缺字段报错。PLAN 的 files_modified 未列 src/animations/validate.ts。
- **Fix:** 在 src/animations/validate.ts 的镜像接口补 errors: AnimationValidationViolation[]，并在两处构造点填 errors: []。
- **Files modified:** src/animations/validate.ts
- **Verification:** node_modules/.bin/tsc --noEmit 干净；node tests/animation-validation.test.cjs 782 项 0 失败
- **Committed in:** acb0418d（Task 2 提交）

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** 仅补齐镜像类型以保持类型一致；没有改 R1-R7 语义、没有新增公共类型、无范围蔓延。

## Issues Encountered

- **worktree 分支断言的前提不成立**：worktree_branch_check 的命名空间断言在本仓上失败（当前分支为 chore/ts59-eslint9-toolchain-and-format），但 .git 是目录（主工作树，不是 worktree），且本 agent 由 sequential_execution 明确声明为顺序执行器；基线与 PIN 断言均通过（HEAD = ae8cdf6f，root = E:/git/PptxGenJS）。未做任何 ref 改写，按顺序执行器流程继续，特此记录。
- **跳过文案的首轮措辞不够坦白**：首版把「未执行任何规则」塞在 skipReason 里，导致关闸门分支的 summary 丢掉该句、回归断言（782 项里那 1 处失败）当场抓住；改成 summary = skipReason + 「未执行任何规则」后归零。这正是 WR-03 要防的「跳过读成通过」，测试把它挡在提交前。

## Verification（实测证据）

| 契约 | 证据 | 结果 |
|------|------|------|
| G-2 只改一行 | git diff --numstat | 1 1 .planning/ROADMAP.md |
| WR-02 写盘前缀 | tests/animation-api.test.cjs D-06 | 断言 ERROR: write() error: + 第 1 页 + 原始原因，并断言不再出现 addAnimation() error: → PASS |
| WR-01 不抛错 | node tests/animation-validation.test.cjs 场景八 | 缺 ID 用例返回报告而非抛出，errors 含页号与原因 → PASS |
| WR-03 跳过语义 | 同文件 用例 5/6/7 | 关闸门 skipped=true + 「已跳过」「未执行任何规则」；开闸门 skipped=false / skipReason=null / summary 无「已跳过」；开闸门但无时序 skipped=true → PASS |
| 双写一致 | 比对脚本（interface 块归一化） | OK dual-write 3 interfaces match |
| 全量回归 | npm test | 17 files / 0 failed（exit 0） |
| 类型 | node_modules/.bin/tsc --noEmit | 干净（exit 0） |

node tests/animation-validation.test.cjs：合计 782 项检查，失败 0 项。（基线 771，本计划新增 11 项检查）

## Next Phase Readiness

- Phase 5 的三处收尾偏差（G-2 / WR-01 / WR-02 / WR-03）全部闭合；05-08 是 05-powerpoint 的最后一个计划。
- 遗留：src/gen-xml.ts:1969 的 prefer-includes 与 src/slide.ts 的 6 处 lint 错误均为先于本计划存在（已用 git show HEAD:src/gen-xml.ts 验证），不在本计划范围内，未修也未弱化。

---
*Phase: 05-powerpoint*
*Completed: 2026-11-20*
