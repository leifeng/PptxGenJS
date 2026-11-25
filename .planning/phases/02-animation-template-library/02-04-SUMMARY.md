---
phase: 02-animation-template-library
plan: "04"
subsystem: animations
tags: [animations, wps-corpus, gates, ac-traceability, error-grammar, tpl-03, tpl-04, tpl-05]

requires:
  - phase: 02-animation-template-library/02-01
    provides: scripts/assert-animation-templates.cjs 的 assertTemplate(frag, meta) 共享断言 ①–⑤ + ⑤-b 与 probeLibrary()（本计划只在该文件头部追加纯注释对照表，不改导出面与运行时代码）
  - phase: 02-animation-template-library/02-03
    provides: scripts/gen-animation-templates.cjs 的 --check 四步编排 与 scripts/compare-wps-corpus.cjs 的语料只读比对（本计划把它们当作两条独立终检命令，并要求各自单独执行）
  - phase: 02-animation-template-library/02-02
    provides: scripts/assert-registry-contract.cjs（契约面 / 错误码 / 兼容层守卫）与 scripts/assert-publish-surface.cjs（发布面守卫）

provides:
  - scripts/assert-animation-templates.cjs 头部注释中的「阶段收口对照表：AC-01 .. AC-71 共 71 条的守卫落点与错误码对照」：每条 AC 标明承担它的守卫脚本、断言组与对应命令（315 行纯注释）
  - 同一注释块末尾的「错误码对照」：恰好 E-ANIM-101 .. E-ANIM-107 七条，逐条对应 AC 清单
  - .planning/phases/02-animation-template-library/02-04-SUMMARY.md：终检六命令两轮实测、观察项、遗留产物与陈旧状态登记、三条偏差
affects: [phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification, .planning/STATE.md, .planning/PROJECT.md]

actuals:
  tokens: 24000
  tasks: 3
  commits: 3

plan_head_before: 32a6bab157d6ef5df31e5b0fff814de33b383c30
plan_head_after: af4ff74c3bf1cb49ae03e458fa791978f0a168a3

tech-stack:
  added: []
  patterns:
    - "AC 主表是 02-SPEC.md 的 71 条（AC-01..AC-71 齐全）；02-VALIDATION.md 只覆盖 7 条抽样，只能当「怎么验」的补充，不能当主表"
    - "守卫落点对照写在版本控制内的脚本注释里：既是可审计的证据，又不新增任何运行时行为"
    - "错误码对照只认 src/animations/registry.ts 的 ERROR_CODES 七项；harness 侧错误码（如空 <p:attrName/> 的 E-ANIM-005B）不得混入"
    - "落点引用的每个文件都要用 git ls-files --error-unmatch 逐条证明「存在且被 git 跟踪」"

key-files:
  created:
    - .planning/phases/02-animation-template-library/02-04-SUMMARY.md
  modified:
    - scripts/assert-animation-templates.cjs

key-decisions:
  - "任务3 只写注释：assertTemplate / countOf / assertAllTemplates / probeLibrary 四个名字与签名一字未改，运行时代码与生成物零改动"
  - "AC-10 的转义子句与 AC-62 的回填路径没有等价的现成运行时断言，登记到最贴近的既有守卫组（AC-10 → 模板 harness 探针一 ＋ registry 守卫 checkAvailableNameLists 的被拒值转义断言；AC-62 → registry 守卫 checkAvailableNameLists），并在本文观察项如实标注"
  - "AC-39 与 AC-47 两个 🧪 backstop 落成既有机制：写盘自证快照（mtime/size 前后不变）与同进程重复断言（--check 第二步连续两次 assertAllTemplates()）"
  - "终检六条命令各自单独执行、连跑两轮；前两条（gen --check 与 compare-wps-corpus --check）不合并、不只跑一条"
  - "旧轮次遗留的 02-05-SUMMARY.md / 02-06-SUMMARY.md / 02-REVIEW.md / 02-VERIFICATION.md 本阶段一律不删不改，只在本文登记处置结论"

patterns-established:
  - "反向验证是交付物的一部分：即使由编排器代跑，也必须写进 SUMMARY（谁做的、怎么变红、怎么还原）"
  - "生成物 mtime 会被 git checkout 刷新，破坏「5 个生成文件同一次生成运行」的批次不变量；恢复办法是重跑生成器，不是再 checkout 一次"

requirements-completed: [TPL-03, TPL-04, TPL-05]

coverage:
  - id: D1
    description: "71 条 AC 每条都有守卫落点（对照表逐条写明守卫脚本 · 断言组 · 命令），无遗漏、无指向不存在文件的落点"
    requirement: TPL-05
    verification:
      - kind: other
        ref: "scripts/assert-animation-templates.cjs 头部注释：grep -o 'AC-[0-9][0-9]' | sort -u | wc -l → 71（AC-01..AC-71 全覆盖，missing = none）"
        status: pass
    human_judgment: false
  - id: D2
    description: "错误码对照恰好七个 E-ANIM-101..107，与 registry 的 ERROR_CODES 逐项一致，且不含 harness 侧错误码"
    requirement: TPL-05
    verification:
      - kind: other
        ref: "grep -o 'E-ANIM-[0-9]*[A-Z]*' scripts/assert-animation-templates.cjs | sort | uniq -c → 101..107 各 1 次（全在对照注释内），E-ANIM-005B 仅 2 次且都在原运行时代码"
        status: pass
    human_judgment: false
  - id: D3
    description: "落点对照里引用的每个文件都真实存在且被 git 跟踪"
    requirement: TPL-03
    verification:
      - kind: other
        ref: "git ls-files --error-unmatch <逐条路径> → 全部 TRACKED（11 类路径，见正文「落点文件校验」表）"
        status: pass
    human_judgment: false
  - id: D4
    description: "六条终检命令连跑两轮，每条单独执行，12 次调用退出码全为 0"
    requirement: TPL-03
    verification:
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check · node scripts/compare-wps-corpus.cjs --check · node scripts/assert-animation-templates.cjs --all · node scripts/assert-registry-contract.cjs · node scripts/assert-publish-surface.cjs · npx tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: false
  - id: D5
    description: "--check 四步编排与五行 OK 输出未被任务3 的注释插入破坏（任务1 未回退）"
    requirement: TPL-03
    verification:
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check → 五行 OK：5 个生成文件逐字节一致 / 103 template(s) passed assertions / --check wrote nothing / registry export surface = 11 runtime symbols / publish surface is exactly [dist, types]"
        status: pass
    human_judgment: false
  - id: D6
    description: "MANIFEST 形状探针与库容边界探针仍绿（任务2 未回退）"
    requirement: TPL-04
    verification:
      - kind: integration
        ref: "node scripts/assert-animation-templates.cjs --all → OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)"
        status: pass
    human_judgment: false
  - id: D7
    description: "registry 契约守卫（11 个运行时导出 + 七个错误码契约）仍绿"
    requirement: TPL-05
    verification:
      - kind: integration
        ref: "node scripts/assert-registry-contract.cjs → OK: registry contract guard passed (exports=11, tracked key=exit_fade)"
        status: pass
    human_judgment: false
  - id: D8
    description: "发布面守卫仍绿：package.json files 白名单恰为 [dist, types]，无语料特征、无网络命令"
    requirement: TPL-05
    verification:
      - kind: integration
        ref: "node scripts/assert-publish-surface.cjs → OK: publish surface is exactly [dist, types]"
        status: pass
    human_judgment: false
  - id: D9
    description: "语料闸门只读且共享键恰为第 64/65 页共用的 emphasis_grow_shrink_grow_vertical"
    requirement: TPL-04
    verification:
      - kind: integration
        ref: "node scripts/compare-wps-corpus.cjs --check → OK (check only, nothing written)"
        status: pass
    human_judgment: false
  - id: D10
    description: "类型检查无回归"
    requirement: TPL-03
    verification:
      - kind: integration
        ref: "npx tsc --noEmit -p tsconfig.json → 无输出，退出码 0"
        status: pass
    human_judgment: false
  - id: D11
    description: "旧轮次遗留产物（02-05/02-06-SUMMARY.md、02-REVIEW.md、02-VERIFICATION.md）与两处陈旧状态（STATE.md、PROJECT.md）已逐条登记处置结论，本阶段未删改它们"
    requirement: TPL-05
    verification:
      - kind: other
        ref: "本文「旧轮次遗留产物的处置结论」与「陈旧状态登记」两节"
        status: pass
    human_judgment: false
  - id: D12
    description: "观察项 tests/run-all.cjs 的旧口径债已如实记录，且 tests/ 下未改动任何文件"
    requirement: TPL-05
    verification:
      - kind: other
        ref: "node tests/run-all.cjs → 17 files / 16 failed（归属 Phase 03/04/05，D-04）；git status 中 tests/ 无任何条目"
        status: pass
    human_judgment: false

metrics:
  duration: "约 10 分钟（2026-11-25 12:47 → 12:57，UTC+8；本执行器只承担任务3 与本文，前半段由前序执行器与编排器完成）"
  completed: 2026-11-25
  status: complete
---

# 计划 02-04 执行摘要：守卫收口、AC 落点对照与错误码对照

## 一句话

计划 02-04 把 Phase 02 的模板库守卫从「各自可跑」收口成「一条命令全判」，
并把 **71 条 AC 的守卫落点**与 **七个错误码的 AC 归属**写成版本控制内的审计证据；
本计划共 3 个任务、3 个提交，终止时六条终检命令连跑两轮全部退出码 0。

## 交付与提交

| # | 提交 | 提交信息 | 说明 |
|---|---|---|---|
| 1 | `46b74c09` | feat(02-04): 把 registry 导出面与发布面守卫内嵌进 --check 门禁 | 任务1：`--check` 由三步扩为四步编排（逐字节比对 → 连续两次断言 → registry 导出面 → 发布面），OK 行由三行扩为五行 |
| 2 | `dda84805` | feat(02-04): 给模板断言补上 MANIFEST 形状与库容边界两组探针 | 任务2：新增探针五 `probeManifestShapeAndOrder` 与探针六 `probeLibraryCapacityBoundaries` |
| 3 | `af4ff74c` | feat(02-04): 登记 71 条 AC 的守卫落点对照与七个错误码对照 | 任务3（本执行器）：在 `scripts/assert-animation-templates.cjs` 头部插入 315 行纯注释对照表 |

- `git rev-list --count 32a6bab1..HEAD` = **3**（三个 feat 提交，与 actuals.commits 一致）
- `plan_head_before` = `32a6bab157d6ef5df31e5b0fff814de33b383c30`
- `plan_head_after` = `af4ff74c3bf1cb49ae03e458fa791978f0a168a3`
- 任务3 的改动面：`scripts/assert-animation-templates.cjs` 唯一一处，`git diff --numstat` = **315 insertions / 0 deletions**（纯插入，无删除）；`node --check` 通过；`assertTemplate / countOf / assertAllTemplates / probeLibrary` 四个导出名与签名未变。
- 生成物（`src/animations/MANIFEST.json` 与四个模板模块）本计划**零改动**，未做任何 `git checkout`。

## 终检命令实测（每条单独执行，连跑两轮）

第 1 轮与第 2 轮的退出码与关键 stdout **完全一致**，12 次调用全部为 0：

| 命令 | 轮1 | 轮2 | 关键 stdout |
|---|---|---|---|
| `node scripts/gen-animation-templates.cjs --check` | 0 | 0 | 五行 OK（见下） |
| `node scripts/compare-wps-corpus.cjs --check` | 0 | 0 | `OK (check only, nothing written)` |
| `node scripts/assert-animation-templates.cjs --all` | 0 | 0 | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` |
| `node scripts/assert-registry-contract.cjs` | 0 | 0 | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` |
| `node scripts/assert-publish-surface.cjs` | 0 | 0 | `OK: publish surface is exactly [dist, types]` |
| `npx tsc --noEmit -p tsconfig.json` | 0 | 0 | 无输出 |

`node scripts/gen-animation-templates.cjs --check` 的完整 stdout（两轮相同）：

```text
OK: 5 generated file(s) match the committed sources:
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/path.ts
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: --check wrote nothing (mtime/size unchanged)
OK: registry export surface = 11 runtime symbols
OK: publish surface is exactly [dist, types]
```

D-03 要求的「前两条不能合并、不能只跑一条」已满足：`gen --check` 与 `compare-wps-corpus --check`
在两轮里都是**各自独立的一次进程调用**，退出码分别为 0。

## 71 条 AC 的守卫落点对照（任务3 的产物）

- **主表出处**：`.planning/phases/02-animation-template-library/02-SPEC.md`，完整列出 AC-01 .. AC-71 共 **71** 条（distinct AC = 71，missing = none）。
  `.planning/phases/02-animation-template-library/02-VALIDATION.md` 只覆盖其中 **7** 条（AC-02 / AC-24 / AC-28 / AC-31 / AC-39 / AC-57 / AC-69），只作「怎么验」的抽样补充，**不作主表**。
- **对照表位置**：`scripts/assert-animation-templates.cjs` 头部注释块（标题「阶段收口对照表：AC-01 .. AC-71 共 71 条的守卫落点与错误码对照」），位于既有文件头注释之后、`'use strict';` 之前，纯注释。
- **分发约定**（与 02-04-PLAN.md 任务3 一致）：

| 需求 | AC 条数 | 承担者 | 命令 |
|---|---|---|---|
| R1 语料驱动的模板库 | 6（AC-01/12/13/14/15/16） | 生成物闸门 + 语料闸门 + 本文件探针五/探针六 | `node scripts/gen-animation-templates.cjs --check` · `node scripts/compare-wps-corpus.cjs --check` · `node scripts/assert-animation-templates.cjs --all` |
| R2 实例键唯一主键 | 5（AC-02/17/18/19/20） | `scripts/assert-registry-contract.cjs`（checkTrackedKey / checkReadOnlySurface / checkEffectByPresetOrdering） | `node scripts/assert-registry-contract.cjs` |
| R3 对外只暴露 6 个查询面 | 6（AC-03/21/22/23/24/25） | 同上（checkRuntimeExportSurface / checkEffectByPresetOrdering / checkReadOnlySurface） | 同上 |
| R4 未知即报错 | 8（AC-04/26/27/28/29/30/31） | 同上（checkErrorContract / checkAvailableNameLists） | 同上 |
| R5 只接受 effect 与 type | 5（AC-05/32/33/34/35） | 同上（checkErrorContract / checkD12Boundaries） | 同上 |
| R6 生成器独占 + --check 闸门 | 5（AC-06/36/37/38/**39**） | `scripts/gen-animation-templates.cjs`（checkAll + 写盘自证快照） | `node scripts/gen-animation-templates.cjs --check` |
| R7 共享断言 ①–⑤ + ⑤-b | 9（AC-07/40/41/42/43/44/45/46/**47**） | 本文件 assertTemplate ①–⑤+⑤-b（AC-47 为 backstop，强制闸门是 `--check`） | `node scripts/assert-animation-templates.cjs --all` · `node scripts/gen-animation-templates.cjs --check` |
| R8 退场模板特征 | 5（AC-08/48/49/50/52） | 本文件探针二 `probeExitCharacteristics`（AC-51 的页级比对归语料闸门） | `node scripts/assert-animation-templates.cjs --all` · `node scripts/compare-wps-corpus.cjs --check` |
| R9 MANIFEST.json 是生成物 | 7（AC-09/53/54/55/56/57/58） | 本文件探针五 `probeManifestShapeAndOrder`（AC-54 的键集合等价归语料闸门） | `node scripts/assert-animation-templates.cjs --all` · `node scripts/compare-wps-corpus.cjs --check` |
| R10 占位符与转义 | 7（AC-10/59/60/61/62/63/64） | 本文件探针一 + 探针四（AC-62 的回填转义归 registry 守卫） | `node scripts/assert-animation-templates.cjs --all` · `node scripts/assert-registry-contract.cjs` |
| R11 语料只读 + 差异上报 | 6（AC-11/65/66/67/68） | `scripts/compare-wps-corpus.cjs`（`-check` 只读比对） | `node scripts/compare-wps-corpus.cjs --check` |
| 负向验收 | 3（AC-69/70/71） | `scripts/assert-publish-surface.cjs` / `--check` 逐字节比对 / 本文件探针三属性白名单 | 三条命令 |

- **两条 🧪 backstop**：AC-39 落成 `gen-animation-templates.cjs` 的**写盘自证快照**（mtime/size 前后不变，且 `--check` 与生成不得并发）；AC-47 落成本文件承载 ①–⑤+⑤-b、以 `node scripts/gen-animation-templates.cjs --check` 为强制闸门、同一进程内重复调用断言结论一致。
- **错误码对照（恰好七个）**：七条的守卫脚本都是 `scripts/assert-registry-contract.cjs`，命令都是 `node scripts/assert-registry-contract.cjs`：

| 错误码 | 含义 | 对应 AC |
|---|---|---|
| E-ANIM-101 | 未知名 | AC-04、AC-26、AC-27、AC-28、AC-30、AC-31 |
| E-ANIM-102 | 保留名 | AC-04、AC-26、AC-27 |
| E-ANIM-103 | 族不符 | AC-05、AC-32、AC-35 |
| E-ANIM-104 | direction 一律拒绝 | AC-05、AC-33、AC-35 |
| E-ANIM-105 | params 被拒 | AC-05、AC-33、AC-35 |
| E-ANIM-106 | 未知 presetKey | AC-04、AC-28、AC-31 |
| E-ANIM-107 | 非法 type | AC-05、AC-34、AC-35 |

  对照注释里**不含**任何其它 E-ANIM 系列编码，也**不含** harness 运行时代码里的「空 `<p:attrName/>`」错误码（该码属 harness 侧，不在 registry 的错误码表内）。

### 落点文件校验（`git ls-files --error-unmatch` 逐条）

对照里引用的每个文件都真实存在且被 git 跟踪，逐条校验结果如下：

| 路径 | 校验 |
|---|---|
| `scripts/gen-animation-templates.cjs` | TRACKED |
| `scripts/compare-wps-corpus.cjs` | TRACKED |
| `scripts/assert-animation-templates.cjs` | TRACKED |
| `scripts/assert-registry-contract.cjs` | TRACKED |
| `scripts/assert-publish-surface.cjs` | TRACKED |
| `scripts/paths.cjs` | TRACKED |
| `src/animations/MANIFEST.json` | TRACKED |
| `src/animations/registry.ts` | TRACKED |
| `src/animations/emphasis.ts` | TRACKED |
| `src/animations/entrance.ts` | TRACKED |
| `src/animations/exit.ts` | TRACKED |
| `src/animations/path.ts` | TRACKED |
| `specs/wps-office-animation/KEY-MAPPING.md` | TRACKED |
| `package.json` | TRACKED |
| `tests/animation-exit.test.cjs` | TRACKED |
| `tests/animation-templates.test.cjs` | TRACKED |
| `.planning/phases/02-animation-template-library/02-SPEC.md` | TRACKED |
| `.planning/phases/02-animation-template-library/02-VALIDATION.md` | TRACKED |

另外 `git ls-files 'specs/wps-office-animation/动画XML配置/*.xml' | wc -l` = **104**，与 AC-01/AC-65 的语料页数基线一致。

## 观察项（只记录，不修）

- `node tests/run-all.cjs` 现状：**17 files / 16 failed**。PASS 的只有 `custom-id.test.cjs`；
  FAIL 的 16 个全是动画相关旧口径文件：`animation-api`、`animation-combo-group`、`animation-direction`、`animation-engine`、`animation-exit-visibility`、`animation-exit`、`animation-extended`、`animation-fill-polarity`、`animation-params`、`animation-phase05-audit`、`animation-registry`、`animation-regression`、`animation-seq-conditions`、`animation-templates`、`animation-validation`、`com-animation`。
- 归属：这些是**旧口径债**，按 02-04-PLAN.md 的 D-04 归 **Phase 03 / 04 / 05**（`tests/animation-exit.test.cjs`、`tests/animation-templates.test.cjs` 等）。
- 本计划**未改动 `tests/` 下任何文件**（`git status` 中 `tests/` 无任何条目），也未修任何一条旧测试。

### 两条 AC 的「无等价运行时断言」说明（如实登记）

| AC | 情况 | 登记到 |
|---|---|---|
| AC-10 | 主体（占位符集合恰 6 个、`__DELAY__` 恰 2 处、`__DUR__` 恰 102 条、`__GRPID__` 非全覆盖、无残留真实 id）有现成断言；**转义子句** `escapeTemplateValue('a&b<c>"d"') === a&amp;b&lt;c&gt;&quot;d&quot;` 没有等价断言 | 转义子句归 `scripts/assert-registry-contract.cjs` · `checkAvailableNameLists`（同一套 escape 家族的被拒值转义断言） |
| AC-62 | 「回填必须经 `escapeTemplateValue`」在模板 harness 里没有专门断言 | `scripts/assert-registry-contract.cjs` · `checkAvailableNameLists` |

这是任务3 边界内允许的处置：**对照表是注释里的审计证据，不要求为每条 AC 新增运行时断言**；
上述两条没有新增代码，属于「登记到最贴近的既有守卫组」的情形，在此如实留痕。

## 旧轮次遗留产物的处置结论

阶段目录 `.planning/phases/02-animation-template-library/` 里存在**上一轮（被作废那一轮）**留下的四个文件。
本阶段**不删不改**，只在此登记结论，交由编排器在阶段收口时处理：

| 文件 | 来源 | 处置结论 |
|---|---|---|
| `02-05-SUMMARY.md` | 旧轮次（2026-11-16，提交 `8c2c757b`） | 本阶段 4 计划 DAG 中**没有** 02-05 对应计划 → **待归档或待删除**，不得默默留存 |
| `02-06-SUMMARY.md` | 旧轮次（2026-11-16，提交 `c8d09af3`） | 本阶段 4 计划 DAG 中**没有** 02-06 对应计划 → **待归档或待删除**，不得默默留存 |
| `02-REVIEW.md` | 旧轮次（2026-11-16，提交 `ea2ff1db`） | 旧口径代码评审报告 → **待本阶段同名文件覆盖** |
| `02-VERIFICATION.md` | 旧轮次（2026-11-16，提交 `83b89757`） | 旧口径阶段验证报告 → **待本阶段同名文件覆盖** |

四个文件当前都仍被 git 跟踪；本计划未对其做任何写操作。

## 陈旧状态登记（两个文件本阶段不修改）

| 文件 | 陈旧内容 | 本阶段基线 | 处置 |
|---|---|---|---|
| `.planning/STATE.md` | `:38`「v1.1 Phase 2 ✅ 完成（2026-11-16，6/6 计划，验证 passed）」；`:70`「2026-11-16 Phase 2：动画模板库与效果命名映射（6 个计划 / 6 个 wave · 168 条模板 · 117 名映射 · 验证 passed）」 | Phase 2 **仍在执行中**；实际为 **4 计划 / 4 波次** DAG（01 → 03 → 02 → 04） | 本阶段**不修改**，由编排器阶段收口时同步 |
| `.planning/PROJECT.md` | 阶段 02 小节仍写「6 个计划 / 6 个波次、验证已通过」；`:11`、`:32`、`:33`、`:55`、`:56`、`:57`、`:65` 里的 **117 / 168 / 82 / 81 / 87** 旧口径整体作废 | **103 模板 / 104 语料页 / entr 56 · emph 22 · exit 24 · path 1** | 本阶段**不修改**，由编排器阶段收口时同步 |

## 偏差登记

**偏差1 —— 任务2 的实现跨了执行者。** 任务2 由前一位执行器写到一半后异常结束；**编排器**复核了已有实现、
补完剩余接线、代其跑完 RV3 / RV4 两条反向验证，并以提交 `dda84805`（`feat(02-04): 给模板断言补上 MANIFEST 形状与库容边界两组探针`）落库。
本执行器**未重做**任务2，只在终检中确认其产物仍绿。

**偏差2 —— 四条反向验证由编排器执行，不是执行器本人。** 任务1 的 RV1 / RV2 与任务2 的 RV3 / RV4
全部由编排器执行，四次都如实变红并已按字节还原：

| RV | 注入的错误 | 期望变红的位置 | 实际 |
|---|---|---|---|
| RV1 | `package.json` 的 `files` 加入 `specs` | publish guard | 退出码 1 ✅ |
| RV2 | 把 `escapeTemplateValue` 改名 | registry guard | 退出码 1（提示「got 11 个符号但名字不符」）✅ |
| RV3 | `counts.byPresetClass.emph` 由 22 改成 23 | 模板探针 | 退出码 1 ✅ |
| RV4 | `templates` 改成字典序 | 模板探针 | 退出码 1 ✅ |

四次变红均已还原，`git status` 无残留。

**偏差3 —— 生成物 mtime 被 `git checkout` 刷新，破坏了批次不变量。** 编排器在 RV3 / RV4 还原时用
`git checkout` 刷新了 `src/animations/MANIFEST.json` 的 mtime，破坏了「5 个生成文件同一次生成运行」的批次不变量，
导致 `--check` 一度报：

```text
--check modified src\animations\emphasis.ts（--check 必须只读）
```

编排器随后用 `node scripts/gen-animation-templates.cjs` **重新生成**了 5 个生成文件（内容与 HEAD 逐字节一致、
`git status` 干净、mtime 同批次），`--check` 恢复退出码 0。**这解释了为何生成物的 mtime 与早期提交不同**：
它们是重新生成出来的，内容未变。本计划全程**未对生成物做任何 `git checkout` 或写操作**。

## 与计划的对应与剩余

- 计划 success_criteria「71 条 AC 每条都有守卫落点且落点文件都被 git 跟踪」→ 已满足（见对照表与校验表）。
- 计划 success_criteria「六条终检命令连续两轮全部退出码 0」→ 已满足（12/12 为 0）。
- **剩余**：`tests/` 旧口径债（17 files / 16 failed）归 Phase 03 / 04 / 05 处理；旧轮次四个遗留文件与两处陈旧状态（STATE.md / PROJECT.md）归编排器阶段收口处理。本计划范围内无遗留。

---

*执行器：gsd-executor（Wave 4 · 计划 02-04 后半段：任务3 + 本文）。*
*任务1 / 任务2 的落地与提交见上表；任务3 与本文为本执行器产出。*
