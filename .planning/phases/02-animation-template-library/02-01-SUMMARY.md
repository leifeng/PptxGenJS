---
phase: 02-animation-template-library
plan: 01
subsystem: animations
tags: [animations, assertions, registry-contract, publish-surface, npm-scripts, wps-corpus, guards, tpl-01, tpl-02, tpl-03, tpl-04]

requires:
  - phase: 01-custom-id-support
    provides: v1.0 交付的字符串自定义 ID（形状 / 文本 / 图片 / 图表 / 幻灯片均可设置自定义 ID）—— 动画目标定位与模板占位符回填的前提
  - phase: 02-animation-template-library
    provides: 本阶段前序工作产出的 103 条占位符化模板（entr 56 / emph 22 / exit 24 / path 1）与 src/animations/MANIFEST.json；specs/wps-office-animation/动画XML配置/ 下 104 页只读 WPS 语料；tests/load-animation-module.cjs 的 loadTsModule（进程内转译 .ts，不依赖构建）
provides:
  - scripts/assert-animation-templates.cjs：--all CLI + 四组聚合探针（库容 / 占位符 / 退场特征 / 属性白名单）+ 统一错误前缀
  - scripts/assert-registry-contract.cjs：registry.ts 运行时导出恰 11 个（6 契约 + 5 非契约兼容）的守卫 + exit_fade 单键端到端追踪切片
  - scripts/assert-publish-surface.cjs：发布面守卫（files 白名单顺序敏感 + 发布字段语料标记扫描 + scripts 段网络命令与仓库外路径扫描）
  - package.json 三条别名：animations:assert / registry:check / publish:check（files 白名单保持 dist 与 types 两项不变）
affects: [02-02, 02-03, 02-04, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification]

actuals:
  tokens: 12410
  tasks: 3
  commits: 3

plan_head_before: 7e2b18b74fb57b6ff45ff8ae7ca51251d5177b03
plan_head_after: 3f450ee0bb8a3a34f2fb794206de500d8c110592

tech-stack:
  added: []
  patterns:
    - '统一错误前缀：ERROR: <脚本名>() error: <原因>；失败即退出码 1，成功只打一行 OK 摘要'
    - 只读闸门：守卫只读语料与生成物，绝不写盘；加载失败 fail-closed，不静默跳过
    - 探针期望值写死为实测基线，篡改基线会让闸门立刻变红（改错即变红）
    - 发布面扫描字段固定为 files / main / module / types / exports 与三个固定关键字，不遍历目录树，单次运行开销恒定

key-files:
  created:
    - scripts/assert-registry-contract.cjs
    - scripts/assert-publish-surface.cjs
  modified:
    - scripts/assert-animation-templates.cjs
    - package.json

key-decisions:
  - 发布面守卫的期望值集中在脚本常量（EXPECTED_FILES / REQUIRED_ALIASES / CORPUS_MARKERS），不引入配置文件或环境变量：闸门要零依赖、零外部输入，任何篡改都必须在代码里看得见
  - 网络命令关键字表刻意不含 ship：既有 gulp ship 必须继续合法，否则守卫会误伤仓库既有脚本
  - 三条别名只复用既有 node 脚本，并由 assert-publish-surface.cjs 兜底校验命令串逐字一致且目标文件存在
  - 模板断言与 registry 守卫都只读且 fail-closed：不吞异常、不静默跳过

patterns-established:
  - 三道闸门统一以 node scripts/<name>.cjs 直接可跑，并以 npm script 别名暴露（animations:assert / registry:check / publish:check）
  - 反向验证是交付物的一部分：每道闸门都要做过一次改错即变红并字节还原，git diff 为空才算数

requirements-completed: [TPL-01, TPL-02, TPL-03, TPL-04]

coverage:
  - id: D1
    description: 模板产物断言闸门（--all CLI + 四组聚合探针）：103 条模板的占位符 / 退场特征 / 属性白名单等不变量
    requirement: TPL-03
    verification:
      - kind: integration
        ref: node scripts/assert-animation-templates.cjs --all
        status: pass
    human_judgment: false
  - id: D2
    description: registry 契约面守卫：src/animations/registry.ts 恰 11 个运行时导出（6 契约 + 5 非契约兼容）与 exit_fade 单键追踪切片（本计划对 TPL-05 契约面为协办落点）
    verification:
      - kind: integration
        ref: node scripts/assert-registry-contract.cjs
        status: pass
    human_judgment: false
  - id: D3
    description: 发布面守卫：package.json 的 files 白名单恰为 dist 与 types 两项（顺序敏感），语料目录不出现在任何发布字段，scripts 段无网络命令与仓库外路径
    requirement: TPL-01
    verification:
      - kind: integration
        ref: node scripts/assert-publish-surface.cjs
        status: pass
    human_judgment: false
  - id: D4
    description: 三条 npm script 别名（animations:assert / registry:check / publish:check）可被 CI 直接调用，且既有两条 --check 闸门仍为绿
    requirement: TPL-01
    verification:
      - kind: integration
        ref: 'node scripts/assert-publish-surface.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check'
        status: pass
    human_judgment: false

# Metrics
duration: 25 min
completed: 2026-11-25
status: complete
---

# Phase 02 Plan 01: 动画模板库三道断言闸门 Summary

**为 103 条占位符化动画模板与 11 导出的注册表契约面建起三道只读、可红可绿的闸门（模板产物断言 / registry 契约面 / 对外发布面），并把它们固化为三条 npm script 别名。**

## Performance

- **Duration:** 约 25 min（生产提交从 2026-11-25 10:35:09 到 10:49:59 +0800，跨两个执行会话）
- **Started:** 2026-11-25T10:35:09+08:00（以任务 1 的提交时刻为准）
- **Completed:** 2026-11-25T10:56:18+08:00
- **Tasks:** 3
- **Files modified:** 4（新增 2、修改 2）
- **Tokens 估算:** 生产改动 36154 字符 ÷ 4 ≈ 9039，加本 SUMMARY 文档字符数 ÷ 4，合计约 12410（估算值；本环境无精确 token 计数器）

## Accomplishments

- 三道闸门全部落地且可红可绿：`assert-animation-templates.cjs --all`（103 条模板四组聚合探针）、`assert-registry-contract.cjs`（11 运行时导出 + exit_fade 单键追踪）、`assert-publish-surface.cjs`（发布白名单 + 语料标记 + scripts 段扫描）。
- 每道闸门都完成一次改错即变红的反向验证：篡改期望值 → 退出码 1 并打出定位信息 → 字节还原 → 重新变绿；三次还原后 git diff 为空。
- package.json 新增 animations:assert / registry:check / publish:check 三条别名，files 仍恰为 dist 与 types 两项；specs/wps-office-animation/ 下的 104 页 WPS 语料不出现在任何发布字段。
- 既有两条 --check 闸门仍为绿，npx tsc --noEmit -p tsconfig.json 退出码 0。

## Task Commits

Each task was committed atomically:

1. **Task 1: 注册表契约面守卫** — 新增 scripts/assert-registry-contract.cjs（286 行） - `04437160` (feat)
2. **Task 2: 模板断言 harness 的 --all CLI 与四组聚合探针** — scripts/assert-animation-templates.cjs（+385/-6） - `fea1c5b9` (feat)
3. **Task 3: 发布面守卫与三条 npm script 别名** — 新增 scripts/assert-publish-surface.cjs（334 行）与 package.json（+3/-0） - `3f450ee0` (feat)

**Plan metadata:** 本 SUMMARY 由 `docs(02-01): 记录计划 02-01 的执行摘要` 提交；该提交无法在自身内容里自引用，其 SHA 由最终汇报给出。

- `plan_head_before` = `7e2b18b74fb57b6ff45ff8ae7ca51251d5177b03`（docs(02): archive superseded round summaries before re-execution）
- `plan_head_after` = `3f450ee0bb8a3a34f2fb794206de500d8c110592`（任务 3 提交）
- 本计划生产提交数 = 3（SUMMARY 自身的 docs 提交另计）

## 任务明细与实测证据

### Task 1 — 注册表契约面守卫（scripts/assert-registry-contract.cjs）

- 建了什么：经 tests/load-animation-module.cjs 的 loadTsModule 加载 src/animations/registry.ts，断言运行时导出恰 11 个（6 契约 + 5 非契约兼容），并对 exit_fade 做单键端到端追踪切片；错误前缀为 ERROR: assert-registry-contract.cjs() error: 。
- <verify> 命令与实测：`node scripts/assert-registry-contract.cjs` → 退出码 0，stdout：`OK: registry contract guard passed (exports=11, tracked key=exit_fade)`
- 反向验证（改错即变红）：把 EXPECTED_RUNTIME_EXPORT_COUNT 由 11 临时改为 10 → 退出码 1，stderr：
  `ERROR: assert-registry-contract.cjs() error: registry.ts exports 11 runtime symbols (expected 10): ANIMATION_REGISTRY, DIRECTION_PRESET_MAP, deriveDirectionFromParams, escapeTemplateValue, getEffectByPreset, getRegistryEntry, getTemplateByPresetKey, listEffects, listParamsKeysForPresetKey, resolveEffect, validateParamsForPresetKey`
  随后 `git checkout -- scripts/assert-registry-contract.cjs` 还原 → 重跑退出码 0，回到上面那行 OK。
- 提交：`04437160`（由前一个执行会话提交）

### Task 2 — 模板断言 harness 的 --all CLI 与四组聚合探针（scripts/assert-animation-templates.cjs）

- 建了什么：新增 --all CLI（缺少 --all 时打印用法并以退出码 2 退出）与四组聚合探针（库容 / 占位符 / 退场特征 / 属性白名单），统一错误前缀 ERROR: assert-animation-templates.cjs() error: 。
- <verify> 命令与实测：`node scripts/assert-animation-templates.cjs --all` → 退出码 0，stdout：`OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`
- 反向验证（改错即变红）：把 probeLibrary() 内的退场类计数 exitTemplates 由 24 临时改为 25 → 退出码 1，stderr：`ERROR: assert-animation-templates.cjs() error: Library: 24 template(s) are presetClass "exit" (expected 25)`；随后 `git checkout -- scripts/assert-animation-templates.cjs` 还原 → 重跑退出码 0。
- 提交：`fea1c5b9`（由前一个执行会话提交）

### Task 3 — 发布面守卫与三条 npm script 别名（scripts/assert-publish-surface.cjs + package.json）

- 建了什么：新增 scripts/assert-publish-surface.cjs（334 行、CommonJS、零新依赖），经 path.join(REPO_ROOT, package.json) 读取清单，REPO_ROOT 的解析方式与 scripts/paths.cjs 一致。
  - 断言一：pkg.files 逐位等于 ["dist","types"]，顺序敏感 —— ["types","dist"] 同样失败。
  - 断言二：files / main / module / types / exports 五个发布字段的序列化文本不得包含 specs/ 、wps-office-animation 或语料目录名 动画XML配置。
  - 断言三：scripts 段不得含网络命令或指向仓库外的路径；三条新别名只能指向 node scripts/ 下已存在的文件。
  - 失败路径：stderr 打 `ERROR: assert-publish-surface.cjs() error: N publish-surface violation(s):` 与逐条问题，退出码 1。
  - 成功路径：stdout 只打一行 `OK: publish surface is exactly [dist, types]`（本阶段唯一权威形式；语料未被发布这一事实由断言二单独承担）。
- package.json：在既有 scripts 段里紧跟 gen:animations:check 之后新增三条别名 —— animations:assert = node scripts/assert-animation-templates.cjs --all、registry:check = node scripts/assert-registry-contract.cjs、publish:check = node scripts/assert-publish-surface.cjs；files 仍恰为 dist 与 types 两项，未新增或删除任何依赖，其余段落一字未动。
- <verify> 命令与实测（计划给定的链式命令）：`node scripts/assert-publish-surface.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check` → 退出码 0，三段 stdout：
  - `OK: publish surface is exactly [dist, types]`
  - `OK: 5 generated file(s) match the committed sources:` + MANIFEST.json / emphasis.ts / entrance.ts / exit.ts / path.ts
  - `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` 与 `OK (check only, nothing written)`
- 反向验证（改错即变红）：把 package.json 的 files 临时改为 ["dist","types","specs"] → `node scripts/assert-publish-surface.cjs` 退出码 1，stdout 为空，stderr：
  `ERROR: assert-publish-surface.cjs() error: 1 publish-surface violation(s):`
  `  package.json files must be exactly ["dist","types"] (order-sensitive), got ["dist","types","specs"]`
  随后 `git checkout -- package.json` 还原 → 重跑退出码 0，stdout 回到 `OK: publish surface is exactly [dist, types]`；还原后 files 仍恰为 dist 与 types 两项。
- 提交：`3f450ee0`

### 反向验证的还原确认

三次反向验证都以 `git checkout -- <该文件>` 还原（只丢弃本会话对单个文件的临时改动，未使用任何整树还原命令）；还原后 `git diff -- scripts/assert-registry-contract.cjs scripts/assert-animation-templates.cjs package.json` 输出为空，工作区对这三份文件保持干净。

## 计划 verification 七条命令的串行实测

| # | 命令 | 退出码 | 输出 |
|---|---|---|---|
| 1 | `node scripts/assert-animation-templates.cjs --all` | 0 | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` |
| 2 | `node scripts/assert-registry-contract.cjs` | 0 | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` |
| 3 | `node scripts/assert-publish-surface.cjs` | 0 | `OK: publish surface is exactly [dist, types]` |
| 4 | `node scripts/gen-animation-templates.cjs --check` | 0 | `OK: 5 generated file(s) match the committed sources:` + 五个文件名 |
| 5 | `node scripts/compare-wps-corpus.cjs --check` | 0 | `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` 与 `OK (check only, nothing written)` |
| 6 | `npx tsc --noEmit -p tsconfig.json` | 0 | 无 stdout（stderr 只有 npm 的 unknown user config 警告） |
| 7 | `node tests/run-all.cjs`（仅观察） | 1 | 末行 `17 files / 16 failed` —— 属旧口径债，归 Phase 03/04/05，不作失败信号 |

D-04 验收基线为第 1-6 条全绿、且第 4 与第 5 条两条 --check 同时绿 —— 均满足。

## Files Created/Modified

- `scripts/assert-registry-contract.cjs`（新增，286 行）—— 注册表运行时导出契约面守卫：恰 11 个导出（6 契约 + 5 非契约兼容）与 exit_fade 单键端到端追踪切片。
- `scripts/assert-publish-surface.cjs`（新增，334 行）—— 对外发布面守卫：files 白名单（顺序敏感）、发布字段语料标记扫描、scripts 段网络命令与仓库外路径扫描。
- `scripts/assert-animation-templates.cjs`（修改，+385/-6）—— 新增 --all CLI 与四组聚合探针。
- `package.json`（修改，+3/-0）—— 新增 animations:assert / registry:check / publish:check 三条别名；files 不变。

## Decisions Made

- 发布面守卫的期望值集中在脚本常量（EXPECTED_FILES / REQUIRED_ALIASES / CORPUS_MARKERS），不引入配置文件或环境变量：闸门要零依赖、零外部输入，任何篡改都必须在代码里看得见。
- 网络命令关键字表刻意不含 ship：既有 gulp ship 必须继续合法，否则守卫会误伤仓库既有脚本。
- 发布字段扫描固定为 files / main / module / types / exports 五个字段加三个固定关键字，不遍历目录树（对应威胁 T-02-32），保证单次运行开销恒定。
- 三条别名只复用既有 node 脚本（对应威胁 T-02-33），并由 assert-publish-surface.cjs 兜底校验命令串逐字一致且目标文件存在。
- 模板断言与 registry 守卫都只读且 fail-closed：加载失败即以错误前缀加退出码 1 报出，不静默跳过。

## Deviations from Plan

代码与命令层面：三个任务均按计划原文实现，未触发任何自动修复规则（无 Rule 1/2/3/4 的代码偏差）。以下三项是流程与记录层面的偏差：

### 1. ledger 指向上一轮作废计划头，提交范围改用真实计划头重算

- **发现于：** 写 SUMMARY 前的元数据收集阶段。
- **问题：** .git/gsd-plan-head-before-02-01 里存的是上一轮作废基线的旧计划头，拿它做 git rev-list --count 会把作废轮的大量历史提交算进本计划的提交数。
- **处理：** 本轮改用真实计划头 7e2b18b74fb57b6ff45ff8ae7ca51251d5177b03（任务 1 之前的 HEAD）重算，得到生产提交数 = 3，并写入 frontmatter 的 plan_head_before 与 plan_head_after。
- **影响：** 只影响提交计数口径，不影响任何产物、命令与验收结论。

### 2. 计划执行被中断两次，任务 1、2 与任务 3 分属两个执行会话

- **发现于：** 续做会话开场。
- **问题：** 前一个执行器会话在提交任务 1 与任务 2 之后异常结束；续做会话在收集 SUMMARY 元数据时又异常中断一次，本轮恢复后完成。
- **处理：** 任务 1（04437160）与任务 2（fea1c5b9）保持原样，不重做、不回退、不重复提交；本会话只做重跑两道闸门与各自反向验证、执行任务 3、写本 SUMMARY，并把三道闸门的实测输出与反向验证证据全部重跑一遍记录。
- **影响：** 三个生产提交仍是逐任务原子提交，顺序与计划一致；中断没有留下半写文件 —— 每次恢复后 git diff 都是干净的。

### 3. 基线口径显式声明

- **说明：** 本 SUMMARY 的全部数字口径以本轮实测基线为准：103 条模板（entr 56 / emph 22 / exit 24 / path 1）、104 页 WPS 语料、registry.ts 11 个运行时导出（6 契约 + 5 非契约兼容）。上一轮作废基线的口径数字不出现在本 SUMMARY 的代码、注释、命令与文案中。

**Total deviations:** 3（均为流程与记录层面；0 处代码自动修复）
**Impact on plan:** 无范围蔓延、无行为偏离；三道闸门与计划描述逐条对应。

## Issues Encountered

- 前一个执行器会话异常结束后，工作区仍有与本计划无关的既有脏文件（例如 .planning/STATE.md、.planning/config.json、demos/node/ 下的文件）。本计划严格只暂存自己声明的文件（git add 具体路径，未使用 git add -A 或 git add .），未触碰任何不属于本计划的文件。
- npx tsc --noEmit -p tsconfig.json 的 stderr 出现 npm 的 unknown user config 警告，退出码仍为 0，不影响判定。
- node tests/run-all.cjs 退出码 1（末行 17 files / 16 failed）：按计划 verification 第 7 条仅观察，该状态属旧口径债、归 Phase 03/04/05，不作为本计划的失败信号。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-02 / 02-03 / 02-04 可直接复用三道闸门；assert-publish-surface.cjs 的成功行是本阶段唯一权威形式 OK: publish surface is exactly [dist, types] ，02-04 的 --check 第五行需与之逐字节一致。
- 三条别名 animations:assert / registry:check / publish:check 可作为 CI 入口。
- 若后续阶段改动 tests/load-animation-module.cjs 的加载语义或 src/animations/registry.ts 的导出面，需同步复核 assert-registry-contract.cjs（对应已接受风险 AR-02-03）。
- 渲染保真度与退场动画语义正确性仍不可由结构断言覆盖，按 AR-02-02 留给 Phase 05 的 COM 验证清单。

## Self-Check

- [x] 三个任务各有独立提交，可由 git log 查到
- [x] 三个任务各自的 verify 命令实测退出码 0，输出行已逐字记录
- [x] 三次反向验证均观察到退出码 1，并字节还原（git diff 为空）
- [x] package.json 只多出三条别名，files 仍为 dist 与 types 两项
- [x] 未修改 .planning/STATE.md、ROADMAP.md、PROJECT.md、REQUIREMENTS.md
- [x] SUMMARY 覆盖全部三个任务，含提交 SHA 与实测证据

## Self-Check: PASSED

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-25*
