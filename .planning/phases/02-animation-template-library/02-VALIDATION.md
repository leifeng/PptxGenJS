---
phase: "02"
slug: "animation-template-library"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-24"
---

# Phase 02 · 验证策略与 Nyquist 审计

> 本文件既是本阶段的验证契约，也是 2026-11-25 的 Nyquist 回溯审计结论。
>
> **口径基线（唯一有效）**：103 个模板 / 104 个语料页 / entr 56 · emph 22 · exit 24 · path 1。
> 旧的「117 效果名 / 168 模板 / 82 容器」口径已作废（VOID），本文件任何位置都不得把它当作事实引用。
>
> 审计执行时间：2026-11-25；审计方式：执行本阶段 6 条既有闸门命令连续两轮，并逐条核对 71 条 AC 的守卫落点。

---

## 0. 审计结论速览（2026-11-25）

| 项 | 结论 |
|---|---|
| 输入状态 | **State A**（VALIDATION.md 已存在）→ 走「审计并补齐」分支，不走重建分支 |
| 补齐的验证缺口 | **4 项（文档级，均无需新增测试文件）**：① Per-Task Map 仍是 W0/PP 占位行，未对齐实际 12 个计划任务；② AC 覆盖只抽样 7 条（AC-02/24/28/31/39/57/69），缺 64 条；③ Wave 0 清单（G-01..G-10）未回填实测状态；④ 旧口径测试债务未登记 |
| 升级为 Manual-Only 的缺口 | **2 项**：AC-10 的转义子句（escapeTemplateValue 的 XML 转义行为）、AC-62「回填必须经 escapeTemplateValue」——二者在 6 条闸门中无专属运行时断言 |
| 闸门实测 | 6 条命令**连续两轮全绿**（exit 0），输出见 §2 |
| frontmatter 变更 | status: draft → **validated**；nyquist_compliant: false → **false（保持 false，见 §8 的 PARTIAL 判定）**；wave_0_complete: false → **true** |
| 分流 | **PARTIAL**：69/71 条 AC 有专属机器断言，2 条子句升级为 Manual-Only |
| 本轮执行边界 | 按硬约束**未**生成任何测试文件（不写 src/ scripts/ tests/），**未**执行 git add/commit |

---

## 1. Test Infrastructure（测试设施）

| Property | Value |
|----------|-------|
| **Framework** | None，且不得引入。本仓库**没有**第三方测试框架（无 jest/mocha/vitest），且 **D-01 禁止本阶段改动 tests/**。本阶段的「测试」是纯 Node（.cjs）的可执行闸门脚本，使用内置断言与仓库既有的 typescript 开发依赖，外加一次 TypeScript 类型体检 |
| **Config file** | 无独立配置文件——Wave 0 直接补齐三条闸门 CLI：`scripts/assert-animation-templates.cjs --all`、`scripts/assert-registry-contract.cjs`、`scripts/assert-publish-surface.cjs` |
| **Quick run command** | `node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check` |
| **Full suite command** | `node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json` |
| **Estimated runtime** | ~40 秒——两条 `--check` 实测 0.24 s + 0.19 s，`npx tsc --noEmit -p tsconfig.json` 实测 ~32.5 s（主要成本） |

**验证分层（L1–L7）——本阶段跑在这个层次模型上：**

| 层 | 载体 | 何时跑 | 退出码语义 |
|---|---|---|---|
| L1 生成物闸门 | `scripts/gen-animation-templates.cjs --check` | 每次任务提交 | 0 = 5 个生成文件与提交源逐字节一致；非 0 = 打印差异行号 |
| L2 语料闸门 | `scripts/compare-wps-corpus.cjs --check` | 每次任务提交，**串行于 L1 之后**（D-03：两条并列但互相独立） | 0 = 语料 / MANIFEST / 映射表四向一致；非 0 = 打印 `ERROR: N corpus/spec disagreement(s):` |
| L3 模板断言 | `scripts/assert-animation-templates.cjs --all` | 每次任务提交 | 非 0 = 某条模板违反不变量 ①–⑤ + ⑤-b |
| L4 契约面守卫 | `scripts/assert-registry-contract.cjs` | 每次任务提交 | 0 = 11 个运行时导出、103 键集合、排序、错误文案与 D-12 边界全部成立 |
| L5 发布面守卫 | `scripts/assert-publish-surface.cjs` | 每次任务提交 | 0 = `package.json` 的 files 恰为 [dist, types] 且语料目录不出现在任何发布字段 |
| L6 类型体检 | `npx tsc --noEmit -p tsconfig.json` | 每个波次末 | 0 = 类型层完好 |
| L7 旧口径回归（**仅观察，不是验收闸门**） | `node tests/run-all.cjs` | 每个波次末 | 当前状态 = 17 files / 16 failed（旧口径债务，归 Phase 03/04/05，见 D-01/D-04）——**不得作为本阶段的失败信号** |

**Wave 0 缺口的原始测量（2026-11-24，现已全部闭合）**：`scripts/assert-animation-templates.cjs` 当时只导出 `{ assertTemplate, countOf }`，没有独立 CLI，R7 的「103/103 通过共享断言」只在生成路径上成立；D-02 要求闸门同时做逐字节比对与 103 次 `assertTemplate`。该缺口由 Wave 0 的 `--all` CLI + `--check` 编排闭合（见 §6 的 G-01/G-10）。

**环境事实（实测 2026-11-24）**：Node v24.22.1 · npm 11.19.1 · typescript 7.0.2 · rollup 4.68.8 · **无 XML 解析器** · **无测试框架** · 仓库无 `.npmignore`（`git ls-files specs/wps-office-animation` = 108 个文件）· `tsc --noEmit` 当日 exit 0。

---

## 2. 本轮闸门实测（2026-11-25，连续两轮）

命令：完整套件（§1 的 Full suite command）连续执行两轮，**两轮均 exit 0**。

```text
=== round 1 ===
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
pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103
OK (check only, nothing written)
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: registry contract guard passed (exports=11, tracked key=exit_fade)
OK: publish surface is exactly [dist, types]
ROUND 1 GREEN
=== round 2 ===
(同 round 1 的 11 行输出，逐行一致)
ROUND 2 GREEN
```

要点：

- 库容口径在输出中直接可见：**103 template(s)**（entr=56 / emph=22 / exit=24 / path=1）。
- 语料侧为 **104 页 / 103 键 / 103 正文 / 85 组三元组**；语料分类里 emph=23 而模板侧 emph=22，差额恰为 1（对应第 64/65 页共用键，D-08）。
- `--check wrote nothing (mtime/size unchanged)` 是 AC-39 的写盘自证回执。
- `registry export surface = 11 runtime symbols` 是 D-14「恰 11 个导出」的机器守卫回执。

---

## 3. Sampling Rate（采样频率）

- **每次任务提交后**：`node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check`
- **每个计划波次后**：执行 §1 的完整套件
- **/gsd-verify-work 之前**：完整套件必须全绿（本轮已实测两轮全绿）
- **最大反馈延迟**：~40 秒（仅两条 `--check` 不到 1 秒）

**100% 采样、零容忍。** 本阶段交付的是*数据*而非有统计面的行为，且 `02-SPEC.md` 的约束要求精确计数（无容差）：103 条模板逐条断言（不抽样），且每个计数——103 键 / 104 页 / 56-22-24-1 / 24 条退场 / 10 个 `transition="out"` / 85 组三元组 / 6 个 `p:attrName` 目标——都是精确比较。

**串行执行约束（AC-39）**：`--check` 绝不能与生成流程并发。校验命令一律**串行**运行，不要包进并行 runner。

---

## 4. Per-Task Verification Map（按实际计划任务对齐）

> **任务 ID 的对齐规则**：本阶段 4 份 PLAN（02-01 / 02-02 / 02-03 / 02-04）共 12 个任务，其 `<task>` 块**没有分配显式任务号**（实测全文不存在 02-0X-0Y 形式的 ID 串）。本表按「计划号 + 任务序号」给出可复核的稳定 ID：02-01-T1 … 02-04-T3，与 PLAN 文件的 `<tasks>` 块顺序一一对应。
>
> **威胁编号**：本阶段实际登记的威胁为 T-02-30..T-02-43（共 13 条，T-02-36 已并入 T-02-34 不再使用，见 `02-SECURITY.md` 的编号沿革）。旧轮 T-02-01..T-02-29 随作废基线整体作废、不承接。
>
> **DAG**：01（wave 1）→ 03（wave 2）→ 02（wave 3）→ 04（wave 4），无环。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-T1 契约守卫骨架 | 01 | 1 | TPL-05 / R2–R5 / D-14 / D-12：`scripts/assert-registry-contract.cjs` 的单键端到端追踪切片 + 11 个运行时导出守卫 | T-02-31 | 只读加载 `registry.ts`，不写盘；导出集恰为 11（6 契约 + 5 兼容） | integration | `node scripts/assert-registry-contract.cjs` | ✅ 存在 | ✅ green |
| 02-01-T2 模板断言 CLI | 01 | 1 | TPL-03 / R7 / D-02：`assert-animation-templates.cjs` 新增 `--all` CLI + 四组聚合探针 + 统一错误前缀 | T-02-30 | CLI 只读语料与 103 条生成物、绝不写盘 | integration | `node scripts/assert-animation-templates.cjs --all` | ✅ 存在 | ✅ green |
| 02-01-T3 发布面守卫 | 01 | 1 | TPL-01 / R11 / D-15 / AC-69：`assert-publish-surface.cjs` + `package.json` 三条脚本别名（animations:assert / registry:check / publish:check） | T-02-32 / T-02-33 | 发布字段扫描固定为 5 个字段，不遍历目录树；三条别名只复用既有 node 脚本 | integration | `node scripts/assert-publish-surface.cjs` | ✅ 存在 | ✅ green |
| 02-03-T1 生成器编排 | 03 | 2 | TPL-01 / TPL-02 / R1 / R6 / R9 / AC-39 / D-02：`gen-animation-templates.cjs --check` 编排 103 次 `assertTemplate` + 写盘自证快照 | T-02-38 | `--check` 路径本身不调用任何 writeFileSync；编排前后对 5 个生成物与语料做 mtime/size 快照 | integration | `node scripts/gen-animation-templates.cjs --check` | ✅ 存在 | ✅ green |
| 02-03-T2 冲突一次报出 | 03 | 2 | D-05：键冲突收集后一次报出全部（不再 fail-fast）；D-06：生成器侧统一错误前缀 | T-02-39 | 冲突文案只回显键名、两个页码与首个差异行号，不回显模板正文 | unit | `node scripts/gen-animation-templates.cjs --check` | ✅ 存在 | ✅ green |
| 02-03-T3 比较器收敛 | 03 | 2 | D-06：比较器侧统一错误前缀；104 页与 103 键的差额恰为一处的显式断言 | T-02-40 | 七项统计行固定输出（pages/keys/bodies/triplets/classes/templates/manifest），退出码区分成功与失败 | integration | `node scripts/compare-wps-corpus.cjs --check` | ✅ 存在 | ✅ green |
| 02-02-T1 错误码通道 | 02 | 3 | TPL-05 / R4 / R5 / D-10 / D-11：`resolverError` 扩展 code 参数 + 七个错误站点全部接入 E-ANIM-101..107 | T-02-34 | 七个错误码固化为常量表；保留名（__proto__ / constructor / prototype）在任何查表前被拒 | unit | `node scripts/assert-registry-contract.cjs` | ✅ 存在 | ✅ green |
| 02-02-T2 可用名清单 | 02 | 3 | TPL-05 / R4 / AC-28..AC-31 / D-09（X-03 名字前缀轴）：可用名清单按名字前缀分族分组、带每族计数 | T-02-35 | 清单只回显注册表键名与族计数，不回显模板正文、不含用户数据与路径；不截断 | unit | `node scripts/assert-registry-contract.cjs` | ✅ 存在 | ✅ green |
| 02-02-T3 兼容层与排序 | 02 | 3 | TPL-05 / R3 / AC-24 / D-13 / D-14 / X-01 / X-02：`getEffectByPreset()` 排序修复 + 5 个非契约符号进入兼容层并标 @deprecated | T-02-37 | 重排前后运行时导出集仍恰为 11 且名字集合不变；**不得**改动生成器分表顺序（否则 AC-57 破） | unit | `node scripts/assert-registry-contract.cjs` + `npx tsc --noEmit -p tsconfig.json` | ✅ 存在 | ✅ green |
| 02-04-T1 守卫内嵌闸门 | 04 | 4 | D-14 / D-15：`--check` 第三步（11 导出守卫）+ 第四步（发布面守卫）内嵌进唯一闸门命令 | T-02-41 | 窄接口只做集合断言、不打印，避免内嵌路径产生第二套输出契约 | integration | `node scripts/gen-animation-templates.cjs --check` | ✅ 存在 | ✅ green |
| 02-04-T2 MANIFEST 与库容边界 | 04 | 4 | R1 / R9 / AC-53..AC-58：MANIFEST 形状与顺序断言 + 库容边界断言 | T-02-42 | 直接读 `src/animations/MANIFEST.json` 的实际字节；分表顺序 emph→entr→exit→path | unit | `node scripts/assert-animation-templates.cjs --all` | ✅ 存在 | ✅ green |
| 02-04-T3 阶段终检 | 04 | 4 | 71 条 AC 的守卫落点对照 + 全套命令连续两轮绿 | T-02-43 | 对照表写在受版本控制的脚本注释里，逐条核对文件存在性与 git 跟踪状态 | integration | §1 的完整套件 | ✅ 存在 | ✅ green |
| X-L6 类型体检（跨计划） | — | 每波末 | 类型层在任何编辑后保持完好 | — | — | static | `npx tsc --noEmit -p tsconfig.json` | ✅ 存在 | ✅ green |
| X-L7 旧口径回归（跨计划，**仅观察**） | — | 每波末 | 记录 `tests/run-all.cjs` 的旧口径债务现状（17 files / 16 failed），归 Phase 03/04/05 | — | — | integration | `node tests/run-all.cjs` | ✅ 存在 | ⚠️ observation only（非验收闸门，见 D-04） |

*状态图例：✅ green = 已实测通过 · ⚠️ observation only = 仅登记现状、不作门禁 · ❌ red = 未通过。*

**与 `02-SPEC.md` 的已知偏差（本阶段已闭合，记录备查）：**

| # | 偏差 | 闭合方式 |
|---|---|---|
| **X-01** | AC-24 要求 `getEffectByPreset()` 返回的 presetKeys 字典序排序；实测原实现按模板表插入序，30 组里有 13 组非字典序 | 在 `src/animations/registry.ts` 内排序；**不**重排生成器输出（那会破坏 AC-57 的分表顺序要求） |
| **X-02** | 契约面是 6 个符号，但运行时导出是 11 个——非契约符号是 **5** 个而非 4 个（`escapeTemplateValue` 也被 `src/animations/engine.ts` 导入） | 6 + 5 = 11，D-14「恰 11」守卫照常成立；`escapeTemplateValue` 折进 D-13 兼容层区块，`02-CONTEXT.md` 的 D-13 视为不完整 |

---

## 5. AC 覆盖主表（71 条，逐条落点）

> 权威对照表位于受版本控制的脚本注释里：`scripts/assert-animation-templates.cjs` 头部「阶段收口对照表：AC-01 .. AC-71 共 71 条的守卫落点与错误码对照」（纯注释，位于 'use strict' 之前）。
> 本轮实测该注释块中出现的 AC 编号 **distinct = 71、missing = none**，即 AC-01..AC-71 无遗漏。

### 5.1 按守卫入口汇总（合计 71 条）

| 守卫入口 | 承载的检查 | 覆盖的 AC | 条数 |
|---|---|---|---|
| `scripts/gen-animation-templates.cjs --check` | `checkAll()` 逐字节比对 5 个生成文件 + 写盘自证快照 + `--check` 第二步（103 次 `assertTemplate`） | AC-01、AC-06、AC-36、AC-37、AC-38、AC-39、AC-46、AC-70 | 8 |
| `scripts/compare-wps-corpus.cjs --check` | 语料 / MANIFEST / 映射表四向一致性 + 104↔103 差额恰为一处的断言 | AC-11、AC-51、AC-54、AC-65、AC-66、AC-67、AC-68 | 7 |
| `scripts/assert-animation-templates.cjs --all` | `assertTemplate` ①–⑤ + ⑤-b；探针一 probePlaceholderCoverage / 探针二 probeExitCharacteristics / 探针三 probeAttributeAllowlist / 探针四 probePlaceholderPlacement / 探针五 probeManifestShapeAndOrder / 探针六 probeLibraryCapacityBoundaries | AC-07、AC-08、AC-09、AC-10、AC-12、AC-13、AC-14、AC-16、AC-40、AC-41、AC-42、AC-43、AC-44、AC-45、AC-47、AC-48、AC-49、AC-50、AC-52、AC-53、AC-55、AC-56、AC-57、AC-58、AC-59、AC-60、AC-61、AC-63、AC-64、AC-71 | 30 |
| `scripts/assert-registry-contract.cjs` | checkRuntimeExportSurface / checkRegistryExportSurface / checkTrackedKey / checkErrorContract / checkD12Boundaries / checkReadOnlySurface / checkAvailableNameLists / checkCompatLayer / checkEffectByPresetOrdering | AC-02、AC-03、AC-04、AC-05、AC-15、AC-17、AC-18、AC-19、AC-20、AC-21、AC-22、AC-23、AC-24、AC-25、AC-26、AC-27、AC-28、AC-29、AC-30、AC-31、AC-32、AC-33、AC-34、AC-35、AC-62 | 25 |
| `scripts/assert-publish-surface.cjs` | 发布字段扫描 + files 白名单断言 | AC-69 | 1 |
| **合计** | — | **AC-01 .. AC-71（71 条，distinct = 71，missing = none）** | **71** |

### 5.2 按需求 R1..R11 对齐（来源 `02-SPEC.md:224-281`）

| 需求 | AC | 主落点 |
|---|---|---|
| R1 | AC-01、AC-12、AC-13、AC-14、AC-15、AC-16 | gen --check / assert --all / 契约守卫 |
| R2 | AC-02、AC-17、AC-18、AC-19、AC-20 | 契约守卫 |
| R3 | AC-03、AC-21、AC-22、AC-23、AC-24、AC-25 | 契约守卫 |
| R4 | AC-04、AC-26、AC-27、AC-28、AC-29、AC-30、AC-31 | 契约守卫 |
| R5 | AC-05、AC-32、AC-33、AC-34、AC-35 | 契约守卫 |
| R6 | AC-06、AC-36、AC-37、AC-38、AC-39 | gen --check（写盘自证） |
| R7 | AC-07、AC-40、AC-41、AC-42、AC-43、AC-44、AC-45、AC-46、AC-47 | assert --all + gen --check |
| R8 | AC-08、AC-48、AC-49、AC-50、AC-51、AC-52 | 探针二 + compare --check |
| R9 | AC-09、AC-53、AC-54、AC-55、AC-56、AC-57、AC-58 | 探针五 + compare --check |
| R10 | AC-10、AC-59、AC-60、AC-61、AC-62、AC-63、AC-64 | 探针一 / 探针四 + 契约守卫 |
| R11 | AC-11、AC-65、AC-66、AC-67、AC-68 | compare --check |
| 负向验收 | AC-69、AC-70、AC-71 | 发布面守卫 / gen --check / 探针三 |

### 5.3 错误码 → AC（守卫均为 `scripts/assert-registry-contract.cjs`）

| 错误码 | 语义 | 覆盖的 AC |
|---|---|---|
| E-ANIM-101 | 未知名 | AC-04、AC-26、AC-27、AC-28、AC-30、AC-31 |
| E-ANIM-102 | 保留名 | AC-04、AC-26、AC-27 |
| E-ANIM-103 | 族不符 | AC-05、AC-32、AC-35 |
| E-ANIM-104 | direction 一律拒绝 | AC-05、AC-33、AC-35 |
| E-ANIM-105 | params 被拒 | AC-05、AC-33、AC-35 |
| E-ANIM-106 | 未知 presetKey | AC-04、AC-28、AC-31 |
| E-ANIM-107 | 非法 type | AC-05、AC-34、AC-35 |

### 5.4 两个 backstop

- **AC-39**：写盘自证快照（`--check wrote nothing (mtime/size unchanged)`）。
- **AC-47**：同进程重复承载 `assertTemplate` ①–⑤ + ⑤-b。

---

## 6. Wave 0 Requirements（全部已闭合）

以下条目必须在第一个实现任务动工前就位。2026-11-25 实测：全部存在且全绿。

- [x] **G-01** `scripts/assert-animation-templates.cjs` 获得独立 **`--all` CLI**，对 103 条模板逐条跑 `assertTemplate()` 并在首个违例处以非零退出——现导出面为 `{ assertTemplate, countOf, assertAllTemplates, probeLibrary }`（`scripts/assert-animation-templates.cjs:1346`），CLI 入口在 :1330、退出码在 :1357。
- [x] **G-02 / G-10** `scripts/gen-animation-templates.cjs --check` 编排该 CLI，使闸门同时做逐字节比对**和** 103 次 `assertTemplate`，并自证未写盘——实测输出「OK: 103 template(s) passed assertions」与「OK: --check wrote nothing (mtime/size unchanged)」。
- [x] **G-03** `scripts/assert-registry-contract.cjs`（新建）——D-14 机器守卫：运行时导出集恰为 11 且名字相符；`ANIMATION_REGISTRY` 恰 103 项、键集合等于 MANIFEST 键集合；查找大小写敏感；`listEffects()` 返回 103 条排序结果且分族计数为 56 / 24 / 22 / 1；三个抛错面输出 `ERROR: <api>() error: [code] <原因>`、带 `error.code` 与不截断的 103 名分族清单；三个只读面永不抛错；`getEffectByPreset()` 返回排序键（X-01）；D-12 的 direction/params 三条边界被强制。
- [x] **G-04** `scripts/assert-publish-surface.cjs`（新建）——D-15 守卫：`package.json` 的 files 恰为 [dist, types] 且 `specs/wps-office-animation/` 不出现在任何发布字段。
- [x] **G-05** 生成器改为收集**全部**键冲突后一次报出（不再 fail-fast）——`scripts/gen-animation-templates.cjs:395` 建 `conflicts[]`、:436 收集、:463-470 一次报出并以统一前缀输出。
- [x] **G-06** 其余错误站点统一采用 `ERROR: <来源>() error: <原因>` 前缀——生成器（:37）、比较器（:28）、断言 harness（`scripts/assert-animation-templates.cjs:359`）、发布面守卫（`scripts/assert-publish-surface.cjs:31`）、契约守卫（`scripts/assert-registry-contract.cjs:115`）以及 `resolverError` 的 `ERROR: ${api}() error: [${code}] `（`scripts/assert-registry-contract.cjs:344`）。
- [x] **G-07** `src/animations/registry.ts` 的可用名清单按名字前缀分族分行并带每族计数（D-09 / X-03）；抛错带 `error.code` 与 `[E-ANIM-*]` 标记（D-10）。
- [x] **G-08** 5 个非契约符号（DIRECTION_PRESET_MAP、deriveDirectionFromParams、listParamsKeysForPresetKey、validateParamsForPresetKey、escapeTemplateValue）集中到「非契约兼容层」区块并带 @deprecated（D-13 / X-02）。
- [x] **G-09**（原清单未单列，按 `02-01-PLAN.md` 的显式假设归为 D-12 的三条 direction/params 边界）——由 checkD12Boundaries 断言（direction 被拒、params 白名单为空、`resolveEffect('exit_fade')` 与带 `{ params: {} }` 的调用均合法）。

*原注记「Existing infrastructure covers all phase requirements.」不适用——上面的清单是强制项，现已全部落地。*

---

## 7. Manual-Only Verifications（仅能人工验证的行为）

| 行为 | 需求 | 为什么必须人工 | 验证指引 |
|---|---|---|---|
| PowerPoint 把 103 条语料派生模板渲染成预期效果 | R8 / TPL-04 | 需要本阶段并不拥有的 PowerPoint COM 自动化 | 按 `REQUIREMENTS.md` 的阶段边界推迟到 Phase 5（COM 验证清单） |
| 退场模板在 PowerPoint 里的语义正确性（不只是结构正确） | R8 / TPL-04 | COM 自动化，无 headless 替代 | 推迟到 Phase 5 |
| **AC-10 的转义子句**：`escapeTemplateValue('a&b<c>"d"')` 必须得到 `a&amp;b&lt;c&gt;&quot;d&quot;` | R10 / TPL-03 | 本阶段 6 条闸门只断言该符号**存在于导出集**（AC-21 / checkCompatLayer），不断言其 XML 转义行为；补断言需要改 `scripts/assert-registry-contract.cjs`，本轮硬约束禁止写 scripts/ | 建议在 Phase 03/04/05 的守卫里补一条等值断言；本阶段最贴近的既有断言是 `scripts/assert-registry-contract.cjs:616-621`（错误文案侧转义，AC-29） |
| **AC-62「回填必须经 `escapeTemplateValue()`」** | R10 / TPL-03 | 回填发生在运行期 `src/animations/engine.ts`（导入 :99，替换点 :293、:1542、:1550、:1557、:1560、:1565-1567、:1605、:1609、:1616、:1619-1622、:2056）；本阶段的模板 harness 是静态生成物、不执行回填，因此没有任何闸门能覆盖该行为 | 建议在 Phase 03/04/05 增加一条针对 `engine.ts` 回填路径的断言（对 __ID__ / __SPID__ / __NODETYPE__ 等占位符注入含 & / < 的用户数据并断言输出已转义） |

*Manual 行不阻断本阶段验收：通过依据是 L1–L6 闸门全绿（D-02 / D-03 / D-04）。上表后两行是本轮审计**新升级**的项，来源见 §5.1 与 §9。*

---

## 8. Validation Sign-Off

- [x] 所有任务都有 `<automated>` 验证或 Wave 0 依赖（12 个计划任务逐条落在 §4 表，且全部有可执行命令）
- [x] 采样连续性：不存在连续 3 个任务没有自动验证（§4 表每行都有 Automated Command）
- [x] Wave 0 覆盖全部 MISSING 引用（G-01..G-10 全部落地并全绿，见 §6）
- [x] 无 watch-mode 标志（全部命令是一次性执行）
- [x] 反馈延迟 < 40 秒（实测：两条 `--check` 合计 < 1 s，`tsc --noEmit` ~32.5 s）
- [ ] `nyquist_compliant: true` —— **保持 false**：71 条 AC 中 69 条有专属机器断言，AC-10 的转义子句与 AC-62 无专属运行时断言，已升级为 Manual-Only（见 §7）。按 audit-milestone §5.5，frontmatter 为 `status: validated` + `nyquist_compliant: false` 时该阶段判定为 **PARTIAL**，不是 NOT-VALIDATED。

**Approval:** approved 2026-11-25（PARTIAL：2 条 Manual-Only 已登记，闭口路径见 §9）

---

## 9. 未闭合项与后续阶段建议

| # | 未闭合项 | 归属 | 闭口路径 |
|---|---|---|---|
| 1 | AC-10 的转义子句（`escapeTemplateValue` 的 XML 转义行为无专属断言） | 本阶段升级为 Manual-Only（§7） | Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补一条等值断言 |
| 2 | AC-62（引擎回填必须经 `escapeTemplateValue`） | 本阶段升级为 Manual-Only（§7） | Phase 03/04/05 增加覆盖 `src/animations/engine.ts` 回填路径的断言 |
| 3 | **旧口径测试债务**：`node tests/run-all.cjs` = 17 files / 16 failed，全部源于本阶段把库容基线从旧的 117/168 改为 103/104（旧测试仍断言 117 个效果名 / 42 条退场模板）。按 **D-01** 本阶段禁止改动 tests/，该债务登记给后续阶段（`02-CONTEXT.md` 的 **D-04**）。**这不是本阶段的验收失败信号**，仅登记现状 | Phase 03/04/05 | 后续阶段更新旧测试的期望值到 103/104 |
| 4 | `.planning/STATE.md` 与 `.planning/PROJECT.md` 仍写着作废的旧口径（117 / 168 / 82 / 81 / 87） | 本阶段不修改（不属本阶段产物） | 后续阶段或 milestone 收口时统一刷新 |
| 5 | 上一轮遗留文件待归档/覆盖：`02-05-SUMMARY.md`、`02-06-SUMMARY.md`、`02-REVIEW.md`、`02-VERIFICATION.md` | 本阶段不删不改 | 归档或覆盖时处理 |

---

## 10. 本轮执行边界（Step 5 / Step 7 的处置）

| 工作流步骤 | 处置 | 原因 |
|---|---|---|
| Step 5（派发 gsd-nyquist-auditor 生成测试文件） | **跳过** | 本轮硬约束规定唯一可写产物是本文件，不得修改 src/ scripts/ tests/；审计结论是——71 条 AC 的守卫**已存在**于 scripts/ 的四条闸门中，缺口只在本文件的覆盖登记，不需要新增测试文件 |
| Step 7（git add + git commit 提交测试文件与本文档） | **跳过** | 本轮硬约束禁止 git add / commit / checkout / stash；特别禁止对 `src/animations/` 生成物做 checkout（会破坏生成批次 mtime 不变量）。本文档以**未提交**的工作区改动形式交付，由具备提交授权的上层流程处理 |

**工作区影响面**：本轮只写入 `.planning/phases/02-animation-template-library/02-VALIDATION.md` 一个文件；未触碰 src/ scripts/ tests/，未触碰任何 PLAN / SUMMARY / CONTEXT / SPEC 文件，未执行任何 git 写操作。

## Validation Audit 2026-11-25

| Metric | Count |
|---|---|
| Gaps found | 6 |
| Resolved | 4 |
| Escalated | 2 |
