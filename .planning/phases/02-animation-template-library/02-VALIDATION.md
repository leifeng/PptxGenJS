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
| 2026-11-26 缺口闭合复核 | 计划 02-05（GAP-2 / T22）与 02-06（GAP-1 / T21）落地后，6 条闸门复跑全绿；**F-02-02 已闭合**（证据见 §12.2）、**F-02-01 仍为 Manual-Only**（§12.3）；分流仍为 **PARTIAL** |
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

> **任务 ID 的对齐规则**：本阶段现共 6 份 PLAN（02-01 / 02-02 / 02-03 / 02-04 / 02-05 / 02-06）共 16 个任务，其 `<task>` 块**没有分配显式任务号**（实测全文不存在 02-0X-0Y 形式的 ID 串）。本表按「计划号 + 任务序号」给出可复核的稳定 ID：02-01-T1 … 02-06-T2，与 PLAN 文件的 `<tasks>` 块顺序一一对应。02-05 / 02-06 是 2026-11-26 落地的缺口闭合计划（wave 5 / wave 6）。
>
> **威胁编号**：本阶段实际登记的威胁为 T-02-30..T-02-51（共 21 条 = 前 4 份计划的 13 条 + 计划 02-05 的 T-02-44..T-02-47 + 计划 02-06 的 T-02-48..T-02-51；T-02-36 已并入 T-02-34 不再使用，见 `02-SECURITY.md` 的编号沿革）。旧轮 T-02-01..T-02-29 随作废基线整体作废、不承接。
>
> **DAG**：01（wave 1）→ 03（wave 2）→ 02（wave 3）→ 04（wave 4）→ 05（wave 5）→ 06（wave 6），无环。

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
| 02-05-T1 内层 cTn 判定 + 三个 grpId 负例 | 05 | 5 | TPL-03 / R7 / AC-07 / D-35 / GAP-2 / T22：`assertTemplate` 的 grpId 判定只读内层 `<p:cTn>` 属性；三个构造反例（A 搬到中层、B 删内层、C 中层多一个）必须全部被拒 | T-02-46 / T-02-47 | 断言只读内层标签属性；生成器未导出 8 键名单即 fail closed（`GRP_ID_INJECTION_KEYS is not exported by the generator`） | integration | `node scripts/assert-animation-templates.cjs --all` | ✅ 存在 | ✅ green |
| 02-05-T2 hasGrpId 取语料真相 + MANIFEST 再生成 | 05 | 5 | TPL-01 / TPL-03 / R9 / AC-09 / AC-53..AC-58 / D-08 / GAP-2：`record.hasGrpId = meta.hasGrpId`；两条互斥 throw 锁死 95 + 8 = 103；MANIFEST 保持十字段并由 8 键清单推导来源 | T-02-44 / T-02-45 | hasGrpId 不再由注入方自证；名单与语料事实冲突时报出键名而非静默取其一 | unit | `node scripts/gen-animation-templates.cjs --check` | ✅ 存在 | ✅ green |
| 02-06-T1 逐键模板体 ↔ 语料切片闸门 | 06 | 6 | TPL-03 / TPL-04 / R11 / AC-68 / GAP-1 / T21：104 个页切片逐键比对——96 个 byte-equal、8 个仅差注入的 `grpId="__GRPID__"`，非白名单差异即 exit 1 | T-02-48 / T-02-49 | 只允许剥离注入的那一个占位符，其余逐字节比较；库侧正文只接受发射器格式的单引号行，反斜杠或重复键 fail closed | integration | `node scripts/compare-wps-corpus.cjs --check` | ✅ 存在 | ✅ green |
| 02-06-T2 闸门自检 + MANIFEST 来源交叉断言 | 06 | 6 | TPL-04 / R11 / AC-09 / AC-70：4 个构造反例（A 单字节改写、B 缺占位符、C 多占位符、D 占位符搬到中层 cTn）4/4 被拒；injected 8 / corpus 95 与清单逐项对齐 | T-02-50 / T-02-51 | 期望计数由来源推出（slices 总数 − 清单长度），不落字面常量；夹具不可构造即 fail closed、不静默跳过 | integration | `node scripts/compare-wps-corpus.cjs --check` + `node scripts/assert-animation-templates.cjs --all` | ✅ 存在 | ✅ green |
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

| **F-02-01：`resolveEffect()` 第二参整体传 `null` 的分支** | R5 / TPL-05 / AC-33 | `src/animations/registry.ts:689-690` 已把第二参放宽为 `opts?: ResolveOptions \| null` 并以 `const options: ResolveOptions = opts \|\| {}` 归一，但 `scripts/assert-registry-contract.cjs` 的负向用例只有 `{ direction: null }`（`:488-489`），**没有**整参为 null 的调用；本阶段硬约束禁止改 `scripts/`，无法补断言 | 闭口路径：Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补两条——`resolveEffect('exit_fade', null)` 返回 `presetKeys=1`、`resolveEffect('nope_effect_xyz', null)` 仍抛 `[E-ANIM-101]`（见 §12.3） |

*Manual 行不阻断本阶段验收：通过依据是 L1–L6 闸门全绿（D-02 / D-03 / D-04）。上表第 3、4 行是 2026-11-25 审计**新升级**的项（来源见 §5.1 与 §9）；第 5 行是 2026-11-26 缺口闭合复核后**仍然成立**的 F-02-01（见 §12.3）。上一轮的 F-02-02（grpId 判定粒度）已由计划 02-05 闭合，不再是 Manual-Only（见 §12.2）。*

---

## 8. Validation Sign-Off

- [x] 所有任务都有 `<automated>` 验证或 Wave 0 依赖（12 个计划任务逐条落在 §4 表，且全部有可执行命令）
- [x] 采样连续性：不存在连续 3 个任务没有自动验证（§4 表每行都有 Automated Command）
- [x] Wave 0 覆盖全部 MISSING 引用（G-01..G-10 全部落地并全绿，见 §6）
- [x] 无 watch-mode 标志（全部命令是一次性执行）
- [x] 反馈延迟 < 40 秒（实测：两条 `--check` 合计 < 1 s，`tsc --noEmit` ~32.5 s）
- [ ] `nyquist_compliant: true` —— **保持 false**：71 条 AC 中 69 条有专属机器断言，AC-10 的转义子句与 AC-62 无专属运行时断言，已升级为 Manual-Only（见 §7）；2026-11-26 的缺口闭合计划把 F-02-02（grpId 判定粒度）闭合，但 F-02-01（AC-33 的 `opts = null` 分支）仍无机器断言、仍为 Manual-Only（§7 第 5 行）。按 audit-milestone §5.5，frontmatter 为 `status: validated` + `nyquist_compliant: false` 时该阶段判定为 **PARTIAL**，不是 NOT-VALIDATED。

**Approval:** approved 2026-11-25 · re-audited 2026-11-26（PARTIAL：3 条 Manual-Only 已登记——AC-10 转义子句、AC-62 回填路径、F-02-01 `opts = null` 分支；F-02-02 已由计划 02-05 闭合，闭口路径见 §9 与 §12）

---

## 9. 未闭合项与后续阶段建议

| # | 未闭合项 | 归属 | 闭口路径 |
|---|---|---|---|
| 1 | AC-10 的转义子句（`escapeTemplateValue` 的 XML 转义行为无专属断言） | 本阶段升级为 Manual-Only（§7） | Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补一条等值断言 |
| 2 | AC-62（引擎回填必须经 `escapeTemplateValue`） | 本阶段升级为 Manual-Only（§7） | Phase 03/04/05 增加覆盖 `src/animations/engine.ts` 回填路径的断言 |
| 3 | **旧口径测试债务**：`node tests/run-all.cjs` = 17 files / 16 failed，全部源于本阶段把库容基线从旧的 117/168 改为 103/104（旧测试仍断言 117 个效果名 / 42 条退场模板）。按 **D-01** 本阶段禁止改动 tests/，该债务登记给后续阶段（`02-CONTEXT.md` 的 **D-04**）。**这不是本阶段的验收失败信号**，仅登记现状 | Phase 03/04/05 | 后续阶段更新旧测试的期望值到 103/104 |
| 4 | `.planning/STATE.md` 与 `.planning/PROJECT.md` 仍写着作废的旧口径（117 / 168 / 82 / 81 / 87） | 本阶段不修改（不属本阶段产物） | 后续阶段或 milestone 收口时统一刷新 |
| 5 | 上一轮遗留文件待归档/覆盖：`02-REVIEW.md`、`02-VERIFICATION.md`（`02-05-SUMMARY.md` / `02-06-SUMMARY.md` 已分别由 `fdc5c9b1` / `e53ead59` 提交，不再是遗留项） | 本阶段不删不改 | 归档或覆盖时处理 |
| 6 | **F-02-01**：`resolveEffect('exit_fade', null)`（AC-33 的 `opts = null` 分支）无机器断言 | 本阶段升级为 Manual-Only（§7） | Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补 `resolveEffect('exit_fade', null)` ⇒ `presetKeys=1` 与 `resolveEffect('nope_effect_xyz', null)` ⇒ `[E-ANIM-101]` 两条断言 |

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

## Validation Audit 2026-11-25

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 0 |
| Escalated | 2 |
---

## 11. 再验证轮次（2026-11-25 17:13，State A 增量复核）

> 触发：`gsd-validate-phase` 工作流 Step 0–Step 8，目标 phase "02"。按 Step 1 的 State A 分支（`02-VALIDATION.md` 已存在），本轮**不重建文件**：上文 §0–§10 与 2026-11-25 14:01 的审计结论原样保留，只在其后追加本节与本轮计数块。
> 复核对象：`HEAD` = `f5816c35`（`git rev-parse --short HEAD` 实测），重点是上一轮审计（14:01）之后落地的 10 个提交。

### 11.1 复核口径

- 库口径不变：**103 键 / 103 模板 / 104 语料页 / entr 56 · emph 22 · exit 24 · path 1**（与 §0–§5 一致；旧的 117/168 口径仍作废）。
- AC 口径不变：**71 条 AC（AC-01..AC-71，无缺号）**（§5.1）。
- 闸门口径不变：§1 的 6 条命令，串行执行。

### 11.2 闸门复跑（2026-11-25 17:13，串行，全部 exit 0）

| # | 命令 | 实测输出（摘） | 退出码 |
|---|---|---|---|
| L1 | `node scripts/gen-animation-templates.cjs --check` | `OK: 5 generated file(s) match the committed sources: src/animations/{MANIFEST.json,emphasis.ts,entrance.ts,exit.ts,path.ts}` / `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` / `OK: --check wrote nothing (mtime/size unchanged)` / `OK: registry export surface = 11 runtime symbols` / `OK: publish surface is exactly [dist, types]` | 0 |
| L2 | `node scripts/compare-wps-corpus.cjs --check` | `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` + `OK (check only, nothing written)` | 0 |
| L3 | `node scripts/assert-animation-templates.cjs --all` | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` | 0 |
| L4 | `node scripts/assert-registry-contract.cjs` | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` | 0 |
| L5 | `node scripts/assert-publish-surface.cjs` | `OK: publish surface is exactly [dist, types]` | 0 |
| L6 | `npx tsc --noEmit -p tsconfig.json` | 无 stdout、无诊断输出（只有 npm warn） | 0 |

（非闸门观察项同 §9 第 3 项：`node tests/run-all.cjs` 仍是 17 files / 16 failed 的旧基线债，本轮未变。）

### 11.3 上一轮审计之后的源码变更

| 提交 | 时间 | 触及文件 | 对验证面的影响 |
|---|---|---|---|
| `f5816c35` | 2026-11-25 16:17 | .planning/phases/02-animation-template-library/02-UAT.md | 仅 `.planning/` 文档，无源码影响 |
| `1d6cd3ab` | 2026-11-25 16:09 | demos/node/demo_animation.js | 仅演示脚本：改用新效果名，自校基线改为 `EXPECTED_PAGE_COUNT = 5 + EFFECT_COUNT` / `EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + 8`（`demos/node/demo_animation.js:409-410`），不触库、不触闸门 |
| `01857314` | 2026-11-25 16:09 | scripts/assert-animation-templates.cjs、scripts/gen-animation-templates.cjs、src/animations/MANIFEST.json、src/animations/entrance.ts、src/animations/exit.ts | **D-35**：给 8 条语料缺 grpId 的模板注入 `grpId="__GRPID__"` 占位符（`scripts/gen-animation-templates.cjs:112`、`:381-398`、`:491-496`）；断言基线 `grpIdTemplates` 95 → **103**（`scripts/assert-animation-templates.cjs:1289`）→ 产生 F-02-02 |
| `ade5fded` | 2026-11-25 15:00 | .planning/phases/02-animation-template-library/02-UAT.md | 仅 `.planning/` 文档，无源码影响 |
| `6cd2918f` | 2026-11-25 15:00 | .planning/phases/02-animation-template-library/02-VERIFICATION.md | 仅 `.planning/` 文档，无源码影响 |
| `e51ba966` | 2026-11-25 14:23 | .planning/phases/02-animation-template-library/02-REVIEW-DISPOSITION.md | 仅 `.planning/` 文档，无源码影响 |
| `420236a8` | 2026-11-25 14:23 | .planning/phases/02-animation-template-library/02-REVIEW-DISPOSITION.md | 仅 `.planning/` 文档，无源码影响 |
| `665d4479` | 2026-11-25 14:22 | .planning/phases/02-animation-template-library/02-REVIEW-FIX.md | 仅 `.planning/` 文档，无源码影响 |
| `0db1d7d1` | 2026-11-25 14:22 | .planning/phases/02-animation-template-library/02-REVIEW.md、.planning/phases/02-animation-template-library/02-VALIDATION.md | 仅 `.planning/` 文档，无源码影响 |
| `9dbe4ef0` | 2026-11-25 14:19 | scripts/compare-wps-corpus.cjs、scripts/gen-animation-templates.cjs、src/animations/registry.ts | ①`--check` 新增对受跟踪生成物 `KEY-MAPPING.md` 的逐字节比对（`scripts/compare-wps-corpus.cjs:290-308`；缺失 `:295`、不一致 `:300` 报首个差异行，`:324` 以退出码 1 结束）→ §5.1 里 L2 行「映射表四向一致」的声明**由散文变为有实现**；②`resolveEffect` 第二参放宽为 `opts?: ResolveOptions | null` 并以 `opts || {}` 归一（`src/animations/registry.ts:689-690`）→ 产生 F-02-01 |

### 11.4 本轮新缺口（2 条，均升级为 Manual-Only）

| # | 缺口 | 证据 | 受影响 AC | 处置 / 闭口路径 |
|---|---|---|---|---|
| F-02-01 | **AC-33 的 `opts = null` 分支没有机器断言**（PARTIAL） | `src/animations/registry.ts:689-690` 把第二参签名改为 `opts?: ResolveOptions \| null` 并以 `const options: ResolveOptions = opts \|\| {}` 归一；`scripts/assert-registry-contract.cjs` 现有负向用例为 `{type:'bogus'}`（`:398`）、`{type:'in'}`（`:413`）、`{direction:'left'}`（`:423`）、`{params:{foo:'1'}}`（`:438`）、组合形态（`:463-472`）、`{direction:null}`（`:488-489`）、`{direction:''}`（`:499`）、`{params:{}}`（`:510`）、省略第二参（`:521-529`）、`getRegistryEntry('')`/`(123)`（`:550-551`）——**唯独没有 `resolveEffect('exit_fade', null)`**；全仓检索（排除 node_modules）`resolveEffect\([^)]*null` 只命中 `src/animations/registry.ts:689` 与 `scripts/assert-registry-contract.cjs:488-489`（后者是 `{ direction: null }`，并非把整个第二参传 null） | AC-33（`02-SPEC.md:152`「opts 缺省等价于只传 effect」） | 该行为目前只有人工反向验证（`02-REVIEW-FIX.md:55` 的 RV-C），**不是**机器断言。本轮硬约束禁止改 `scripts/`，故按 Step 4 的最小非破坏路径**升级为 Manual-Only**（不派发 nyquist-auditor）。闭口路径：Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补两条 —— `resolveEffect('exit_fade', null)` 返回 `presetKeys=1`、`resolveEffect('nope_effect_xyz', null)` 仍抛 `[E-ANIM-101]` |
| F-02-02 | **D-35 之后「语料没有 grpId、库里有 grpId」这一偏差没有独立断言**（PARTIAL） | 断言 harness 的判据来自生成器自身：`scripts/assert-animation-templates.cjs:765-770` 的 `loadTemplateRecords()` 取 `loadGenerator().extractTemplates()`，`:782` 把 `record.hasGrpId` 直接喂给 `assertTemplate`；而该值由 `scripts/gen-animation-templates.cjs:491-496` 算成 `meta.hasGrpId \|\| needsGrpIdInjection` —— **注入方同时决定「是否应当存在 grpId」**，于是 `:661-668` 的不变式（「为假时模板里不许出现任何 `grpId=`」）对这 8 条恒真，无法发现凭空造出的 grpId。语料侧同样兜不住：`scripts/compare-wps-corpus.cjs:112` 在 `normaliseBody` 里把 `grpId="(\d+)"` 直接替换成 `__GRPID__`，而这 8 页语料本就没有 grpId（`scripts/gen-animation-templates.cjs:336-337`：「语料 96 页自带 grpId="0"；其余 8 条由 GRP_ID_INJECTION_KEYS 补齐」） | AC-07 的 grpId 子句（`scripts/assert-animation-templates.cjs:18-19`「绝不凭空造一个」）；AC-09 / AC-11 对这 8 条 | 库内 103 条模板的 grpId 占位符**计数**仍被守住（`:883-887` 断言 `grpIdTemplates` = 基线 103，见 `:1289`），但「语料本来没有、库里却有」这一具体偏差无人看守。本轮同样**升级为 Manual-Only**。闭口路径：Phase 03/04/05 在语料闸门里显式断言这 8 条语料页的 grpId 缺失，并把它登记为**唯一允许的语料→库偏差**（白名单式），使「注入」成为可验证的例外而不是隐式自证 |

### 11.5 无缺口但证据变强的项（1 条，不计入缺口计数）

| 项 | 结论 |
|---|---|
| §5.1 的 L2 行声明「语料 / MANIFEST / 映射表四向一致性」 | 上一轮审计时该声明只有散文、没有实现（`--check` 从不比对 KEY-MAPPING.md）；`9dbe4ef0` 之后由 `scripts/compare-wps-corpus.cjs:290-308` 真正逐字节比对受跟踪生成物，缺失（`:295`）与不一致（`:300`，报首个差异行）分别以退出码 1 结束。⇒ 声明已转为有实现，**无新缺口**，故不计入 §11.4 的缺口计数 |

### 11.6 状态更新与执行边界

| 工作流步骤 | 处置 | 原因 |
|---|---|---|
| Step 1 State A（文件已存在） | 走 A，不重建 | 本文件已存在且内容有效，只追加增量结论 |
| Step 3 缺口分析 | 完成，见 §11.4 | 逐条比对 71 条 AC 的守卫落点与当前源码 |
| Step 4 用户闸门（修全部 / 标 Manual-Only / 取消） | **取最小非破坏路径：标记为 Manual-Only** | 本次是无人值守的 hook 步骤，硬约束禁止提问；两条缺口的修复都要改 `scripts/`（同样被硬约束禁止），故只能升级为 Manual-Only 并写明闭口路径 |
| Step 5（派发 `gsd-nyquist-auditor`） | **跳过** | ①硬约束禁止修改 `scripts/`（补断言必须改 `scripts/assert-registry-contract.cjs` 与 `scripts/compare-wps-corpus.cjs`）；②本次执行处于委派深度上限（depth 1 = max 1），无法再派生子代理。两条缺口的性质是「断言缺失」而非「断言失败」，不构成阻断 |
| Step 6（本文件更新 + 审计计数块） | 完成：追加 §11，并由归属动词 `verification.append-audit` 写入计数块 | 计数块为文末第二个 `## Validation Audit 2026-11-25`（Gaps found 2 / Resolved 0 / Escalated 2）；动词返回 `{"appended": true}` |
| Step 7（git add / commit） | **跳过** | 硬约束禁止任何 git 写操作；本文档以未提交的工作区改动交付 |

**状态取值（frontmatter 未改）**：`status: validated`、`nyquist_compliant: false`、`wave_0_complete: true`、`created: 2026-11-24`。

- `status` 保持 `validated`（Step 6 要求的状态本已正确）。
- `nyquist_compliant` 保持 `false`：本轮新增 2 条分支级 Manual-Only，且 §7 原 2 条 Manual-Only 未闭口。
- §4 Per-Task Map 的 12 行结论本轮逐条复核仍成立：11 行 ✅（对应闸门今日全部 exit 0）、`X-L7` 仍为 ⚠️ 观察项（旧基线测试债，见 §9 第 3 项）—— 故未改动 §4 的任何状态格。
- §7 Manual-Only 原 2 行（AC-10 转义子句、AC-62 回填路径）保持不变；本轮新增 2 条按指令不重写既有小节，登记在本节 §11.4。
- §8 Sign-Off 结论不变：**PARTIAL**（AC 级仍是 71 条中 69 条有专属机器断言、2 条 Manual-Only；本轮新增的 2 条是**分支 / 子句级**缺口，不改变 AC 级计数，但同样按 Manual-Only 登记）。
- 路由：**PHASE 02 VALIDATED (PARTIAL)**。

**工作区影响面**：本轮只写入 `.planning/phases/02-animation-template-library/02-VALIDATION.md`；未写入 `src/` `scripts/` `tests/` `demos/` 下任何文件；未执行任何 git 写操作。

---

## 12. 缺口闭合复核轮次（2026-11-26 17:22，State A 增量复核）

> 触发：`gsd-validate-phase` 工作流 Step 0–Step 8，目标 phase "02"。按 Step 1 的 State A 分支（`02-VALIDATION.md` 已存在），本轮**不重建文件**：§0–§11 与 2026-11-25 的审计结论原样保留，只在其后追加本节、更新 §4 / §7 / §8 / §9 并改写 §0 速览。
> 复核对象：`HEAD` = `44a0fe64`（`git rev-parse --short HEAD` 实测），重点是 §11 记录的上一轮复核之后落地的 9 个提交（`4164d38c`…`44a0fe64`）。
> 输入集：`02-01-PLAN.md` … `02-06-PLAN.md`（6 份）、`02-01-SUMMARY.md` … `02-06-SUMMARY.md`（6 份，**其中 `02-05-SUMMARY.md` / `02-06-SUMMARY.md` 为本轮新增**）、`02-VERIFICATION.md`、`02-SPEC.md`、`02-CONTEXT.md`、`02-SECURITY.md`、以及 §1 的 6 条闸门脚本。

### 12.1 复核口径

- 库口径不变：**103 键 / 103 模板 / 104 语料页 / entr 56 · emph 22 · exit 24 · path 1**（§0–§5 沿用，旧的 117/168 口径仍作废）。
- AC 口径不变：**71 条 AC（AC-01..AC-71，distinct = 71、missing = none）**——本轮实测脚本头部对照表的 AC 集合仍为 71 条无缺号。
- 闸门口径不变：§1 的 6 条命令，串行执行。

### 12.2 已闭合的缺口（1 条：F-02-02 / GAP-2 / T22）

| 项 | 结论 |
|---|---|
| 缺口 | 「语料没有 grpId、库里有 grpId」这一偏差没有独立断言，且 `hasGrpId` 由注入方自证（§11.4 F-02-02） |
| 闭口计划 | 计划 **02-05**（wave 5，gap_closure: true），提交 `4164d38c`（断言侧）+ `ac8870c0`（生成器侧 + MANIFEST 再生成） |
| 判定粒度 | `scripts/assert-animation-templates.cjs:663-664` 的注释显式写明「grpId 的判定只读**内层** `<p:cTn>` 的属性（语料事实），不再看整段文本」，并标注来源 GAP-2 / T22；:671-672、:684-688 的两处失败文案改为「… from/on the inner p:cTn」，:674-678 与 :690-694 改为「the template carries N grpId attributes (expected exactly 1 on the inner p:cTn)」；原按整段判定的两个 `frag.indexOf('grpId=')` 分支已删除，:696-698 只保留非注入键的整段拒绝 |
| 语料真相 | `scripts/gen-animation-templates.cjs:525` 为 `const hasGrpId = meta.hasGrpId;`（不再是 `meta.hasGrpId || needsGrpIdInjection`）；:514-519 与 :520-524 两条互斥 throw 把 95 + 8 = 103 的划分锁死（名单与语料事实冲突时报出键名，不静默取其一）；:508 的 `needsGrpIdInjection` 只决定**是否注入**，不决定 **hasGrpId** |
| 计数自证 | `scripts/gen-animation-templates.cjs:131-132` 导出 `EXPECTED_GRP_ID_CORPUS_NATIVE = 95` / `EXPECTED_GRP_ID_INJECTED = 8`；实测 `src/animations/MANIFEST.json` 中 `"hasGrpId": false` 恰 **8** 处（行 1062 / 1090 / 1104 / 1246 / 1330 / 1344 / 1358 / 1372）、`"hasGrpId": true` 恰 **95** 处、`"grpId[A-Za-z]+":` **0** 处（D-08 十字段保持） |
| 反向能力 | `scripts/assert-animation-templates.cjs:1459` 的 `probeGrpIdNegatives()` 用库内真实模板造 3 个夹具（A grpId 搬到中层 cTn、B 删内层 grpId、C 中层多一个 grpId），:1569 在 `probeLibrary()` 内被调用；只在 3/3 全被拒时打印 `OK: grpId negatives (3/3 rejected)` |
| fail closed | `scripts/assert-animation-templates.cjs:804-815` 的 `loadInjectionKeys()` 在生成器未导出 8 键名单时以 `GRP_ID_INJECTION_KEYS is not exported by the generator` 失败关闭 |
| 实测回执 | `node scripts/assert-animation-templates.cjs --all` → `OK: grpId negatives (3/3 rejected)` + `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`，exit 0 |

### 12.3 仍然成立的缺口（1 条：F-02-01 → Manual-Only）

| 项 | 结论 |
|---|---|
| 缺口 | `resolveEffect()` 第二参**整体**传 `null` 的分支（AC-33）没有机器断言 |
| 本轮实测 | 全仓检索 `scripts/` 下 `resolveEffect\([^)]*null` 只命中 `scripts/assert-registry-contract.cjs:488-489`——那是 `resolveEffect('exit_fade', { direction: null })`，**不是**整参为 null 的调用；计划 02-05 / 02-06 均未触碰该分支，故 F-02-01 **未被闭合** |
| 处置 | 按 Step 4 的最小非破坏路径**升级为 Manual-Only**（本轮硬约束禁止改 `scripts/`，且不派发 nyquist 审计员）；已登记进 §7（第 5 行）与 §9（第 6 行） |
| 闭口路径 | Phase 03/04/05 在 `scripts/assert-registry-contract.cjs` 补两条断言：`resolveEffect('exit_fade', null)` 返回 `presetKeys=1`、`resolveEffect('nope_effect_xyz', null)` 仍抛 `[E-ANIM-101]` |

### 12.4 F-02-01 的姊妹行 T21 亦已闭合（由计划 02-06）

| 项 | 结论 |
|---|---|
| 缺口 | 「库内正文 ↔ 语料切片」的逐键比对没有任何闸门（T21 / GAP-1，AC-68 的「库内正文」子句） |
| 闭口计划 | 计划 **02-06**（wave 6，gap_closure: true），提交 `d400ae68`（闸门）+ `5a6a3bab`（反例自检） |
| 实现 | `scripts/compare-wps-corpus.cjs:208` `readLibraryBodies()`、:251 `normaliseCorpusSlice()`、:276 `compareTemplateBody(template, body, slice, page)`：:280 由**语料切片**独立推导 `derivedHasGrpId`（不再取 MANIFEST 自报值作为判据），:281-286 比对 MANIFEST 与语料事实，:287-293 与 8 键清单做互补性校验，:294-314 注入键分支要求语料切片不含 grpId、库内正文恰含 1 处 `grpId="__GRPID__"` 且落在内层 `<p:cTn presetID="…">` 开标签上、剥离该占位符后与切片**逐字节相等**；:315-317 非注入键分支要求正文与切片逐字节相等 |
| 计数自证 | :625-633 断言 `byte-equal + grpId-injection-only === comparisons`（104）且 `grpId-injection-only === INJECTION_KEYS.length`（8）；期望值由来源推出、不落字面常量（D-07）；:44-48 在清单不是 8 键数组时以 `GRP_ID_INJECTION_KEYS is not an 8-key array exported by gen-animation-templates.cjs` fail closed |
| 失败出口 | :768-774 汇总为 `ERROR: compare-wps-corpus.cjs() error: N library/corpus body disagreement(s):` 并以退出码 1 结束 |
| 反向能力 | :340 `probeLibraryGateNegatives()` 造 4 个夹具（A 单字节改写 `__ID__`→`__ID_MUT__`、B 注入键缺占位符、C 非注入键多占位符、D 占位符搬到第二个 cTn），:782 被调用，只在 4/4 全被拒时打印 `OK: library gate self-check (4/4 rejected)` |
| 实测回执 | `node scripts/compare-wps-corpus.cjs --check` → `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)` + `OK (check only, nothing written)`，exit 0 |

### 12.5 闸门复跑（2026-11-26 17:22，串行，全部 exit 0）

| # | 命令 | 实测输出（摘） | 退出码 |
|---|---|---|---|
| L1 | `node scripts/gen-animation-templates.cjs --check` | `OK: 5 generated file(s) match the committed sources: src/animations/{MANIFEST.json,emphasis.ts,entrance.ts,exit.ts,path.ts}` / `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` / `OK: --check wrote nothing (mtime/size unchanged)` / `OK: registry export surface = 11 runtime symbols` / `OK: publish surface is exactly [dist, types]` | 0 |
| L2 | `node scripts/compare-wps-corpus.cjs --check` | `pages=104 … manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)` + `OK (check only, nothing written)` | 0 |
| L3 | `node scripts/assert-animation-templates.cjs --all` | `OK: grpId negatives (3/3 rejected)` + `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` | 0 |
| L4 | `node scripts/assert-registry-contract.cjs` | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` | 0 |
| L5 | `node scripts/assert-publish-surface.cjs` | `OK: publish surface is exactly [dist, types]` | 0 |
| L6 | `npx tsc --noEmit -p tsconfig.json` | 无 stdout、无诊断输出（只有 npm warn） | 0 |

（非闸门观察项同 §9 第 3 项：`node tests/run-all.cjs` 仍是 17 files / 16 failed 的旧基线债，本轮未变。）

### 12.6 本轮处置与执行边界

| 工作流步骤 | 处置 | 原因 |
|---|---|---|
| Step 1 State A（文件已存在） | 走 A，不重建 | 本文件已存在且内容有效，只追加增量结论 |
| Step 2 输入集 | 6 份 PLAN + 6 份 SUMMARY（新增 `02-05-SUMMARY.md` / `02-06-SUMMARY.md`）+ SPEC / CONTEXT / VERIFICATION / SECURITY | 规范要求读全部 PLAN 与 SUMMARY |
| Step 3 缺口分析 | 完成，见 §12.2 / §12.3 / §12.4 | 逐条比对 71 条 AC 的守卫落点与当前源码 |
| Step 4 用户闸门（修全部 / 标 Manual-Only / 取消） | **取最小非破坏路径：标记为 Manual-Only** | 本次是无人值守的 hook 步骤，硬约束禁止提问；F-02-01 的修复要改 `scripts/assert-registry-contract.cjs`（同样被硬约束禁止），故只能升级为 Manual-Only 并写明闭口路径 |
| Step 5（派发 `gsd-nyquist-auditor`） | **跳过** | ①硬约束禁止修改 `scripts/`（补断言必须改 `scripts/assert-registry-contract.cjs`）；②D-01 禁止写 `tests/`；③本次执行处于委派深度上限（depth 1 = max 1）。F-02-01 的性质是「断言缺失」而非「断言失败」，不构成阻断 |
| Step 6（本文件更新 + 审计计数块） | 完成：追加 §12、更新 §4 / §7 / §8 / §9 / §0，审计计数块由归属动词 `verification.append-audit` 写入 | 计数口径：本轮复核 3 条缺口 —— F-02-01（→ Manual-Only）、F-02-02 / GAP-2 / T22（→ 闭合）、T21 / GAP-1（→ 闭合），即 **Gaps found 3 / Resolved 2 / Escalated 1**；与上一轮（2/0/2）不同，动词会实际写入新块 |
| Step 7（提交本文档） | 完成：按规范用 `gsd_run query commit` 只提交本文件 | 本轮硬约束只允许写本阶段三份工件，不提交任何 src/ scripts/ tests/ 文件 |

**状态取值（frontmatter 未改）**：`status: validated`、`nyquist_compliant: false`、`wave_0_complete: true`、`created: 2026-11-24`。

- `status` 保持 `validated`（Step 6 要求的状态本已正确）。
- `nyquist_compliant` 保持 `false`：F-02-01 未闭合、AC-10 转义子句与 AC-62 回填路径仍未闭合。
- §4 Per-Task Map：原 12 行结论逐条复核仍成立（全部 ✅ green，`X-L7` 仍为 ⚠️ 观察项）；本轮按实际落地的 4 个任务（02-05-T1/T2、02-06-T1/T2）新增 4 行 ✅ green，并把任务 ID 规则与威胁编号范围更新为 6 份 PLAN / 16 个任务 / T-02-30..T-02-51。
- §7 Manual-Only：原 2 行保持不变；F-02-02 移除（已闭合，见 §12.2），新增 F-02-01（第 5 行）。
- §8 Sign-Off 结论不变：**PARTIAL**（AC 级仍是 71 条中 69 条有专属机器断言；F-02-01 是分支 / 子句级缺口，不改变 AC 级计数，但同样按 Manual-Only 登记）。
- 路由：**PHASE 02 VALIDATED (PARTIAL)**。

**工作区影响面**：本轮只写入 `.planning/phases/02-animation-template-library/02-VALIDATION.md`；未写入 `src/` `scripts/` `tests/` `demos/` 下任何文件；未触碰 `.planning/state.json`、`.planning/config.json`、`05-powerpoint/05-RESEARCH.md` 等他人未提交改动。

## Validation Audit 2026-11-26

| Metric | Count |
|---|---|
| Gaps found | 3 |
| Resolved | 2 |
| Escalated | 1 |
