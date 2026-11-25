# Phase 02: 动画模板库与效果命名映射 — Research

**Researched:** 2026-11-24
**Domain:** PowerPoint 动画模板资产层（OOXML `p:par` 时序树）+ Node.js 代码生成闸门
**Confidence:** HIGH（结论全部来自本会话对仓库与语料的实测；仅 npm registry 版本为外部信息）

## User Constraints (from CONTEXT.md)

> 本节逐字复制 `.planning/phases/02-animation-template-library/02-CONTEXT.md`（Revised 2026-11-24）。**Locked Decisions 是硬约束**，研究不得给出替代方案；Claude's Discretion 是本研究需要给出推荐的地带；Deferred Ideas 本阶段完全不碰。

**Locked Decisions**（02-CONTEXT.md:41-69）

- **D-01** 本阶段不改写也不新增 `tests/` 下的测试文件，只交付 `--check` 闸门（reversible；旧口径测试由 Phase 03/04/05 改写）。
- **D-02** `gen:animations:check` 一条命令干两件事：先逐字节比对 5 个生成物与磁盘，再对 103 条模板逐条跑共享断言 `assertTemplate`（reversible；唯一实现仍在 `scripts/assert-animation-templates.cjs`）。
- **D-03** `gen:animations:check` 与 `corpus:check` 两条并列、互不依赖、都要跑（reversible）。
- **D-04** 验证报告的通过依据 = 双闸门全绿；`node tests/run-all.cjs` 现状 17 files / 16 failed 原样记录并注明成因是旧口径、归属 Phase 03/04/05（reversible）。
- **D-05** 同键不同模板体时收集全部冲突后一次报出（键名 + 页码对 + 差异行号），不再遇首个即中断（reversible；现状 fail-fast 只在 `scripts/gen-animation-templates.cjs:412` 一处）。
- **D-06** 错误前缀全仓统一为 `ERROR: <来源>() error: <原因>`（以 registry.ts 的 `resolverError` 为模板），生成器、对比脚本、断言 harness 一并改造；断言 harness 额外挂载的 `error.code` 保留（costly；触及三处错误文案）。
- **D-07** 计数真相源留在 `scripts/gen-animation-templates.cjs`（已 module.exports 出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` / `EXPECTED_CORPUS_KEYS` / `EXPECTED_CORPUS_BODIES`），下游 03/04/05 直接 require 取值，不复制数字（reversible；搬进 registry.ts 会破坏「恰 11 个导出」约束）。
- **D-08** 第 64/65 页共用 `emphasis_grow_shrink_grow_vertical` 用 MANIFEST 的 `slides: [64, 65]` + notes 表达，不改 MANIFEST 形状、不加 `sourceSlide` 字段（costly）。
- **D-09** 未知效果名的错误里全部 103 个可用名按族分组并分行（in / attention / out / path，每组标条数），仍不截断（reversible）。
- **D-10** registry.ts 的错误加机器可读 `error.code`，并在文案首部带 `[E-ANIM-…]` 标记（costly）。
- **D-11** 分层抛错：只读查询面（`getRegistryEntry` / `getEffectByPreset` / `listEffects`）查不到时返回 `undefined` / `{found:false}` / 数组，不抛错；只有解析面（`resolveEffect` / `getTemplateByPresetKey`）抛错（one-way）。
- **D-12** `resolveEffect` 的 direction/params 三条边界写死并落成可执行检查：① `opts` 出现 `direction` 键且值不是 `undefined`（含 null / 空串）一律报错；② `params` 传 `{}` 或不传都不报错；③ `params` 传任意键一律报错（白名单为空）（costly）。
- **D-13** 4 个非契约符号（`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `listParamsKeysForPresetKey` / `validateParamsForPresetKey`）在 registry.ts 集中到「非契约兼容层」区块并各加 `@deprecated` 说明（仅保留以匹配 engine/trigger/validate 的签名、不在 6 个契约面内、不得新增调用）（reversible；这 4 个符号都被 engine.ts / index.ts 真实 import，删除会破坏编译）。
- **D-14**「registry.ts 恰 11 个导出」放进 `--check` 闸门做机器守卫（运行时导出名集合多一个少一个都失败）（costly；刻意 fail-closed）。
- **D-15** M1 的发布面守护放进 `gen:animations:check`：断言 `package.json` 的 `files` 恰为 `["dist", "types"]` 且语料目录 `specs/wps-office-animation/` 未出现在任何发布字段里（reversible）。
- **D-16** 4 个非契约符号的物理删除归下游 Phase 03/04/05，删除条件 = engine.ts / trigger.ts / validate.ts 不再 import 且下游有覆盖新路径的测试（reversible）。

**Claude's Discretion**（02-CONTEXT.md:71-77）

- E-ANIM-* 错误码的具体命名与粒度（未知效果名 / 保留名 / type 不匹配 / direction 不接受 / params 不接受 / 未知 presetKey 各一枚）；
- `--check` 内部的执行顺序（逐字节比对 → 103 条 assertTemplate → registry 11 导出集合断言 → package.json files 断言）；
- 冲突收集的数据结构与错误文案排版（键名 + 页码对 + 差异行号）；
- 可用名分组的行首标签写法（族名 + 条数）；
- 断言 harness 的 `fail()` 是否在统一前缀的同时保留 `error.code`。

**Deferred Ideas (OUT OF SCOPE)**（02-CONTEXT.md:176-184）

- tests/ 下 6 个仍持旧口径的测试文件改写 → Phase 03/04/05；
- registry.ts 新增 E-ANIM-* 错误码的分支行为测试 → Phase 03/04/05（本阶段不碰 tests/，只在闸门与本文件落检查）；
- 4 个非契约符号的物理删除 → Phase 03/04/05；
- scripts/paths.cjs 的 SAMPLE_XML / assertSampleExists 残留 → 不属本阶段；
- src/animations/engine.ts:320 / :472 / :1563 三处旧口径注释 → 不属本阶段；
- engine.ts 渲染期的第 7 个占位符 `__ENDDELAY__` → 归 Phase 03；
- 旧样本 动画示例.xml 与 scripts/copy-real-samples.cjs 已下线，后续清理另立任务；
- .planning/REQUIREMENTS.md 与 .planning/ROADMAP.md 的旧口径同步 → 本 SPEC 已取代其数字但本阶段不改这两个文件；
- 本次 `node tests/run-all.cjs` 的 17 files / 16 failed 现状记录 → 归 Phase 03/04/05。

## Summary

Phase 02 的「资产层」**在本会话中已经物理存在**：`specs/wps-office-animation/动画XML配置/` 下 104 页语料 → `scripts/gen-animation-templates.cjs` → 4 个模板模块 + `src/animations/MANIFEST.json`（103 条模板）→ `src/animations/registry.ts` 以实例键为主键的注册表。两条闸门当前都是绿的：`node scripts/gen-animation-templates.cjs --check` 输出 `OK: 5 generated file(s) match the committed sources:` 并以 EXIT=0 结束；`node scripts/compare-wps-corpus.cjs --check` 输出 `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` + `OK (check only, nothing written)`，EXIT=0。[VERIFIED: 本会话实测命令输出]

因此本阶段**不是「从零建库」，而是「把 as-built 收敛到 02-SPEC.md 的 R1–R11 口径」**。收敛点共 8 处，其中多数属于 CONTEXT 明确决策但尚未落地：D-05（生成器同键冲突仍 fail-fast，`scripts/gen-animation-templates.cjs:409-419`）、D-06（三处错误文案未统一前缀）、D-09（可用名清单仍是单行 '、' 连接，未按族分行）、D-10（registry 抛错无 `error.code` / `[E-ANIM-…]` 标记）、D-12（三条边界虽已实现但**无自动化检查**）、D-13（registry.ts 内 `@deprecated` 命中 0，非契约符号未集中成区块）、D-14（11 导出机器守卫不存在）、D-15（`package.json files` 白名单无人断言）。[VERIFIED: src/animations/registry.ts:286-301, :309-323, :641-685；scripts/gen-animation-templates.cjs:409-419]

同时存在 **2 处硬冲突与 5 处口径偏差**，必须由计划显式消化而不能被计划静默跳过：① **AC-24 在 as-built 上不成立** —— `getEffectByPreset()` 返回的 `presetKeys` 是模板表的插入序（生成器排序），实测 30 个 (class, presetID) 组中有 13 组不是字典序（如 `entr:2` 返回 `entrance_fly_top, entrance_fly_right, entrance_fly_up_right, entrance_fly_bottom, …`），而 AC-02 点名的 `emph:6` 组恰好是字典序，所以 AC-02 单点通过、AC-24 整体失败；修法若去改生成器排序会连带把 MANIFEST 顺序变成键字典序、与 AC-57 冲突。② registry 的运行时导出是 11 个，但**契约面只有 6 个** —— 第 5 个非契约导出 `escapeTemplateValue` 被 `src/animations/engine.ts:99` 真实 import，任务载荷所述「4 个额外」不完整。[VERIFIED: 本会话 loadTsModule 实测导出名集合 + src/animations/registry.ts:171,243,419,429,450,469,488,582,641,697,712]

**Primary recommendation:** 把本阶段拆成三条互不抢文件的轨道 —— (a) **生成器侧收口**（D-05 / D-06 / D-14 / D-15，只动 `scripts/gen-animation-templates.cjs` 与 `scripts/compare-wps-corpus.cjs`）；(b) **注册表契约面收口**（D-09 / D-10 / D-12 / D-13 + AC-24 排序修正，只动 `src/animations/registry.ts`）；(c) **新增两条闸门脚本**（`scripts/assert-registry-contract.cjs` 与 `scripts/assert-publish-surface.cjs`，D-01 下唯一能落地自动化检查的地方）。三条轨道统一以 `gen:animations:check` + `corpus:check` 两个 EXIT=0 作为唯一验收面，**不改 `tests/`、不碰 engine/trigger/validate 运行时语义**。

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 语料只读与页计数（104 页） | `scripts/paths.cjs` (:31, :34, :63-78) | `scripts/gen-animation-templates.cjs` (:89, :96-107) | 语料目录是唯一权威源；页数常量在 paths.cjs 与生成器各有一份，生成器侧以 EXPECTED_CORPUS_PAGES 复核 |
| 模板抽取与占位符化 | `scripts/gen-animation-templates.cjs` (:405 placeholderize, :469-480 sort) | `scripts/assert-animation-templates.cjs` (:169 assertTemplate) | 抽取与断言分离：断言 harness 是可复用断言源，被生成路径与未来测试共用 |
| 生成物落盘（4 模块 + MANIFEST） | `scripts/gen-animation-templates.cjs` (:504-551, :559-600, :607-635) | — | 唯一写者；5 个文件全部标记 never hand-edit |
| 逐字节闸门 | `scripts/gen-animation-templates.cjs` (:643-661 checkAll, :687-708 main) | `scripts/compare-wps-corpus.cjs` (:133, :236, :247-251) | 两条闸门并列、互不依赖（D-03） |
| 语料 ↔ 键 ↔ 三元组对照表 | `scripts/compare-wps-corpus.cjs` (:32-54, :152-199) | `specs/wps-office-animation/WPS与Office动画映射说明.md` `5` 表 | KEY-MAPPING.md 是生成物，diff 由 --check 报出 |
| 契约面（6 个符号） | `src/animations/registry.ts` (:171, :450, :469, :488, :582, :641) | `src/animations/index.ts` (:29-38) | registry 是唯一查询权威；index.ts 只是 barrel，:25-26 注释明确禁止在 barrel 里补索引 |
| 非契约兼容层（5 符号，含 escapeTemplateValue） | `src/animations/registry.ts` (:243, :419, :429, :697, :712) | `src/animations/engine.ts` (:97, :98, :99, :103)、`src/animations/index.ts` (:36, :37) | 兼容层只为匹配下游签名；删除条件见 D-16 |
| 模板消费方（Phase 03+） | `src/animations/engine.ts` (:92-105) | `src/animations/validate.ts` (:51) | 本阶段只读不改；engine 的 `__ENDDELAY__` 与三处旧口径注释归 Phase 03 / 不属本阶段 |
| 发布面守护 | `package.json` (:12-15 `files`) | `.gitignore` (:22 仅 dist) | 语料已入库（`git ls-files specs/wps-office-animation` = 108 个文件），仓库无 .npmignore ⇒ `files` 白名单是唯一防线 |
| 旧口径测试（17 个文件） | `tests/` | — | D-01 本阶段不碰；现状 17 files / 16 failed 属 Phase 03/04/05 |

## Phase Requirements

**Legacy ID 说明：** `TPL-01..TPL-05` 是 ROADMAP/`.planning/REQUIREMENTS.md` 里仍持旧口径（旧效果名计数 / 旧模板总数与「占位符化 + 新写」拆分 / `entr:10:0` 直通）的编号，**文字本身已被 02-SPEC.md 取代**，但**编号仍然是下游 requirements-coverage gate 唯一 grep 的锚点**（`.planning/config.json:24-39` 的 `phases[2].requirements` = `["TPL-01","TPL-02","TPL-03","TPL-04","TPL-05"]`）。因此本阶段的实际口径是 `02-SPEC.md` 的 **R1–R11 + AC-01–AC-71**，而 **TPL-* 与 R1–R11 的归属关系如下**，每个 TPL-* 至少要在其归属 plan 的 `must_haves` 里被逐字 grep 到。

| Phase Requirement ID | 旧文字（作废，仅保留编号） | 对应 SPEC 需求 | 计划必须覆盖的验收 |
|---|---|---|---|
| **TPL-01** | 从 动画示例.xml 拆出旧口径数量的占位符化模板，按 presetClass 分文件落地到 `src/animations/`（旧数字见 `.planning/REQUIREMENTS.md:13`） | **R1**（语料驱动生成 103 条 / 4 模块）+ **R9**（MANIFEST 是生成物）+ **R11**（语料只读） | AC-01, AC-09, AC-36, AC-37, AC-53..AC-58, AC-65..AC-68 |
| **TPL-02** | 覆盖旧口径的全部效果名；另需一批「新写」模板；库内模板总数为旧口径数字（原文见 `.planning/REQUIREMENTS.md:14`） | **R1**（103 条全集）+ **R2**（实例键是唯一主键、键集 103）+ **R9**（counts.total=103） | AC-01, AC-02, AC-12, AC-13, AC-17..AC-20 |
| **TPL-03** | 入库模板由生成脚本产出并通过产物断言（`#` 前缀、无内联 xmlns、nodeType/spid 参数化、三层 par、标签闭合） | **R6**（生成器独占 + `--check` 闸门）+ **R7**（共享断言 ①–⑤+⑤-b）+ **R10**（6 占位符 + escapeTemplateValue） | AC-06, AC-07, AC-10, AC-37..AC-47, AC-59..AC-64, AC-70 |
| **TPL-04** | 退场模板通过特征校验（visibility→hidden ∣ transition="out" ∣ 反向运动 之一），不通过则从同族入场模板派生 | **R8**（24 条退场模板全部来自语料、含 visibility→hidden、恰 10 条另带 transition="out"、不出现在其他三表） | AC-08, AC-48..AC-52 |
| **TPL-05** | 旧口径效果名 → presetKey 映射表；同时接受 PowerPoint presetKey 三元组直通（`entr:10:0`） | **R2**（键即主键）+ **R3**（6 契约面）+ **R4**（未知即报错）+ **R5**（只接受 effect 与 type） | AC-03, AC-04, AC-05, AC-18..AC-36 |

**旧文字到新口径的逐条替换（计划必须按此口径写，不要把旧文字抄进 plan）**

| 旧口径要素 | 新口径（权威） | 依据 |
|---|---|---|
| 旧口径的「全部效果名」计数 | **103 个实例键**（`listEffects()` 返回 103 项） | 02-SPEC.md R2；实测 registry 导出名集合与 `ANIMATION_REGISTRY` 大小 = 103 |
| 旧口径的模板总数（「占位符化 + 新写」两份合计） | **103 条语料派生模板**（entr 56 / emph 22 / exit 24 / path 1），**无「新写」模板** | 02-SPEC.md R1；`scripts/gen-animation-templates.cjs:80-86` 的 `LIBRARY_COUNTS` |
| `entr:10:0` 直通 | **三元组只作属性**，键是实例键；`getTemplateByPresetKey('entr:10:0')` 必须抛错 | 02-SPEC.md R2 / AC-04；实测错误文案「未知 presetKey "entr:10:0"（键是实例键，如 entrance_fade；三元组 entr:10:0 已不再作为键）」 |
| 退场模板「从同族入场模板派生」 | 退场模板**全部来自语料**（`exit.ts` 24 条），不存在派生动作；只保留特征校验 | 02-SPEC.md R8；`scripts/gen-animation-templates.cjs` 只从语料抽取，无派生逻辑 |
| 旧口径数字留在引擎注释与测试断言里 | 归 Phase 03/04/05 或「不属本阶段」 | 02-CONTEXT.md Deferred Ideas |

**R1–R11 → TPL-* 归属矩阵（plan-ready）**

| SPEC 需求 | 一句话 | 归属 TPL-* | 落点文件 | 闸门命令 |
|---|---|---|---|---|
| **R1** | 库只能由 `gen-animation-templates.cjs` 从 104 页语料生成，恰 103 条、4 模块、source 恒 corpus | TPL-01, TPL-02 | `scripts/gen-animation-templates.cjs`, `src/animations/{entrance,emphasis,exit,path}.ts` | `node scripts/gen-animation-templates.cjs --check` |
| **R2** | 实例键是唯一主键；键集小写 ASCII 字母数字下划线、大小写敏感 | TPL-02, TPL-05 | `src/animations/registry.ts:171-194, :450-475` | `node scripts/assert-registry-contract.cjs`（新增） |
| **R3** | 对外只暴露 6 个契约面；另 5 个符号是兼容层 | TPL-05 | `src/animations/registry.ts` | `node scripts/assert-registry-contract.cjs`（新增） |
| **R4** | 未知即报错：点名被拒值 + 列全 103 个可用名 + 原型防御 + `ERROR: <api>() error:` 前缀 | TPL-05 | `src/animations/registry.ts:264-301, :488-503` | `node scripts/assert-registry-contract.cjs`（新增） |
| **R5** | 只接受 effect 与 type；direction/params 一律报错（白名单为空） | TPL-05 | `src/animations/registry.ts:309-323, :641-685` | `node scripts/assert-registry-contract.cjs`（新增） |
| **R6** | 生成器独占写盘；恰 5 个生成物；重复运行不改字节；`--check` 只读 | TPL-01, TPL-03 | `scripts/gen-animation-templates.cjs:607-708` | `node scripts/gen-animation-templates.cjs --check` |
| **R7** | 共享断言 ①–⑤+⑤-b，103/103 通过，违反即非零退出 | TPL-03 | `scripts/assert-animation-templates.cjs:169-343` | 同上（`assertTemplate` 已挂在生成路径 `gen-animation-templates.cjs:407`） |
| **R8** | 退场模板 24 条：全含 visibility→hidden，恰 10 条另带 transition="out"，只落 exit.ts | TPL-04 | `src/animations/exit.ts`（生成物）+ 生成器自校验 `gen-animation-templates.cjs:437-466` | `node scripts/assert-animation-templates.cjs` + `--check` |
| **R9** | MANIFEST.json 是生成物：manifestVersion 2、counts 103/104/56-22-24-1、templates 顺序为分表顺序 | TPL-01, TPL-02 | `scripts/gen-animation-templates.cjs:559-600` | `node scripts/gen-animation-templates.cjs --check` |
| **R10** | 正文只 6 个占位符；`__DELAY__` 恰 2、`__DUR__` 102；回填必经 `escapeTemplateValue()` | TPL-03 | `scripts/gen-animation-templates.cjs:37-63`、`src/animations/registry.ts:712-714` | `--check` + `assert-registry-contract.cjs` |
| **R11** | 语料只读；差异由 `--check` 报出；KEY-MAPPING.md 由 `corpus:check` 把关；104↔103 差额 = 64/65 共用键 | TPL-01, TPL-03 | `scripts/compare-wps-corpus.cjs`、`specs/wps-office-animation/KEY-MAPPING.md` | `node scripts/compare-wps-corpus.cjs --check` |

> **规划提示：** R4/R5/R2/R3 的验收全部落在 `src/animations/registry.ts` 一个文件里（R3 另含 `src/animations/index.ts` 的再导出面），必须放在**同一个 plan** 里改完，否则 R3 的「契约面恰 6 个」无法在中间态通过 R4 的用例；R1/R6/R7/R9/R10/R11 全落在 `scripts/` 与 5 个生成物上，与 registry 侧**零文件重叠**，可并行。

## Standard Stack

**Core（本阶段实际依赖，必须可用）**

| 组件 | 版本 | 角色 | 验证方式 |
|---|---|---|---|
| Node.js | **v24.22.1** | 运行 `scripts/*.cjs` 闸门、`tests/run-all.cjs` | [VERIFIED: 本会话 `node -v` 输出 `v24.22.1`] |
| npm | **11.19.1** | 跑 `npm run gen:animations:check` / `npm run corpus:check` | [VERIFIED: 本会话 `npm -v` 输出 `11.19.1`] |
| CommonJS（`.cjs`） | — | 所有闸门脚本形态；无构建步骤即可执行 | [VERIFIED: `scripts/gen-animation-templates.cjs:33-34` 用 `require('./paths.cjs')` / `require('./assert-animation-templates.cjs')`] |
| TypeScript | **^5.9.3**（devDep） | 仅用于 `tests/load-animation-module.cjs` 的 `ts.transpileModule`（进程内加载 `.ts`，不写临时文件、不依赖 `dist/`）与 `npx tsc --noEmit` 类型体检 | [VERIFIED: `package.json` devDependencies；`tests/load-animation-module.cjs:13,17-21,29-36`；本会话 `npx tsc --noEmit -p tsconfig.json` EXIT=0] |
| 自写标签扫描器 | — | 动画 XML 断言不用任何 XML 解析器：`scripts/assert-animation-templates.cjs:72-139` 自己扫标签与属性 | [VERIFIED: `assert-animation-templates.cjs:72-122 scanTags` / `:130-139 parseAttributes`；仓内无 XML 解析依赖] |

**Supporting**

| 组件 | 版本 | 角色 |
|---|---|---|
| rollup | ^2.57.0（devDep） | `npm run build` 产物打包；本阶段**不依赖**（闸门全部走源码） |
| `npm run` 入口 | — | `gen:animations` / `gen:animations:check` / `corpus:map` / `corpus:check` / `test` / `build` —— 计划的验证命令应直接引用这些脚本名，不要手写长命令 |
| Prettier 配置 | `.prettierrc.js`（仓内存在，40 行 Prettier 配置；devDependencies 未声明 prettier 包 ⇒ 规则只能手工遵循） |
| ESLint 配置 | `eslint.config.mjs`（flat config，100 行，仓内存在）；`.eslintrc.js` **不存在**（CONVENTIONS.md 记的 .eslintrc.js 已过时） |

**Alternatives Considered（明确不做）**

| 备选 | 为什么不做 |
|---|---|
| 用 XML 解析库（如 fast-xml-parser / sax）替换 `assert-animation-templates.cjs` 的手写扫描 | 引入新依赖即破坏 `files` 白名单外的发布面判断，且当前断言依赖**原文字面**（如 `delay="indefinite"` 恰 1 次、标签自闭合形态）；解析器会规范化文本，反而让 `--check` 的逐字节判定失真 |
| 把 `assertTemplate` 搬进 `src/animations/validate.ts` | 断言 harness 是**生成期**闸门，与运行期校验（Phase 03/04/05）不同层；搬走会破坏 `D-02` 的「唯一实现仍在 `scripts/assert-animation-templates.cjs`」 |
| 把计数常量搬进 `registry.ts` 供下游引用 | D-07 明令计数真相源留在生成器；搬进 registry.ts 还会破坏「恰 11 个运行时导出」的 D-14 守卫 |
| 新增 Jest / Vitest / Mocha | 仓内无第三方测试框架；D-01 明令本阶段不碰 `tests/`；引入框架会改变发布依赖面 |
| 改生成器排序让 `getEffectByPreset` 自然返回字典序 | 会连带把 MANIFEST 的 `templates` 顺序变成键字典序，与 AC-57「顺序为分表顺序 emphasis→entrance→exit→path」冲突 |

## Package Legitimacy Audit

本阶段**不新增任何 npm 依赖**，只对现有依赖做合法性核对（npm registry 本会话可达：`npm view typescript version` → **7.0.2**、`npm view rollup version` → **4.68.8**）。

| 包 | 用途 | 当前声明版本 | 最新版（registry 实测） | 判定 |
|---|---|---|---|---|
| typescript | `tests/load-animation-module.cjs` 转译、`npx tsc --noEmit` | `^5.9.3` | 7.0.2 | **沿用不升级**：升级属大版本跨越，超出本阶段范围 |
| rollup | 打包 | `^2.57.0` | 4.68.8 | **沿用不升级**：闸门不依赖构建产物 |
| eslint / @typescript-eslint/* / eslint-config-love | 静态检查 | 9.35.0 / 8.0.0 / ^158.0.0 | 未查（本阶段不改 lint 配置） | 保持 |
| @types/node, https, image-size, jszip | 既有运行时依赖 | ^18.7.3 / ^1.0.0 / ^1.0.0 / ^3.10.1 | 未查 | 保持；本阶段不触碰 |
| — | **新增** | — | — | **无**。D-15 的发布面守护只断言 `package.json` 的 `files`，不新增依赖 |

**发布面事实（AC-69 的守护对象）**

- `package.json:12-15` = `"files": ["dist","types"]` —— 已是白名单唯一形态，**恰好满足** AC-69 的「files 恰为 `["dist","types"]`」。[VERIFIED: `package.json:12-15`]
- 语料目录 **已入库**：`git ls-files specs/wps-office-animation` = **108** 个文件（104 XML + README + KEY-MAPPING.md + xlsx + md）⇒ 语料在 git 里但**不在 npm 包里**，靠的正是 `files` 白名单。[VERIFIED: 本会话 `git ls-files` 输出计数]
- 仓内**无 `.npmignore`**（实测不存在）⇒ 没有任何第二道防线；一旦 `files` 被改宽，语料会随包发布。**这就是 D-15 必须落成可执行断言的理由**。
- `.gitignore:22` 只忽略 `dist`，对 `specs/` 无规则。

## Architecture Patterns

### System Architecture Diagram

```text
specs/wps-office-animation/动画XML配置/        ← 唯一权威源，104 个 slideNNN_*.xml，READ-ONLY
        │  listCorpusFiles()  (scripts/paths.cjs:63-78, 页数≠104 即抛)
        ▼
scripts/gen-animation-templates.cjs             ← 唯一写者
        │   readCorpus() :96-107 → parseHeader :116-120 → placeholderize :405
        │   → assertTemplate :407 (scripts/assert-animation-templates.cjs:169)
        │   → templates.sort :469-480 → buildModuleText :504-551 / buildManifestText :559-600
        ├─────────────► src/animations/entrance.ts    (entr 56)
        ├─────────────► src/animations/emphasis.ts    (emph 22)
        ├─────────────► src/animations/exit.ts        (exit 24)
        ├─────────────► src/animations/path.ts        (path  1)
        └─────────────► src/animations/MANIFEST.json  (103 条, manifestVersion 2)
                                │
scripts/compare-wps-corpus.cjs  ─┘ (读 MANIFEST + 语料 + 映射说明 `5)
        └─────────────► specs/wps-office-animation/KEY-MAPPING.md   (生成物, 103 键 ↔ 104 实例)

src/animations/{entrance,emphasis,exit,path}.ts
        │  import (registry.ts:37-41, engine.ts:92-95)
        ▼
src/animations/registry.ts   ── ANIMATION_REGISTRY(103, Object.create(null))
        │                       + 6 契约面 + 5 个非契约兼容符号
        ├──► src/animations/index.ts     barrel：17 个运行时导出；仓内 0 importer；:25-26 明令不得复制索引
        ├──► src/animations/engine.ts    Phase 03 消费方（:96-104 import 7 个符号，含 4 个兼容符号）
        └──► src/animations/validate.ts  :51 import { getEffectByPreset }
```

### Recommended Project Structure（本阶段目标态 = 现状 + 2 个新脚本）

```text
scripts/
  paths.cjs                      现有：REPO_ROOT / ANIMATIONS_DIR / WPS_CORPUS_DIR / listCorpusFiles
  gen-animation-templates.cjs    现有：唯一写者 + --check 闸门（D-05/D-06/D-14/D-15 落点）
  assert-animation-templates.cjs 现有：共享断言 harness（D-02 的唯一实现）
  compare-wps-corpus.cjs         现有：语料↔键↔三元组比对 + KEY-MAPPING.md 生成
  assert-registry-contract.cjs   ★新增：6 契约面 / 11 导出守卫 / 键集 / 排序 / 错误文案 / D-12 三边界
  assert-publish-surface.cjs      ★新增：D-15 发布面守护（files 白名单 + 语料不入包）
src/animations/
  entrance.ts / emphasis.ts / exit.ts / path.ts   生成物（never hand-edit）
  MANIFEST.json                                   生成物（never hand-edit）
  registry.ts                                     本阶段唯一要改的源码
  index.ts                                        barrel：只做再导出，不得新增查询面
  engine.ts / trigger.ts / validate.ts            本阶段只读（Phase 03/04/05 地盘）
tests/                                            D-01：本阶段不新增、不改写
```

### Pattern 1 — 单一写者 + 逐字节闸门（Single Writer, Byte-Exact Gate）

**做法：** 只有 `scripts/gen-animation-templates.cjs` 能写 5 个生成物；任何不一致由 `--check` 报「`ERROR: <path> differs from the generator output at line N`」并以非零退出。

**为什么：** 生成物里既有 `__ID__` / `__SPID__` 这类必须逐字稳定的占位符，也有 `xml` 正文里的空白与换行——一旦允许手改，`--check` 就会退化成「相信差异」。现状 `checkAll` 逐字节比对 5 个文件、缺失时抛「`ERROR: <path> does not exist — run node scripts/gen-animation-templates.cjs`」。[VERIFIED: `scripts/gen-animation-templates.cjs:643-661`]

**计划落点：** D-02 要求 `gen:animations:check` 一条命令同时做「逐字节比对 + 103 条 `assertTemplate`」；`assertTemplate` 已经挂在生成路径 `gen-animation-templates.cjs:407`，因此 `--check` 只差**再跑一遍断言**（当前 `--check` 只做比对，未见对 103 条模板重跑 `assertTemplate` 的分支）。[VERIFIED: `gen-animation-templates.cjs:407` 属生成路径；`:643-661 checkAll` 与 `:687-708 main` 属 --check 路径]

### Pattern 2 — 实例键为主键，三元组降级为属性

**做法：** `ANIMATION_REGISTRY` 的键是 103 个实例键（如 `entrance_fade`、`emphasis_grow_shrink_grow_vertical`）；`presetClass` / `presetId` / `presetSubtype` 只作属性存在，不再是主键。

**为什么：** 语料 104 页只有 **85 个唯一三元组**，而 `emph:6:0` 一个三元组被 **12 条实例**共用（`emphasis_grow_shrink_*`）——三元组远非唯一，做主键必然丢模板。[VERIFIED: `corpus:check` 输出 `triplets=85`；`MANIFEST.json` notes 第 5 条：「emph:6:0（放大缩小族）由 12 条实例共用同一个三元组，差异在 animScale 的取值与旋转/尺寸参数上。」]

**副作用（计划必须知道）：** `getEffectByPreset(presetClass, presetID)` 只能按 `presetClass + presetID` 匹配、**忽略 `presetSubtype`**，因此 `emph:6` 返回 12 个键（AC-02/AC-25）；`entr:10:0` 这类三元组在 `getTemplateByPresetKey` 里必然未命中（AC-04）。

### Pattern 3 — 只读面 vs 解析面的分层抛错（D-11）

**做法：** `getRegistryEntry` 未命中 → `undefined`；`getEffectByPreset` 未命中 → `{found:false, presetKeys:[], isCombo:false, isPath:false, templateCount:0}`；`listEffects` → 数组。**只有** `resolveEffect` 与 `getTemplateByPresetKey` 抛错。

**为什么：** 六个面职责不重叠（AC-22）；只读面抛错会让「查一下」变成异常控制流。

**现状核对：** 分层已实现；缺的是 D-09（可用名按族分组分行）、D-10（`error.code` + `[E-ANIM-…]`）、以及 D-12 的可执行检查。[VERIFIED: `registry.ts:450-461, :582-623, :488-503, :641-685`]

### Pattern 4 — 共享断言 harness（`assertTemplate`）

**做法：** 断言逻辑只有一份（`scripts/assert-animation-templates.cjs:169-343`），生成路径 `:407` 与闸门路径共用；断言失败抛 Error 并可挂 `error.code`（`:171-177`、`:312` 挂 `E-ANIM-005B`）。

**为什么：** D-02 明令「唯一实现仍在 `scripts/assert-animation-templates.cjs`」；`R7` 的 ①–⑤+⑤-b 六组断言必须对 103/103 条模板同时成立。

**现状缺口：** `--check` 分支目前不重跑 `assertTemplate`；`assertTemplate` 的 `fail()` 文案是「`Template <key>: <message>`」，**没有** `ERROR: <来源>() error:` 前缀（D-06 要求统一；`Claude's Discretion` 允许保留 `error.code`）。[VERIFIED: `assert-animation-templates.cjs:171-177` 实测输出形如 `Template probe_broken: nodeType is not the __NODETYPE__ placeholder`]

### Pattern 5 — 兼容层隔离 + fail-closed 机器守卫（D-13 / D-14）

**做法：** 5 个非契约符号集中在 `registry.ts` 的「非契约兼容层」区块并各加 `@deprecated`；`--check` 断言运行时导出名集合**恰为** 11 个，多一个少一个都失败。

**为什么：** 这 5 个符号被 `src/animations/engine.ts:97,98,99,103` 与 `src/animations/index.ts:36,37` 真实 import，删了就编译不过；而 R3 要求对外契约面**恰 6 个**，只能靠「标注 + 机器守卫」而非删除来同时满足。[VERIFIED: 运行时导出实测 11 个；`engine.ts:96-104` 的具名 import 块；`registry.ts:171,243,419,429,450,469,488,582,641,697,712`]

**计数口径（关键）**：`registry.ts` 源码里 `export (function|const|type|interface)` 实测命中 **17 行**，其中 6 个是纯类型（`:44 AnimationDirection`、`:55 AnimationTemplate`、`:77 EffectMapping`、`:119 ResolveOptions`、`:129 ResolveResult`、`:510 EffectByPresetResult`）。因此 D-14 的守卫**必须按运行时导出名集合判定**（11 个值导出），**不能 grep 源码 `export` 文本**，否则会误报 17≠11。[VERIFIED: 本会话 grep 输出行号 + loadTsModule 运行时导出集合]

### Pattern 6 — 计数真相源单点（D-07）

**做法：** `103 / 104 / 56-22-24-1 / 24 / 10` 这些数字只在 `scripts/gen-animation-templates.cjs:80-86` 定义并经 `module.exports`（`:719-737`）暴露；下游脚本与未来阶段 `require` 取值。

**为什么：** D-07 明确「搬进 registry.ts 会破坏『恰 11 个导出』约束」；`registry.ts` 里任何硬编码计数都会被 D-14 的守卫误伤。

**现状缺口：** `scripts/compare-wps-corpus.cjs:177-182` 另有一份 `EXPECTED_CLASSES = { entr: 56, emph: 23, exit: 24, path: 1 }` —— 注意 `emph` 这里是 **23**（语料**页**口径，64/65 各算一页），与生成器 `LIBRARY_COUNTS.emph = 22`（**模板**口径）**不同**，两者都对但口径不同，改动时不可混用。

### Anti-Patterns to Avoid

| 反模式 | 为什么禁止 | 正确做法 |
|---|---|---|
| 手改 `entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts` / `MANIFEST.json` | 生成物带 `never hand-edit` 标记；手改必然被 `--check` 报出且破坏可复现性（AC-70） | 改语料或改生成器，再重跑生成 |
| 把 `__ENDDELAY__` 之类第 7 个占位符塞进模板 | `R10` 规定占位符**恰 6 个**（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`），AC-59 禁第七个 | `__ENDDELAY__` 留在 engine 渲染期（Phase 03） |
| 在 `src/animations/index.ts` 里加第二个索引/缓存 | `index.ts:25-26` 明写「查找逻辑一律留在 registry.ts……不要在这里补一层索引或缓存 —— 那会让『谁说了算』变成两处」 | 只做再导出 |
| 在 registry.ts 里硬编码 `103` / `104` / `56` | 违反 D-07，且破坏 D-14 的 11 导出守卫 | 从 `gen-animation-templates.cjs` `require` |
| 用 `localeCompare` 排序可用名 | AC-20 口径是 **JS 默认字典序（UTF-16 code unit）**，locale 排序随环境变化 | 用默认 `Array.prototype.sort()` |
| 用 `'key' in obj` 判断存在性 | 会命中 `Object.prototype` 上的继承名，破坏原型防御（D-09/AC-26） | `Object.create(null)` + `hasOwnProperty`（`registry.ts:171-173, :450-461` 现成写法） |
| 改生成器排序（`gen-animation-templates.cjs:469-480`）来满足 AC-24 | 会连带把 MANIFEST `templates` 顺序从「分表顺序」变成键字典序，与 AC-57 冲突 | 在 `getEffectByPreset()` 内部对 `presetKeys` 显式 `.sort()` |
| 用 `localeCompare` / `Intl` 做分组行首标签 | 同上，输出不可复算 | 固定模板：`[in] (56)` 等 |
| 把 `scripts/paths.cjs` 的 `SAMPLE_XML` 顺手删掉 | Deferred Ideas 明确「不属本阶段」 | 另立清理任务 |
| 改写 `tests/` 下的旧口径测试 | D-01 禁止；`npm test` 现状 17 files / 16 failed 属 Phase 03/04/05 | 本阶段只加闸门脚本 |

## Don't Hand-Roll

| 想做的事 | 必须复用的既有能力 | 手写会踩的坑 |
|---|---|---|
| 解析/校验动画 XML | `scripts/assert-animation-templates.cjs:72-139`（`scanTags` / `parseAttributes`，对属性值里的引号敏感） | 引入 XML 库会规范化文本（自闭合形态、空白），破坏 `--check` 的逐字节语义与 `R7` 的「字面 `delay="indefinite"` 恰 1 次」判定 |
| 转义用户回填值 | `escapeTemplateValue()`（`registry.ts:712-714`）→ `encodeXmlEntities()` | 自己写 `& < > "` 替换会漏字符；**注意 `02-SPEC.md:69` 的期望值原文多了一个尾随反斜杠**，实测 `escapeTemplateValue('a&b<c>"d"')` = `a&amp;b&lt;c&gt;&quot;d&quot;`，以实测为准 [VERIFIED: 本会话实测] |
| 排序可用名 / presetKeys | 默认 `Array.prototype.sort()`（AC-20 = UTF-16 code unit 序） | `localeCompare` 结果随 ICU/环境变化，跨机器不可复算 |
| 计数 | `require('./gen-animation-templates.cjs').LIBRARY_COUNTS` 等 5 个导出（`:719-737`） | 复制字面量后必然漂移；`compare-wps-corpus.cjs` 的页口径 `emph:23` 与模板口径 `emph:22` 极易互相污染 |
| 原型污染防御 | `Object.create(null)`（`registry.ts:171-173`）+ `FORBIDDEN_EFFECT_NAMES`（`:197`）+ `hasOwnProperty`（`:450-461`） | 直接 `obj[key]` 读 `__proto__` 会拿到原型对象，看起来「查到了」 |
| 错误文案前缀 | `resolverError(api, reason)`（`registry.ts:264-267`）唯一来源 | 手拼前缀会在 `D-06` 的三处改造里漏改 |
| 测试断言 | 仓内**无**第三方测试框架；D-01 禁止新增/改写 `tests/` | 引入 Jest/Vitest 会改变发布依赖面并超出本阶段边界 |
| 生成物写盘 | `generateAll()` / `checkAll()`（`gen-animation-templates.cjs:607-661`） | 另写一份写盘逻辑就会出现第二个写者，破坏 `R6` |

## Runtime State Inventory

| 状态物 | 位置 | 体量（实测） | 生命周期 / 归属 |
|---|---|---|---|
| 语料 XML | `specs/wps-office-animation/动画XML配置/` | **104** 个 `slideNNN_*.xml`（`slide001_entrance_appear.xml` … `slide104_entrance_fadedswivel.xml`）；`slide064` 与 `slide065` 同为 `emphasis_grow_shrink_grow_vertical` | **只读**，已入库（`git ls-files` = 108 文件）；生成器与对比脚本都不得写回（`R11`） |
| 模板表（4） | `src/animations/{entrance,emphasis,exit,path}.ts` | entr 56 / emph 22 / exit 24 / path 1 = **103** | 生成物；运行时以 `Record<string, AnimationTemplate>` 导出 |
| `MANIFEST.json` | `src/animations/MANIFEST.json` | `manifestVersion=2`；`counts={total:103, byPresetClass:{entr:56,emph:22,exit:24,path:1}, slides:104, source:"corpus"}`；`templates` 103 条（分表顺序 emphasis→entrance→exit→path）；每条 10 字段；`easing` 为 `null` 或 `number[]`（100 条 null，3 条非 null：`entrance_bounce=[0.5]`、`entrance_spinner=[1]`、`path_right=[0.5]`） | 生成物；UTF-8 无 BOM；与 `ANIMATION_REGISTRY` 的 key 集合**完全相等**（实测 keySetEqual=true） |
| `ANIMATION_REGISTRY` | `src/animations/registry.ts:171-194` | **103** 条；`Object.create(null)`（无原型）；条目形如 `{effect:'entrance_fade', type:'in', presetKeys:['entrance_fade'], presetClass:'entr', presetId:10, presetSubtype:0, directionEncoding:'none', match:'exact', defaultFill:'hold', defaultDuration:500, source:'corpus'}` | 运行时唯一主键表 |
| 运行时导出面 | `src/animations/registry.ts` | **11** 个值导出 = 6 契约面（`ANIMATION_REGISTRY`、`getRegistryEntry`、`listEffects`、`getTemplateByPresetKey`、`resolveEffect`、`getEffectByPreset`）+ 5 非契约（`DIRECTION_PRESET_MAP`、`deriveDirectionFromParams`、`listParamsKeysForPresetKey`、`validateParamsForPresetKey`、`escapeTemplateValue`） | D-13/D-14 的治理对象 |
| `src/animations/index.ts` 导出面 | `:29-38`（registry 8）+ `:40-49`（engine 9）+ `:55-65`（validate 类型/函数） | 运行时 **17** 个导出；**仓内 0 个 importer**（死 barrel） | 本阶段只读（若要动，只改再导出列表，不加查询面） |
| `KEY-MAPPING.md` | `specs/wps-office-animation/KEY-MAPPING.md` | 标题「# 103 键 ↔ 104 实例 对照表」+ 统计表 + 逐条表 | 生成物（`compare-wps-corpus.cjs:201-236`）；`--check` 只比对不写盘 |
| 映射说明文档 | `specs/wps-office-animation/WPS与Office动画映射说明.md` `5` 表 | 104 行人工表（`compare-wps-corpus.cjs:32-54` 解析，`cells[9]` 解析三元组） | 人工维护源；与语料不一致由 `corpus:check` 报出 |
| 旧口径测试 | `tests/*.test.cjs` | **17** 个文件；现状 17 files / 16 failed（唯一 PASS = `custom-id.test.cjs`） | D-01：本阶段不碰；归 Phase 03/04/05 |
| 引擎侧残留 | `src/animations/engine.ts:320,472,1563`（旧口径数字注释）、`__ENDDELAY__`（`:34,36,1494,1530,1541`）、`scripts/paths.cjs:80-91`（`SAMPLE_XML`） | — | Deferred：分别归 Phase 03 / 不属本阶段 |

## Common Pitfalls

1. **把 `getEffectByPreset()` 的返回顺序当成字典序。** 实测 30 个 (presetClass, presetID) 组里 **13 组不是字典序**，例如 `entr:2` 实测返回 `entrance_fly_top, entrance_fly_right, entrance_fly_up_right, entrance_fly_bottom, entrance_fly_down_right, entrance_fly_left, entrance_fly_up_left, entrance_fly_down_left`（字典序应为 `entrance_fly_bottom, entrance_fly_down_left, …`）。根因是 `registry.ts:582-623` 遍历 `Object.keys(table)` 的**插入序**，而模板表由生成器按 `presetClass → presetId → presetSubtype → presetKey` 排序输出（`gen-animation-templates.cjs:469-480`）。**AC-24 因此在 as-built 上失败**（AC-02 点名的 `emph:6` 恰好字典序，所以 AC-02 单点通过）。修法：在 `getEffectByPreset()` 内对 `presetKeys` 显式 `.sort()`；**不要**改生成器排序（会破坏 AC-57 的分表顺序）。[VERIFIED: 本会话 30 组逐一实测 + `registry.ts:582-623`]

2. **把「契约面 6 个」当成「registry 只导出 6 个」。** 运行时导出是 **11 个**，非契约的是 **5 个**（任务载荷说 4 个，漏了 `escapeTemplateValue` —— 它被 `src/animations/engine.ts:99` 真实 import）。D-13 的区块与 D-14 的守卫都必须覆盖这 5 个，否则「恰 11」守不住。[VERIFIED: 运行时导出实测 11；`engine.ts:96-104`]

3. **用 grep 数 `export`。** `registry.ts` 里 `export (function|const|type|interface)` 命中 **17** 行（11 值导出 + 6 纯类型）。D-14 的守卫必须按**运行时导出名集合**判定。

4. **把 `emph` 的 23 与 22 搞混。** 四种口径同时存在且都正确：语料**页**口径 `emph: 23`（`compare-wps-corpus.cjs:177-182` `EXPECTED_CLASSES`、`corpus:check` 输出 `classes={...emph:23}`）；**模板**口径 `emph: 22`（`gen-animation-templates.cjs:80` `LIBRARY_COUNTS`、`MANIFEST.counts.byPresetClass`）；唯一三元组 **85**；`emphasis_grow_shrink_grow_vertical` 一键承载 **2 页**（`slides:[64,65]`）。AC-12/AC-16/AC-53/AC-58 各绑定其中一种，混用即失败。

5. **直接 grep `.ts` 源文件统计占位符。** 四个模块的文件头注释里有 **6 行**占位符说明（`entrance.ts:8-14`），会把 `__DUR__` 等计数算多。必须按**模板正文**（`xml` 字段）计数。[VERIFIED: 实测正文 `__ID__`=103、`__SPID__`=103、`__NODETYPE__`=103、`__DELAY__`=103 条各恰 2 处、`__DUR__`=102（唯一缺者 `entrance_appear`）、`__GRPID__`=95]

6. **误判 `npm test` 的失败是本阶段回归。** 现状 `node tests/run-all.cjs` → **17 files / 16 failed**、`npm test` **EXIT=1**，唯一 PASS 是 `custom-id.test.cjs`；16 个失败全是持旧口径（旧效果名计数 / 旧分类计数 / `fadeIn` 这类旧效果名）的 `animation-*` 与 `com-animation` 测试。D-01 明令本阶段不碰 `tests/`，**验收依据是双闸门全绿**（D-04）。

7. **以为 `--check` 会自动跑 `assertTemplate`。** 现在 `--check` 只做逐字节比对；`assertTemplate` 挂在**生成**路径（`gen-animation-templates.cjs:407`）。D-02 要求闸门同时做两件事 ⇒ 计划必须在 `--check` 分支补跑 103 条断言，否则 `R7` 的断言不随闸门生效。

8. **用观察代替断言来证明「`--check` 只读」。** 实测 check 前后 mtime 不变（5 个生成物 1795514139、`KEY-MAPPING.md` 1795502791），但 AC-39 要求属性测试「生成后立即 `--check` 必过、两次 `--check` 结果相同」，且 `--check` **不得与生成过程并发**。

9. **新增语料页时改文件名格式。** 生成器用 `CORPUS_NAME_RE = /^slide(\d{3})_([A-Za-z0-9_-]+)\.xml$/`（`gen-animation-templates.cjs:89`）、`paths.cjs:63-78` 按 `.xml` 过滤并计数 104；改名/漏命名会让页数与键数漂移，`--check` 直接失败。

10. **按「键名前缀」分表。** `emphasis.ts` 里有 **8 条 `entrance_spin_*`**（`entrance_spin_full_ccw/cw`、`half_ccw/cw`、`quarter_ccw/cw`、`two_turns_ccw/cw`）——它们的 `presetClass` 是 `emph`。分表依据是 `presetClass`，不是键名前缀（`MANIFEST.json` notes 第 2 条 + 模块文件头注释）。同理 `exit` 前缀键只出现在 `exit.ts`（其余三表 exit 计数 0）。

11. **把「至少 10 条带 transition="out"」写成 AC-52。** 实测**恰 10** 条：`exit_fade`、`exit_wheel_1`..`exit_wheel_4`、`exit_wheel_8`、`exit_wipe_top/right/bottom/left`；24 条退场模板 **24/24** 含 `style.visibility` → `hidden`。

12. **把 `p:set` 的 `dur="1"` 当成漏占位符。** `DURATION_ELEMENTS`（`assert-animation-templates.cjs:48-55`）**不含** `p:set`；行为节点的 `dur` 必须是 `__DUR__`，`p:set` 的 `dur` 保持字面值（`assert-animation-templates.cjs:328-343` 附加二）。`__DELAY__` 恰 2 处：中层与内层 `p:cond` 的 `delay`。

13. **用 `JSON.parse(JSON.stringify(ANIMATION_REGISTRY))` 复制注册表。** `ANIMATION_REGISTRY` 是 `Object.create(null)`（`registry.ts:171-173`），序列化后原型丢失，`__proto__` 会重新变成继承名 —— 破坏 AC-26/AC-27 的原型防御。

14. **改 `escapeTemplateValue` 却不动 `escapeForMessage`。** `registry.ts:269-272` 的 `escapeForMessage()` 直接调用 `escapeTemplateValue()`；改转义会连带改所有错误文案（AC-29 要求被拒值经 `escapeForMessage` 回显）。

15. **用 `npm pack` 验证发布面。** 仓内**无** `.npmignore`，发布面只有 `package.json` `files` 白名单；D-15 要求用**断言**锁死 `files` 恰为 `["dist","types"]`。

## Code Examples

> 以下片段是**规划参考**（可直接 lift 成 plan 里的实现骨架），全部以本会话实测的现状代码为底本；不是已完成实现。

**1) `getEffectByPreset()` 排序修正（AC-24 / AC-02）— 唯一推荐的改法**

```ts
// src/animations/registry.ts（当前 :582-623 的 presetKeys 收集处）
// 现状：按 Object.keys(table) 的插入序 = 生成器 presetId→presetSubtype→presetKey 排序
// 修正：显式按 JS 默认字典序（AC-20 = UTF-16 code unit 序）
const presetKeys = [...matching].sort();
return { found: true, presetKeys, isCombo, isPath, templateCount: presetKeys.length };
```

> 代价：仅改 `registry.ts` 一处、不动生成器排序 ⇒ `MANIFEST.templates` 仍保持分表顺序（AC-57 不受影响）。

**2) 统一错误前缀 + 机器可读 `error.code`（D-06 / D-10）**

```ts
// src/animations/registry.ts:264-267 现状
function resolverError(api: string, reason: string): Error {
  return new Error('ERROR: ' + api + '() error: ' + reason);
}

// 建议形态（D-10 + Claude's Discretion：E-ANIM-1xx 命名空间）
type AnimErrorCode =
  | 'E-ANIM-101' // 未知效果名
  | 'E-ANIM-102' // 保留属性名（原型防御）
  | 'E-ANIM-103' // type 与家族不符
  | 'E-ANIM-104' // direction 不再接受
  | 'E-ANIM-105' // params 不接受
  | 'E-ANIM-106'; // 未知 presetKey

function resolverError(api: string, reason: string, code?: AnimErrorCode): Error {
  const text = 'ERROR: ' + api + '() error: ' + (code ? '[' + code + '] ' : '') + reason;
  const error = new Error(text) as Error & { code?: string };
  if (code) error.code = code;
  return error;
}
```

> 注意：断言 harness 已用 `E-ANIM-005B`（`assert-animation-templates.cjs:312`）作为**规则编号**，与 registry 的**错误分类编号**不同语义，建议保持两个命名空间不混。

**3) 可用名按族分组并分行（D-09 / AC-28 / AC-30）**

```ts
// registry.ts 现状 :275-283 listPresetKeys() 收集后 .sort()
// D-09：按族分组、每组标条数、仍不截断
const BY_FAMILY: Record<string, string[]> = {
  in: [], attention: [], out: [], path: [],
};
for (const key of allKeysSorted()) {
  BY_FAMILY[FAMILY_BY_CLASS[classOf(key)]].push(key);
}
const available = Object.entries(BY_FAMILY)
  .filter(([, keys]) => keys.length > 0)
  .map(([family, keys]) => '[' + family + '] (' + keys.length + ')：' + keys.join('、'))
  .join('\n');
// 文案尾部：'可用效果名（共 ' + allKeysSorted().length + ' 个）：\n' + available
```

> AC-28 要求**不截断**且仍列 103 个；AC-31 要求文案里的数量精确（「可用效果名（共 103 个）」/「可用 presetKey（共 103 个）」），**不得出现旧口径数字**。

**4) 生成器冲突收集（D-05：一次报出全部同键冲突）**

```js
// scripts/gen-animation-templates.cjs 现状 :409-419 是 fail-fast
// 建议：收集全部冲突后一次报出
const conflicts = [];
for (const page of pages) {
  const prev = byKey.get(page.key);
  if (prev && prev.xml !== page.xml) {
    conflicts.push({ key: page.key, pages: [prev.slide, page.slide], line: firstDifferingLine(prev.xml, page.xml) });
  } else {
    byKey.set(page.key, page);
  }
}
if (conflicts.length > 0) {
  const detail = conflicts.map((c) => '  ' + c.key + ': pages ' + c.pages.join(' / ') + ' differ at line ' + c.line).join('\n');
  throw new Error('ERROR: gen-animation-templates() error: ' + conflicts.length + ' conflicting template key(s):\n' + detail);
}
```

**5) 契约面守卫脚本骨架（D-14 / R3 / R2 / R4 / R5 / D-12）**

```js
// scripts/assert-registry-contract.cjs（新增）
const { loadTsModule } = require('../../tests/load-animation-module.cjs');
// 注意：loadTsModule(relPath, fromDir) 按 fromDir 解析相对路径 ⇒ fromDir 传 __dirname
const registry = loadTsModule('../src/animations/registry.ts', __dirname);

const CONTRACT = [
  'ANIMATION_REGISTRY', 'getRegistryEntry', 'listEffects',
  'getTemplateByPresetKey', 'resolveEffect', 'getEffectByPreset',
];
const COMPAT = [
  'DIRECTION_PRESET_MAP', 'deriveDirectionFromParams',
  'listParamsKeysForPresetKey', 'validateParamsForPresetKey', 'escapeTemplateValue',
];

// ① D-14：运行时导出恰 11（契约 6 + 兼容 5），多一个少一个都失败
const names = Object.keys(registry).sort();
if (names.length !== 11) fail('registry exports ' + names.length + ' symbols, expected 11');
for (const n of CONTRACT.concat(COMPAT)) if (!names.includes(n)) fail('missing export: ' + n);

// ② R2：键集 103、键字符集 /^[a-z0-9_]+$/、大小写敏感
// ③ R4：resolveEffect('nope_not_real') / getTemplateByPresetKey('entr:10:0') 抛错且文案含 103 个可用名
// ④ R5/D-12：direction / params 三条边界
// ⑤ AC-24：getEffectByPreset('emph', 6).presetKeys 必须已排序
```

> ⚠️ 守卫脚本若要 `require` `tests/load-animation-module.cjs`，等于**读取** `tests/` 而非改写它 —— 不违反 D-01（`tests/` 本阶段不改写）；但若担心下游 Phase 03/04/05 改写该文件造成耦合，更稳的写法是让 `registry.ts` 导出一份**运行时导出名清单**的 JSON 旁挂文件或由 `--check` 用 `typescript.transpileModule` 自行转译（避免跨阶段依赖 `tests/`）。**推荐后者**。

**6) 发布面守护（D-15 / AC-69）**

```js
// scripts/assert-publish-surface.cjs（新增）
const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const files = pkg.files;
if (!Array.isArray(files) || files.length !== 2 || files[0] !== 'dist' || files[1] !== 'types') {
  fail('package.json files must be exactly ["dist","types"], got ' + JSON.stringify(files));
}
const published = JSON.stringify(pkg.files) + JSON.stringify(pkg.exports || {}) + JSON.stringify(pkg.main || '');
if (published.includes('specs/')) fail('the WPS/Office corpus must never appear in publish fields');
```

**7) 闸门编排（D-02 / D-03 / D-06 / D-14 / D-15）**

```text
npm run gen:animations:check
  └─ scripts/gen-animation-templates.cjs --check
       1) 逐字节比对 5 个生成物（compare-wps-corpus.cjs 不参与）
       2) 103 条 assertTemplate（scripts/assert-animation-templates.cjs）
       3) registry 11 导出集合断言（scripts/assert-registry-contract.cjs）
       4) package.json files 白名单断言（scripts/assert-publish-surface.cjs）
npm run corpus:check
  └─ scripts/compare-wps-corpus.cjs --check
       1) 语料 ↔ MANIFEST ↔ 映射说明 `5 三方比对
       2) 104 页 / 103 键 / 103 正文 / 85 三元组 硬闸门
```

> 顺序取自 02-CONTEXT.md:71-77 的 Claude's Discretion（本研究采纳该顺序）。

## State of the Art

- **PowerPoint 动画在 OOXML 里是「预设（preset）+ 时间树（timing tree）」两层**：`<p:cTn>` 用 `presetID` / `presetClass` / `presetSubtype` 三元组标识一个预设效果，再用三层 `<p:par>` 表达「并行组 → 顺序组 → 单个行为」的调度。本阶段实测语料只用了 **entr / emph / exit / path** 四类（`compare-wps-corpus.cjs:177-182` 即按这四类分桶）。[VERIFIED: 语料 104 页 × 四类 + 断言 harness :226-264 的三层 par 规则]
- **本阶段把三元组降级为「属性」是领域内的有意取舍**：实测 104 页只有 **85** 个唯一三元组、其中 `emph:6:0` 被 **12** 条实例共用，说明三元组不能做主键；域内更稳的做法是把「可读的实例键」当主键，三元组保留为查询/互操作属性。这是 `R2` 的根据。
- **占位符化**（把 `id` / `spid` / `grpId` / `nodeType` / `dur` / `delay` 参数化）是模板资产层的标准做法：让一份模板服务任意对象，差异只在几何与可见性。实测 103 条模板只落 **6** 个占位符，且 `__DUR__` 覆盖 102/103。
- **与 WPS/Office 双实现对齐**：语料来自 WPS/Office 动画参数总表，人工对照表在 `specs/wps-office-animation/WPS与Office动画映射说明.md` `5`（104 行），机器对照表 `KEY-MAPPING.md` 由脚本生成。**人工表与语料不一致时，以 `corpus:check` 的三方比对报错为准**，不静默采纳任一侧。
- **本阶段不碰运行时方向/参数能力**：`direction` 已折进动画键名（`entrance_fly_bottom`、`exit_zoom_out_right` 等），`params` 白名单为空 —— 这与 `R5`、`D-12` 一致。

## Assumptions Log

| # | 假设 | 依据 | 若不成立的影响 |
|---|---|---|---|
| A-01 | `02-SPEC.md` 与 `02-CONTEXT.md`（均 Revised 2026-11-24）是本阶段唯一权威 | 任务载荷明确「AUTHORITATIVE」 | 全部 AC 编号失效 |
| A-02 | 语料目录内容与 `git` 记录的 104 页一致且**只读** | `paths.cjs:63-78` 计数守卫 + 本会话实测 104 | `--check` 与 `corpus:check` 双双失败 |
| A-03 | 下游 Phase 03/04/05 会继续 import registry 的 5 个兼容符号 | `engine.ts:96-104`、`index.ts:36,37` 实测 import | 兼容层可提前删（D-16 条件） |
| A-04 | `src/animations/index.ts` 仍是 Phase 03+ 的对外出口 | `index.ts:29-38` 再导出清单 | 若下游改为直接 import `registry`，`index.ts` 的 8 个再导出可裁剪（但那属 D-16 范畴） |
| A-05 | 旧口径 `tests/` 失败属 Phase 03/04/05 范围 | D-01 / D-04 | 验收面要重定义 |
| A-06 | `escapeTemplateValue` 属「非契约兼容层」（D-13 文本只列了 4 个） | `engine.ts:99` 实测 import + `registry.ts:712` 导出 | 若它应属契约面，则契约面 = 7，D-14 守卫常量要改 |
| A-07 | Node ≥ 20 的 `node:test` 可用但**不采用** | D-01 禁止碰 `tests/`；仓内无框架 | 若允许写测试，`node:test` 是零依赖选项（但不改变本阶段结论） |
| A-08 | npm registry 可达（本会话实测 `npm view` 成功） | `npm view typescript version` → 7.0.2 | 仅影响 Standard Stack 的版本核对，不影响闸门 |

## Open Questions (RESOLVED)

> 2026-11-24 编排器裁定：Q1–Q7 的研究推荐已全部被 02-01..02-04-PLAN.md 采纳（Q1 / Q3 / Q4 / Q5 / Q7 落在 02-02 的 registry 契约任务与守卫脚本任务，Q2 / Q6 落在 02-01 的 harness 与守卫脚本任务），Q8 由 `compare-wps-corpus.cjs` 现有输出直接解决（标「已解决」）；本阶段无遗留开放问题。

| # | 问题 | 本研究的推荐（可由 planner 直接采纳） | 决策归属 |
|---|---|---|---|
| Q1 | D-10 的 `error.code` 具体命名与粒度 | 采用上表 `E-ANIM-101..106` 六枚；与断言 harness 的 `E-ANIM-005B`（规则编号）保持两个命名空间 | Claude's Discretion |
| Q2 | 断言 harness 的 `fail()` 是否在统一前缀的同时保留 `error.code` | **保留** `error.code`（D-06 明说「断言 harness 额外挂载的 error.code 保留」），前缀改为 `ERROR: assertTemplate() error: Template <key>: <message>` | Claude's Discretion |
| Q3 | AC-24 的修法 | **在 `getEffectByPreset()` 内 `.sort()`**；不改生成器排序（AC-57 冲突） | planner（必须显式写进 plan） |
| Q4 | D-12 三条边界的检查放哪 | 放 `scripts/assert-registry-contract.cjs`（不进 `tests/`，遵守 D-01） | planner |
| Q5 | `escapeTemplateValue` 算不算 6 契约面之一 | **不算**：它是 `registry.ts:712` 的导出且被 `engine.ts:99` 消费，但 R3 明确只列 6 个查询面；建议纳入 D-13 的「非契约兼容层」区块并加 `@deprecated` 标注（与 D-13 的 4 个符号同等对待） | 需在 plan 中显式说明（与 CONTEXT 文本有 1 符号出入） |
| Q6 | D-14 / D-15 的守卫是独立脚本还是并入生成器 | 独立脚本（`assert-registry-contract.cjs` / `assert-publish-surface.cjs`），由 `gen:animations:check` 编排调用 —— 便于单元化、也便于 Phase 03+ 复用 | Claude's Discretion（执行顺序） |
| Q7 | `registry.ts` 的「非契约兼容层」区块放在文件哪个位置 | 放在文件**末尾**（`:697` 之后），并在 `:29-38` 顶部加一行指向注释；不要重排已有导出行（避免 `--check` 之外的无关 diff） | planner |
| Q8 | `KEY-MAPPING.md` 是否需要为 64/65 合并单独加注 | 现状已用「`（第 64/65 页共用 emphasis_grow_shrink_grow_vertical）`」表达（`compare-wps-corpus.cjs:201-236` 生成的统计表），**无需改动** | 已解决 |

## Environment Availability

| 项 | 实测值 | 备注 |
|---|---|---|
| OS / 路径 | Windows，工作区 `E:\git\PptxGenJS` | 路径含中文目录（`specs/wps-office-animation/动画XML配置/`）⇒ 脚本里一律用 `path.join`，**不要**硬编码反斜杠或依赖 shell 转义 |
| Node.js | **v24.22.1** | 闸门脚本运行环境 |
| npm | **11.19.1** | `npm run gen:animations:check` / `npm run corpus:check` |
| npm registry | 可达 | `npm view typescript version` → 7.0.2；`npm view rollup version` → 4.68.8 |
| typescript | devDep `^5.9.3`；实测可用 | `npx tsc --noEmit -p tsconfig.json` **EXIT=0**（约 32.5s） |
| rollup | devDep `^2.57.0` | `npm run build`；本阶段闸门不依赖 `dist/` |
| Prettier 配置 | `.prettierrc.js` 存在（40 行） | devDependencies **未**声明 prettier ⇒ 无法自动格式化，只能手工遵循 |
| ESLint 配置 | `eslint.config.mjs` 存在（100 行）；`.eslintrc.js` **不存在** | CONVENTIONS.md 记的 `.eslintrc.js` 已过时 |
| 测试框架 | **无第三方框架** | `tests/*.test.cjs` 为 plain-Node 脚本；`npm test` 现状 EXIT=1（旧口径） |
| XML 解析器 | 动画断言**不用**任何解析器（自写 `scanTags`） | 引入解析器会破坏逐字节/字面判定 |
| Codegraph | 仓根有 `.codegraph/` 索引 | 可用 codegraph MCP 做符号/调用链检索 |
| git | 分支 `feat/wps-corpus-animation-library`，HEAD `644238ad`（`docs(state): record phase 02 context session`） | 工作区有已删除的 `02-01..02-06-PLAN.md` 与 `02-PATTERNS.md`（未提交删除） |
| 语料 | `specs/wps-office-animation/动画XML配置/` **104** 个 XML；`slide064` / `slide065` 同键 | 已入库（`git ls-files` 108 文件） |
| 闸门现状 | `gen:animations:check` **EXIT=0**；`corpus:check` **EXIT=0** | 两条并列、互不依赖（D-03） |

## Project Constraints

> 仓内**没有** `CLAUDE.md`、**没有** `.claude/skills/`、**没有** `.agents/`（`.claude/` 只有 `settings.local.json`）⇒ 项目约束来自 `.planning/codebase/*.md` 与 `02-SPEC.md` / `02-CONTEXT.md`。

**代码风格（`.planning/codebase/CONVENTIONS.md`）** —— 新增脚本与 registry 改动必须遵循：

- Prettier：`printWidth 100`、`tabWidth 2`、**不用 tab**、分号、单引号、`quoteProps: as-needed`、`trailingComma: all`、`bracketSpacing: true`、`arrowParens: always`、EOL LF。
- ESLint：`eslint.config.mjs`（flat config）为准。
- TypeScript：`strict off`；文档记录的 4.7.4 / ES2020 已过时，devDep 是 **5.9.3** ⇒ 以 devDep 为准。
- 新增文件用 **CommonJS（`.cjs`）**，与 `scripts/` 现有 5 个脚本一致。

**架构约束（`.planning/codebase/ARCHITECTURE.md`）**

- builder 模式 + 两阶段序列化；XML 转义统一走 `encodeXmlEntities()`（`src/gen-utils.ts`，经 `escapeTemplateValue()` 暴露）。
- 单位 **EMU**；动画时间以毫秒计（`defaultDuration` 实测 500 / 700 等）。
- 错误策略：**单一权威层** —— 查询逻辑只在 `registry.ts`（`index.ts:25-26` 明令 barrel 不得复制索引）。

**测试约束（`.planning/codebase/TESTING.md`）**

- 仓内无第三方测试框架；`tests/custom-id.test.cjs` 是 plain-Node 脚本，断言用 `check(label, actual, expected)`，失败 `process.exit(1)`。
- `npm test` 依赖 `npm run build`（`require('dist/pptxgen.cjs.js')`，`dist/` 被 gitignore）。
- 动画相关的进程内加载用 `tests/load-animation-module.cjs`（`ts.transpileModule` + `new Function`，不写临时文件、不依赖 `dist/`）—— 本研究建议 `assert-registry-contract.cjs` **自带**同样的转译逻辑，避免跨阶段依赖 `tests/`（见 Q4 后的说明）。

## Validation Architecture

### 1. 验证体系（Test Framework）

本仓**没有**第三方测试框架（`.planning/codebase/TESTING.md`），且 **D-01 禁止本阶段改写或新增 `tests/` 下的测试文件**。因此本阶段的「测试」= **可执行闸门脚本**：

| 层 | 载体 | 何时跑 | 退出码语义 |
|---|---|---|---|
| L1 生成物闸门 | `scripts/gen-animation-templates.cjs --check` | 每个 task commit | 0 = 5 个生成物与磁盘逐字节一致；非 0 = 列出差异行号 |
| L2 语料闸门 | `scripts/compare-wps-corpus.cjs --check` | 每个 task commit（与 L1 并列、互不依赖，D-03） | 0 = 语料 ↔ MANIFEST ↔ 映射说明 `5 四方一致；非 0 = 列出 `ERROR: N corpus/spec disagreement(s):` |
| L3 模板断言 | `scripts/assert-animation-templates.cjs` 的 `assertTemplate()`（:169-343） | 当前**只挂在生成路径**（`gen-animation-templates.cjs:407`） | 抛 Error 并挂 `error.code`（`E-ANIM-005B`） |
| L4 契约面守卫 | `scripts/assert-registry-contract.cjs` **（Wave 0 需新建）** | 每个 task commit | 0 = 11 导出集合 / 键集 / 排序 / 错误文案 / D-12 三边界全部符合 |
| L5 发布面守卫 | `scripts/assert-publish-surface.cjs` **（Wave 0 需新建）** | 每个 task commit | 0 = `package.json files` 恰为 `["dist","types"]` 且语料不出现在任何发布字段 |
| L6 类型体检 | `npx tsc --noEmit -p tsconfig.json` | 每个 wave 结束 | 0 = 类型层未破（本会话实测 EXIT=0，约 32.5s） |
| L7 旧口径回归（**观察项，非验收门**） | `node tests/run-all.cjs` | 每个 wave 结束 | 现状 17 files / 16 failed（旧口径，D-01/D-04）；**不得**当作本阶段失败依据 |

> **关键缺口（Wave 0 必须补）：** `scripts/assert-animation-templates.cjs` 的 `module.exports` 只有 `{ assertTemplate, countOf }`（:346），**没有独立 CLI**，所以 R7 的「103/103 通过共享断言」今天只在**生成**时成立，`--check` 路径**不重跑**断言。D-02 要求闸门同时做「逐字节比对 + 103 条 `assertTemplate`」⇒ 必须给 harness 加 CLI（`--all` 模式或被 `--check` 编排调用）。

### 2. 可运行命令清单（每条证明什么）

| # | 命令 | 证明 | 覆盖的 AC / R |
|---|---|---|---|
| C1 | `node scripts/gen-animation-templates.cjs --check` | 5 个生成物（`entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts` / `MANIFEST.json`）与磁盘**逐字节一致**；输出 `OK: 5 generated file(s) match the committed sources:` + 5 行文件名；退出码 0；**不写盘** | AC-01, AC-06, AC-36, AC-37, AC-38, AC-39, AC-70 / R1, R6, R9 |
| C2 | `node scripts/compare-wps-corpus.cjs --check` | 语料 **104 页** ↔ **103 键** ↔ **103 正文** ↔ **85 三元组** ↔ MANIFEST **103 条** ↔ 映射说明 `5 表（104 行）四方一致；输出 `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` + `OK (check only, nothing written)`；退出码 0 | AC-11, AC-53, AC-54, AC-65, AC-66, AC-67, AC-68 / R9, R11 |
| C3 | `node scripts/assert-animation-templates.cjs --all` **（需新建 CLI）** | 103 条模板逐条满足 ①–⑤+⑤-b：`spTgt@spid=__SPID__` 无残留真实 id、`nodeType` 恰一次且为 `__NODETYPE__`、无 `xmlns:`/无 `AlternateContent`、元素名只 `p:`/`a:`、恰三层 `p:par`（外层 `delay="indefinite"` 恰 1、中/内层 `delay="__DELAY__"` 恰 2）、标签开闭配平且内层行为树非空、每个 `p:anim` 至少一个 `p:attrName`、`fmla` 的 `ppt_*` 带 `#` 前缀、行为节点 `dur` 必须是 `__DUR__` 而 `p:set` 的 `dur` 保持字面值 | AC-07, AC-40..AC-47 / R7, R10 |
| C4 | `node scripts/assert-registry-contract.cjs` **（需新建）** | ① 运行时导出**恰 11** 个（契约 6 + 兼容 5）且名字完全匹配（D-14）；② `ANIMATION_REGISTRY` 恰 103 条、键集与 MANIFEST **完全相等**、键字符集 `/^[a-z0-9_]+$/`、大小写敏感（`fadeIn`/`Entrance_Fade` 必须未命中）（R2）；③ `listEffects()` 恰 103 且已排序、`listEffects('in'/'out'/'attention'/'path')` = 56/24/22/1（R3）；④ `resolveEffect('nope_not_real')`、`getTemplateByPresetKey('entr:10:0')`、`resolveEffect('__proto__')` 抛错，文案含被拒值 + **不截断**的 103 个可用名 + `ERROR: <api>() error:` 前缀 + `error.code`（R4）；⑤ `getEffectByPreset('emph',6)` 返回 12 键且**已字典序**（AC-02/AC-24）；⑥ `resolveEffect` 的 direction/params 三边界（D-12） | AC-02..AC-05, AC-18..AC-36 / R2, R3, R4, R5 |
| C5 | `node scripts/assert-publish-surface.cjs` **（需新建）** | `package.json` 的 `files` **恰为** `["dist","types"]`，且 `specs/wps-office-animation/` 未出现在 `files` / `exports` / `main` 等任何发布字段；语料已入库（`git ls-files` = 108 文件）但不在包内 | AC-69 / R11（禁止项 M1） |
| C6 | `npx tsc --noEmit -p tsconfig.json` | 本阶段改动的 `registry.ts` 与新脚本类型层干净（本会话 EXIT=0） | 全部 |
| C7 | `node tests/run-all.cjs` | **观察项**：现状 17 files / 16 failed，唯一 PASS = `custom-id.test.cjs`；16 个失败持旧口径（旧效果名计数 / 旧分类计数 / `fadeIn` 这类旧效果名），归属 Phase 03/04/05（D-01/D-04） | 无（记录用） |
| C8 | `node -e "const p=require('path');const {loadTsModule}=require('./tests/load-animation-module.cjs');const r=loadTsModule('../src/animations/registry.ts',p.join(process.cwd(),'tests'));console.log(Object.keys(r).sort().join(','))"` | 打印 registry 的**运行时导出名集合**（本会话实测 11 个）—— D-14 守卫的判定依据；注意 `loadTsModule(relPath, fromDir)` 按 `fromDir` 解析相对路径 | AC-03, AC-21 / R3 |
| C9 | `node -e "…`MANIFEST.json`…`"`（解析 `src/animations/MANIFEST.json`） | `manifestVersion=2`、顶层键恰为 `[manifestVersion, generator, sourceOfTruth, notes, counts, templates]`、`counts.total=103` / `counts.slides=104` / `counts.byPresetClass={entr:56,emph:22,exit:24,path:1}` / `counts.source="corpus"`、`templates` 103 条各 10 字段、顺序为分表顺序（emphasis→entrance→exit→path）、**无 BOM**、`easing` 允许 null | AC-09, AC-53..AC-58 / R9 |
| C10 | `node -e "…`占位符统计…`"`（读 4 个模块的模板正文） | `__ID__`=103、`__SPID__`=103、`__NODETYPE__`=103、`__DELAY__`=103 条各恰 2 处、`__DUR__`=102（`entrance_appear` 无）、`__GRPID__`=95；占位符集合**恰 6 个**；`escapeTemplateValue('a&b<c>"d"')` = `a&amp;b&lt;c&gt;&quot;d&quot;` | AC-10, AC-59..AC-64 / R10 |
| C11 | `node -e "…`exit 模板特征…`"` | `exit.ts` 恰 24 条、**24/24** 含 `style.visibility`→`hidden`、**恰 10** 条另带 `transition="out"`、其余三表 exit 计数 0 | AC-08, AC-48..AC-52 / R8 |
| C12 | `node -e "…`p:attrName 集合…`"` | 模板正文只出现 7 个可动画属性：`ppt_h` / `ppt_w` / `ppt_x` / `ppt_y` / `r` / `style.rotation` / `style.visibility`；无 `<a:t>`、无 `<p:txBody>` | AC-71 / R8, R10（禁止项 M3） |

> C3/C4/C5 在 **Wave 0 之前不存在**，是本阶段的**新建闸门**；C1/C2 已存在且当前绿；C6–C12 是**一次性核对**（可写进 plan 的 `manual_verification` 或直接沉淀进 C3/C4/C5）。

### 3. Phase Requirements → Test Map

| TPL | R | 关键 AC | 验证命令 | 落地 plan |
|---|---|---|---|---|
| **TPL-01** | R1, R9, R11 | AC-01, AC-09, AC-12, AC-36, AC-37, AC-53..AC-58, AC-65..AC-68 | **C1**, **C2**, **C9** | Wave 1（生成器侧收口） |
| **TPL-02** | R1, R2, R9 | AC-01, AC-02, AC-12, AC-13, AC-16..AC-20 | **C1**, **C4** | Wave 1 + Wave 2 |
| **TPL-03** | R6, R7, R10, R11 | AC-06, AC-07, AC-10, AC-37..AC-47, AC-59..AC-64, AC-70 | **C1**, **C3**, **C10** | Wave 1 |
| **TPL-04** | R8 | AC-08, AC-48..AC-52 | **C11**, **C3** | Wave 1 |
| **TPL-05** | R2, R3, R4, R5 | AC-03, AC-04, AC-05, AC-18..AC-36 | **C4**, **C8** | Wave 2（registry 契约面） |

### 4. Sampling Rate

**100% 全采样，无抽样、无容差**（`02-SPEC.md:98-107` Constraints 明写「精确计数（无容差）」）：

- 模板断言：103/103 条全部跑 `assertTemplate`（不抽样）；
- 计数核对：103 / 104 / 56-22-24-1 / 24 / 10 / 85 / 6 全部**逐个精确比对**；
- 闸门触发：每个 task commit 跑 **C1 + C2**（本会话实测耗时 0.24s + 0.19s ⇒ 反馈延迟 < 1s）；每个 wave 结束额外跑 **C4 + C5 + C6**；
- 并发约束：**`--check` 不得与生成过程并发**（AC-39）⇒ 验证命令必须串行执行，禁止用 `npm-run-all` 之类并发包装把两条闸门并行跑。

### 5. Wave 0 Gaps（必须先补齐的验证基建）

| # | Gap | 归属 | 需要新建/修改 | 验证 |
|---|---|---|---|---|
| G-01 | `assert-animation-templates.cjs` **无 CLI**（:346 只导出 `{assertTemplate, countOf}`）⇒ `--check` 不重跑 R7 断言 | R7 / D-02 | `scripts/assert-animation-templates.cjs`（加 `--all` CLI）+ `gen-animation-templates.cjs` 的 `--check` 分支编排 | C3 |
| G-02 | **无 registry 契约守卫**（D-14 的 11 导出机器守卫不存在） | R2, R3, R4, R5 / D-12, D-13, D-14 | `scripts/assert-registry-contract.cjs`（新建） | C4 |
| G-03 | **无发布面守卫**（D-15 的 `files` 断言不存在） | 禁止项 M1 / AC-69 | `scripts/assert-publish-surface.cjs`（新建） | C5 |
| G-04 | 生成器同键冲突仍 **fail-fast**（`gen-animation-templates.cjs:409-419`） | D-05 | 同文件改为收集全部冲突后一次报出 | C1（构造冲突语料时验证报错形态） |
| G-05 | 三处错误文案未统一 `ERROR: <来源>() error:` 前缀（registry 的 `resolverError` 已有；生成器 `:96-107` / `:643-661`、对比脚本 `:247-250`、断言 harness `:171-177` 三处没有） | D-06 | 三个脚本各改一处文案 | C1 / C2 / C3 |
| G-06 | 可用名清单**单行 '、' 连接**，未按族分组分行 | D-09 / AC-28..AC-31 | `registry.ts:275-301` | C4 |
| G-07 | registry 抛错**无 `error.code` / 无 `[E-ANIM-…]` 标记** | D-10 / AC-31 | `registry.ts:264-267` | C4 |
| G-08 | **非契约符号未集中成区块、无 `@deprecated`**（`registry.ts` 全文 `deprecated` 命中 0） | D-13 | `registry.ts`（末尾新增区块 + 5 个符号标注，含 `escapeTemplateValue`） | C4 |
| G-09 | `getEffectByPreset()` 的 `presetKeys` **未排序** ⇒ AC-24 不成立 | R3 / AC-02, AC-24 | `registry.ts:582-623`（加 `.sort()`） | C4 |
| G-10 | `--check` **不写盘**只是观察所得，无断言 | AC-39 | `gen-animation-templates.cjs` 的 `--check` 分支前后记录 mtime 并断言不变 | C1（属性测试：生成后立即 `--check` 必过、两次 `--check` 结果相同） |

## Security Domain

> `.planning/config.json` **没有** `security_enforcement` 键 ⇒ 本阶段无独立安全执行流；本节即为 Phase 02 的安全交付面（SPEC `Prohibitions 3/3 resolved）。

**1) 原型链伪装防御（R4 / AC-26 / AC-27）**

- `ANIMATION_REGISTRY` 用 `Object.create(null)` 创建（`registry.ts:171-173`）⇒ 无 `Object.prototype` 继承名；
- `FORBIDDEN_EFFECT_NAMES = ['__proto__', 'constructor', 'prototype']`（`registry.ts:197`）单独保留名分支，文案为「拒绝保留属性名 "X"：它会顺着原型链伪装成注册表条目（原型防御）」；
- `getRegistryEntry()`（`registry.ts:450-461`）用 `hasOwnProperty` 判存在 ⇒ 实测 `getRegistryEntry('__proto__')` 返回 `undefined`、`getRegistryEntry('constructor')` 返回 `undefined`；
- 实测 `resolveEffect('__proto__')` 与 `resolveEffect('constructor')` 走**保留名分支**（与未知名分支文案不同，满足 AC-27）；`getTemplateByPresetKey('__proto__')` 走「未知 presetKey」分支 —— 模板查找面只读四张静态表且按自有属性查找，**无原型面风险**。[VERIFIED: 本会话实测]

**2) 错误回显的转义（AC-29 / AC-62）**

被拒值进入错误文案前必经 `escapeForMessage()`（`registry.ts:269-272`）→ `escapeTemplateValue()`（`registry.ts:712-714`）→ `encodeXmlEntities()` ⇒ 引号与尖括号不会原样进入文案。**实测**：`escapeTemplateValue('a&b<c>"d"')` = `a&amp;b&lt;c&gt;&quot;d&quot;`（`02-SPEC.md:69` 的期望值原文多了一个尾随反斜杠，**以实测为准**）。[VERIFIED: 本会话实测]

**3) 模板不得写入用户对象内容（AC-71 / 禁止项 M3）**

实测 103 条模板正文的 `p:attrName` 集合**恰 7 个**：`ppt_h` / `ppt_w` / `ppt_x` / `ppt_y` / `r` / `style.rotation` / `style.visibility`；正文 **0** 处 `<a:t>`、**0** 处 `<p:txBody>` ⇒ 模板只写几何、可见性与旋转，不会把用户文本灌进动画 XML。断言 harness 的 `fmla` 规则（`assert-animation-templates.cjs:317-326`）另要求 `ppt_*` 公式带 `#` 前缀。[VERIFIED: 本会话全量扫描]

**4）供应链与发布面（AC-69 / 禁止项 M1 / D-15）**

- 本阶段**不新增任何 npm 依赖**（`package.json` 的 dependencies/devDependencies 不动）；
- 语料目录（104 XML + xlsx + md + KEY-MAPPING.md，`git ls-files` = **108** 文件）**在 git 里但不在 npm 包里**，唯一防线是 `package.json:12-15` 的 `"files": ["dist","types"]`；
- 仓内**无 `.npmignore`** ⇒ 无第二道防线；因此 D-15 要求把 `files` 断言写进闸门（C5），而不是「靠人记得」；
- `.gitignore:22` 只忽略 `dist`，对 `specs/` 无规则 —— 若有人放宽 `files`，语料会随包发布且**无告警**。

**5）生成物不可手改（AC-70 / 禁止项 M2）**

5 个生成物全部带 `never hand-edit` 标记（`MANIFEST.json` 的 `generator` 字段原文：`node scripts/gen-animation-templates.cjs (from specs/wps-office-animation/动画XML配置); never hand-edit`；四个模块文件头同样标注）⇒ 任何手改都会被 C1 的逐字节比对报出。`AC-70` 同时禁止「把非语料派生模板标为 `source="corpus"`」—— 生成器只从语料抽取（`gen-animation-templates.cjs:421-434` 固定写 `source:'corpus'`），无外部注入路径。

**6）本阶段不做的安全动作（避免越权）**

- 不改 `engine.ts` 的渲染期回填（`__ENDDELAY__` 等）—— 归 Phase 03；
- 不做 `/gsd-secure-phase` 级别的全面审计（SPEC `Prohibitions 段把「XML 结构注入与原型链伪装变体」归 /gsd-secure-phase + eslint）；
- 不引入 `eslint-plugin-security` 之类新依赖。

## Edge Coverage（02-SPEC.md:218-283 逐字转录 —— planner 必须原样搬运）

> 本节是 planner 的直接输入：**covered 行 → 对应同号 AC**；**🧪 backstop 行（R6:concurrency → AC-39、R7:concurrency → AC-47）必须写进对应 plan 的 `must_haves`**；**⛔ dismissed 行带非空驳回理由，不得再补 AC**。

**Coverage:** 57/58 applicable edges resolved · 0 unresolved · 1 dismissed

| Category | Requirement | Status | Resolution / Reason |
|----------|-------------|--------|---------------------|
| boundary | R1 | ✅ covered | → AC-12 |
| adjacency | R1 | ✅ covered | → AC-13 |
| empty | R1 | ✅ covered | → AC-14 |
| ordering | R1 | ✅ covered | → AC-15 |
| precision | R1 | ✅ covered | → AC-16 |
| adjacency | R2 | ✅ covered | → AC-17 |
| empty | R2 | ✅ covered | → AC-18 |
| encoding | R2 | ✅ covered | → AC-19 |
| ordering | R2 | ✅ covered | → AC-20 |
| boundary | R3 | ✅ covered | → AC-21 |
| adjacency | R3 | ✅ covered | → AC-22 |
| empty | R3 | ✅ covered | → AC-23 |
| encoding | R3 | ⛔ dismissed | 契约面是一组导出符号的集合，不涉及其字符长度/字节数的度量口径；名称字符集与大小写规则已由 R2:encoding 统一定义，此处不重复规定 |
| ordering | R3 | ✅ covered | → AC-24 |
| precision | R3 | ✅ covered | → AC-25 |
| boundary | R4 | ✅ covered | → AC-26 |
| adjacency | R4 | ✅ covered | → AC-27 |
| empty | R4 | ✅ covered | → AC-28 |
| encoding | R4 | ✅ covered | → AC-29 |
| ordering | R4 | ✅ covered | → AC-30 |
| precision | R4 | ✅ covered | → AC-31 |
| adjacency | R5 | ✅ covered | → AC-32 |
| empty | R5 | ✅ covered | → AC-33 |
| encoding | R5 | ✅ covered | → AC-34 |
| ordering | R5 | ✅ covered | → AC-35 |
| boundary | R6 | ✅ covered | → AC-36 |
| precision | R6 | ✅ covered | → AC-37 |
| idempotency | R6 | ✅ covered | → AC-38 |
| concurrency | R6 | 🧪 backstop | → AC-39 |
| boundary | R7 | ✅ covered | → AC-40 |
| adjacency | R7 | ✅ covered | → AC-41 |
| empty | R7 | ✅ covered | → AC-42 |
| encoding | R7 | ✅ covered | → AC-43 |
| ordering | R7 | ✅ covered | → AC-44 |
| precision | R7 | ✅ covered | → AC-45 |
| idempotency | R7 | ✅ covered | → AC-46 |
| concurrency | R7 | 🧪 backstop | → AC-47 |
| boundary | R8 | ✅ covered | → AC-48 |
| adjacency | R8 | ✅ covered | → AC-49 |
| empty | R8 | ✅ covered | → AC-50 |
| ordering | R8 | ✅ covered | → AC-51 |
| precision | R8 | ✅ covered | → AC-52 |
| boundary | R9 | ✅ covered | → AC-53 |
| adjacency | R9 | ✅ covered | → AC-54 |
| empty | R9 | ✅ covered | → AC-55 |
| encoding | R9 | ✅ covered | → AC-56 |
| ordering | R9 | ✅ covered | → AC-57 |
| precision | R9 | ✅ covered | → AC-58 |
| boundary | R10 | ✅ covered | → AC-59 |
| adjacency | R10 | ✅ covered | → AC-60 |
| empty | R10 | ✅ covered | → AC-61 |
| encoding | R10 | ✅ covered | → AC-62 |
| ordering | R10 | ✅ covered | → AC-63 |
| precision | R10 | ✅ covered | → AC-64 |
| boundary | R11 | ✅ covered | → AC-65 |
| precision | R11 | ✅ covered | → AC-66 |
| idempotency | R11 | ✅ covered | → AC-67 |
| concurrency | R11 | ✅ covered | → AC-68 |

✅ covered 行对应上文 Acceptance Criteria 的同号条款；🧪 backstop 行必须带入 plan-phase 的 must_haves；⛔ dismissed 行带非空驳回理由（R3:encoding —— 契约面是导出符号集合，不涉及其字符长度/字节度量，字符集规则归 R2:encoding）；⚠ UNRESOLVED 行已全部消解，无遗留假设。

**Prohibitions（02-SPEC.md:285-293 逐字转录）**

**Coverage:** 3/3 applicable prohibitions resolved · 0 unresolved

| Prohibition (must-NOT statement) | Requirement | Status | Verification / Reason |
|----------------------------------|-------------|--------|------------------------|
| MUST NOT 把 specs/wps-office-animation/ 下的语料素材（WPS/Office 动画 XML、KEY-MAPPING.md、WPS与Office动画参数总表.xlsx、动画XML配置/）加入 npm 发布产物或任何对外分发渠道；package.json 的 files 白名单必须保持恰为 ["dist", "types"]。 | R6, R11 | resolved | verification: test — wired check: package.json 的 files 白名单断言（仓库内尚无该断言文件 ⇒ descriptor 留空 ⇒ 下游 fail-closed 标记）。descriptor: check_kind=node-test · check_target=—（待建）· check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-69 |
| MUST NOT 手工编辑四个模板模块或 MANIFEST.json，也不得把非语料派生的模板标注为 source="corpus"；生成物与语料的任何差异必须由 node scripts/gen-animation-templates.cjs --check 报出，而不是被手工抹平。 | R6, R11 | resolved | verification: test — wired check: node scripts/gen-animation-templates.cjs --check（5 个生成文件与语料派生结果逐字节比对）。descriptor: check_kind=node-test · check_target=scripts/gen-animation-templates.cjs · check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-70 |
| MUST NOT 让模板写入用户对象的内容（<a:t>、<p:txBody> 或任何文本内容替换）；模板只允许写几何（ppt_x / ppt_y / ppt_w / ppt_h）、style.visibility、style.rotation、r。 | R8, R10 | resolved | verification: test — wired check: scripts/assert-animation-templates.cjs 的属性白名单断言（当前尚未接线 ⇒ descriptor 留空 ⇒ 下游 fail-closed 标记）。descriptor: check_kind=node-test · check_target=scripts/assert-animation-templates.cjs · check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-71 |

> **Wave 0 提示：** 禁止项 M1（AC-69）与 M3（AC-71）的 `descriptor` 在 SPEC 里是**留空待建**（"仓库内尚无该断言文件"、"当前尚未接线"）⇒ 本研究对应的 G-03（`assert-publish-surface.cjs`）与 G-01/C12（属性白名单断言接线）是**必须先补的**验证基建，否则这两条 must-NOT 在下游仍然是 fail-closed 空壳。

## 口径偏差与冲突清单（Research Discrepancies —— 计划必须逐条消化）

> 原则：**不静默选边**。每条都给出「权威口径」与「处置建议」。

| # | 偏差 | 权威口径 | 处置 |
|---|---|---|---|
| X-01 | **AC-24 在 as-built 上不成立**：`getEffectByPreset()` 的 `presetKeys` 非字典序（30 组中 13 组不合，如 `entr:2`） | `02-SPEC.md` AC-24 要求字典序升序 | 在 `registry.ts:582-623` 内对 `presetKeys` 加 `.sort()`；**不动**生成器排序（`gen-animation-templates.cjs:469-480`）以免破坏 AC-57 |
| X-02 | **契约面 6 vs 运行时导出 11**：任务载荷说「4 个额外非契约符号」，实测为 **5 个**（多 `escapeTemplateValue`，被 `engine.ts:99` import） | `02-SPEC.md` R3 的 6 个契约面（查询面）；`02-SPEC.md:107` 的「仍须导出 11 个符号」约束 | D-13 区块与 D-14 守卫都按 **5 个兼容符号**实现；plan 中显式说明与 CONTEXT 文本的 1 符号出入（Q5） |
| X-03 | `02-CONTEXT.md:157` 记 `registry→index = src/animations/index.ts:13,14` | 实测再导出在 **`index.ts:29-38`**（`listParamsKeysForPresetKey` 在 :36、`validateParamsForPresetKey` 在 :37） | plan 里引用行号一律用实测值 |
| X-04 | `02-SPEC.md:69` 的 `escapeTemplateValue` 期望值原文多一个尾随反斜杠 | 实测 `a&amp;b&lt;c&gt;&quot;d&quot;` | 以实测为准；plan 的 AC-10 用例写实测值 |
| X-05 | `emph` 的 **23（页）** vs **22（模板）** | 语料页 23（`compare-wps-corpus.cjs:177-182`）/ 模板 22（`gen-animation-templates.cjs:80`、MANIFEST） | 两处口径都对；AC-16/AC-58 只约束模板口径，`corpus:check` 输出里的 `emph:23` 不是缺陷 |
| X-06 | `.planning/REQUIREMENTS.md:13-17` 与 `ROADMAP.md` 仍写旧口径数字与 `entr:10:0` 直通 | `02-SPEC.md` + `02-CONTEXT.md`（Revised 2026-11-24） | 本阶段**不改**这两个文件（CONTEXT Deferred）；plan 只用 `TPL-*` **编号**做覆盖锚点，文字以本文件「Phase Requirements」节为准 |
| X-07 | `npm test` **EXIT=1**（17 files / 16 failed） | D-01/D-04：本阶段不碰 `tests/`，验收依据是双闸门全绿 | 验证报告必须写明成因与归属；**不得**为了让 `npm test` 变绿而在本阶段改测试 |
| X-08 | `src/animations/index.ts` 是**死 barrel**（仓内 0 importer） | `index.ts:25-26` 注释定义它是唯一出口 | 本阶段只读；若下游改为直接 import `registry`，再导出裁剪归 D-16 范畴 |
| X-09 | `assert-animation-templates.cjs` **无 CLI**（:346 只导出 2 个函数） | D-02 要求 `--check` 同时跑 103 条断言 | Wave 0 新增 CLI（或让 `--check` 编排调用）—— G-01 |
| X-10 | `MANIFEST.json` 的 `generator` 字段自带 `never hand-edit`，但**没有**机器断言阻止手改（除 `--check` 逐字节比对外无第二道） | AC-70 | C1 已覆盖；**不额外加锁** |

## Sources

**本会话逐字打开并引用的文件（provenance 依据）**

| 文件 | 引用范围 |
|---|---|
| `.planning/phases/02-animation-template-library/02-CONTEXT.md` | :9-13 阶段边界、:41-69 D-01..D-16、:71-77 Claude's Discretion、:85-126 Canonical References、:149-157 code_context、:176-184 Deferred Ideas |
| `.planning/phases/02-animation-template-library/02-SPEC.md` | :21-77 R1–R11、:78-96 Boundaries、:98-107 Constraints、:108-217 AC-01..AC-68、:213-217 负向验收、:218-283 Edge Coverage、:285-293 Prohibitions |
| `.planning/REQUIREMENTS.md` | :13-20 TPL-01..TPL-06 原文、:79-99 Traceability、:101-107 Coverage |
| `.planning/STATE.md` | 项目决策与历史（旧口径条目已在 X-06 标注） |
| `.planning/config.json` | :5-8 workflow、:24-39 phases[2] / phases[3] |
| `src/animations/registry.ts`（714 行） | :37-41, :44-60, :77, :119, :129, :147-163, :171-197, :200-254, :264-301, :309-323, :328-396, :419-442, :450-475, :488-503, :510-521, :524-536, :544-566, :582-623, :641-685, :697-714 |
| `src/animations/index.ts` | :2, :25-26, :29-38, :40-65 |
| `src/animations/engine.ts` | :34, :36, :92-105, :320, :472, :1494-1604, :1563 |
| `src/animations/validate.ts` | :51 |
| `src/animations/{entrance,emphasis,exit,path}.ts` | 全文结构（文件头注释 :8-14、条目字段） |
| `src/animations/MANIFEST.json` | 全文（manifestVersion / generator / counts / notes / templates） |
| `scripts/gen-animation-templates.cjs`（737 行） | :33-34, :37-63, :66-71, :80-86, :89, :96-107, :116-120, :380-403, :405-419, :421-434, :437-466, :469-480, :504-551, :559-600, :607-635, :643-661, :670-680, :687-717, :719-737 |
| `scripts/assert-animation-templates.cjs`（346 行） | :34-55, :64, :72-139, :148-160, :169-177, :179-326, :328-346 |
| `scripts/compare-wps-corpus.cjs`（254 行） | :24-25, :32-54, :62-89, :97-115, :132-138, :140-199, :201-251 |
| `scripts/paths.cjs` | :22-34, :63-91 |
| `scripts/copy-real-samples.cjs` | 存在性 |
| `package.json` | :12-15 files、:17-32 scripts、:41-46 deps/devDeps |
| `.prettierrc.js` / `eslint.config.mjs` / `.eslintrc.js` | 存在性与行数（`.eslintrc.js` 不存在） |
| `.gitignore` | :22 |
| `tests/run-all.cjs`、`tests/load-animation-module.cjs`、`tests/animation-templates.test.cjs` | 全文/关键段 |
| `specs/wps-office-animation/动画XML配置/` | 104 个 XML 的文件名清单与 64/65 同键事实 |
| `specs/wps-office-animation/KEY-MAPPING.md` | :1-21 头部与统计表 |
| `specs/wps-office-animation/WPS与Office动画映射说明.md` | `5 表结构（104 行） |
| `.planning/codebase/CONVENTIONS.md` / `ARCHITECTURE.md` / `TESTING.md` | 风格、架构、测试约束 |

**本会话执行的命令（全部实测）**

```text
node scripts/gen-animation-templates.cjs --check      → EXIT=0, "OK: 5 generated file(s) match the committed sources:" + 5 行文件名
node scripts/compare-wps-corpus.cjs --check             → EXIT=0, "pages=104 keys=103 bodies=103 triplets=85 classes={...emph:23} templates={...emph:22} manifest=103" + "OK (check only, nothing written)"
npm run gen:animations:check                             → EXIT=0（同上）
npm run corpus:check                                    → EXIT=0（同上）
node tests/run-all.cjs                                  → "17 files / 16 failed"（唯一 PASS = custom-id.test.cjs）
npm test                                                → EXIT=1（同上，旧口径）
npx tsc --noEmit -p tsconfig.json                      → EXIT=0（约 32.5s）
node -v / npm -v                                        → v24.22.1 / 11.19.1
npm view typescript version / npm view rollup version    → 7.0.2 / 4.68.8（registry 可达）
git ls-files specs/wps-office-animation                  → 108 个文件
git log / git status                                     → 分支 feat/wps-corpus-animation-library，HEAD 644238ad
```

**外部来源（仅版本核对用到）**

- npm registry：`npm view typescript version` → 7.0.2；`npm view rollup version` → 4.68.8（本会话实测，registry 可达）。

## Metadata

- **Phase:** 02 — 动画模板库与效果命名映射（`.planning/config.json` phases[2]，milestone v1.1，status not_started）
- **Researched:** 2026-11-24
- **Author:** GSD phase researcher（`C:/Users/zcl/.claude/agents/gsd-phase-researcher.md`）
- **Branch / HEAD:** `feat/wps-corpus-animation-library` / `644238ad`
- **Baseline:** `02-SPEC.md` R1–R11 + AC-01..AC-71；`02-CONTEXT.md` D-01..D-16（均 Revised 2026-11-24）
- **Superseded framing:** 旧效果名计数 / 旧模板总数与「占位符化 + 新写」拆分 / `entr:10:0` 直通 —— **全部作废**，仅保留 `TPL-01..TPL-05` 编号作为覆盖锚点
- **Corpus truth:** 104 页语料 → 103 条模板（entr 56 / emph 22 / exit 24 / path 1）；104↔103 差额 = `slide064` / `slide065` 共用 `emphasis_grow_shrink_grow_vertical`
- **Contract surface:** 6 契约面（`ANIMATION_REGISTRY`、`getRegistryEntry`、`listEffects`、`getTemplateByPresetKey`、`resolveEffect`、`getEffectByPreset`）+ 5 非契约兼容符号 = registry 运行时导出 11 个
- **Confidence:** HIGH —— 所有仓库内数值均来自本会话的 Read / 命令输出 / 探针；唯一外部信息是 npm registry 的最新版本号
- **Open blockers for the planner:** X-01（AC-24 修法）、X-02（兼容符号到底是 4 个还是 5 个）、G-01..G-10（Wave 0 验证基建）

